import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PLATAFORMA_LABELS, type PlataformaSlug } from "@/lib/use-financials";

type Row = {
  plataforma: PlataformaSlug;
  hora: string;
  comissao: number;
  tipo_entrada: string | null;
};

const ORIGEM_COLORS: Record<string, string> = {
  "Privacy VIP": "#f59e0b",
  "Privacy Free": "#22c55e",
  OnlyFans: "#a855f7",
  "OnlyFans Free": "#ec4899",
  CloseFans: "#06b6d4",
  "CloseFans Telegram": "#0ea5e9",
  FatalFans: "#ef4444",
  "Telegram Vibx": "#3b82f6",
};

const TIPO_COLORS: Record<string, string> = {
  Assinaturas: "#3b82f6",
  "Conteúdo Avulso": "#64748b",
  Chat: "#f97316",
  Postagens: "#22c55e",
  Mimos: "#a855f7",
  Videochamada: "#ec4899",
  Outros: "#94a3b8",
};

function normalizeTipo(t: string | null): string {
  const s = (t ?? "Outros").trim().toLowerCase();
  if (s.startsWith("assinatura")) return "Assinaturas";
  if (
    s.includes("conteúdo") ||
    s.includes("conteudo") ||
    s.includes("avulso") ||
    s.includes("pack")
  )
    return "Conteúdo Avulso";
  if (s.includes("chat") || s.includes("presente") || s.includes("pedido")) return "Chat";
  if (s.startsWith("postagem") || s.includes("post")) return "Postagens";
  if (s.startsWith("mimo")) return "Mimos";
  if (s.includes("videochamada") || s.includes("vídeochamada")) return "Videochamada";
  return "Outros";
}

export function useReceitasBreakdown() {
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setUserId(s?.user?.id ?? null),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const q = useQuery({
    queryKey: ["receitas-breakdown", userId],
    enabled: !!userId,
    // This aggregates the whole sales history, so it's inherently a heavier
    // query — cache it longer instead of refetching on every remount.
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    queryFn: async (): Promise<Row[]> => {
      const pageSize = 1000;
      const select = "plataforma,hora,comissao,tipo_entrada";

      // First page tells us the total count; remaining pages run in parallel
      // instead of awaiting one page at a time (was the main slowdown here).
      const first = await supabase
        .from("plataforma_vendas")
        .select(select, { count: "exact" })
        .range(0, pageSize - 1);
      if (first.error) throw first.error;

      const total = first.count ?? first.data?.length ?? 0;
      const out: Row[] = [...((first.data ?? []) as Row[])];

      if (total > pageSize) {
        const pages: Promise<Row[]>[] = [];
        for (let from = pageSize; from < total; from += pageSize) {
          pages.push(
            (async () => {
              const { data, error } = await supabase
                .from("plataforma_vendas")
                .select(select)
                .range(from, from + pageSize - 1);
              if (error) throw error;
              return (data ?? []) as Row[];
            })(),
          );
        }
        const rest = await Promise.all(pages);
        for (const chunk of rest) out.push(...chunk);
      }

      return out;
    },
  });

  const rows = q.data ?? [];

  // Por origem (plataforma)
  const { porOrigem, porTipoConteudo, faturadoPorHora, totalLiquido } = useMemo(() => {
    const origemMap = new Map<string, number>();
    const tipoMap = new Map<string, number>();
    const horaMap = new Map<string, number>();
    let total = 0;

    for (const r of rows) {
      const com = Number(r.comissao || 0);
      total += com;

      const name = PLATAFORMA_LABELS[r.plataforma] ?? r.plataforma;
      origemMap.set(name, (origemMap.get(name) ?? 0) + com);

      const t = normalizeTipo(r.tipo_entrada);
      tipoMap.set(t, (tipoMap.get(t) ?? 0) + com);

      const hh = (r.hora ?? "00:00:00").slice(0, 2);
      horaMap.set(hh, (horaMap.get(hh) ?? 0) + com);
    }

    const porOrigem = Array.from(origemMap.entries())
      .map(([name, value]) => ({ name, value, color: ORIGEM_COLORS[name] ?? "#94a3b8" }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    const porTipoConteudo = Array.from(tipoMap.entries())
      .map(([name, value]) => ({ name, value, color: TIPO_COLORS[name] ?? "#94a3b8" }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    const faturadoPorHora = Array.from({ length: 24 }, (_, i) => {
      const hh = String(i).padStart(2, "0");
      return { h: `${hh}h`, v: Math.round((horaMap.get(hh) ?? 0) * 100) / 100 };
    })
      .filter((d) => d.v > 0)
      .sort((a, b) => b.v - a.v);

    return { porOrigem, porTipoConteudo, faturadoPorHora, totalLiquido: total };
  }, [rows]);

  return {
    loading: q.isLoading,
    porOrigem,
    porTipoConteudo,
    faturadoPorHora,
    totalLiquido,
    totalLancamentos: rows.length,
  };
}
