import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { Upload, FileSpreadsheet } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { plataformas, telegram, brl, num, receitaPlataformaMensal } from "@/lib/mock-data";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
  LabelList,
} from "recharts";

export const Route = createFileRoute("/plataformas")({
  head: () => ({
    meta: [
      { title: "Plataformas — Agência OFP" },
      { name: "description", content: "Indicadores por plataforma." },
    ],
  }),
  component: Plataformas,
});

function MetricGrid({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((m) => (
        <Card key={m.label} className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {m.label}
          </div>
          <div className="mt-2 font-display text-xl font-semibold">{m.value}</div>
          {m.hint && <div className="text-xs text-muted-foreground mt-1">{m.hint}</div>}
        </Card>
      ))}
    </div>
  );
}

function Plataformas() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [imported, setImported] = useState<{ name: string; rows: number; sheets: string[] } | null>(
    null,
  );

  const handleFile = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const rows = wb.SheetNames.reduce(
        (acc, s) => acc + XLSX.utils.sheet_to_json(wb.Sheets[s]).length,
        0,
      );
      setImported({ name: file.name, rows, sheets: wb.SheetNames });
      toast.success(`Planilha "${file.name}" importada`, {
        description: `${rows} linhas em ${wb.SheetNames.length} aba(s)`,
      });
    } catch (e) {
      toast.error("Falha ao ler a planilha", {
        description: e instanceof Error ? e.message : "Arquivo inválido",
      });
    }
  };

  return (
    <AppShell title="Plataformas" subtitle="Performance por canal de monetização.">
      <Card className="p-5 border-border shadow-[var(--shadow-soft)] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
            <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold">Importar planilha</h3>
            <p className="text-xs text-muted-foreground">
              {imported
                ? `Última: ${imported.name} — ${imported.rows} linhas (${imported.sheets.join(", ")})`
                : "Aceita .xlsx, .xls ou .csv. Leitura local, sem upload."}
            </p>
          </div>
        </div>
        <div>
          <input
            ref={fileInput}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
          <Button onClick={() => fileInput.current?.click()} variant="outline" className="gap-2">
            <Upload className="h-4 w-4" /> Selecionar arquivo
          </Button>
        </div>
      </Card>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Receita por Mês</h3>
            <p className="text-xs text-muted-foreground">Composição por plataforma</p>
          </div>
        </div>
        <div className="h-80 mt-4">
          <ResponsiveContainer>
            <BarChart
              data={receitaPlataformaMensal}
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
              {(["Privacy", "OnlyFans", "FatalFans", "CloseFans", "Telegram"] as const).map(
                (key, i, arr) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    stackId="a"
                    fill={
                      [
                        `var(--chart-1)`,
                        `var(--chart-3)`,
                        `var(--chart-4)`,
                        `var(--chart-5)`,
                        `var(--chart-2)`,
                      ][i]
                    }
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
                ),
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Tabs defaultValue="privacy">
        <TabsList className="bg-secondary/60">
          {plataformas.map((p) => (
            <TabsTrigger key={p.slug} value={p.slug}>
              {p.nome}
            </TabsTrigger>
          ))}
          <TabsTrigger value="telegram">Telegram</TabsTrigger>
        </TabsList>

        {plataformas.map((p) => (
          <TabsContent key={p.slug} value={p.slug} className="space-y-4 mt-4">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-2xl font-semibold">{p.nome}</h2>
              <Badge variant="outline" className="border-border">
                Ativa
              </Badge>
            </div>
            <MetricGrid
              items={[
                { label: "Receita do dia", value: brl(p.receitaDia) },
                { label: "Receita do mês", value: brl(p.receitaMes) },
                { label: "Assinantes", value: num(p.assinantes) },
                { label: "Ticket médio", value: brl(p.ticket) },
                { label: "Novos assinantes", value: `+${p.novos}`, hint: "últimos 30 dias" },
                { label: "Cancelamentos", value: `-${p.cancelamentos}`, hint: "últimos 30 dias" },
                { label: "Conversão", value: `${p.conversao}%` },
                {
                  label: "Churn",
                  value: `${((p.cancelamentos / p.assinantes) * 100).toFixed(1)}%`,
                },
              ]}
            />
          </TabsContent>
        ))}

        <TabsContent value="telegram" className="space-y-4 mt-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl font-semibold">Telegram</h2>
            <Badge variant="outline" className="border-border">
              VIP
            </Badge>
          </div>
          <MetricGrid
            items={[
              { label: "Membros", value: num(telegram.membros) },
              { label: "Entradas", value: `+${telegram.entradas}` },
              { label: "Saídas", value: `-${telegram.saidas}` },
              { label: "Receita", value: brl(telegram.receita) },
              { label: "Conversão", value: `${telegram.conversao}%` },
              { label: "Cliques", value: num(telegram.cliques) },
              { label: "Crescimento líquido", value: `+${telegram.entradas - telegram.saidas}` },
              {
                label: "Receita por membro",
                value: brl(Math.round(telegram.receita / telegram.membros)),
              },
            ]}
          />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
