import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { receitaMensal, brl } from "@/lib/mock-data";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

function exportRelatorioCSV() {
  const header = ["Mês", "Receita", "Gastos", "Lucro"];
  const rows = lucro.map((r) => [r.mes, r.receita, r.gastos, r.lucro]);
  const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `relatorio-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success("Relatório exportado em CSV");
}

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Agência OFP" },
      { name: "description", content: "Relatórios e comparativos." },
    ],
  }),
  component: Relatorios,
});

const lucro = receitaMensal.map((r) => ({ ...r, lucro: r.receita - r.gastos }));

function Relatorios() {
  return (
    <AppShell
      title="Relatórios"
      subtitle="Comparativos automáticos por período."
      actions={
        <Button variant="outline" className="gap-2" onClick={exportRelatorioCSV}>
          <Download className="h-4 w-4" /> Exportar
        </Button>
      }
    >
      <Tabs defaultValue="mes">
        <TabsList className="bg-secondary/60">
          <TabsTrigger value="dia">Dia</TabsTrigger>
          <TabsTrigger value="semana">Semana</TabsTrigger>
          <TabsTrigger value="mes">Mês</TabsTrigger>
          <TabsTrigger value="ano">Ano</TabsTrigger>
        </TabsList>
        <TabsContent value="mes" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
              <h3 className="font-display text-lg font-semibold">Receita vs. Gastos</h3>
              <div className="h-72 mt-4">
                <ResponsiveContainer>
                  <BarChart data={receitaMensal}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="mes"
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />

                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="receita" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="gastos" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
              <h3 className="font-display text-lg font-semibold">Lucro líquido</h3>
              <div className="h-72 mt-4">
                <ResponsiveContainer>
                  <LineChart data={lucro}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="mes"
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />

                    <Line
                      type="monotone"
                      dataKey="lucro"
                      stroke="var(--chart-1)"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>
        {(["dia", "semana", "ano"] as const).map((k) => (
          <TabsContent key={k} value={k} className="mt-4">
            <Card className="p-10 border-border shadow-[var(--shadow-soft)] text-center text-muted-foreground">
              Visualização <strong className="text-foreground capitalize">{k}</strong> — em breve
              com dados reais.
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </AppShell>
  );
}
