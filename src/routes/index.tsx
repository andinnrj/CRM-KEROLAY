import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { KpiCard } from "@/components/kpi-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingUp, Receipt, Sparkles, Download, ChevronRight } from "lucide-react";
import {
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
  Bar,
  BarChart,
  LabelList,
} from "recharts";
import { brl } from "@/lib/mock-data";
import { useFinancials } from "@/lib/use-financials";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Agência OFP" },
      {
        name: "description",
        content: "Visão consolidada de receitas, gastos, plataformas e equipe.",
      },
    ],
  }),
  component: Dashboard,
});

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "#10b981",
  "var(--muted-foreground)",
];

function Dashboard() {
  const fin = useFinancials();

  function exportDashboardCSV() {
    const rows = [
      ["Indicador", "Valor"],
      ["Receita do mês", String(fin.receitaMes)],
      ["Lucro líquido", String(fin.lucroLiquido)],
      ["Gastos do mês", String(fin.gastosMes)],
      ["Assinaturas (mensal)", String(fin.assinaturasMensal)],
      [],
      ["Mês", "Receita (comissões)"],
      ...fin.comparativoPeriodos.map((p) => [p.mes, String(p.valor)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Dashboard exportado em CSV");
  }

  const deltaReceita = fin.receitaMesAnt
    ? ((fin.receitaMes - fin.receitaMesAnt) / fin.receitaMesAnt) * 100
    : 0;
  const deltaLucro = fin.lucroLiquidoAnt
    ? ((fin.lucroLiquido - fin.lucroLiquidoAnt) / fin.lucroLiquidoAnt) * 100
    : 0;
  const deltaGastos = fin.gastosMesAnt
    ? ((fin.gastosMes - fin.gastosMesAnt) / fin.gastosMesAnt) * 100
    : 0;

  return (
    <AppShell
      title="Bom dia, Agência OFP"
      subtitle={`Aqui está o resumo da operação em ${fin.currentMonthLabel}.`}
      actions={
        <>
          <Button variant="outline" className="gap-2" onClick={exportDashboardCSV}>
            <Download className="h-4 w-4" /> Exportar
          </Button>
          <Button
            className="gap-2"
            onClick={() =>
              toast.info("Insight do dia em breve", {
                description:
                  "A geração automática de insights será liberada na próxima atualização.",
              })
            }
          >
            <Sparkles className="h-4 w-4" /> Insight do dia
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard
          label="Receita do mês"
          value={brl(fin.receitaMes)}
          delta={Number(deltaReceita.toFixed(1))}
          icon={Wallet}
          accent
        />
        <KpiCard
          label="Lucro líquido"
          value={brl(fin.lucroLiquido)}
          delta={Number(deltaLucro.toFixed(1))}
          icon={TrendingUp}
        />
        <KpiCard
          label="Gastos do mês"
          value={brl(fin.gastosMes + fin.assinaturasMensal)}
          delta={Number(deltaGastos.toFixed(1))}
          icon={Receipt}
        />
      </div>

      <Card className="overflow-hidden border-border shadow-[var(--shadow-soft)] bg-card text-card-foreground">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold">Comparativo de Períodos</h3>
            <p className="text-xs text-muted-foreground">Soma de comissões por mês</p>
          </div>
          <Badge
            variant="outline"
            className="border-border text-muted-foreground text-xs bg-transparent"
          >
            3m ▾
          </Badge>
        </div>
        <div className="pb-2">
          {fin.comparativoPeriodos.map((p, i) => {
            const isFirst = i === 0;
            return (
              <div key={p.mes}>
                <div className="flex items-center justify-between px-5 py-3.5 cursor-pointer hover:bg-muted/60 transition">
                  <span
                    className={`text-sm ${isFirst ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                  >
                    {p.mes}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm tabular-nums ${isFirst ? "font-semibold text-foreground" : "text-foreground/80"}`}
                    >
                      {brl(p.valor)}
                    </span>
                    {p.delta !== null && (
                      <span
                        className={`text-xs font-medium ${p.delta >= 0 ? "text-[color:var(--color-success)]" : "text-destructive"}`}
                      >
                        {p.delta >= 0 ? "+" : ""}
                        {p.delta}%
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                {isFirst && <div className="h-1 bg-primary rounded-full mx-5" />}
                {i < fin.comparativoPeriodos.length - 1 && <div className="h-px bg-border mx-5" />}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Receita por Mês</h3>
            <p className="text-xs text-muted-foreground">Composição por plataforma · comissões</p>
          </div>
        </div>
        <div className="h-80 mt-4">
          <ResponsiveContainer>
            <BarChart
              data={fin.receitaPorMesCategoria}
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
              {fin.platformLabels.map((label, i, arr) => (
                <Bar
                  key={label}
                  dataKey={label}
                  stackId="a"
                  fill={COLORS[i % COLORS.length]}
                  radius={i === arr.length - 1 ? [6, 6, 0, 0] : 0}
                >
                  {i === arr.length - 1 && (
                    <LabelList
                      dataKey="total"
                      position="top"
                      formatter={(v: number) => brl(v)}
                      style={{ fill: "var(--foreground)", fontSize: 16, fontWeight: 700 }}
                    />
                  )}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <h3 className="font-display text-lg font-semibold">Receita por plataforma</h3>
        <p className="text-xs text-muted-foreground">Comissões do mês — {fin.currentMonthLabel}</p>
        <div className="h-72 mt-4">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={fin.receitaPorPlataforma}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {fin.receitaPorPlataforma.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>

              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {fin.receitaPorPlataforma.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-6">
            Sem vendas registradas no mês atual.
          </div>
        )}
      </Card>
    </AppShell>
  );
}
