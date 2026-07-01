import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eraser, Trash2, Upload } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { supabase } from "@/integrations/supabase/client";
import * as XLSX from "xlsx";

const PLATAFORMAS = [
  "privacy",
  "privacy-free",
  "onlyfans",
  "onlyfans-free",
  "closefans",
  "closefans-telegram",
  "fatalfans",
  "telegram",
] as const;
type Plataforma = (typeof PLATAFORMAS)[number];

const LABELS: Record<Plataforma, string> = {
  privacy: "Privacy VIP",
  "privacy-free": "Privacy Free",
  onlyfans: "OnlyFans",
  "onlyfans-free": "Onlyfans Free",
  closefans: "CloseFans",
  "closefans-telegram": "CloseFans Telegram",
  fatalfans: "FatalFans",
  telegram: "Telegram Vibx",
};

export const Route = createFileRoute("/vendas/$plataforma")({
  head: ({ params }) => ({
    meta: [
      {
        title: `Vendas ${LABELS[params.plataforma as Plataforma] ?? params.plataforma} — Agência OFP`,
      },
    ],
  }),
  component: VendasPlataforma,
});

type Venda = {
  id: string;
  data: string;
  hora: string;
  valor_venda: number;
  comissao: number;
  tipo_entrada: string;
  forma_pagamento: string;
  comprador: string | null;
  id_comprador: string | null;
  tipo_venda: string | null;
  vendedor: string | null;
  situacao: string | null;
};

function brl(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const pad2 = (n: number) => String(n).padStart(2, "0");

function toIsoDate(day: number, month: number, year: number): string | null {
  const fullYear = year < 100 ? 2000 + year : year;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(fullYear, month - 1, day));
  if (d.getUTCFullYear() !== fullYear || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day)
    return null;
  return `${fullYear}-${pad2(month)}-${pad2(day)}`;
}

function getSaoPauloNow() {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    hour12: false,
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    data: `${part("year")}-${part("month")}-${part("day")}`,
    hora: `${part("hour")}:${part("minute")}`,
  };
}

function formatSaoPauloDateTime(date: Date) {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    hour12: false,
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    data: `${part("year")}-${part("month")}-${part("day")}`,
    hora: `${part("hour")}:${part("minute")}:${part("second")}`,
  };
}

