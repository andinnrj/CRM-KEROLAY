import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Instagram, Youtube, Music2, Twitter, TrendingUp, TrendingDown } from "lucide-react";
import { redes, redesMensal, num } from "@/lib/mock-data";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

export const Route = createFileRoute("/redes-sociais")({
  head: () => ({
    meta: [
      { title: "Redes sociais — Agência OFP" },
      { name: "description", content: "Métricas Instagram, X, TikTok e YouTube." },
    ],
  }),
  component: RedesSociais,
});

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4 bg-card border-border shadow-[var(--shadow-soft)]">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 font-display text-xl font-semibold">{value}</div>
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </Card>
  );
}

function pct(curr: number, prev: number) {
  if (!prev) return 0;
  return ((curr - prev) / prev) * 100;
}

function DeltaList({
  items,
}: {
  items: { label: string; curr: number; prev: number; fmt?: (n: number) => string }[];
}) {
  return (
    <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)]">
      <div className="font-display text-sm font-semibold mb-3">
        Comparativo mensal · Jun vs. Mai
      </div>
      <div className="space-y-2.5">
        {items.map((it) => {
          const delta = pct(it.curr, it.prev);
          const up = delta >= 0;
          const fmt = it.fmt ?? num;
          return (
            <div key={it.label} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">{it.label}</span>
              <div className="flex items-center gap-3">
                <span className="font-medium tabular-nums">{fmt(it.curr)}</span>
                <span
                  className={`inline-flex items-center gap-1 text-xs tabular-nums ${up ? "text-emerald-600" : "text-rose-600"}`}
                >
                  {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {up ? "+" : ""}
                  {delta.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)]">
      <div className="font-display text-sm font-semibold mb-3">{title}</div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {children as any}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function RedesSociais() {
  const ig = redesMensal.instagram;
  const x = redesMensal.x;
  const tk = redesMensal.tiktok;
  const yt = redesMensal.youtube;
  const last = <T,>(a: T[]) => a[a.length - 1];
  const prev = <T,>(a: T[]) => a[a.length - 2];

  const igL = last(ig),
    igP = prev(ig);
  const xL = last(x),
    xP = prev(x);
  const tkL = last(tk),
    tkP = prev(tk);
  const ytL = last(yt),
    ytP = prev(yt);

  return (
    <AppShell
      title="Redes sociais"
      subtitle="Crescimento, engajamento e comparativos mensais por canal."
    >
      <Tabs defaultValue="instagram">
        <TabsList className="bg-secondary/60">
          <TabsTrigger value="instagram" className="gap-2">
            <Instagram className="h-4 w-4" /> Instagram
          </TabsTrigger>
          <TabsTrigger value="x" className="gap-2">
            <Twitter className="h-4 w-4" /> X
          </TabsTrigger>
          <TabsTrigger value="tiktok" className="gap-2">
            <Music2 className="h-4 w-4" /> TikTok
          </TabsTrigger>
          <TabsTrigger value="youtube" className="gap-2">
            <Youtube className="h-4 w-4" /> YouTube
          </TabsTrigger>
        </TabsList>

        {/* INSTAGRAM */}
        <TabsContent value="instagram" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <Metric
              label="Seguidores"
              value={num(redes.instagram.seguidores)}
              hint={`+${redes.instagram.crescimento}% no mês`}
            />
            <Metric label="Alcance" value={num(redes.instagram.alcance)} />
            <Metric label="Impressões" value={num(redes.instagram.impressoes)} />
            <Metric label="Curtidas" value={num(redes.instagram.curtidas)} />
            <Metric label="Comentários" value={num(redes.instagram.comentarios)} />
            <Metric label="Compartilhamentos" value={num(redes.instagram.compart)} />
            <Metric label="Salvos" value={num(redes.instagram.saves)} />
            <Metric label="Reels publicados" value={String(redes.instagram.reels)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ChartCard title="Evolução mensal · Seguidores e Alcance">
                <LineChart data={ig}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(v) => num(v)}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="seguidores"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="alcance" stroke="#E1306C" strokeWidth={2} />
                </LineChart>
              </ChartCard>
            </div>
            <DeltaList
              items={[
                { label: "Seguidores", curr: igL.seguidores, prev: igP.seguidores },
                { label: "Alcance", curr: igL.alcance, prev: igP.alcance },
                { label: "Impressões", curr: igL.impressoes, prev: igP.impressoes },
                { label: "Curtidas", curr: igL.curtidas, prev: igP.curtidas },
                { label: "Comentários", curr: igL.comentarios, prev: igP.comentarios },
                { label: "Compartilhamentos", curr: igL.compart, prev: igP.compart },
                { label: "Salvos", curr: igL.salvos, prev: igP.salvos },
                { label: "Reels publicados", curr: igL.reels, prev: igP.reels },
              ]}
            />
          </div>

          <ChartCard title="Engajamento mensal · Curtidas, Comentários, Salvos">
            <BarChart data={ig}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(v) => num(v)}
              />

              <Legend />
              <Bar dataKey="curtidas" fill="#E1306C" radius={[4, 4, 0, 0]} />
              <Bar dataKey="comentarios" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="salvos" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </TabsContent>

        {/* X */}
        <TabsContent value="x" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <Metric label="Seguidores" value={num(redes.x.seguidores)} />
            <Metric label="Impressões" value={num(redes.x.impressoes)} />
            <Metric label="Engajamento" value={`${redes.x.engajamento}%`} />
            <Metric label="Posts" value={String(redes.x.posts)} />
            <Metric label="Cliques" value={num(redes.x.cliques)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ChartCard title="Evolução mensal · Seguidores e Impressões">
                <LineChart data={x}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(v) => num(v)}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="seguidores"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="impressoes" stroke="#1DA1F2" strokeWidth={2} />
                </LineChart>
              </ChartCard>
            </div>
            <DeltaList
              items={[
                { label: "Seguidores", curr: xL.seguidores, prev: xP.seguidores },
                { label: "Impressões", curr: xL.impressoes, prev: xP.impressoes },
                {
                  label: "Engajamento",
                  curr: xL.engajamento,
                  prev: xP.engajamento,
                  fmt: (n) => `${n.toFixed(1)}%`,
                },
                { label: "Posts", curr: xL.posts, prev: xP.posts },
                { label: "Cliques", curr: xL.cliques, prev: xP.cliques },
              ]}
            />
          </div>

          <ChartCard title="Cliques e Posts por mês">
            <BarChart data={x}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(v) => num(v)}
              />

              <Legend />
              <Bar dataKey="cliques" fill="#1DA1F2" radius={[4, 4, 0, 0]} />
              <Bar dataKey="posts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </TabsContent>

        {/* TIKTOK */}
        <TabsContent value="tiktok" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            <Metric label="Seguidores" value={num(redes.tiktok.seguidores)} />
            <Metric label="Visualizações" value={num(redes.tiktok.visualizacoes)} />
            <Metric label="Curtidas" value={num(redes.tiktok.curtidas)} />
            <Metric label="Compartilhamentos" value={num(redes.tiktok.compart)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ChartCard title="Evolução mensal · Seguidores e Visualizações">
                <LineChart data={tk}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(v) => num(v)}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="seguidores"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="visualizacoes" stroke="#FF0050" strokeWidth={2} />
                </LineChart>
              </ChartCard>
            </div>
            <DeltaList
              items={[
                { label: "Seguidores", curr: tkL.seguidores, prev: tkP.seguidores },
                { label: "Visualizações", curr: tkL.visualizacoes, prev: tkP.visualizacoes },
                { label: "Curtidas", curr: tkL.curtidas, prev: tkP.curtidas },
                { label: "Compartilhamentos", curr: tkL.compart, prev: tkP.compart },
              ]}
            />
          </div>

          <ChartCard title="Engajamento mensal · Curtidas e Compartilhamentos">
            <BarChart data={tk}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(v) => num(v)}
              />

              <Legend />
              <Bar dataKey="curtidas" fill="#FF0050" radius={[4, 4, 0, 0]} />
              <Bar dataKey="compart" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </TabsContent>

        {/* YOUTUBE */}
        <TabsContent value="youtube" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            <Metric label="Inscritos" value={num(redes.youtube.inscritos)} />
            <Metric label="Visualizações" value={num(redes.youtube.visualizacoes)} />
            <Metric label="Receita" value={`R$ ${num(redes.youtube.receita)}`} />
            <Metric label="Watch time" value={redes.youtube.watch} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ChartCard title="Evolução mensal · Inscritos e Visualizações">
                <LineChart data={yt}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(v) => num(v)}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="inscritos"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="visualizacoes" stroke="#FF0000" strokeWidth={2} />
                </LineChart>
              </ChartCard>
            </div>
            <DeltaList
              items={[
                { label: "Inscritos", curr: ytL.inscritos, prev: ytP.inscritos },
                { label: "Visualizações", curr: ytL.visualizacoes, prev: ytP.visualizacoes },
                {
                  label: "Receita (R$)",
                  curr: ytL.receita,
                  prev: ytP.receita,
                  fmt: (n) => `R$ ${num(n)}`,
                },
                { label: "Watch time (h)", curr: ytL.watch, prev: ytP.watch },
              ]}
            />
          </div>

          <ChartCard title="Receita e Watch time por mês">
            <BarChart data={yt}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(v) => num(v)}
              />

              <Legend />
              <Bar dataKey="receita" fill="#FF0000" radius={[4, 4, 0, 0]} />
              <Bar dataKey="watch" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
