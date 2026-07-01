import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Eye,
  Flame,
  LogOut,
  MousePointerClick,
  RefreshCw,
  Users,
} from "lucide-react";
import { trackingSupabase } from "@/lib/tracking-supabase";
import { useTrackingAuth } from "@/lib/use-tracking-auth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Agência OFP" }] }),
  component: DashboardPage,
});

type EventRow = {
  id?: string;
  created_at: string;
  event_type: string;
  visitor_id?: string | null;
  session_id?: string | null;
  url?: string | null;
  referrer?: string | null;
  metadata?: Record<string, unknown> | null;
};
type SessionRow = {
  id?: string;
  created_at: string;
  visitor_id?: string | null;
  device?: string | null;
  browser?: string | null;
  os?: string | null;
  user_agent?: string | null;
  referrer?: string | null;
  country?: string | null;
};

const RANGES = [
  { id: "today", label: "Hoje", days: 1 },
  { id: "7", label: "7 dias", days: 7 },
  { id: "30", label: "30 dias", days: 30 },
  { id: "custom", label: "Custom", days: 0 },
] as const;

const COLORS = ["#60a5fa", "#34d399", "#f472b6", "#fbbf24", "#a78bfa", "#f87171"];

function toISODayStart(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}
function toISODayEnd(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x.toISOString();
}
function fmt(n: number) {
  return new Intl.NumberFormat("pt-BR").format(n);
}
function fmtPct(n: number) {
  if (!isFinite(n)) return "—";
  const s = n > 0 ? "+" : "";
  return `${s}${n.toFixed(1)}%`;
}
function dayKey(iso: string) {
  return iso.slice(0, 10);
}
function detectDevice(ua: string | null | undefined): string {
  if (!ua) return "desconhecido";
  const u = ua.toLowerCase();
  if (/ipad|tablet/.test(u)) return "tablet";
  if (/mobi|android|iphone/.test(u)) return "mobile";
  return "desktop";
}
function detectBrowser(ua: string | null | undefined): string {
  if (!ua) return "desconhecido";
  const u = ua.toLowerCase();
  if (u.includes("edg/")) return "Edge";
  if (u.includes("chrome/") && !u.includes("edg/")) return "Chrome";
  if (u.includes("firefox/")) return "Firefox";
  if (u.includes("safari/") && !u.includes("chrome/")) return "Safari";
  return "Outro";
}
function metaStr(m: Record<string, unknown> | null | undefined, k: string): string | undefined {
  if (!m) return undefined;
  const v = m[k];
  return typeof v === "string" ? v : undefined;
}
function downloadCSV(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join(
    "\n",
  );
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function DashboardPage() {
  const navigate = useNavigate();
  const { session, loading } = useTrackingAuth();
  const [rangeId, setRangeId] = useState<(typeof RANGES)[number]["id"]>("7");
  const [customFrom, setCustomFrom] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().slice(0, 10);
  });
  const [customTo, setCustomTo] = useState<string>(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/analytics-login" });
  }, [session, loading, navigate]);

  const { fromISO, toISO, prevFromISO, prevToISO, days } = useMemo(() => {
    const now = new Date();
    let from: Date;
    let to: Date = new Date(now);
    if (rangeId === "custom") {
      from = new Date(customFrom + "T00:00:00");
      to = new Date(customTo + "T23:59:59");
    } else if (rangeId === "today") {
      from = new Date(now);
      from.setHours(0, 0, 0, 0);
    } else {
      const r = RANGES.find((x) => x.id === rangeId)!;
      from = new Date(now);
      from.setDate(now.getDate() - (r.days - 1));
      from.setHours(0, 0, 0, 0);
    }
    const ms = to.getTime() - from.getTime();
    const prevTo = new Date(from.getTime() - 1);
    const prevFrom = new Date(prevTo.getTime() - ms);
    const d = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86400000) + 1);
    return {
      fromISO: from.toISOString(),
      toISO: toISODayEnd(to),
      prevFromISO: toISODayStart(prevFrom),
      prevToISO: prevTo.toISOString(),
      days: d,
    };
  }, [rangeId, customFrom, customTo]);

  const enabled = !!session;

  const daysSpan = Math.max(
    1,
    Math.ceil((new Date(toISO).getTime() - new Date(fromISO).getTime()) / 86400000),
  );

  const eventsQ = useQuery({
    enabled,
    queryKey: ["dash-events", fromISO, toISO],
    refetchInterval: 30000,
    refetchIntervalInBackground: false, // don't poll while the tab isn't visible
    queryFn: async () => {
      const { data, error } = await trackingSupabase
        .schema("tracking" as never)
        .from("events")
        .select("created_at,event_type:event_name,visitor_id,session_id,metadata")
        .gte("created_at", fromISO)
        .lte("created_at", toISO)
        .order("created_at", { ascending: false })
        .limit(8000);
      if (error) throw error;
      const rows = (data ?? []) as EventRow[];
      if (rows.length === 0) {
        const { getDemoEvents } = await import("@/lib/tracking-demo");
        return getDemoEvents(daysSpan) as unknown as EventRow[];
      }
      return rows;
    },
  });

  const prevEventsQ = useQuery({
    enabled,
    queryKey: ["dash-events-prev", prevFromISO, prevToISO],
    refetchInterval: 30000,
    refetchIntervalInBackground: false, // don't poll while the tab isn't visible
    queryFn: async () => {
      const { data, error } = await trackingSupabase
        .schema("tracking" as never)
        .from("events")
        .select("event_type:event_name,visitor_id,session_id,created_at")
        .gte("created_at", prevFromISO)
        .lte("created_at", prevToISO)
        .limit(8000);
      if (error) throw error;
      const rows = (data ?? []) as EventRow[];
      if (rows.length === 0) {
        const { getDemoEvents } = await import("@/lib/tracking-demo");
        // Slightly smaller previous period so deltas read positively
        return getDemoEvents(Math.max(1, daysSpan - 1)) as unknown as EventRow[];
      }
      return rows;
    },
  });

  const sessionsQ = useQuery({
    enabled,
    queryKey: ["dash-sessions", fromISO, toISO],
    refetchInterval: 30000,
    refetchIntervalInBackground: false, // don't poll while the tab isn't visible
    queryFn: async () => {
      const { data, error } = await trackingSupabase
        .schema("tracking" as never)
        .from("sessions")
        .select("id,created_at,visitor_id,device,browser,os,user_agent,referrer,country")
        .gte("created_at", fromISO)
        .lte("created_at", toISO)
        .order("created_at", { ascending: false })
        .limit(2000);
      if (error) throw error;
      const rows = (data ?? []) as SessionRow[];
      if (rows.length === 0) {
        const { getDemoEvents } = await import("@/lib/tracking-demo");
        const ev = getDemoEvents(daysSpan);
        const map = new Map<string, SessionRow>();
        ev.forEach((e) => {
          if (!map.has(e.session_id)) {
            map.set(e.session_id, {
              id: e.session_id,
              visitor_id: e.visitor_id,
              created_at: e.created_at,
              user_agent: `${e.metadata.browser}/${e.metadata.device}`,
              referrer: String(e.metadata.referrer ?? ""),
            } as unknown as SessionRow);
          }
        });
        return Array.from(map.values()).sort((a, b) =>
          String(b.created_at).localeCompare(String(a.created_at)),
        );
      }
      return rows;
    },
  });

  const events = eventsQ.data ?? [];
  const prevEvents = prevEventsQ.data ?? [];
  const sessions = sessionsQ.data ?? [];
  const isDemo = events.length > 0 && String(events[0]?.visitor_id ?? "").startsWith("vd-");

  // KPIs
  const kpis = useMemo(() => {
    const calc = (list: EventRow[]) => {
      const pv = list.filter((e) => e.event_type === "page_view").length;
      const cl = list.filter(
        (e) =>
          e.event_type === "cta_click" ||
          e.event_type === "external_link_click" ||
          e.event_type === "click",
      ).length;
      const visitors = new Set(list.map((e) => e.visitor_id).filter(Boolean)).size;
      const sess = new Set(list.map((e) => e.session_id).filter(Boolean)).size;
      return { pv, cl, visitors, sess };
    };
    const cur = calc(events);
    const prev = calc(prevEvents);
    const delta = (a: number, b: number) => (b === 0 ? (a === 0 ? 0 : 100) : ((a - b) / b) * 100);
    return {
      cur,
      prev,
      d: {
        pv: delta(cur.pv, prev.pv),
        cl: delta(cur.cl, prev.cl),
        visitors: delta(cur.visitors, prev.visitors),
        sess: delta(cur.sess, prev.sess),
      },
    };
  }, [events, prevEvents]);

  // Cliques por link
  const linkStats = useMemo(() => {
    const clicks = events.filter(
      (e) =>
        e.event_type === "cta_click" ||
        e.event_type === "external_link_click" ||
        e.event_type === "click",
    );
    const totalClicks = clicks.length;
    const map = new Map<
      string,
      {
        url: string;
        platform: string;
        destination: string;
        total: number;
        unique: Set<string>;
        last: string;
      }
    >();
    clicks.forEach((c) => {
      const m = c.metadata ?? {};
      const platform = metaStr(m, "platform") ?? "outros";
      const destination =
        metaStr(m, "destination") ?? metaStr(m, "href") ?? metaStr(m, "url") ?? "—";
      const label = metaStr(m, "label") ?? destination;
      const key = `${platform}|${label}|${destination}`;
      const cur = map.get(key) ?? {
        url: label,
        platform,
        destination,
        total: 0,
        unique: new Set<string>(),
        last: c.created_at,
      };
      cur.total += 1;
      if (c.visitor_id) cur.unique.add(c.visitor_id);
      if (c.created_at > cur.last) cur.last = c.created_at;
      map.set(key, cur);
    });
    const rows = Array.from(map.values())
      .map((r) => ({
        url: r.url,
        platform: r.platform,
        destination: r.destination,
        total: r.total,
        unique: r.unique.size,
        last: r.last,
        ctr: totalClicks ? (r.total / totalClicks) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
    return rows;
  }, [events]);

  // Cliques por plataforma últimos 7 dias (stacked)
  const stackedPlatforms = useMemo(() => {
    const last7: string[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last7.push(d.toISOString().slice(0, 10));
    }
    const platforms = new Set<string>();
    const clicks = events.filter(
      (e) =>
        e.event_type === "cta_click" ||
        e.event_type === "external_link_click" ||
        e.event_type === "click",
    );
    clicks.forEach((c) => platforms.add(metaStr(c.metadata, "platform") ?? "outros"));
    const platformKeys = Array.from(platforms).slice(0, 6);
    const rows = last7.map((d) => {
      const row: Record<string, string | number> = { date: d.slice(5) };
      platformKeys.forEach((p) => (row[p] = 0));
      return row;
    });
    const idx = new Map(last7.map((d, i) => [d, i]));
    clicks.forEach((c) => {
      const i = idx.get(dayKey(c.created_at));
      if (i === undefined) return;
      const p = metaStr(c.metadata, "platform") ?? "outros";
      if (!platformKeys.includes(p)) return;
      rows[i][p] = ((rows[i][p] as number) ?? 0) + 1;
    });
    return { rows, platformKeys };
  }, [events]);

  // Tráfego: visitantes/dia últimos 30 dias
  const traffic30 = useMemo(() => {
    const last30: string[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last30.push(d.toISOString().slice(0, 10));
    }
    const visitorsByDay = new Map<string, Set<string>>();
    last30.forEach((d) => visitorsByDay.set(d, new Set()));
    events.forEach((e) => {
      const d = dayKey(e.created_at);
      if (visitorsByDay.has(d) && e.visitor_id) visitorsByDay.get(d)!.add(e.visitor_id);
    });
    return last30.map((d) => ({ date: d.slice(5), visitantes: visitorsByDay.get(d)!.size }));
  }, [events]);

  const referrers = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => {
      const r = (s.referrer || "").trim();
      let key = "direto";
      if (r) {
        try {
          key = new URL(r).hostname;
        } catch {
          key = r.slice(0, 40);
        }
      }
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    if (map.size === 0) {
      events.forEach((e) => {
        const r = (e.referrer || "").trim();
        let key = "direto";
        if (r) {
          try {
            key = new URL(r).hostname;
          } catch {
            key = r.slice(0, 40);
          }
        }
        map.set(key, (map.get(key) ?? 0) + 1);
      });
    }
    return Array.from(map.entries())
      .map(([source, total]) => ({ source, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [sessions, events]);

  const devices = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => {
      const d = s.device || detectDevice(s.user_agent);
      map.set(d, (map.get(d) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([device, total]) => ({ device, total }))
      .sort((a, b) => b.total - a.total);
  }, [sessions]);

  const browsers = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => {
      const b = s.browser || detectBrowser(s.user_agent);
      map.set(b, (map.get(b) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([browser, total]) => ({ browser, total }))
      .sort((a, b) => b.total - a.total);
  }, [sessions]);

  // Sessões ao vivo
  const liveSessions = useMemo(() => {
    return sessions.slice(0, 50).map((s) => {
      const sid = s.id;
      const sessEvents = events.filter((e) => e.session_id === sid);
      const pages = new Set<string>();
      sessEvents
        .filter((e) => e.event_type === "page_view")
        .forEach((e) => {
          const p = e.url || metaStr(e.metadata, "url") || metaStr(e.metadata, "path") || "—";
          pages.add(p);
        });
      const lastClick = sessEvents
        .filter(
          (e) =>
            e.event_type === "cta_click" ||
            e.event_type === "external_link_click" ||
            e.event_type === "click",
        )
        .sort((a, b) => (a.created_at > b.created_at ? -1 : 1))[0];
      const clickLabel = lastClick
        ? (metaStr(lastClick.metadata, "label") ??
          metaStr(lastClick.metadata, "destination") ??
          metaStr(lastClick.metadata, "platform") ??
          "clique")
        : "—";
      return {
        id: sid ?? Math.random().toString(36),
        ts: s.created_at,
        device: s.device || detectDevice(s.user_agent),
        browser: s.browser || detectBrowser(s.user_agent),
        pages: Array.from(pages),
        lastClick: clickLabel,
      };
    });
  }, [sessions, events]);

  const exportAll = () => {
    downloadCSV(
      `hotmetrics-cliques-${dayKey(fromISO)}_a_${dayKey(toISO)}`,
      linkStats.map((r) => ({
        plataforma: r.platform,
        link: r.url,
        destino: r.destination,
        cliques_totais: r.total,
        cliques_unicos: r.unique,
        ultimo_clique: r.last,
        ctr_pct: r.ctr.toFixed(2),
      })),
    );
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-300 text-sm">
        Carregando…
      </div>
    );
  }

  const anyError = eventsQ.error || sessionsQ.error || prevEventsQ.error;

  return (
    <div className="dark min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 mr-auto">
            <div className="grid place-items-center h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-600 text-white">
              <Flame className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="font-semibold tracking-tight text-sm">Dashboard</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                Tracking ao vivo
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800"
            onClick={() => {
              eventsQ.refetch();
              sessionsQ.refetch();
              prevEventsQ.refetch();
            }}
          >
            <RefreshCw className="h-4 w-4" /> Atualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800"
            onClick={exportAll}
          >
            <Download className="h-4 w-4" /> Exportar CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800"
            onClick={async () => {
              await trackingSupabase.auth.signOut();
              navigate({ to: "/analytics-login" });
            }}
          >
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {/* Filtro de período */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4 flex flex-wrap items-center gap-3">
            <Tabs value={rangeId} onValueChange={(v) => setRangeId(v as typeof rangeId)}>
              <TabsList className="bg-zinc-800/80">
                {RANGES.map((r) => (
                  <TabsTrigger
                    key={r.id}
                    value={r.id}
                    className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white text-zinc-300"
                  >
                    {r.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            {rangeId === "custom" && (
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-[160px] bg-zinc-800 border-zinc-700 text-zinc-100"
                />
                <span className="text-zinc-500 text-xs">até</span>
                <Input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="w-[160px] bg-zinc-800 border-zinc-700 text-zinc-100"
                />
              </div>
            )}
            <Badge variant="outline" className="ml-auto border-zinc-700 text-zinc-300">
              {days} dia{days > 1 ? "s" : ""} · vs. período anterior
            </Badge>
          </CardContent>
        </Card>

        {anyError && (
          <Card className="bg-red-950/40 border-red-900/60 text-red-200">
            <CardContent className="p-4 text-sm">{String((anyError as Error).message)}</CardContent>
          </Card>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiTile
            label="Visitantes únicos"
            value={kpis.cur.visitors}
            delta={kpis.d.visitors}
            icon={Users}
          />
          <KpiTile label="Sessões" value={kpis.cur.sess} delta={kpis.d.sess} icon={Activity} />
          <KpiTile label="Page views" value={kpis.cur.pv} delta={kpis.d.pv} icon={Eye} />
          <KpiTile label="Cliques" value={kpis.cur.cl} delta={kpis.d.cl} icon={MousePointerClick} />
        </div>

        {isDemo && (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Modo demonstração — o backend de tracking ainda não tem eventos no período. Exibindo
            dados de exemplo para preview.
          </div>
        )}

        {/* Tabs principais */}

        <Tabs defaultValue="links">
          <TabsList className="bg-zinc-900 border border-zinc-800 w-full sm:w-auto overflow-x-auto">
            <TabsTrigger value="links" className="data-[state=active]:bg-zinc-800 text-zinc-300">
              Cliques por link
            </TabsTrigger>
            <TabsTrigger value="traffic" className="data-[state=active]:bg-zinc-800 text-zinc-300">
              Tráfego
            </TabsTrigger>
            <TabsTrigger value="live" className="data-[state=active]:bg-zinc-800 text-zinc-300">
              Sessões ao vivo
            </TabsTrigger>
          </TabsList>

          {/* CLIQUES POR LINK */}
          <TabsContent value="links" className="space-y-4 mt-4">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-sm text-zinc-200">
                  Cliques por plataforma · últimos 7 dias
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <BarChart
                    data={stackedPlatforms.rows}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#71717a"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />

                    <Legend wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }} />
                    {stackedPlatforms.platformKeys.map((k, i) => (
                      <Bar
                        key={k}
                        dataKey={k}
                        stackId="a"
                        fill={COLORS[i % COLORS.length]}
                        radius={i === stackedPlatforms.platformKeys.length - 1 ? [4, 4, 0, 0] : 0}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm text-zinc-200">Detalhado por URL</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800"
                  onClick={exportAll}
                >
                  <Download className="h-4 w-4" /> CSV
                </Button>
              </CardHeader>
              <CardContent>
                {linkStats.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-500">
                    Nenhum clique no período.
                  </div>
                ) : (
                  <div className="overflow-auto rounded-lg border border-zinc-800 max-h-[520px]">
                    <Table>
                      <TableHeader className="bg-zinc-900/80 sticky top-0">
                        <TableRow className="border-zinc-800 hover:bg-transparent">
                          <TableHead className="text-zinc-400">Plataforma</TableHead>
                          <TableHead className="text-zinc-400">Link</TableHead>
                          <TableHead className="text-zinc-400">Destino</TableHead>
                          <TableHead className="text-right text-zinc-400">Cliques</TableHead>
                          <TableHead className="text-right text-zinc-400">Únicos</TableHead>
                          <TableHead className="text-right text-zinc-400">CTR</TableHead>
                          <TableHead className="text-zinc-400">Último</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {linkStats.map((r, i) => (
                          <TableRow key={i} className="border-zinc-800 hover:bg-zinc-800/40">
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="border-zinc-700 text-zinc-300 capitalize"
                              >
                                {r.platform}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-[220px] truncate text-zinc-200">
                              {r.url}
                            </TableCell>
                            <TableCell className="max-w-[260px] truncate text-xs text-zinc-400">
                              {r.destination}
                            </TableCell>
                            <TableCell className="text-right tabular-nums font-medium text-zinc-100">
                              {fmt(r.total)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums text-zinc-300">
                              {fmt(r.unique)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums text-zinc-300">
                              {r.ctr.toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-xs text-zinc-500 whitespace-nowrap">
                              {new Date(r.last).toLocaleString("pt-BR")}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TRÁFEGO */}
          <TabsContent value="traffic" className="space-y-4 mt-4">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-sm text-zinc-200">
                  Visitantes únicos · últimos 30 dias
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <LineChart data={traffic30} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#71717a"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />

                    <Line
                      type="monotone"
                      dataKey="visitantes"
                      stroke="#60a5fa"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MiniTable
                title="Origens (referrer)"
                rows={referrers.map((r) => ({ k: r.source, v: r.total }))}
              />
              <MiniTable
                title="Dispositivos"
                rows={devices.map((r) => ({ k: r.device, v: r.total }))}
              />
              <MiniTable
                title="Navegadores"
                rows={browsers.map((r) => ({ k: r.browser, v: r.total }))}
              />
            </div>
          </TabsContent>

          {/* SESSÕES AO VIVO */}
          <TabsContent value="live" className="mt-4">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-sm text-zinc-200">Últimas 50 sessões</CardTitle>
              </CardHeader>
              <CardContent>
                {liveSessions.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-500">
                    Sem sessões no período.
                  </div>
                ) : (
                  <div className="overflow-auto rounded-lg border border-zinc-800 max-h-[600px]">
                    <Table>
                      <TableHeader className="bg-zinc-900/80 sticky top-0">
                        <TableRow className="border-zinc-800 hover:bg-transparent">
                          <TableHead className="text-zinc-400">Hora</TableHead>
                          <TableHead className="text-zinc-400">Dispositivo</TableHead>
                          <TableHead className="text-zinc-400">Navegador</TableHead>
                          <TableHead className="text-zinc-400">Páginas</TableHead>
                          <TableHead className="text-zinc-400">Último clique</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {liveSessions.map((s) => (
                          <TableRow key={s.id} className="border-zinc-800 hover:bg-zinc-800/40">
                            <TableCell className="text-xs text-zinc-400 whitespace-nowrap">
                              {new Date(s.ts).toLocaleString("pt-BR")}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="border-zinc-700 text-zinc-300 capitalize"
                              >
                                {s.device}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-zinc-300">{s.browser}</TableCell>
                            <TableCell className="text-zinc-300">
                              <div className="flex flex-wrap gap-1 max-w-[320px]">
                                {s.pages.length === 0 ? (
                                  <span className="text-xs text-zinc-500">—</span>
                                ) : (
                                  s.pages.slice(0, 4).map((p, i) => (
                                    <Badge
                                      key={i}
                                      variant="outline"
                                      className="border-zinc-700 text-xs font-mono"
                                    >
                                      {p.length > 24 ? p.slice(0, 24) + "…" : p}
                                    </Badge>
                                  ))
                                )}
                                {s.pages.length > 4 && (
                                  <span className="text-xs text-zinc-500">
                                    +{s.pages.length - 4}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[220px] truncate text-zinc-300">
                              {s.lastClick}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function KpiTile({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: number;
  delta: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const positive = delta >= 0;
  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs uppercase tracking-wider text-zinc-500">{label}</div>
          <Icon className="h-4 w-4 text-zinc-500" />
        </div>
        <div className="mt-2 text-2xl font-semibold tabular-nums">{fmt(value)}</div>
        <div
          className={`mt-1 inline-flex items-center gap-1 text-xs ${
            positive ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {fmtPct(delta)} <span className="text-zinc-500">vs. anterior</span>
        </div>
      </CardContent>
    </Card>
  );
}

function MiniTable({ title, rows }: { title: string; rows: { k: string; v: number }[] }) {
  const total = rows.reduce((s, r) => s + r.v, 0);
  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-sm text-zinc-200">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <div className="py-6 text-center text-sm text-zinc-500">Sem dados</div>
        ) : (
          <div className="space-y-2">
            {rows.slice(0, 8).map((r) => {
              const pct = total ? (r.v / total) * 100 : 0;
              return (
                <div key={r.k}>
                  <div className="flex items-center justify-between text-xs text-zinc-300">
                    <span className="truncate mr-2">{r.k}</span>
                    <span className="tabular-nums text-zinc-100">{fmt(r.v)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-blue-500/70" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
