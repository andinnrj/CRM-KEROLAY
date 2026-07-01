import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Mail, Phone } from "lucide-react";
import { funcionarios as seed, brl } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";

export const Route = createFileRoute("/funcionarios")({
  head: () => ({
    meta: [
      { title: "Funcionários — Agência OFP" },
      { name: "description", content: "Cadastro completo da equipe." },
    ],
  }),
  component: Funcionarios,
});

const responsabilidades: Record<string, string[]> = {
  Gerente: ["Coordenar equipe", "Acompanhar metas", "Reportar resultados"],
  Chatter: ["Responder assinantes", "Vender PPV", "Reter assinantes"],
  "Social Media": ["Agendar posts", "Responder comentários", "Criar legendas"],
  "Social Media / Chatter": ["Postar conteúdo", "Atender assinantes", "Vender PPV"],
  "Social Media / Manager": ["Gerir conta", "Estratégia de conteúdo", "Acompanhar métricas"],
  Editora: ["Editar vídeos", "Editar reels", "Organizar arquivos no Drive"],
};

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
}

function Funcionarios() {
  const { items, add } = useEntityList("funcionarios", seed);
  return (
    <AppShell
      title="Equipe"
      subtitle={`${items.length} colaboradores ativos`}
      actions={
        <EntityFormDialog
          title="Novo funcionário"
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Novo funcionário
            </Button>
          }
          fields={[
            { name: "nome", label: "Nome", type: "text", required: true },
            {
              name: "cargo",
              label: "Cargo",
              type: "select",
              options: [
                "Gerente",
                "Chatter",
                "Social Media",
                "Social Media / Chatter",
                "Social Media / Manager",
                "Editora",
                "Outro",
              ],
              required: true,
            },
            { name: "redes", label: "Redes", type: "text", placeholder: "Instagram, Privacy..." },
            { name: "contratacao", label: "Data de contratação", type: "date" },
            { name: "cpf", label: "CPF", type: "text" },
            { name: "telefone", label: "Telefone", type: "tel" },
            { name: "email", label: "E-mail", type: "email" },
            { name: "salario", label: "Salário (R$)", type: "number" },
            { name: "comissao", label: "Comissão (%)", type: "number" },
            { name: "pix", label: "Pix", type: "text" },
            { name: "banco", label: "Banco", type: "text" },
            {
              name: "status",
              label: "Status",
              type: "select",
              options: ["Ativo", "Inativo"],
              defaultValue: "Ativo",
            },
          ]}
          onSubmit={(v) =>
            add({
              nome: String(v.nome),
              cargo: String(v.cargo),
              redes: String(v.redes || ""),
              contratacao: String(v.contratacao || ""),
              cpf: String(v.cpf || ""),
              telefone: String(v.telefone || ""),
              email: String(v.email || ""),
              salario: Number(v.salario),
              comissao: Number(v.comissao),
              pix: String(v.pix || ""),
              banco: String(v.banco || ""),
              status: String(v.status || "Ativo"),
            })
          }
        />
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((f) => (
          <Card key={f.id} className="p-5 border-border shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {initials(f.nome)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="font-display text-lg font-semibold leading-tight">{f.nome}</div>
                <div className="text-sm text-muted-foreground">{f.cargo}</div>
                <div className="mt-1 text-xs text-[color:var(--color-primary)] font-medium">
                  {f.redes}
                </div>
              </div>
              <Badge className="bg-[color:var(--color-success)] text-[color:var(--color-success-foreground)]">
                {f.status}
              </Badge>
            </div>
            <div className="mt-4 text-xs text-muted-foreground space-y-1.5">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" /> {f.email}
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" /> {f.telefone}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Salário
                </div>
                <div className="font-medium">{brl(f.salario)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Comissão
                </div>
                <div className="font-medium">{f.comissao}%</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Pix
                </div>
                <div className="font-medium truncate">{f.pix}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Banco
                </div>
                <div className="font-medium">{f.banco}</div>
              </div>
            </div>
            {responsabilidades[f.cargo] && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                  Responsabilidades
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {responsabilidades[f.cargo].map((r) => (
                    <Badge key={r} variant="outline" className="border-border text-xs font-normal">
                      {r}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
