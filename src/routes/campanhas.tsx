import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { campanhas as seed, brl, fmtK } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";

export const Route = createFileRoute("/campanhas")({
  head: () => ({
    meta: [
      { title: "Campanhas — Agência OFP" },
      { name: "description", content: "Investimento, ROAS e performance." },
    ],
  }),
  component: Campanhas,
});

const COLORS = ["hsl(var(--primary))", "#E1306C", "#F59E0B", "#10B981", "#8B5CF6", "#3B82F6"];

function Campanhas() {
  const { items: campanhas, add } = useEntityList("campanhas", seed);
  const invest = campanhas.reduce((s, c) => s + c.investimento, 0);
  const receita = campanhas.reduce((s, c) => s + c.receita, 0);
  const lucro = receita - invest;
  const roasMedio = invest ? receita / invest : 0;

  const chartData = campanhas.map((c) => ({
    nome: c.nome,
    Investimento: c.investimento,
    Receita: c.receita,
    Lucro: c.receita - c.investimento,
    ROAS: c.roas,
    CPL: c.cpl,
    CPA: c.cpa,
  }));

  const best = [...campanhas].sort((a, b) => b.roas - a.roas)[0];
  const worst = [...campanhas].sort((a, b) => a.roas - b.roas)[0];

  return (
    <AppShell
      title="Campanhas"
      subtitle={`Investimento ${brl(invest)} · Receita ${brl(receita)} · ROAS ${roasMedio.toFixed(2)}x`}
      actions={
        <EntityFormDialog
          title="Nova campanha"
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Nova campanha
            </Button>
          }
          fields={[
            { name: "nome", label: "Nome", type: "text", required: true },
            {
              name: "objetivo",
              label: "Objetivo",
              type: "select",
              options: ["Assinaturas", "Alcance", "Conversão", "Crescimento", "Engajamento"],
              required: true,
            },
            {
              name: "plataforma",
              label: "Plataforma",
              type: "select",
              options: [
                "Meta Ads",
                "Instagram",
                "TikTok Ads",
                "Telegram Ads",
                "Google Ads",
                "YouTube Ads",
              ],
              required: true,
            },
            { name: "investimento", label: "Investimento (R$)", type: "number", required: true },
            { name: "receita", label: "Receita gerada (R$)", type: "number" },
            { name: "cpl", label: "CPL (R$)", type: "number" },
            { name: "cpa", label: "CPA (R$)", type: "number" },
            { name: "responsavel", label: "Responsável", type: "text" },
          ]}
          onSubmit={(v) => {
            const investimento = Number(v.investimento),
              receitaV = Number(v.receita);
            const roas = investimento ? +(receitaV / investimento).toFixed(2) : 0;
            return add({
              nome: String(v.nome),
              objetivo: String(v.objetivo),
              plataforma: String(v.plataforma),
              investimento,
              receita: receitaV,
              roas,
              cpl: Number(v.cpl),
              cpa: Number(v.cpa),
              responsavel: String(v.responsavel || ""),
            });
          }}
        />
      }
    >
      {/* KPIs gerais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Card className="p-4 bg-card border-border shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Investimento total
          </div>
          <div className="mt-2 font-display text-xl font-semibold">{fmtK(invest)}</div>
        </Card>
        <Card className="p-4 bg-card border-border shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Receita gerada
          </div>
          <div className="mt-2 font-display text-xl font-semibold">{fmtK(receita)}</div>
        </Card>
        <Card className="p-4 bg-card border-border shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Lucro</div>
          <div className="mt-2 font-display text-xl font-semibold text-emerald-600">
            {fmtK(lucro)}
          </div>
        </Card>
        <Card className="p-4 bg-card border-border shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            ROAS médio
          </div>
          <div className="mt-2 font-display text-xl font-semibold">{roasMedio.toFixed(2)}x</div>
        </Card>
      </div>

      {/* Comparativo: Investimento vs Receita */}
      <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)] mb-4">
        <div className="font-display text-sm font-semibold mb-3">
          Comparativo · Investimento vs. Receita por campanha
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="nome" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickFormatter={(v) => fmtK(v)}
              />

              <Legend />
              <Bar dataKey="Investimento" fill="#F59E0B" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="Investimento"
                  position="top"
                  formatter={(v: any) => fmtK(Number(v))}
                  fontSize={11}
                />
              </Bar>
              <Bar dataKey="Receita" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="Receita"
                  position="top"
                  formatter={(v: any) => fmtK(Number(v))}
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* ROAS comparativo + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)] lg:col-span-2">
          <div className="font-display text-sm font-semibold mb-3">ROAS por campanha</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 30, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis
                  dataKey="nome"
                  type="category"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  width={120}
                />

                <Bar dataKey="ROAS" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                  <LabelList
                    dataKey="ROAS"
                    position="right"
                    formatter={(v: any) => `${v}x`}
                    fontSize={11}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)]">
          <div className="font-display text-sm font-semibold mb-3">Destaques</div>
          <div className="space-y-3">
            {best ? (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <TrendingUp className="h-3.5 w-3.5" /> Melhor performance
                </div>
                <div className="mt-1 font-medium">{best.nome}</div>
                <div className="text-xs text-muted-foreground">
                  ROAS {best.roas}x · {brl(best.receita)}
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">Sem campanhas cadastradas.</div>
            )}
            {worst && worst !== best && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
                <div className="flex items-center gap-2 text-xs text-rose-700">
                  <TrendingDown className="h-3.5 w-3.5" /> Pior performance
                </div>
                <div className="mt-1 font-medium">{worst.nome}</div>
                <div className="text-xs text-muted-foreground">
                  ROAS {worst.roas}x · {brl(worst.receita)}
                </div>
              </div>
            )}
            <div className="rounded-lg border border-border bg-secondary/40 p-3">
              <div className="text-xs text-muted-foreground">Lucro consolidado</div>
              <div className="mt-1 font-display text-lg font-semibold">{brl(lucro)}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* CPL vs CPA */}
      <Card className="p-5 bg-card border-border shadow-[var(--shadow-soft)] mb-4">
        <div className="font-display text-sm font-semibold mb-3">
          Custo de aquisição · CPL vs. CPA
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="nome" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickFormatter={(v) => brl(v)}
              />

              <Legend />
              <Bar dataKey="CPL" fill="#8B5CF6" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="CPL"
                  position="top"
                  formatter={(v: any) => brl(Number(v))}
                  fontSize={11}
                />
              </Bar>
              <Bar dataKey="CPA" fill="#E1306C" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="CPA"
                  position="top"
                  formatter={(v: any) => brl(Number(v))}
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tabela detalhada */}
      <Card className="border-border shadow-[var(--shadow-soft)] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Nome</TableHead>
              <TableHead>Objetivo</TableHead>
              <TableHead>Plataforma</TableHead>
              <TableHead className="text-right">Investimento</TableHead>
              <TableHead className="text-right">Receita</TableHead>
              <TableHead className="text-right">Lucro</TableHead>
              <TableHead className="text-right">ROAS</TableHead>
              <TableHead className="text-right">CPL</TableHead>
              <TableHead className="text-right">CPA</TableHead>
              <TableHead>Responsável</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campanhas.map((c, i) => {
              const lucroC = c.receita - c.investimento;
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    {c.nome}
                  </TableCell>
                  <TableCell className="text-sm">
                    <Badge variant="outline" className="border-border">
                      {c.objetivo}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{c.plataforma}</TableCell>
                  <TableCell className="text-right text-sm">{brl(c.investimento)}</TableCell>
                  <TableCell className="text-right text-sm">{brl(c.receita)}</TableCell>
                  <TableCell
                    className={`text-right text-sm font-medium ${lucroC >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {brl(lucroC)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-[color:var(--color-success)]">
                    {c.roas}x
                  </TableCell>
                  <TableCell className="text-right text-sm">{brl(c.cpl)}</TableCell>
                  <TableCell className="text-right text-sm">{brl(c.cpa)}</TableCell>
                  <TableCell className="text-sm">{c.responsavel}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
