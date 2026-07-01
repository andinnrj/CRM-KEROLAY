import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { MousePointerClick, Trash2 } from "lucide-react";
import { clearClicks, getClicks, subscribeClicks, type TrackedClick } from "@/lib/click-tracker";

export const Route = createFileRoute("/cliques")({
  component: CliquesPage,
});

function CliquesPage() {
  const [clicks, setClicks] = useState<TrackedClick[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    setClicks(getClicks());
    const unsub = subscribeClicks(() => setClicks(getClicks()));
    return () => {
      unsub();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return clicks;
    return clicks.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.path.toLowerCase().includes(q) ||
        (c.href ?? "").toLowerCase().includes(q),
    );
  }, [clicks, filter]);

  const byPath = useMemo(() => {
    const map = new Map<string, number>();
    clicks.forEach((c) => map.set(c.path, (map.get(c.path) ?? 0) + 1));
    return [...map.entries()]
      .map(([path, total]) => ({ path, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [clicks]);

  const byLabel = useMemo(() => {
    const map = new Map<string, number>();
    clicks.forEach((c) => map.set(c.label, (map.get(c.label) ?? 0) + 1));
    return [...map.entries()]
      .map(([label, total]) => ({ label, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [clicks]);

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return clicks.filter((c) => c.ts >= start.getTime()).length;
  }, [clicks]);

  return (
    <AppShell
      title="Cliques internos"
      subtitle="Cada clique dentro do Agência OFP é registrado aqui em tempo real."
      actions={
        <Button data-no-track variant="outline" size="sm" onClick={() => clearClicks()}>
          <Trash2 className="h-4 w-4 mr-2" />
          Limpar histórico
        </Button>
      }
    >
      <div data-no-track className="grid gap-4 md:grid-cols-4">
        <KPI label="Total de cliques" value={clicks.length} />
        <KPI label="Hoje" value={today} />
        <KPI label="Telas com clique" value={new Set(clicks.map((c) => c.path)).size} />
        <KPI
          label="Último clique"
          value={clicks[0] ? new Date(clicks[0].ts).toLocaleTimeString() : "—"}
        />
      </div>

      <div data-no-track className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top telas</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPath} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="path"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  width={120}
                />

                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top ações</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byLabel} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="label"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  width={140}
                />

                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card data-no-track>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base flex items-center gap-2">
            <MousePointerClick className="h-4 w-4" />
            Cliques recentes
          </CardTitle>
          <Input
            placeholder="Filtrar por ação, tela ou link…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-xs"
          />
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Nenhum clique registrado ainda. Navegue pelo sistema para popular esta lista.
            </div>
          ) : (
            <div className="max-h-[520px] overflow-auto rounded-md border border-border">
              <Table>
                <TableHeader className="bg-secondary/40 sticky top-0">
                  <TableRow>
                    <TableHead>Horário</TableHead>
                    <TableHead>Tela</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead>Elemento</TableHead>
                    <TableHead>Link</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.slice(0, 200).map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {new Date(c.ts).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{c.path}</TableCell>
                      <TableCell className="max-w-[280px] truncate">{c.label}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {c.tag}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                        {c.href ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

function KPI({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
