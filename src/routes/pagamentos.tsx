import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus } from "lucide-react";
import { pagamentosFuncionarios as seed, brl, funcionarios } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";

export const Route = createFileRoute("/pagamentos")({
  head: () => ({
    meta: [
      { title: "Folha — Agência OFP" },
      { name: "description", content: "Pagamentos a funcionários." },
    ],
  }),
  component: Pagamentos,
});

function Pagamentos() {
  const { items, add } = useEntityList("pagamentos", seed);
  const total = items.reduce((s, p) => s + p.valor, 0);
  return (
    <AppShell
      title="Folha de pagamento"
      subtitle={`Total processado: ${brl(total)}`}
      actions={
        <EntityFormDialog
          title="Novo pagamento"
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Novo pagamento
            </Button>
          }
          fields={[
            {
              name: "funcionario",
              label: "Funcionário",
              type: "select",
              options: funcionarios.map((f) => f.nome),
              required: true,
            },
            {
              name: "competencia",
              label: "Competência (YYYY-MM)",
              type: "text",
              placeholder: "2026-06",
              required: true,
            },
            { name: "salario", label: "Salário", type: "number" },
            { name: "comissao", label: "Comissão", type: "number" },
            { name: "bonus", label: "Bônus", type: "number" },
            { name: "descontos", label: "Descontos", type: "number" },
            { name: "data", label: "Data do pagamento", type: "date", required: true },
          ]}
          onSubmit={(v) => {
            const valor =
              Number(v.salario) + Number(v.comissao) + Number(v.bonus) - Number(v.descontos);
            return add({
              funcionario: String(v.funcionario),
              competencia: String(v.competencia),
              salario: Number(v.salario),
              comissao: Number(v.comissao),
              bonus: Number(v.bonus),
              descontos: Number(v.descontos),
              valor,
              data: String(v.data),
            });
          }}
        />
      }
    >
      <Card className="border-border shadow-[var(--shadow-soft)] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Funcionário</TableHead>
              <TableHead>Competência</TableHead>
              <TableHead className="text-right">Salário</TableHead>
              <TableHead className="text-right">Comissão</TableHead>
              <TableHead className="text-right">Bônus</TableHead>
              <TableHead className="text-right">Descontos</TableHead>
              <TableHead className="text-right">Valor final</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">
                  Nenhum pagamento registrado.
                </TableCell>
              </TableRow>
            )}
            {items.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.funcionario}</TableCell>
                <TableCell className="text-sm">{p.competencia}</TableCell>
                <TableCell className="text-right text-sm">{brl(p.salario)}</TableCell>
                <TableCell className="text-right text-sm">{brl(p.comissao)}</TableCell>
                <TableCell className="text-right text-sm">{brl(p.bonus)}</TableCell>
                <TableCell className="text-right text-sm text-destructive">
                  -{brl(p.descontos)}
                </TableCell>
                <TableCell className="text-right font-medium">{brl(p.valor)}</TableCell>
                <TableCell className="text-sm">
                  {p.data ? new Date(p.data).toLocaleDateString("pt-BR") : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
