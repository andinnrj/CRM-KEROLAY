import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ManualBoard } from "@/components/manual-board";

const REDE_DISPLAY: Record<string, string> = {
  twitter: "Twitter",
  instagram: "Instagram",
  tiktok: "TikTok",
  kwai: "Kwai",
  youtube: "YouTube",
};

export const Route = createFileRoute("/trafego-digital/$rede")({
  component: TrafegoDigitalRedePage,
});

function TrafegoDigitalRedePage() {
  const { rede } = Route.useParams();
  const displayName = REDE_DISPLAY[rede] ?? rede;

  return (
    <AppShell title={displayName} subtitle={`Tráfego digital — ${displayName}`}>
      <ManualBoard
        storageKey={`wf:manual:trafego:${rede}`}
        description={`Insira aqui os dados de tráfego vindos do ${displayName}.`}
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
