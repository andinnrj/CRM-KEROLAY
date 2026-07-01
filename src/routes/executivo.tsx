import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { KpiCard } from "@/components/kpi-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  Receipt,
  Crown,
  Film,
  Users,
  Globe2,
  ArrowRight,
  Activity,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import {
  kpis,
  receitaPorPlataforma,
  receitaMensal,
  videos,
  evolucao12Meses,
  comparativoPlataformas,
  comparativoRedes,
  trafegoOrigens,
  brl,
  num,
} from "@/lib/mock-data";

export const Route = createFileRoute("/executivo")({
  head: () => ({ meta: [{ title: "Dashboard executivo — Agência OFP" }] }),
  component: ExecutivoPage,
});

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "#a3a3a3",
];

function ExecutivoPage() {
  const campeao = [...videos].sort((a, b) => b.receita - a.receita)[0];
  const categoriaTop = (() => {
    const map = new Map<string, number>();
    videos.forEach((v) => map.set(v.categoria, (map.get(v.categoria) ?? 0) + v.receita));
    return Array.from(map).sort((a, b) => b[1] - a[1])[0];
  })();
  const temaTop = (() => {
    const map = new Map<string, number>();
    videos.forEach((v) => map.set(v.tema, (map.get(v.tema) ?? 0) + v.receita));
    return Array.from(map).sort((a, b) => b[1] - a[1])[0];
  })();
  const receitaPorVideo = videos.reduce((a, v) => a + v.receita, 0) / videos.length;
  const convMedia = videos.reduce((a, v) => a + v.conversao, 0) / videos.length;

  const totalReceitaTrafego = trafegoOrigens.reduce((a, o) => a + o.receita, 0);
  const totalCliques = trafegoOrigens.reduce((a, o) => a + o.cliques, 0);
  const totalConv = trafegoOrigens.reduce((a, o) => a + o.conversoes, 0);
  const origemTop = [...trafegoOrigens].sort((a, b) => b.receita - a.receita)[0];

  const receitaHoje = 9840;
  const receitaAnual = evolucao12Meses.reduce((a, m) => a + m.receita, 0);

  const colaboradores = [
    { nome: "Bianca", entregues: 28, pendentes: 3, comissao: 1820, produtividade: 94 },
    { nome: "Leonel", entregues: 19, pendentes: 4, comissao: 1240, produtividade: 86 },
    { nome: "Mateus", entregues: 14, pendentes: 2, comissao: 980, produtividade: 91 },
    { nome: "Bruno", entregues: 22, pendentes: 1, comissao: 1640, produtividade: 96 },
    { nome: "Kleber", entregues: 16, pendentes: 5, comissao: 1100, produtividade: 78 },
  ];

  return (
    <AppShell
      title="Dashboard executivo"
      subtitle="Visão consolidada · finanças, conteúdo, redes, site e equipe"
      actions={
        <Badge variant="outline" className="border-border">
          Junho · 2026
        </Badge>
      }
    >
      {/* FINANCEIRO */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Financeiro
          </h2>
          <Link to="/receitas">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiCard label="Receita hoje" value={brl(receitaHoje)} icon={DollarSign} />
          <KpiCard label="Receita do mês" value={brl(kpis.receitaMes)} icon={Wallet} accent />
          <KpiCard label="Receita anual" value={brl(receitaAnual)} icon={TrendingUp} />
          <KpiCard label="Lucro" value={brl(kpis.lucroLiquido)} icon={DollarSign} />
          <KpiCard label="Gastos" value={brl(kpis.gastosMes)} icon={Receipt} />
          <KpiCard label="Ticket médio" value={brl(45)} icon={Activity} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          <Card className="lg:col-span-2 p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-lg font-semibold">Receita × Gastos</h3>
            <div className="h-64 mt-4">
              <ResponsiveContainer>
                <AreaChart data={receitaMensal} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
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
                    fill="url(#gR)"
                  />
                  <Area
                    type="monotone"
                    dataKey="gastos"
                    stroke="var(--chart-4)"
                    strokeWidth={2.5}
                    fill="url(#gG)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-lg font-semibold">Receita por plataforma</h3>
            <div className="h-64 mt-4">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={receitaPorPlataforma}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {receitaPorPlataforma.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>

                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>

      {/* CONTEÚDO */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Conteúdo
          </h2>
          <Link to="/videos">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {campeao && (
            <Card className="p-5 border-border shadow-[var(--shadow-soft)] bg-[var(--gradient-warm)] text-primary-foreground">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider opacity-80">
                <Crown className="h-4 w-4" /> Vídeo campeão
              </div>
              <div className="font-display text-xl font-semibold mt-2">{campeao.nome}</div>
              <div className="text-xs opacity-80">
                {campeao.id} · {campeao.plataforma}
              </div>
              <div className="mt-3 text-2xl font-display font-semibold">{brl(campeao.receita)}</div>
            </Card>
          )}
          <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
            <div className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Film className="h-4 w-4" /> Mais lucrativos
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Categoria</div>
                <div className="font-semibold">{categoriaTop?.[0]}</div>
                <div className="text-xs text-muted-foreground">{brl(categoriaTop?.[1] ?? 0)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Tema</div>
                <div className="font-semibold">{temaTop?.[0]}</div>
                <div className="text-xs text-muted-foreground">{brl(temaTop?.[1] ?? 0)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Receita / vídeo</div>
                <div className="font-semibold">{brl(receitaPorVideo)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Conversão média</div>
                <div className="font-semibold">{convMedia.toFixed(1)}%</div>
              </div>
            </div>
          </Card>
          <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-base font-semibold">Top 5 por receita</h3>
            <div className="mt-3 divide-y divide-border">
              {[...videos]
                .sort((a, b) => b.receita - a.receita)
                .slice(0, 5)
                .map((v, i) => (
                  <div key={v.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-6 w-6 grid place-items-center rounded-md text-xs font-medium text-white"
                        style={{ background: COLORS[i % COLORS.length] }}
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm truncate">{v.nome}</span>
                    </div>
                    <span className="text-sm font-medium tabular-nums">{brl(v.receita)}</span>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </section>

      {/* REDES SOCIAIS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Redes sociais
          </h2>
          <Link to="/redes-sociais">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart
                data={comparativoRedes.map((r) => ({
                  name: r.rede,
                  ganhos: r.segAtual - r.segAnt,
                  cliques: r.cliquesAtual,
                  conv: r.convAtual,
                  receita: r.receitaAtual,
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
                />

                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="ganhos"
                  name="Seguidores ganhos"
                  fill="var(--chart-2)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar dataKey="cliques" name="Cliques" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* SITE */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Site
          </h2>
          <Link to="/trafego">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KpiCard
            label="Visitantes"
            value={num(trafegoOrigens.reduce((a, o) => a + o.visitantes, 0))}
            icon={Users}
          />
          <KpiCard label="Cliques" value={num(totalCliques)} icon={Globe2} />
          <KpiCard label="Conversões" value={num(totalConv)} icon={TrendingUp} />
          <KpiCard
            label="Receita por canal"
            value={brl(totalReceitaTrafego)}
            icon={DollarSign}
            accent
          />
        </div>
        {origemTop && (
          <Card className="p-4 mt-4 border-border shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Origem mais lucrativa</div>
                <div className="font-display text-lg font-semibold">{origemTop.origem}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Receita</div>
                <div className="font-display text-lg font-semibold">{brl(origemTop.receita)}</div>
              </div>
            </div>
          </Card>
        )}
      </section>

      {/* FUNCIONÁRIOS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Funcionários
          </h2>
          <Link to="/funcionarios">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2 font-medium">Colaborador</th>
                <th className="py-2 font-medium text-right">Entregues</th>
                <th className="py-2 font-medium text-right">Pendências</th>
                <th className="py-2 font-medium text-right">Produtividade</th>
                <th className="py-2 font-medium text-right">Comissão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {colaboradores.map((c) => (
                <tr key={c.nome}>
                  <td className="py-3 font-medium">{c.nome}</td>
                  <td className="py-3 text-right tabular-nums">{c.entregues}</td>
                  <td className="py-3 text-right tabular-nums">{c.pendentes}</td>
                  <td className="py-3 text-right tabular-nums">
                    <div className="inline-flex items-center gap-2">
                      <div className="h-1.5 w-24 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--gradient-warm)]"
                          style={{ width: `${c.produtividade}%` }}
                        />
                      </div>
                      {c.produtividade}%
                    </div>
                  </td>
                  <td className="py-3 text-right tabular-nums font-medium">{brl(c.comissao)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      {/* COMPARATIVOS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold uppercase tracking-wider text-muted-foreground">
            Comparativos
          </h2>
          <Link to="/comparativo">
            <Button variant="ghost" size="sm" className="gap-1">
              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-lg font-semibold">Evolução da receita · 12 meses</h3>
            <div className="h-56 mt-3">
              <ResponsiveContainer>
                <LineChart data={evolucao12Meses}>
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

                  <Line
                    type="monotone"
                    dataKey="receita"
                    stroke="var(--chart-1)"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
            <h3 className="font-display text-lg font-semibold">
              Plataformas · variação de receita
            </h3>
            <div className="h-56 mt-3">
              <ResponsiveContainer>
                <BarChart
                  data={comparativoPlataformas.map((p) => ({
                    name: p.plataforma,
                    anterior: p.receitaAnt,
                    atual: p.receitaAtual,
                  }))}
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
        </div>
      </section>
    </AppShell>
  );
}
