import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { metas, brl, num } from "@/lib/mock-data";

export const Route = createFileRoute("/metas")({
  head: () => ({
    meta: [
      { title: "Metas — Agência OFP" },
      { name: "description", content: "Metas mensais por área." },
    ],
  }),
  component: Metas,
});

function fmt(v: number, u: string) {
  return u === "BRL" ? brl(v) : `${num(v)} ${u}`;
}

function Metas() {
  return (
    <AppShell title="Metas do mês" subtitle="Objetivos por área · Junho · 2026">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {metas.map((m) => {
          const pct = Math.min(100, (m.atual / m.meta) * 100);
          const ok = m.atual >= m.meta;
          return (
            <Card key={m.area} className="p-5 border-border shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{m.area}</h3>
                <div
                  className={`text-sm font-medium ${ok ? "text-[color:var(--color-success)]" : "text-muted-foreground"}`}
                >
                  {pct.toFixed(0)}%
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <div className="font-display text-2xl font-semibold">{fmt(m.atual, m.unidade)}</div>
                <div className="text-sm text-muted-foreground">de {fmt(m.meta, m.unidade)}</div>
              </div>
              <Progress value={pct} className="mt-4 h-2" />
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
