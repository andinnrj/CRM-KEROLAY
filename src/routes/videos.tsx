import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { KpiCard } from "@/components/kpi-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Film, DollarSign, TrendingUp, Target, Crown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Cell } from "recharts";
import { videos, brl, num } from "@/lib/mock-data";

export const Route = createFileRoute("/videos")({
  head: () => ({ meta: [{ title: "Vídeos que vendem — Agência OFP" }] }),
  component: VideosPage,
});

const RANGES = [
  { id: "7", label: "7 dias", days: 7 },
  { id: "30", label: "30 dias", days: 30 },
  { id: "90", label: "90 dias", days: 90 },
  { id: "365", label: "Ano", days: 365 },
];

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function groupSum<T>(rows: T[], keyFn: (r: T) => string, valFn: (r: T) => number) {
  const map = new Map<string, number>();
  rows.forEach((r) => map.set(keyFn(r), (map.get(keyFn(r)) ?? 0) + valFn(r)));
  return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

function VideosPage() {
  const [rangeId, setRangeId] = useState("30");
  const range = RANGES.find((r) => r.id === rangeId)!;

  const filtered = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range.days);
    return videos.filter((v) => new Date(v.data) >= cutoff);
  }, [range.days]);

  const list = filtered.length ? filtered : videos;

  const totalReceita = list.reduce((a, v) => a + v.receita, 0);
  const totalCompras = list.reduce((a, v) => a + v.compras, 0);
  const ticket = totalCompras ? totalReceita / totalCompras : 0;
  const convMedia = list.length ? list.reduce((a, v) => a + v.conversao, 0) / list.length : 0;

  const top10 = [...list].sort((a, b) => b.receita - a.receita).slice(0, 10);
  const topCategorias = groupSum(
    list,
    (r) => r.categoria,
    (r) => r.receita,
  ).slice(0, 6);
  const topTemas = groupSum(
    list,
    (r) => r.tema,
    (r) => r.receita,
  ).slice(0, 6);
  const topCenarios = groupSum(
    list,
    (r) => r.cenario,
    (r) => r.receita,
  ).slice(0, 6);
  const topOutfits = groupSum(
    list,
    (r) => r.outfit,
    (r) => r.receita,
  ).slice(0, 6);
  const topEditores = groupSum(
    list,
    (r) => r.editor,
    (r) => r.receita,
  ).slice(0, 6);
  const topDuracoes = groupSum(
    list,
    (r) => {
      const [m] = r.duracao.split(":").map(Number);
      if (m < 6) return "< 6 min";
      if (m < 9) return "6–9 min";
      if (m < 12) return "9–12 min";
      return "12+ min";
    },
    (r) => r.receita,
  );

  const campeao = top10[0];

  return (
    <AppShell
      title="Vídeos que mais vendem"
      subtitle="Inteligência de conteúdo · cada vídeo monitorado por receita, conversão e ROI"
      actions={
        <Tabs value={rangeId} onValueChange={setRangeId}>
          <TabsList>
            {RANGES.map((r) => (
              <TabsTrigger key={r.id} value={r.id}>
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Receita do período" value={brl(totalReceita)} icon={DollarSign} accent />
        <KpiCard label="Compras" value={num(totalCompras)} icon={TrendingUp} />
        <KpiCard label="Ticket médio" value={brl(ticket)} icon={Target} />
        <KpiCard label="Conversão média" value={`${convMedia.toFixed(1)}%`} icon={Film} />
      </div>

      {campeao && (
        <Card className="p-5 border-border shadow-[var(--shadow-soft)] bg-[var(--gradient-warm)] text-primary-foreground">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 grid place-items-center rounded-xl bg-white/20">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider opacity-80">
                  Vídeo campeão do período
                </div>
                <div className="font-display text-xl font-semibold">{campeao.nome}</div>
                <div className="text-xs opacity-80">
                  {campeao.id} · {campeao.categoria} · {campeao.plataforma} · {campeao.duracao}
                </div>
              </div>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <div className="opacity-80 text-xs">Receita</div>
                <div className="font-semibold">{brl(campeao.receita)}</div>
              </div>
              <div>
                <div className="opacity-80 text-xs">Compras</div>
                <div className="font-semibold">{num(campeao.compras)}</div>
              </div>
              <div>
                <div className="opacity-80 text-xs">Conversão</div>
                <div className="font-semibold">{campeao.conversao}%</div>
              </div>
              <div>
                <div className="opacity-80 text-xs">ROI</div>
                <div className="font-semibold">{campeao.roi}x</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display text-lg font-semibold">Top 10 vídeos por receita</h3>
            <p className="text-xs text-muted-foreground">{range.label}</p>
          </div>
          <Badge variant="outline" className="border-border">
            {list.length} vídeos analisados
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2 pr-3 font-medium">#</th>
                <th className="py-2 pr-3 font-medium">Vídeo</th>
                <th className="py-2 pr-3 font-medium">Plataforma</th>
                <th className="py-2 pr-3 font-medium">Tema / cenário</th>
                <th className="py-2 pr-3 font-medium">Editor</th>
                <th className="py-2 pr-3 font-medium text-right">Compras</th>
                <th className="py-2 pr-3 font-medium text-right">Receita</th>
                <th className="py-2 pr-3 font-medium text-right">Conv.</th>
                <th className="py-2 font-medium text-right">ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {top10.map((v, i) => (
                <tr key={v.id}>
                  <td className="py-3 pr-3 text-muted-foreground tabular-nums">{i + 1}</td>
                  <td className="py-3 pr-3">
                    <div className="font-medium">{v.nome}</div>
                    <div className="text-xs text-muted-foreground">
                      {v.id} · {v.duracao} · {v.outfit}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge variant="outline" className="border-border">
                      {v.plataforma}
                    </Badge>
                  </td>
                  <td className="py-3 pr-3 text-muted-foreground">
                    {v.tema} / {v.cenario}
                  </td>
                  <td className="py-3 pr-3">{v.editor}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{num(v.compras)}</td>
                  <td className="py-3 pr-3 text-right tabular-nums font-medium">
                    {brl(v.receita)}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{v.conversao}%</td>
                  <td className="py-3 text-right tabular-nums">{v.roi}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: "Top categorias", data: topCategorias },
          { title: "Top temas", data: topTemas },
          { title: "Top cenários", data: topCenarios },
          { title: "Top outfits", data: topOutfits },
          { title: "Top editores", data: topEditores },
          { title: "Top durações", data: topDuracoes },
        ].map((block) => (
          <Card key={block.title} className="p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-base font-semibold mb-3">{block.title}</h3>
            <div className="h-44">
              <ResponsiveContainer>
                <BarChart
                  data={block.data}
                  layout="vertical"
                  margin={{ left: 4, right: 8, top: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={84}
                  />

                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {block.data.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
