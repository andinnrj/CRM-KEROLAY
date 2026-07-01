import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { comparativoVideos, comparativoRedes, evolucao12Meses, brl, num } from "@/lib/mock-data";
import { useFinancials } from "@/lib/use-financials";

export const Route = createFileRoute("/comparativo")({
  head: () => ({ meta: [{ title: "Comparativo mensal — Agência OFP" }] }),
  component: ComparativoPage,
});

function variation(prev: number, curr: number) {
  if (!prev) return 0;
  return ((curr - prev) / prev) * 100;
}

function VarBadge({ pct }: { pct: number }) {
  const up = pct >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${up ? "text-[color:var(--color-success)]" : "text-destructive"}`}
    >
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {pct >= 0 ? "+" : ""}
      {pct.toFixed(1)}%
    </span>
  );
}

function CompareTable({
  title,
  subtitle,
  rows,
  format,
  anteriorLabel,
  atualLabel,
}: {
  title: string;
  subtitle?: string;
  rows: { indicador: string; anterior: number; atual: number }[];
  format: (n: number) => string;
  anteriorLabel: string;
  atualLabel: string;
}) {
  return (
    <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
      <div className="mb-3">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground border-b border-border">
            <th className="py-2 font-medium">Indicador</th>
            <th className="py-2 font-medium text-right">{anteriorLabel}</th>
            <th className="py-2 font-medium text-right">{atualLabel}</th>
            <th className="py-2 font-medium text-right">Variação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.indicador}>
              <td className="py-3 font-medium">{r.indicador}</td>
              <td className="py-3 text-right tabular-nums text-muted-foreground">
                {format(r.anterior)}
              </td>
              <td className="py-3 text-right tabular-nums">{format(r.atual)}</td>
              <td className="py-3 text-right">
                <VarBadge pct={variation(r.anterior, r.atual)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ComparativoPage() {
  const fin = useFinancials();
  const finFormat = (n: number) => (n < 100 ? `${n.toFixed(1)}` : brl(n));
  const financeiroRows = [
    { indicador: "Receita (comissões)", anterior: fin.receitaMesAnt, atual: fin.receitaMes },
    { indicador: "Lucro líquido", anterior: fin.lucroLiquidoAnt, atual: fin.lucroLiquido },
    {
      indicador: "Gastos",
      anterior: fin.gastosMesAnt + fin.assinaturasMensal,
      atual: fin.gastosMes + fin.assinaturasMensal,
    },
    {
      indicador: "Margem (%)",
      anterior: fin.receitaMesAnt ? (fin.lucroLiquidoAnt / fin.receitaMesAnt) * 100 : 0,
      atual: fin.receitaMes ? (fin.lucroLiquido / fin.receitaMes) * 100 : 0,
    },
  ];
  const comparativoPlataformas = fin.comparativoPlataformas;

  return (
    <AppShell
      title="Comparativo mensal"
      subtitle={`${fin.prevMonthLabel} × ${fin.currentMonthLabel} · variações automáticas`}
      actions={
        <Badge variant="outline" className="border-border">
          Atualizado hoje
        </Badge>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CompareTable
          title="Financeiro"
          subtitle="Receita, lucro, margem"
          rows={financeiroRows}
          format={finFormat}
          anteriorLabel={fin.prevMonthLabel}
          atualLabel={fin.currentMonthLabel}
        />
        <CompareTable
          title="Vídeos"
          subtitle="Produção e desempenho"
          rows={comparativoVideos.rows}
          format={(n) => (n < 1000 ? num(n) : brl(n))}
          anteriorLabel={fin.prevMonthLabel}
          atualLabel={fin.currentMonthLabel}
        />
      </div>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <h3 className="font-display text-lg font-semibold mb-3">
          Plataformas · {fin.prevMonthLabel} × {fin.currentMonthLabel}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2 pr-3 font-medium">Plataforma</th>
                <th className="py-2 pr-3 font-medium text-right">Comissões {fin.prevMonthLabel}</th>
                <th className="py-2 pr-3 font-medium text-right">
                  Comissões {fin.currentMonthLabel}
                </th>
                <th className="py-2 font-medium text-right">Variação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {comparativoPlataformas.map((p) => (
                <tr key={p.plataforma}>
                  <td className="py-3 pr-3 font-medium">{p.plataforma}</td>
                  <td className="py-3 pr-3 text-right tabular-nums text-muted-foreground">
                    {brl(p.receitaAnt)}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{brl(p.receitaAtual)}</td>
                  <td className="py-3 text-right">
                    <VarBadge pct={variation(p.receitaAnt, p.receitaAtual)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <h3 className="font-display text-lg font-semibold mb-3">
          Redes sociais · {fin.prevMonthLabel} × {fin.currentMonthLabel}
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2 pr-3 font-medium">Rede</th>
                <th className="py-2 pr-3 font-medium text-right">Seguidores ganhos</th>
                <th className="py-2 pr-3 font-medium text-right">Alcance</th>
                <th className="py-2 pr-3 font-medium text-right">Cliques</th>
                <th className="py-2 pr-3 font-medium text-right">Conversão</th>
                <th className="py-2 pr-3 font-medium text-right">Receita atribuída</th>
                <th className="py-2 font-medium text-right">Δ Receita</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {comparativoRedes.map((r) => (
                <tr key={r.rede}>
                  <td className="py-3 pr-3 font-medium">{r.rede}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {num(r.segAtual - r.segAnt)}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{num(r.alcanceAtual)}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{num(r.cliquesAtual)}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{r.convAtual}%</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{brl(r.receitaAtual)}</td>
                  <td className="py-3 text-right">
                    <VarBadge pct={variation(r.receitaAnt, r.receitaAtual)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
          <h3 className="font-display text-lg font-semibold">Evolução de receita · 12 meses</h3>
          <div className="h-72 mt-4">
            <ResponsiveContainer>
              <AreaChart data={evolucao12Meses} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRev12" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                />

                <Area
                  type="monotone"
                  dataKey="receita"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  fill="url(#gRev12)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
          <h3 className="font-display text-lg font-semibold">Evolução de assinantes · 12 meses</h3>
          <div className="h-72 mt-4">
            <ResponsiveContainer>
              <LineChart data={evolucao12Meses} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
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
                />

                <Line
                  type="monotone"
                  dataKey="assinantes"
                  stroke="var(--chart-2)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <h3 className="font-display text-lg font-semibold mb-3">Variação por plataforma</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart
              data={comparativoPlataformas.map((p) => ({
                name: p.plataforma,
                anterior: p.receitaAnt,
                atual: p.receitaAtual,
              }))}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="name"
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
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />

              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="anterior" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="atual" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </AppShell>
  );
}