function VendasPlataforma() {
  const { plataforma } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [mesFiltro, setMesFiltro] = useState<string>("todos");
  const [tipoFiltro, setTipoFiltro] = useState<string>("todos");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const isValid = (PLATAFORMAS as readonly string[]).includes(plataforma);

  const vendas = useQuery({
    queryKey: ["plataforma_vendas", plataforma, userId],
    enabled: !!userId && isValid,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    placeholderData: (prev) => prev,
    queryFn: async (): Promise<Venda[]> => {
      const pageSize = 1000;
      // First page tells us the total count; subsequent pages run in parallel.
      const first = await supabase
        .from("plataforma_vendas")
        .select("id,data,hora,valor_venda,comissao,tipo_entrada,forma_pagamento", {
          count: "exact",
        })
        .eq("plataforma", plataforma)
        .order("data", { ascending: false })
        .order("hora", { ascending: false })
        .range(0, pageSize - 1);

      if (first.error) throw first.error;
      const total = first.count ?? first.data?.length ?? 0;
      const todas: Venda[] = [...((first.data ?? []) as Venda[])];

      if (total > pageSize) {
        const pages: Promise<Venda[]>[] = [];
        for (let from = pageSize; from < total; from += pageSize) {
          pages.push(
            (async () => {
              const { data, error } = await supabase
                .from("plataforma_vendas")
                .select("id,data,hora,valor_venda,comissao,tipo_entrada,forma_pagamento")
                .eq("plataforma", plataforma)
                .order("data", { ascending: false })
                .order("hora", { ascending: false })
                .range(from, from + pageSize - 1);
              if (error) throw error;
              return (data ?? []) as Venda[];
            })(),
          );
        }
        const rest = await Promise.all(pages);
        for (const chunk of rest) todas.push(...chunk);
      }

      return todas;
    },
  });

  const delMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("plataforma_vendas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Removida");
      qc.invalidateQueries({ queryKey: ["plataforma_vendas", plataforma, userId] });
    },
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      if (
        !window.confirm(
          `Tem certeza que deseja apagar TODAS as vendas de ${label}? Essa ação não pode ser desfeita.`,
        )
      )
        return;
      const { error } = await supabase
        .from("plataforma_vendas")
        .delete()
        .eq("plataforma", plataforma);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Todas as vendas foram removidas");
      qc.invalidateQueries({ queryKey: ["plataforma_vendas", plataforma, userId] });
    },
    onError: (e) =>
      toast.error("Erro ao limpar", { description: e instanceof Error ? e.message : "Falha" }),
  });

  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const parseTextTime = (s: string): string | undefined => {
    const m = s.match(/\b(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (!m) return undefined;
    const hour = Number(m[1]);
    const minute = Number(m[2]);
    const second = Number(m[3] ?? 0);
    if (hour > 23 || minute > 59 || second > 59) return undefined;
    return `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
  };

  const parseDateTime = (v: unknown, date1904 = false): { data: string; hora?: string } | null => {
    if (v == null || v === "") return null;
    if (typeof v === "number") {
      const d = XLSX.SSF.parse_date_code(v, { date1904 });
      const data = d ? toIsoDate(d.d, d.m, d.y) : null;
      return data ? { data, hora: `${pad2(d.H)}:${pad2(d.M)}:${pad2(Math.floor(d.S))}` } : null;
    }
    if (v instanceof Date) return formatSaoPauloDateTime(v);
    const s = String(v).trim();
    const numeric = Number(s);
    if (/^\d+(?:\.\d+)?$/.test(s) && numeric > 0 && numeric < 60000)
      return parseDateTime(numeric, date1904);

    const explicitTimezone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(s);
    if (explicitTimezone) {
      const d = new Date(s);
      return isNaN(d.getTime()) ? null : formatSaoPauloDateTime(d);
    }

    const hora = parseTextTime(s);
    const iso = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:\D|$)/);
    if (iso) {
      const data = toIsoDate(Number(iso[3]), Number(iso[2]), Number(iso[1]));
      return data ? { data, hora } : null;
    }
    const br = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})(?:\D|$)/);
    if (br) {
      const data = toIsoDate(Number(br[1]), Number(br[2]), Number(br[3]));
      return data ? { data, hora } : null;
    }
    return null;
  };

  const parseDate = (v: unknown, date1904 = false): string | null =>
    parseDateTime(v, date1904)?.data ?? null;

  const parseTime = (v: unknown): string => {
    if (v == null || v === "") return "00:00:00";
    if (typeof v === "number") {
      const d = XLSX.SSF.parse_date_code(v);
      return d ? `${pad2(d.H)}:${pad2(d.M)}:${pad2(Math.floor(d.S))}` : "00:00:00";
    }
    if (v instanceof Date)
      return `${pad2(v.getUTCHours())}:${pad2(v.getUTCMinutes())}:${pad2(v.getUTCSeconds())}`;
    const s = String(v).trim();
    return parseTextTime(s) ?? "00:00:00";
  };
  const parseNum = (v: unknown): number => {
    if (typeof v === "number") return v;
    if (v == null || v === "") return 0;
    let s = String(v).replace(/[R$\s]/g, "");
    // If both "." and "," present, "." is thousands separator and "," is decimal (pt-BR).
    // If only "," present, treat it as decimal. If only "." present, keep it as decimal.
    if (s.includes(",") && s.includes(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else if (s.includes(",")) {
      s = s.replace(",", ".");
    }
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  };

  const parseCsv = (text: string): Record<string, string>[] => {
    // strip BOM
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const lines: string[][] = [];
    let cur: string[] = [];
    let field = "";
    let inQuotes = false;
    // detect delimiter from header line
    const firstNl = text.indexOf("\n");
    const headerLine = (firstNl >= 0 ? text.slice(0, firstNl) : text).replace(/\r$/, "");
    const delim =
      (headerLine.match(/;/g)?.length ?? 0) > (headerLine.match(/,/g)?.length ?? 0) ? ";" : ",";
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else field += c;
      } else {
        if (c === '"') inQuotes = true;
        else if (c === delim) {
          cur.push(field);
          field = "";
        } else if (c === "\n") {
          cur.push(field);
          lines.push(cur);
          cur = [];
          field = "";
        } else if (c === "\r") {
          /* skip */
        } else field += c;
      }
    }
    if (field.length > 0 || cur.length > 0) {
      cur.push(field);
      lines.push(cur);
    }
    if (lines.length < 2) return [];
    const header = lines[0].map((h) => h.trim());
    return lines
      .slice(1)
      .filter((r) => r.some((c) => c !== ""))
      .map((r) => {
        const o: Record<string, string> = {};
        header.forEach((h, idx) => {
          o[h] = (r[idx] ?? "").trim();
        });
        return o;
      });
  };

  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!userId) throw new Error("Faça login primeiro");
      const isCsv = /\.csv$/i.test(file.name);
      let rows: Record<string, unknown>[];
      let date1904 = false;
      if (isCsv) {
        const buf = await file.arrayBuffer();
        // Try strict UTF-8 first; fall back to windows-1252 (common for BR exports)
        let text: string;
        try {
          text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
        } catch {
          text = new TextDecoder("windows-1252").decode(buf);
        }
        rows = parseCsv(text);
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array", cellDates: false });
        const ws = wb.Sheets[wb.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "", raw: true });
        date1904 = !!wb.Workbook?.WBProps?.date1904;
      }

      const records = rows
        .map((r) => {
          const parsedDateTime = parseDateTime(r["Data"] ?? r["data"], date1904);
          const data = parsedDateTime?.data ?? null;
          if (!data) return null;
          const rawHora = r["Hora"] ?? r["hora"];
          const txt = (v: unknown) => (v == null || v === "" ? null : String(v).trim());
          return {
            user_id: userId,
            plataforma: plataforma as Plataforma,
            data,
            hora: parseTime(rawHora == null || rawHora === "" ? parsedDateTime?.hora : rawHora),
            valor_venda: parseNum(r["Valor da venda"] ?? r["valor_venda"]),
            comissao: parseNum(r["Sua comissão"] ?? r["Sua comissao"] ?? r["comissao"]),
            tipo_entrada: String(r["Tipo de entrada"] ?? r["tipo_entrada"] ?? "Outro"),
            forma_pagamento: String(r["Forma de pagamento"] ?? r["forma_pagamento"] ?? "Outro"),
            comprador: txt(r["Comprador"] ?? r["comprador"]),
            id_comprador: txt(
              r["ID usuário comprador"] ?? r["ID Usuário Comprador"] ?? r["id_comprador"],
            ),
            tipo_venda: txt(r["Tipo Venda"] ?? r["Tipo de Venda"] ?? r["tipo_venda"]),
            vendedor: txt(r["Vendedor"] ?? r["vendedor"]),
            situacao: txt(r["Situação"] ?? r["Situacao"] ?? r["situacao"]),
          };
        })
        .filter((r): r is NonNullable<typeof r> => r !== null);
      if (records.length === 0) throw new Error("Nenhuma linha válida encontrada");
      const chunkSize = 500;
      for (let i = 0; i < records.length; i += chunkSize) {
        const { error } = await supabase
          .from("plataforma_vendas")
          .insert(records.slice(i, i + chunkSize));
        if (error) throw error;
      }
      return records.length;
    },

    onSuccess: (n) => {
      toast.success(`${n} vendas importadas`);
      qc.invalidateQueries({ queryKey: ["plataforma_vendas", plataforma, userId] });
    },
    onError: (e) =>
      toast.error("Erro ao importar", { description: e instanceof Error ? e.message : "Falha" }),
    onSettled: () => setImporting(false),
  });

  if (!isValid) {
    return (
      <AppShell title="Plataforma inválida">
        <Card className="p-6">
          <p className="text-sm">Plataforma não reconhecida.</p>
          <Link
            to="/vendas/$plataforma"
            params={{ plataforma: "privacy" }}
            className="text-sm underline"
          >
            Ir para Privacy
          </Link>
        </Card>
      </AppShell>
    );
  }

  const label = LABELS[plataforma as Plataforma];

  const MESES = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  const mesesDisponiveis = useMemo(
    () =>
      Array.from(new Set((vendas.data ?? []).map((v) => v.data?.slice(0, 7)).filter(Boolean))).sort(
        (a, b) => (a < b ? 1 : -1),
      ),
    [vendas.data],
  );

  const tiposDisponiveis = useMemo(
    () =>
      Array.from(new Set((vendas.data ?? []).map((v) => v.tipo_entrada).filter(Boolean))).sort(),
    [vendas.data],
  );

  const vendasMes = useMemo(
    () => (vendas.data ?? []).filter((v) => mesFiltro === "todos" || v.data?.startsWith(mesFiltro)),
    [vendas.data, mesFiltro],
  );
  const vendasFiltradas = useMemo(
    () => vendasMes.filter((v) => tipoFiltro === "todos" || v.tipo_entrada === tipoFiltro),
    [vendasMes, tipoFiltro],
  );

  const totalVenda = useMemo(
    () => vendasFiltradas.reduce((a, v) => a + Number(v.valor_venda), 0),
    [vendasFiltradas],
  );
  const totalComissao = useMemo(
    () => vendasFiltradas.reduce((a, v) => a + Number(v.comissao), 0),
    [vendasFiltradas],
  );
  const totalVendaMes = useMemo(
    () => vendasMes.reduce((a, v) => a + Number(v.valor_venda), 0),
    [vendasMes],
  );

  const totaisPorCategoria = useMemo(
    () =>
      Array.from(
        vendasMes.reduce((map, v) => {
          const k = v.tipo_entrada || "Outro";
          const cur = map.get(k) ?? { valor: 0, comissao: 0, qtd: 0 };
          cur.valor += Number(v.valor_venda);
          cur.comissao += Number(v.comissao);
          cur.qtd += 1;
          map.set(k, cur);
          return map;
        }, new Map<string, { valor: number; comissao: number; qtd: number }>()),
      ).sort((a, b) => b[1].valor - a[1].valor),
    [vendasMes],
  );

  // The table used to render every row from vendasFiltradas straight into the
  // DOM — with a few thousand vendas that's a few thousand <tr> elements on
  // every keystroke/filter change. Page it client-side instead.
  const PAGE_SIZE = 100;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [mesFiltro, tipoFiltro]);
  const vendasVisiveis = useMemo(
    () => vendasFiltradas.slice(0, visibleCount),
    [vendasFiltradas, visibleCount],
  );

  return (
    <AppShell
      title={`Vendas — ${label}`}
      subtitle="Importe planilhas e acompanhe totais por plataforma."
    >
      {authReady && !userId && (
        <Card className="p-5 border-border">
          <p className="text-sm mb-3">Você precisa entrar para visualizar as vendas.</p>
          <Button onClick={() => navigate({ to: "/auth" })}>Entrar</Button>
        </Card>
      )}

      {userId && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 border-border shadow-[var(--shadow-soft)] md:col-span-2 flex flex-col justify-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">
                Sua comissão
              </div>
              <div className="font-display text-4xl md:text-5xl font-semibold mt-2">
                {brl(totalComissao)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {totalVenda > 0
                  ? `${((totalComissao / totalVenda) * 100).toFixed(1)}% do total`
                  : "—"}
              </div>
            </Card>
            <Card className="p-5 border-border shadow-[var(--shadow-soft)] flex flex-col justify-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">
                Total de vendas
              </div>
              <div className="font-display text-2xl md:text-3xl font-semibold mt-2">
                {brl(totalVenda)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {vendasFiltradas.length} lançamentos
              </div>
            </Card>
          </div>

          <Card className="p-5 border-border shadow-[var(--shadow-soft)] mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-semibold">Valor por categoria</h3>
              <span className="text-xs text-muted-foreground">
                {mesFiltro === "todos"
                  ? "Todos os meses"
                  : (() => {
                      const [y, mm] = mesFiltro.split("-");
                      return `${MESES[Number(mm) - 1]} / ${y}`;
                    })()}
              </span>
            </div>
            {totaisPorCategoria.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados no período.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {totaisPorCategoria.map(([tipo, t]) => {
                  const pct = totalVendaMes > 0 ? (t.valor / totalVendaMes) * 100 : 0;
                  return (
                    <div key={tipo} className="rounded-lg border border-border p-4 bg-card/40">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-medium truncate">{tipo}</div>
                        <span className="text-[10px] text-muted-foreground shrink-0">{t.qtd}x</span>
                      </div>
                      <div className="font-display text-xl font-semibold mt-2">
                        {brl(t.comissao)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Total {brl(t.valor)}
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {pct.toFixed(1)}% do mês
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Filtrar por mês
              </Label>
              <Select value={mesFiltro} onValueChange={setMesFiltro}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os meses</SelectItem>
                  {mesesDisponiveis.map((m) => {
                    const [y, mm] = m.split("-");
                    return (
                      <SelectItem key={m} value={m}>
                        {MESES[Number(mm) - 1]} / {y}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </Card>
            <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Filtrar por tipo de entrada
              </Label>
              <Select value={tipoFiltro} onValueChange={setTipoFiltro}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {tiposDisponiveis.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Card>
          </div>

          <Card className="p-5 border-border shadow-[var(--shadow-soft)] mt-4">
            <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
              <h3 className="font-display text-base font-semibold">Vendas — {label}</h3>
              <div className="flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setImporting(true);
                      importMutation.mutate(f);
                    }
                    e.target.value = "";
                  }}
                />
                <Button size="sm" variant="outline" asChild>
                  <a href="/templates/modelo-vendas-whitefairy.xlsx" download>
                    Baixar modelo
                  </a>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={importing}
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-1" />{" "}
                  {importing ? "Importando..." : "Importar planilha"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={clearMutation.isPending}
                  onClick={() => clearMutation.mutate()}
                >
                  <Eraser className="h-4 w-4 mr-1" />{" "}
                  {clearMutation.isPending ? "Limpando..." : "Limpar"}
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Hora</TableHead>
                    <TableHead className="text-right">Valor da venda</TableHead>
                    <TableHead className="text-right">Sua comissão</TableHead>
                    <TableHead>Tipo de entrada</TableHead>
                    <TableHead>Forma de pagamento</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendas.isLoading && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground text-sm">
                        Carregando...
                      </TableCell>
                    </TableRow>
                  )}
                  {vendas.data && vendasFiltradas.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground text-sm">
                        Sem vendas no período selecionado.
                      </TableCell>
                    </TableRow>
                  )}
                  {vendasVisiveis.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell>
                        {v.data ? v.data.slice(0, 10).split("-").reverse().join("-") : ""}
                      </TableCell>
                      <TableCell>{v.hora?.slice(0, 5) ?? ""}</TableCell>
                      <TableCell className="text-right">{brl(Number(v.valor_venda))}</TableCell>
                      <TableCell className="text-right">{brl(Number(v.comissao))}</TableCell>
                      <TableCell>{v.tipo_entrada}</TableCell>
                      <TableCell>{v.forma_pagamento}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => delMutation.mutate(v.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {vendasFiltradas.length > vendasVisiveis.length && (
                <div className="flex justify-center p-4">
                  <Button
                    variant="outline"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Carregar mais ({vendasFiltradas.length - vendasVisiveis.length} restantes)
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </AppShell>
  );
}
