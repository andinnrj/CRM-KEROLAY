import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, CreditCard } from "lucide-react";
import { assinaturas as seed, brl } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";

export const Route = createFileRoute("/assinaturas")({
  head: () => ({
    meta: [
      { title: "Assinaturas — Agência OFP" },
      { name: "description", content: "Controle de serviços recorrentes." },
    ],
  }),
  component: Assinaturas,
});

function Assinaturas() {
  const { items, add } = useEntityList("assinaturas", seed);
  const total = items.reduce((s, a) => s + a.valor, 0);
  return (
    <AppShell
      title="Assinaturas"
      subtitle={`${items.length} serviços ativos · ${brl(total)}/mês`}
      actions={
        <EntityFormDialog
          title="Nova assinatura"
          description="Adicione um serviço recorrente."
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Nova assinatura
            </Button>
          }
          fields={[
            { name: "nome", label: "Nome", type: "text", required: true },
            { name: "empresa", label: "Empresa", type: "text", required: true },
            { name: "valor", label: "Valor mensal (R$)", type: "number", required: true },
            { name: "renovacao", label: "Próxima renovação", type: "date", required: true },
            { name: "cartao", label: "Cartão", type: "text", placeholder: "Itaú •• 0000" },
            { name: "responsavel", label: "Responsável", type: "text" },
            {
              name: "categoria",
              label: "Categoria",
              type: "select",
              options: [
                "Software",
                "Edição",
                "IA",
                "Produtividade",
                "Infra",
                "Design",
                "Analytics",
                "Outros",
              ],
            },
            {
              name: "status",
              label: "Status",
              type: "select",
              options: ["Ativa", "Pausada", "Cancelada"],
              defaultValue: "Ativa",
            },
          ]}
          onSubmit={(v) =>
            add({
              nome: String(v.nome),
              empresa: String(v.empresa),
              valor: Number(v.valor),
              renovacao: String(v.renovacao),
              cartao: String(v.cartao || ""),
              responsavel: String(v.responsavel || ""),
              categoria: String(v.categoria || "Outros"),
              status: String(v.status || "Ativa"),
            })
          }
        />
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((a) => (
          <Card
            key={a.id}
            className="p-5 border-border shadow-[var(--shadow-soft)] hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="grid place-items-center h-10 w-10 rounded-lg bg-secondary">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <Badge variant="outline" className="border-border">
                {a.categoria}
              </Badge>
            </div>
            <div className="mt-3 font-display text-lg font-semibold leading-tight">{a.nome}</div>
            <div className="text-xs text-muted-foreground">{a.empresa}</div>
            <div className="mt-4 font-display text-2xl font-semibold">
              {brl(a.valor)}
              <span className="text-sm text-muted-foreground font-sans font-normal">/mês</span>
            </div>
            <div className="mt-3 text-xs text-muted-foreground space-y-1">
              <div>
                Renova em{" "}
                <strong className="text-foreground">
                  {a.renovacao ? new Date(a.renovacao).toLocaleDateString("pt-BR") : "—"}
                </strong>
              </div>
              <div>
                {a.cartao} · {a.responsavel}
              </div>
            </div>
          </Card>
        ))}
        {items.length === 0 && (
          <Card className="p-8 col-span-full text-center text-sm text-muted-foreground border-border">
            Nenhuma assinatura cadastrada.
          </Card>
        )}
      </div>
    </AppShell>
  );
}
