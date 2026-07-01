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
import { Plus, Filter } from "lucide-react";
import { receitas as seed, brl } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  LabelList,
} from "recharts";
import { toast } from "sonner";
import { useReceitasBreakdown } from "@/lib/use-receitas-breakdown";

export const Route = createFileRoute("/receitas")({
  head: () => ({
    meta: [
      { title: "Receitas — Agência OFP" },
      { name: "description", content: "Entradas por plataforma, categoria e método." },
    ],
  }),
  component: Receitas,
});

// Vendas discriminadas — um conjunto por tipo
const vendasPorTipo: Record<string, { label: string; qtd: number; valor: number }[]> = {
  "Vídeos Avulsos": [
    { label: "Solo Lingerie", qtd: 142, valor: 4260 },
    { label: "Duo POV", qtd: 88, valor: 2640 },
    { label: "Cosplay", qtd: 61, valor: 1525 },
    { label: "Banho", qtd: 47, valor: 1092 },
  ],
  Fotos: [
    { label: "Pack Praia", qtd: 210, valor: 3150 },
    { label: "Pack Lingerie", qtd: 178, valor: 2670 },
    { label: "Pack Cosplay", qtd: 96, valor: 1440 },
    { label: "Pack Studio", qtd: 64, valor: 960 },
  ],
  Chat: [
    { label: "Sexting 15min", qtd: 312, valor: 4680 },
    { label: "Sexting 30min", qtd: 184, valor: 5520 },
    { label: "Vídeo chamada", qtd: 22, valor: 4400 },
    { label: "Áudios custom", qtd: 96, valor: 1920 },
  ],
  Mensagens: [
    { label: "Mensagens em massa", qtd: 1240, valor: 1860 },
    { label: "DM personalizada", qtd: 380, valor: 760 },
  ],
  Assinaturas: [
    { label: "Mensal", qtd: 1820, valor: 145600 },
    { label: "Trimestral", qtd: 460, valor: 55200 },
    { label: "Anual", qtd: 92, valor: 31578 },
  ],
  Gorjetas: [
    { label: "Tips Live", qtd: 38, valor: 120 },
    { label: "Tips Post", qtd: 22, valor: 100 },
  ],
};

const faturadoPorHora = [
  { h: "02h", v: 2050 },
  { h: "09h", v: 2010 },
  { h: "05h", v: 1980 },
  { h: "01h", v: 1950 },
  { h: "11h", v: 1920 },
  { h: "12h", v: 1890 },
  { h: "03h", v: 1820 },
  { h: "07h", v: 1740 },
  { h: "06h", v: 1290 },
  { h: "08h", v: 1180 },
  { h: "04h", v: 959 },
  { h: "10h", v: 969 },
];

