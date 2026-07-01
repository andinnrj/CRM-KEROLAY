import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

export function KpiCard({
  label,
  value,
  delta,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  delta?: number;
  icon?: LucideIcon;
  accent?: boolean;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <Card
      className={`p-5 border-border shadow-[var(--shadow-soft)] ${accent ? "text-primary-foreground border-transparent" : "bg-card"}`}
      style={accent ? { background: "var(--gradient-warm)" } : undefined}
    >
      <div className="flex items-start justify-between">
        <div
          className={`text-xs uppercase tracking-wider ${accent ? "text-primary-foreground/80" : "text-muted-foreground"}`}
        >
          {label}
        </div>
        {Icon && (
          <div
            className={`grid place-items-center h-8 w-8 rounded-lg ${accent ? "bg-white/20" : "bg-secondary"}`}
          >
            <Icon className={`h-4 w-4 ${accent ? "text-primary-foreground" : "text-primary"}`} />
          </div>
        )}
      </div>
      <div
        className={`mt-3 font-display text-2xl font-semibold tracking-tight ${accent ? "" : ""}`}
      >
        {value}
      </div>
      {typeof delta === "number" && (
        <div
          className={`mt-1 inline-flex items-center gap-1 text-xs ${accent ? "text-primary-foreground/90" : up ? "text-[color:var(--color-success)]" : "text-destructive"}`}
        >
          {up ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(delta).toFixed(1)}% vs. mês anterior
        </div>
      )}
    </Card>
  );
}
