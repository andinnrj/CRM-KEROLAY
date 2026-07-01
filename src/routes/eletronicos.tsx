import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Smartphone, Laptop, Tablet } from "lucide-react";
import { eletronicos as seed, funcionarios } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";
import { useState, useMemo } from "react";

export const Route = createFileRoute("/eletronicos")({
  head: () => ({
    meta: [
      { title: "Eletrônicos — Agência OFP" },
      { name: "description", content: "Controle de eletrônicos da equipe." },
    ],
  }),
  component: Eletronicos,
});

const tipoIcone: Record<string, React.ComponentType<{ className?: string }>> = {
  Celular: Smartphone,
  Notebook: Laptop,
  Tablet: Tablet,
};

const tipoCor: Record<string, string> = {
  Celular: "bg-blue-50 text-blue-700 border-blue-200",
  Notebook: "bg-amber-50 text-amber-700 border-amber-200",
  Tablet: "bg-rose-50 text-rose-700 border-rose-200",
};

function Eletronicos() {
  // One-time wipe of legacy preview data persisted in localStorage
  if (
    typeof window !== "undefined" &&
    !window.localStorage.getItem("hotmetrics:eletronicos:reset:v1")
  ) {
    window.localStorage.removeItem("hotmetrics:eletronicos");
    window.localStorage.setItem("hotmetrics:eletronicos:reset:v1", "1");
  }
  const { items: eletronicos, add } = useEntityList("eletronicos", seed);
  const [busca, setBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<string>("Todos");

  const tipos = useMemo(() => {
    const set = new Set(eletronicos.map((e) => e.tipo));
    return ["Todos", ...Array.from(set)];
  }, [eletronicos]);

  const filtrados = useMemo(() => {
    return eletronicos.filter((e) => {
      const matchBusca =
        e.modelo.toLowerCase().includes(busca.toLowerCase()) ||
        e.marca.toLowerCase().includes(busca.toLowerCase()) ||
        e.funcionario.toLowerCase().includes(busca.toLowerCase());
      const matchTipo = filtroTipo === "Todos" || e.tipo === filtroTipo;
      return matchBusca && matchTipo;
    });
  }, [busca, filtroTipo, eletronicos]);

  const total = eletronicos.length;
  const porTipo = useMemo(() => {
    const map: Record<string, number> = {};
    eletronicos.forEach((e) => {
      map[e.tipo] = (map[e.tipo] || 0) + 1;
    });
    return map;
  }, [eletronicos]);

  return (
    <AppShell
      title="Eletrônicos da equipe"
      subtitle={`${total} dispositivos em posse de ${new Set(eletronicos.map((e) => e.funcionario)).size} colaboradores`}
      actions={
        <EntityFormDialog
          title="Novo equipamento"
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Novo equipamento
            </Button>
          }
          fields={[
            {
              name: "tipo",
              label: "Tipo",
              type: "select",
              options: ["Celular", "Notebook", "Tablet", "Câmera", "Microfone", "Outro"],
              required: true,
            },
            { name: "marca", label: "Marca", type: "text", required: true },
            { name: "modelo", label: "Modelo", type: "text", required: true },
            {
              name: "funcionario",
              label: "Funcionário",
              type: "select",
              options: funcionarios.map((f) => f.nome),
              required: true,
            },
            { name: "dataEntrega", label: "Data de entrega", type: "date", required: true },
            {
              name: "status",
              label: "Status",
              type: "select",
              options: ["Ativo", "Em manutenção", "Devolvido"],
              defaultValue: "Ativo",
            },
            { name: "observacao", label: "Observação", type: "textarea" },
          ]}
          onSubmit={(v) =>
            add({
              tipo: String(v.tipo),
              marca: String(v.marca),
              modelo: String(v.modelo),
              funcionario: String(v.funcionario),
              dataEntrega: String(v.dataEntrega),
              status: String(v.status || "Ativo"),
              observacao: String(v.observacao || ""),
            })
          }
        />
      }
    >
      {/* KPIs rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Object.entries(porTipo).map(([tipo, qtd]) => {
          const Icon = tipoIcone[tipo] || Smartphone;
          return (
            <Card
              key={tipo}
              className="p-4 border-border shadow-[var(--shadow-soft)] flex items-center gap-4"
            >
              <div
                className={`h-10 w-10 rounded-lg grid place-items-center border ${tipoCor[tipo] || "bg-muted"}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-semibold font-display">{qtd}</div>
                <div className="text-xs text-muted-foreground">{tipo + (qtd > 1 ? "s" : "")}</div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar modelo, marca ou funcionário…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {tipos.map((t) => (
            <button
              key={t}
              onClick={() => setFiltroTipo(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                filtroTipo === t
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtrados.map((e) => {
          const Icon = tipoIcone[e.tipo] || Smartphone;
          return (
            <Card key={e.id} className="p-5 border-border shadow-[var(--shadow-soft)]">
              <div className="flex items-start gap-4">
                <div
                  className={`h-12 w-12 rounded-xl grid place-items-center border ${tipoCor[e.tipo] || "bg-muted"}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display text-base font-semibold leading-tight truncate">
                    {e.modelo}
                  </div>
                  <div className="text-sm text-muted-foreground">{e.marca}</div>
                </div>
                <Badge className="bg-[color:var(--color-success)] text-[color:var(--color-success-foreground)]">
                  {e.status}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Funcionário
                  </div>
                  <div className="font-medium truncate">{e.funcionario}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Entrega
                  </div>
                  <div className="font-medium">
                    {new Date(e.dataEntrega).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              </div>

              {e.observacao && (
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                    Observação
                  </div>
                  <div className="text-sm text-muted-foreground">{e.observacao}</div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {filtrados.length === 0 && (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Nenhum equipamento encontrado para os filtros selecionados.
        </div>
      )}
    </AppShell>
  );
}
