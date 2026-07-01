import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Download,
  Upload,
  Search,
  Building2,
  Users,
  Wallet,
  Scale,
  Megaphone,
  Layers,
  Folder,
} from "lucide-react";
import { documentos as seed, documentoCategorias, type DocumentoCategoria } from "@/lib/mock-data";
import { useEntityList } from "@/lib/use-entity-list";
import { EntityFormDialog } from "@/components/entity-form-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/documentos")({
  head: () => ({
    meta: [
      { title: "Documentos — Agência OFP" },
      { name: "description", content: "Contratos, NFs, comprovantes e certificados." },
    ],
  }),
  component: Documentos,
});

const categoriaIcon: Record<DocumentoCategoria, typeof Building2> = {
  Empresa: Building2,
  Equipe: Users,
  Financeiro: Wallet,
  Jurídico: Scale,
  Marketing: Megaphone,
  Plataformas: Layers,
  Outros: Folder,
};

type Filtro = "Todos" | DocumentoCategoria;

function Documentos() {
  const { items: documentos, add } = useEntityList("documentos", seed);
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [busca, setBusca] = useState("");

  const contagem = useMemo(() => {
    const map: Record<string, number> = { Todos: documentos.length };
    for (const c of documentoCategorias)
      map[c] = documentos.filter((d) => d.categoria === c).length;
    return map;
  }, [documentos]);

  const lista = useMemo(() => {
    return documentos
      .filter((d) => (filtro === "Todos" ? true : d.categoria === filtro))
      .filter((d) => (busca ? d.nome.toLowerCase().includes(busca.toLowerCase()) : true));
  }, [filtro, busca, documentos]);

  return (
    <AppShell
      title="Documentos"
      subtitle="Contratos, NFs, comprovantes e certificados organizados por categoria."
      actions={
        <EntityFormDialog
          title="Enviar arquivo"
          description="Registre um novo documento."
          trigger={
            <Button className="gap-2">
              <Upload className="h-4 w-4" /> Enviar arquivo
            </Button>
          }
          fields={[
            { name: "nome", label: "Nome do arquivo", type: "text", required: true },
            {
              name: "tipo",
              label: "Tipo",
              type: "select",
              options: [
                "Contrato",
                "Nota Fiscal",
                "Comprovante",
                "Confidencialidade",
                "Relatório",
                "Certificado",
                "Termo",
                "Briefing",
                "Extrato",
                "Backup",
                "Documento",
              ],
              required: true,
            },
            {
              name: "categoria",
              label: "Categoria",
              type: "select",
              options: [...documentoCategorias],
              required: true,
            },
            { name: "data", label: "Data", type: "date", required: true },
            { name: "tamanho", label: "Tamanho", type: "text", placeholder: "ex: 1.2 MB" },
          ]}
          onSubmit={(v) =>
            add({
              nome: String(v.nome),
              tipo: String(v.tipo),
              categoria: String(v.categoria) as DocumentoCategoria,
              data: String(v.data),
              tamanho: String(v.tamanho || "—"),
            })
          }
        />
      }
    >
      {/* Resumo por categoria */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-4">
        {documentoCategorias.map((c) => {
          const Icon = categoriaIcon[c];
          const ativo = filtro === c;
          return (
            <button
              key={c}
              onClick={() => setFiltro(ativo ? "Todos" : c)}
              className={`text-left p-4 rounded-lg border transition-all ${ativo ? "border-primary bg-primary/5 shadow-[var(--shadow-soft)]" : "border-border bg-card hover:border-primary/40"}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="grid place-items-center h-8 w-8 rounded-md bg-secondary">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground">{contagem[c] || 0} arquivos</span>
              </div>
              <div className="text-sm font-medium">{c}</div>
            </button>
          );
        })}
      </div>

      {/* Filtros + busca */}
      <Card className="p-4 mb-4 border-border shadow-[var(--shadow-soft)] flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["Todos", ...documentoCategorias] as Filtro[]).map((c) => (
            <button
              key={c}
              onClick={() => setFiltro(c)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${filtro === c ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:text-foreground"}`}
            >
              {c} <span className="opacity-60">· {contagem[c] || 0}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar documento..."
            className="pl-9"
          />
        </div>
      </Card>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lista.map((d) => (
          <Card
            key={d.id}
            className="p-5 border-border shadow-[var(--shadow-soft)] flex items-start gap-4"
          >
            <div className="grid place-items-center h-12 w-12 rounded-lg bg-secondary">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{d.nome}</div>
              <div className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-border">
                  {d.categoria}
                </Badge>
                <Badge variant="outline" className="border-border">
                  {d.tipo}
                </Badge>
                <span>{new Date(d.data).toLocaleDateString("pt-BR")}</span>
                <span>· {d.tamanho}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                toast.info(`"${d.nome}"`, {
                  description: "Faça o upload do arquivo no Storage para habilitar o download.",
                })
              }
            >
              <Download className="h-4 w-4" />
            </Button>
          </Card>
        ))}
        {lista.length === 0 && (
          <Card className="p-8 col-span-full text-center text-sm text-muted-foreground border-border">
            Nenhum documento encontrado.
          </Card>
        )}
      </div>
    </AppShell>
  );
}