function Donut({
  title,
  data,
}: {
  title: string;
  data: { name: string; value: number; color: string }[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <Card className="p-5 bg-[#1c1c1e] text-white border-white/10">
      <div className="font-display text-lg font-semibold mb-3">{title}</div>
      <div className="h-[200px]">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((d) => {
          const p = total ? (d.value / total) * 100 : 0;
          return (
            <div key={d.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                <span className="text-white/80">{d.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="tabular-nums">{brl(d.value)}</span>
                <span className="text-white/50 tabular-nums w-10 text-right">{p.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function VendasCard({
  tipo,
  dados,
}: {
  tipo: string;
  dados: { label: string; qtd: number; valor: number }[];
}) {
  const total = dados.reduce((s, d) => s + d.valor, 0);
  return (
    <Card className="p-5 bg-[#1c1c1e] text-white border-white/10">
      <div className="flex items-baseline justify-between mb-3">
        <div className="font-display text-base font-semibold">{tipo}</div>
        <div className="text-sm text-white/60 tabular-nums">{brl(total)}</div>
      </div>
      <div className="h-[180px]">
        <ResponsiveContainer>
          <BarChart
            data={dados}
            layout="vertical"
            margin={{ left: 8, right: 40, top: 4, bottom: 4 }}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="label"
              axisLine={false}
              tickLine={false}
              width={110}
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
            />

            <Bar dataKey="valor" fill="#f97316" radius={[4, 4, 4, 4]} barSize={14}>
              <LabelList
                dataKey="valor"
                position="right"
                formatter={(v: number) => brl(v)}
                fill="#f97316"
                fontSize={11}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="text-xs text-white/50 mt-2">
        {dados.reduce((s, d) => s + d.qtd, 0)} vendas no período
      </div>
    </Card>
  );
}

function Receitas() {
  const { items: receitas, add } = useEntityList("receitas", seed);
  const { porOrigem, porTipoConteudo, faturadoPorHora, totalLiquido, totalLancamentos } =
    useReceitasBreakdown();
  const total = totalLiquido;

  return (
    <AppShell
      title="Receitas"
      subtitle="Todas as entradas por plataforma e categoria."
      actions={
        <>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() =>
              toast.info("Filtros avançados em breve", {
                description: "Use as colunas da tabela para ordenar enquanto isso.",
              })
            }
          >
            <Filter className="h-4 w-4" /> Filtros
          </Button>
          <EntityFormDialog
            title="Nova receita"
            trigger={
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Nova receita
              </Button>
            }
            fields={[
              { name: "data", label: "Data", type: "date", required: true },
              {
                name: "plataforma",
                label: "Plataforma",
                type: "select",
                options: [
                  "Privacy",
                  "OnlyFans",
                  "FatalFans",
                  "CloseFans",
                  "Telegram",
                  "Publicidade",
                  "Patrocínios",
                  "Afiliados",
                  "Outros",
                ],
                required: true,
              },
              { name: "categoria", label: "Categoria", type: "text", required: true },
              { name: "bruto", label: "Valor bruto (R$)", type: "number", required: true },
              { name: "taxa", label: "Taxa (R$)", type: "number" },
              {
                name: "metodo",
                label: "Método de pagamento",
                type: "select",
                options: ["Pix", "Cartão", "Transferência", "Boleto", "Outros"],
              },
              { name: "obs", label: "Observações", type: "textarea" },
            ]}
            onSubmit={(v) => {
              const bruto = Number(v.bruto),
                taxa = Number(v.taxa);
              return add({
                data: String(v.data),
                plataforma: String(v.plataforma),
                categoria: String(v.categoria),
                bruto,
                taxa,
                liquido: bruto - taxa,
                metodo: String(v.metodo || "Pix"),
                obs: String(v.obs || ""),
              });
            }}
          />
        </>
      }
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Líquido (período)
          </div>
          <div className="font-display text-2xl font-semibold mt-2">{brl(total)}</div>
        </Card>
        <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Bruto</div>
          <div className="font-display text-2xl font-semibold mt-2">
            {brl(receitas.reduce((s, r) => s + r.bruto, 0))}
          </div>
        </Card>
        <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Taxas</div>
          <div className="font-display text-2xl font-semibold mt-2">
            {brl(receitas.reduce((s, r) => s + r.taxa, 0))}
          </div>
        </Card>
        <Card className="p-4 border-border shadow-[var(--shadow-soft)]">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Lançamentos</div>
          <div className="font-display text-2xl font-semibold mt-2">{totalLancamentos}</div>
        </Card>
      </div>

      {/* Distribuições */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Donut title="Por Origem" data={porOrigem} />
        <Donut title="Receita por Tipo de Conteúdo" data={porTipoConteudo} />
      </div>

      {/* Faturado por hora */}
      <Card className="p-5 bg-[#1c1c1e] text-white border-white/10">
        <div className="font-display text-lg font-semibold mb-3">Faturado por Hora</div>
        <div className="h-[280px]">
          <ResponsiveContainer>
            <BarChart
              data={faturadoPorHora}
              layout="vertical"
              margin={{ left: 8, right: 50, top: 4, bottom: 4 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="h"
                axisLine={false}
                tickLine={false}
                width={40}
                tick={{ fill: "#cbd5e1", fontSize: 12 }}
              />

              <Bar dataKey="v" fill="#f97316" radius={[4, 4, 4, 4]} barSize={14}>
                <LabelList
                  dataKey="v"
                  position="right"
                  formatter={(v: number) => brl(v)}
                  fill="#f97316"
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Vendas discriminadas por tipo */}
      <div>
        <div className="font-display text-xl font-semibold mb-3">Vendas discriminadas</div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Object.entries(vendasPorTipo).map(([tipo, dados]) => (
            <VendasCard key={tipo} tipo={tipo} dados={dados} />
          ))}
        </div>
      </div>

      <Card className="border-border shadow-[var(--shadow-soft)] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Data</TableHead>
              <TableHead>Plataforma</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead className="text-right">Bruto</TableHead>
              <TableHead className="text-right">Taxa</TableHead>
              <TableHead className="text-right">Líquido</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Obs.</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receitas.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-sm">
                  {new Date(r.data).toLocaleDateString("pt-BR")}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="border-border">
                    {r.plataforma}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{r.categoria}</TableCell>
                <TableCell className="text-right text-sm">{brl(r.bruto)}</TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">
                  -{brl(r.taxa)}
                </TableCell>
                <TableCell className="text-right font-medium">{brl(r.liquido)}</TableCell>
                <TableCell className="text-sm">{r.metodo}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.obs || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
