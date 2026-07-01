import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Save, RotateCcw } from "lucide-react";
import { DocumentUploader } from "./document-uploader";

export type ManualMetric = { key: string; label: string; suffix?: string };

type State = { metrics: Record<string, string>; notes: string };

function load(storageKey: string): State {
  if (typeof window === "undefined") return { metrics: {}, notes: "" };
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { metrics: {}, notes: "" };
    const parsed = JSON.parse(raw) as State;
    return { metrics: parsed.metrics ?? {}, notes: parsed.notes ?? "" };
  } catch {
    return { metrics: {}, notes: "" };
  }
}

export function ManualBoard({
  storageKey,
  metrics,
  notesLabel = "Observações",
  description,
}: {
  storageKey: string;
  metrics: ManualMetric[];
  notesLabel?: string;
  description?: string;
}) {
  const [state, setState] = useState<State>({ metrics: {}, notes: "" });
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setState(load(storageKey));
  }, [storageKey]);

  const save = (next: State) => {
    setState(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setSavedAt(Date.now());
    } catch {
      /* ignore */
    }
  };

  const reset = () => save({ metrics: {}, notes: "" });

  return (
    <div className="space-y-4">
      {description && <p className="text-sm text-muted-foreground">{description}</p>}

      <DocumentUploader
        metrics={metrics}
        onParsed={(parsed) =>
          save({
            metrics: { ...state.metrics, ...parsed.metrics },
            notes: parsed.notes || state.notes,
          })
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <Card key={m.key} className="p-4 border-border shadow-[var(--shadow-soft)]">
            <Label htmlFor={`${storageKey}-${m.key}`} className="text-xs text-muted-foreground">
              {m.label}
            </Label>
            <div className="mt-2 flex items-baseline gap-1">
              <Input
                id={`${storageKey}-${m.key}`}
                inputMode="decimal"
                placeholder="0"
                value={state.metrics[m.key] ?? ""}
                onChange={(e) =>
                  save({
                    ...state,
                    metrics: { ...state.metrics, [m.key]: e.target.value },
                  })
                }
                className="text-2xl font-display font-semibold h-11 px-2"
              />
              {m.suffix && <span className="text-sm text-muted-foreground">{m.suffix}</span>}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5 border-border shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between mb-3">
          <Label htmlFor={`${storageKey}-notes`} className="text-sm font-medium">
            {notesLabel}
          </Label>
          <div className="flex items-center gap-2">
            {savedAt && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Save className="h-3 w-3" /> salvo
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={reset} className="gap-1">
              <RotateCcw className="h-3 w-3" /> Limpar
            </Button>
          </div>
        </div>
        <Textarea
          id={`${storageKey}-notes`}
          placeholder="Cole aqui os dados manuais desta página (prints, listas, comentários)…"
          value={state.notes}
          onChange={(e) => save({ ...state, notes: e.target.value })}
          className="min-h-[220px] font-mono text-sm"
        />
      </Card>
    </div>
  );
}
