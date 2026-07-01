import { useRef, useState } from "react";
import { Upload, FileCheck2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ManualMetric } from "./manual-board";

export type ParsedDoc = { metrics: Record<string, string>; notes: string };

function normalize(str: string): string {
  return str
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function matchKey(raw: string, metrics: ManualMetric[]): string | null {
  const n = normalize(raw);
  if (!n) return null;
  // exact key match
  const exact = metrics.find((m) => normalize(m.key) === n);
  if (exact) return exact.key;
  // exact label match
  const byLabel = metrics.find((m) => normalize(m.label) === n);
  if (byLabel) return byLabel.key;
  // contains
  const partial = metrics.find(
    (m) => n.includes(normalize(m.key)) || normalize(m.label).includes(n),
  );
  return partial?.key ?? null;
}

function cleanValue(v: unknown): string {
  if (v == null) return "";
  const s = String(v).trim();
  // Strip currency/thousand separators but keep decimal
  return s
    .replace(/[R$\s%]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(/,/g, ".");
}

async function parseXlsx(file: File, metrics: ManualMetric[]): Promise<ParsedDoc> {
  const XLSX = await import("xlsx");
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const out: Record<string, string> = {};
  let notes = "";

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: "" });
    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 2) continue;
      const keyRaw = row[0];
      const valueRaw = row[1];
      const key = matchKey(String(keyRaw), metrics);
      if (key) {
        out[key] = cleanValue(valueRaw);
      } else if (
        normalize(String(keyRaw)) === "observacoes" ||
        normalize(String(keyRaw)) === "notes"
      ) {
        notes = String(valueRaw ?? "");
      }
    }
  }
  return { metrics: out, notes };
}

async function parsePdf(file: File, metrics: ManualMetric[]): Promise<ParsedDoc> {
  const pdfjs = await import("pdfjs-dist");
  // Use bundled worker
  const worker = await import("pdfjs-dist/build/pdf.worker.mjs?url");
  (
    pdfjs as unknown as { GlobalWorkerOptions: { workerSrc: string } }
  ).GlobalWorkerOptions.workerSrc = worker.default;

  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let fullText = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items
      .map((it) => ("str" in it ? (it as { str: string }).str : ""))
      .join(" ");
    fullText += line + "\n";
  }

  const out: Record<string, string> = {};
  const lines = fullText.split(/[\n\r]+/);
  for (const l of lines) {
    // "chave: valor" or "chave\tvalor" or "chave    123"
    const m = l.match(/^\s*([^:\t]+?)[:\t]\s*(.+?)\s*$/);
    if (!m) continue;
    const key = matchKey(m[1], metrics);
    if (key) out[key] = cleanValue(m[2]);
  }
  return { metrics: out, notes: `Importado do PDF: ${file.name}` };
}

export function DocumentUploader({
  metrics,
  onParsed,
}: {
  metrics: ManualMetric[];
  onParsed: (parsed: ParsedDoc) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading"; name: string }
    | { kind: "ok"; name: string; count: number }
    | { kind: "error"; msg: string }
  >({ kind: "idle" });

  const handle = async (file: File) => {
    setStatus({ kind: "loading", name: file.name });
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      let parsed: ParsedDoc;
      if (ext === "xlsx" || ext === "xls" || ext === "csv") {
        parsed = await parseXlsx(file, metrics);
      } else if (ext === "pdf") {
        parsed = await parsePdf(file, metrics);
      } else {
        throw new Error("Formato não suportado. Use .xlsx, .csv ou .pdf");
      }
      const count = Object.keys(parsed.metrics).length;
      if (count === 0) throw new Error("Nenhuma métrica reconhecida no documento.");
      onParsed(parsed);
      setStatus({ kind: "ok", name: file.name, count });
    } catch (e) {
      setStatus({ kind: "error", msg: (e as Error).message });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
          e.target.value = "";
        }}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        className="gap-2"
      >
        <Upload className="h-4 w-4" />
        Importar documento
      </Button>
      {status.kind === "loading" && (
        <span className="text-xs text-muted-foreground">Lendo {status.name}…</span>
      )}
      {status.kind === "ok" && (
        <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <FileCheck2 className="h-3 w-3" /> {status.count} métricas importadas de {status.name}
        </span>
      )}
      {status.kind === "error" && (
        <span className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" /> {status.msg}
        </span>
      )}
    </div>
  );
}
