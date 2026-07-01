import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

export const Route = createFileRoute("/analytics/")({
  head: () => ({ meta: [{ title: "Analytics — Agência OFP" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return (
    <AppShell title="Analytics do site" subtitle="Preenchimento manual">
      <ManualBoard
        storageKey="wf:manual:analytics:index"
        description="Insira aqui o consolidado de analytics do site."
        metrics={[
          { key: "visitantes", label: "Visitantes únicos" },
          { key: "sessoes", label: "Sessões" },
          { key: "pageviews", label: "Page views" },
          { key: "cliques", label: "Cliques (CTA)" },
        ]}
      />
    </AppShell>
  );
}
