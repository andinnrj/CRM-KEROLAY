import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink } from "lucide-react";
import { conteudoCalendario as seed } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";

export const Route = createFileRoute("/conteudo")({
  head: () => ({
    meta: [
      { title: "Calendário editorial — Agência OFP" },
      { name: "description", content: "Calendário de conteúdo por plataforma." },
    ],
  }),
  component: Conteudo,
});

const statusStyles: Record<string, string> = {
  Agendado: "bg-secondary text-secondary-foreground",
  "Em edição": "bg-[color:var(--color-warning)] text-[color:var(--color-warning-foreground)]",
  Publicado: "bg-[color:var(--color-success)] text-[color:var(--color-success-foreground)]",
  Rascunho: "bg-muted text-muted-foreground",
};

function Conteudo() {
  const { items, add } = useEntityList("conteudo", seed);
  return (
    <AppShell
      title="Calendário editorial"
      subtitle="Próximas publicações da semana."
      actions={
        <EntityFormDialog
          title="Novo conteúdo"
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Novo conteúdo
            </Button>
          }
          fields={[
            { name: "data", label: "Data", type: "date", required: true },
            {
              name: "plataforma",
              label: "Plataforma",
              type: "select",
              options: ["Instagram", "TikTok", "Privacy", "OnlyFans", "X", "YouTube", "Telegram"],
              required: true,
            },
            { name: "conteudo", label: "Descrição do conteúdo", type: "textarea", required: true },
            {
              name: "status",
              label: "Status",
              type: "select",
              options: ["Rascunho", "Em edição", "Agendado", "Publicado"],
              defaultValue: "Rascunho",
            },
            { name: "editor", label: "Editor", type: "text" },
            { name: "social", label: "Social Media", type: "text" },
            { name: "link", label: "Link do arquivo", type: "text", placeholder: "https://..." },
          ]}
          onSubmit={(v) =>
            add({
              data: String(v.data),
              plataforma: String(v.plataforma),
              conteudo: String(v.conteudo),
              status: String(v.status || "Rascunho"),
              editor: String(v.editor || "—"),
              social: String(v.social || "—"),
              link: String(v.link || "#"),
            })
          }
        />
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((c) => (
          <Card key={c.id} className="p-5 border-border shadow-[var(--shadow-soft)]">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-muted-foreground">
                  {new Date(c.data).toLocaleDateString("pt-BR", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                  })}
                </div>
                <div className="font-display text-lg font-semibold mt-1 leading-tight">
                  {c.conteudo}
                </div>
              </div>
              <Badge className={statusStyles[c.status]}>{c.status}</Badge>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <Badge variant="outline" className="border-border">
                {c.plataforma}
              </Badge>
              <a
                href={c.link}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <ExternalLink className="h-3 w-3" /> Arquivo
              </a>
            </div>
            <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground flex gap-4">
              <div>
                Editor: <strong className="text-foreground">{c.editor}</strong>
              </div>
              <div>
                Social: <strong className="text-foreground">{c.social}</strong>
              </div>
            </div>
          </Card>
        ))}
        {items.length === 0 && (
          <Card className="p-8 col-span-full text-center text-sm text-muted-foreground border-border">
            Nenhum conteúdo agendado.
          </Card>
        )}
      </div>
    </AppShell>
  );
}
