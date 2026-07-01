import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

export const Route = createFileRoute("/botoes/$button")({
  head: () => ({ meta: [{ title: "Clique de botões — Agência OFP" }] }),
  component: ButtonsPage,
});

function ButtonsPage() {
  const { button } = Route.useParams();
  return (
    <AppShell title="Clique de botões" subtitle="Preenchimento manual por botão">
      <ManualBoard
        storageKey={`wf:manual:botoes:${button}`}
        description="Insira aqui os cliques registrados em cada botão do site."
        metrics={[
          { key: "home", label: "HOME (tela inicial)" },
          { key: "fatalfans", label: "FatalFans" },
          { key: "privacy", label: "Privacy" },
          { key: "closefans", label: "CloseFans" },
          { key: "telegram", label: "Telegram" },
        ]}
      />
    </AppShell>
  );
}
