import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

export const Route = createFileRoute("/trafego-whitefairy")({
  head: () => ({ meta: [{ title: "Tráfego Agência OFP — Agência OFP" }] }),
  component: TrafegoWhiteFairyPage,
});

function TrafegoWhiteFairyPage() {
  return (
    <AppShell title="Tráfego Agência OFP" subtitle="Preenchimento manual por fonte e por botão">
      <ManualBoard
        storageKey="wf:manual:trafego-whitefairy"
        description="Insira aqui os dados consolidados de tráfego do site Agência OFP."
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
