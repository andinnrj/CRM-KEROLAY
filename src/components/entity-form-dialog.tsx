import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type FieldDef =
  | {
      name: string;
      label: string;
      type: "text" | "date" | "email" | "tel" | "textarea";
      placeholder?: string;
      defaultValue?: string;
      required?: boolean;
    }
  | {
      name: string;
      label: string;
      type: "number";
      placeholder?: string;
      defaultValue?: number;
      required?: boolean;
      step?: string;
      min?: number;
    }
  | {
      name: string;
      label: string;
      type: "select";
      options: readonly string[] | string[];
      defaultValue?: string;
      required?: boolean;
    };

interface Props<T> {
  trigger: ReactNode;
  title: string;
  description?: string;
  fields: FieldDef[];
  onSubmit: (values: Record<string, string | number>) => T;
  submitLabel?: string;
}

export function EntityFormDialog<T>({
  trigger,
  title,
  description,
  fields,
  onSubmit,
  submitLabel = "Salvar",
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((f) => [
        f.name,
        f.type === "number"
          ? String(f.defaultValue ?? 0)
          : String((f as { defaultValue?: string }).defaultValue ?? ""),
      ]),
    ),
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed: Record<string, string | number> = {};
    for (const f of fields) {
      const raw = values[f.name] ?? "";
      parsed[f.name] = f.type === "number" ? Number(raw || 0) : raw;
    }
    onSubmit(parsed);
    setOpen(false);
    // reset
    setValues(
      Object.fromEntries(
        fields.map((f) => [
          f.name,
          f.type === "number"
            ? String(f.defaultValue ?? 0)
            : String((f as { defaultValue?: string }).defaultValue ?? ""),
        ]),
      ),
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map((f) => (
            <div
              key={f.name}
              className={
                f.type === "textarea"
                  ? "sm:col-span-2 flex flex-col gap-1.5"
                  : "flex flex-col gap-1.5"
              }
            >
              <Label htmlFor={f.name} className="text-xs text-muted-foreground">
                {f.label}
              </Label>
              {f.type === "select" ? (
                <Select
                  value={values[f.name]}
                  onValueChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))}
                >
                  <SelectTrigger id={f.name}>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {f.options.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : f.type === "textarea" ? (
                <Textarea
                  id={f.name}
                  placeholder={f.placeholder}
                  value={values[f.name]}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.name]: e.target.value }))}
                  required={f.required}
                  rows={3}
                />
              ) : (
                <Input
                  id={f.name}
                  type={f.type}
                  placeholder={(f as { placeholder?: string }).placeholder}
                  value={values[f.name]}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.name]: e.target.value }))}
                  required={f.required}
                  step={f.type === "number" ? ((f as { step?: string }).step ?? "0.01") : undefined}
                  min={f.type === "number" ? (f as { min?: number }).min : undefined}
                />
              )}
            </div>
          ))}
          <DialogFooter className="sm:col-span-2 mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
