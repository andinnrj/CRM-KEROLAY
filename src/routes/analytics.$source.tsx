import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

export const Route = createFileRoute("/analytics/$source")({
  head: () => ({ meta: [{ title: "Métricas do site — Agência OFP" }] }),
  component: SiteMetricsPage,
});

function SiteMetricsPage() {
  const { source } = Route.useParams();
  return (
    <AppShell title="Métricas do site" subtitle="Preenchimento manual">
      <ManualBoard
        storageKey={`wf:manual:analytics:${source}`}
        description="Insira aqui as métricas técnicas do site (dispositivos, navegadores, referrers)."
        metrics={[
          { key: "acessos", label: "Acessos" },
          { key: "visitantes", label: "Visitantes únicos" },
          { key: "cliques", label: "Cliques" },
          { key: "conversao", label: "Conversão", suffix: "%" },
          { key: "mobile", label: "Mobile", suffix: "%" },
          { key: "desktop", label: "Desktop", suffix: "%" },
        ]}
      />
    </AppShell>
  );
}
