import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Plus, Search, Download, TrendingDown, TrendingUp } from "lucide-react";
import { gastos as seed, brl, categoriasGastos, gastosPorMesCategoria } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LabelList,
  CartesianGrid,
  Legend,
} from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/gastos")({
  head: () => ({ meta: [{ title: "Gastos — Agência OFP" }] }),
  component: Gastos,
});

const CAT_COLORS = [
  "#f97316",
  "#3b82f6",
  "#22c55e",
  "#a855f7",
  "#ec4899",
  "#f59e0b",
  "#06b6d4",
  "#ef4444",
  "#64748b",
  "#14b8a6",
  "#eab308",
  "#84cc16",
  "#8b5cf6",
  "#94a3b8",
];

function ymd(d: string) {
  return new Date(d);
}
function monthKey(d: string) {
  return d.slice(0, 7);
}

function Gastos() {
  const { items: gastos, add } = useEntityList("gastos", seed);
  const [month, setMonth] = useState<string>("2026-06");
  const [cat, setCat] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [q, setQ] = useState("");

  const months = useMemo(() => {
    const arr = Array.from(new Set(gastos.map((g) => monthKey(g.data))));
    if (arr.length === 0) arr.push("2026-06");
    return arr.sort().reverse();
  }, [gastos]);

  const filtered = useMemo(
    () =>
      gastos.filter((g) => {
        if (monthKey(g.data) !== month) return false;
        if (cat !== "all" && g.categoria !== cat) return false;
        if (status !== "all" && g.status !== status) return false;
        if (
          q &&
          !`${g.descricao} ${g.responsavel} ${g.categoria}`.toLowerCase().includes(q.toLowerCase())
        )
          return false;
        return true;
      }),
    [month, cat, status, q, gastos],
  );

  const total = filtered.reduce((s, g) => s + g.valor, 0);

  const porCategoria = useMemo(() => {
    const m = new Map<string, number>();
    filtered.forEach((g) => m.set(g.categoria, (m.get(g.categoria) || 0) + g.valor));
    return Array.from(m, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filtered]);

  const evolucao = useMemo(() => {
    const m = new Map<string, number>();
    gastos.forEach((g) => m.set(monthKey(g.data), (m.get(monthKey(g.data)) || 0) + g.valor));
    return Array.from(m, ([mes, valor]) => ({ mes, valor })).sort((a, b) =>
      a.mes.localeCompare(b.mes),
    );
  }, [gastos]);

  const stacked = useMemo(() => {
    const monthsSet = new Set<string>();
    gastos.forEach((g) => monthsSet.add(monthKey(g.data)));
    const months = Array.from(monthsSet).sort();
    const MES_PT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
    return months.map((mk) => {
      const [y, mm] = mk.split("-");
      const row: Record<string, string | number> = { mes: `${MES_PT[Number(mm) - 1]}/${y.slice(2)}` };
      let total = 0;
      categoriasGastos.forEach((c) => (row[c] = 0));
      gastos
        .filter((g) => monthKey(g.data) === mk)
        .forEach((g) => {
          row[g.categoria] = (Number(row[g.categoria]) || 0) + g.valor;
          total += g.valor;
        });
      row.total = total;
      return row;
    });
  }, [gastos]);

  const prev = evolucao[evolucao.length - 2]?.valor ?? 0;
  const cur = evolucao[evolucao.length - 1]?.valor ?? 0;
  const deltaMoM = prev ? ((cur - prev) / prev) * 100 : 0;

  return (
    <AppShell
      title="Gastos"
      subtitle="Saídas, comprovantes e responsáveis."
      actions={
        <>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              if (filtered.length === 0) {
                toast.warning("Nada para exportar nesse filtro");
                return;
              }
              const header = [
                "Data",
                "Categoria",
                "Descrição",
                "Valor",
                "Forma",
                "Responsável",
                "Status",
              ];
              const rows = filtered.map((g) => [
                g.data,
                g.categoria,
                `"${g.descricao.replace(/"/g, '""')}"`,
                g.valor,
                g.forma,
                g.responsavel,
                g.status,
              ]);
              const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `gastos-${month}.csv`;
              a.click();
              URL.revokeObjectURL(url);
              toast.success(`Exportados ${filtered.length} gastos de ${month}`);
            }}
          >
            <Download className="h-4 w-4" /> Exportar
          </Button>
          <EntityFormDialog
            title="Novo gasto"
            trigger={
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Novo gasto
              </Button>
            }
            fields={[
              { name: "data", label: "Data", type: "date", required: true },
              {
                name: "categoria",
                label: "Categoria",
                type: "select",
                options: [...categoriasGastos],
                required: true,
              },
              { name: "descricao", label: "Descrição", type: "text", required: true },
              { name: "valor", label: "Valor (R$)", type: "number", required: true },
              {
                name: "forma",
                label: "Forma de pagamento",
                type: "select",
                options: ["Pix", "Cartão", "Transferência", "Boleto", "Dinheiro"],
              },
              { name: "responsavel", label: "Responsável", type: "text" },
              {
                name: "status",
                label: "Status",
                type: "select",
                options: ["Pago", "Pendente"],
                defaultValue: "Pago",
              },
            ]}
            onSubmit={(v) =>
              add({
                data: String(v.data),
                categoria: String(v.categoria),
                descricao: String(v.descricao),
                valor: Number(v.valor),
                forma: String(v.forma || "Pix"),
                responsavel: String(v.responsavel || ""),
                status: String(v.status || "Pago"),
              })
            }
          />
        </>
      }
    >
      {/* Filtros */}
      <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Mês / Ano
            </div>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {new Date(m + "-02").toLocaleDateString("pt-BR", {
                      month: "long",
                      year: "numeric",
                    })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Categoria
            </div>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas categorias</SelectItem>
                {categoriasGastos.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Status</div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="Pago">Pago</SelectItem>
                <SelectItem value="Pendente">Pendente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1 min-w-[200px]">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Buscar</div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Descrição, responsável…"
                className="pl-8"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Total no período
          </div>
          <div className="font-display text-2xl font-semibold mt-2">{brl(total)}</div>
          <div
            className={`text-xs mt-1 flex items-center gap-1 ${deltaMoM > 0 ? "text-red-500" : "text-emerald-600"}`}
          >
            {deltaMoM > 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {deltaMoM >= 0 ? "+" : ""}
            {deltaMoM.toFixed(1)}% vs. mês anterior
          </div>
        </Card>
      </div>

      {/* Resumo do mês */}
      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Total em gastos
            </div>
            <div className="font-display text-3xl font-bold mt-1">{brl(total)}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              {filtered.length} lançamentos
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {new Date(month + "-02").toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          {porCategoria.map((c, i) => {
            const pct = total ? (c.value / total) * 100 : 0;
            return (
              <div key={c.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: CAT_COLORS[i % CAT_COLORS.length] }}
                    />
                    {c.name}
                  </span>
                  <span className="font-medium">
                    {brl(c.value)}{" "}
                    <span className="text-muted-foreground text-xs">({pct.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: CAT_COLORS[i % CAT_COLORS.length] }}
                  />
                </div>
              </div>
            );
          })}
          {porCategoria.length === 0 && (
            <div className="text-xs text-muted-foreground">Sem lançamentos no período.</div>
          )}
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 border-border shadow-[var(--shadow-soft)] lg:col-span-2">
          <div className="flex items-baseline justify-between mb-3">
            <div className="font-display text-lg font-semibold">Gastos por mês</div>
            <div className="text-xs text-muted-foreground">últimos {evolucao.length} meses</div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer>
              <BarChart data={evolucao} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="mes"
                  tickFormatter={(m) =>
                    new Date(m + "-02").toLocaleDateString("pt-BR", { month: "short" })
                  }
                  stroke="currentColor"
                  className="text-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="currentColor"
                  className="text-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => brl(v)}
                  width={70}
                />

                <Bar dataKey="valor" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={36}>
                  <LabelList
                    dataKey="valor"
                    position="top"
                    formatter={(v: number) => brl(v)}
                    className="fill-foreground"
                    fontSize={11}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
          <div className="font-display text-lg font-semibold mb-3">Por categoria</div>
          <div className="h-[220px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={porCategoria}
                  dataKey="value"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  stroke="none"
                >
                  {porCategoria.map((_, i) => (
                    <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-1.5 max-h-[140px] overflow-auto pr-1">
            {porCategoria.map((c, i) => {
              const p = total ? (c.value / total) * 100 : 0;
              return (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: CAT_COLORS[i % CAT_COLORS.length] }}
                    />
                    <span className="text-foreground/80">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums">{brl(c.value)}</span>
                    <span className="text-muted-foreground w-9 text-right">{p.toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
            {porCategoria.length === 0 && (
              <div className="text-xs text-muted-foreground">Sem dados no filtro.</div>
            )}
          </div>
        </Card>
      </div>

      {/* Gráfico empilhado */}
      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Gastos por Mês</h3>
            <p className="text-xs text-muted-foreground">Composição por categoria</p>
          </div>
        </div>
        <div className="h-80 mt-4">
          <ResponsiveContainer>
            <BarChart
              data={stacked}
              margin={{ top: 20, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="mes"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
              />

              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                iconType="circle"
                iconSize={8}
              />
              {categoriasGastos.map((cat, i) => (
                <Bar
                  key={cat}
                  dataKey={cat}
                  stackId="a"
                  fill={CAT_COLORS[i % CAT_COLORS.length]}
                  radius={i === categoriasGastos.length - 1 ? [6, 6, 0, 0] : 0}
                >
                  {i === categoriasGastos.length - 1 && (
                    <LabelList
                      dataKey="total"
                      position="top"
                      formatter={(v: number) => brl(v)}
                      style={{ fill: "var(--foreground)", fontSize: 11, fontWeight: 600 }}
                    />
                  )}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tabela */}
      <Card className="border-border shadow-[var(--shadow-soft)] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Data</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Forma</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">
                  Nenhum gasto para os filtros selecionados.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="text-sm">{ymd(g.data).toLocaleDateString("pt-BR")}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="border-border">
                    {g.categoria}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{g.descricao}</TableCell>
                <TableCell className="text-right font-medium">{brl(g.valor)}</TableCell>
                <TableCell className="text-sm">{g.forma}</TableCell>
                <TableCell className="text-sm">{g.responsavel}</TableCell>
                <TableCell>
                  <Badge
                    className={
                      g.status === "Pago"
                        ? "bg-[color:var(--color-success)] text-[color:var(--color-success-foreground)]"
                        : "bg-[color:var(--color-warning)] text-[color:var(--color-warning-foreground)]"
                    }
                  >
                    {g.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
