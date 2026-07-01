import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

export const Route = createFileRoute("/trafego")({
  head: () => ({ meta: [{ title: "Tráfego digital — Agência OFP" }] }),
  component: TrafegoPage,
});

function TrafegoPage() {
  return (
    <AppShell title="Tráfego digital" subtitle="Consolidado geral — preenchimento manual">
      <ManualBoard
        storageKey="wf:manual:trafego:total"
        description="Insira aqui os totais consolidados de tráfego do período."
        metrics={[
          { key: "acessos", label: "Acessos" },
          { key: "visitantes", label: "Visitantes únicos" },
          { key: "cliques", label: "Cliques" },
          { key: "conversao", label: "Conversão", suffix: "%" },
        ]}
      />
    </AppShell>
  );
}
