// Deterministic demo data for tracking dashboards.
// Used as a fallback when the real tracking backend has no data for the period,
// so users can preview the dashboards visually working.

import { ANALYTICS_SOURCES } from "@/lib/analytics-sources";

export type DemoEventRow = {
  created_at: string;
  event_type: "page_view" | "cta_click";
  visitor_id: string;
  session_id: string;
  metadata: Record<string, unknown>;
};

// Mulberry32 — small deterministic PRNG so previews are stable per period.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], r: () => number): T {
  return arr[Math.floor(r() * arr.length)];
}

const DEVICES = ["mobile", "mobile", "mobile", "desktop", "tablet"];
const BROWSERS = ["Chrome", "Chrome", "Safari", "Safari", "Firefox", "Edge"];
const REFERRERS = [
  "https://t.co/",
  "https://www.instagram.com/",
  "https://l.instagram.com/",
  "https://www.tiktok.com/",
  "https://t.me/",
  "https://www.youtube.com/",
  "(direct)",
  "https://www.google.com/",
];
const PATHS = ["/", "/links", "/agenda", "/conteudo"];

export function getDemoEvents(days: number): DemoEventRow[] {
  const out: DemoEventRow[] = [];
  const now = Date.now();
  const r = rng(7777 + days);
  // ~ visitors per day, slightly growing
  for (let d = 0; d < days; d++) {
    const dayStart = now - (days - 1 - d) * 86400000;
    const visitorsToday = 40 + Math.floor(r() * 60) + d * 2;
    for (let v = 0; v < visitorsToday; v++) {
      const vid = `vd-${d}-${v}`;
      const sid = `sd-${d}-${v}`;
      const src = pick(ANALYTICS_SOURCES, r);
      const opt = pick(src.options, r);
      const ref = pick(REFERRERS, r);
      const device = pick(DEVICES, r);
      const browser = pick(BROWSERS, r);
      const path = pick(PATHS, r);
      const pageViews = 1 + Math.floor(r() * 3);
      for (let p = 0; p < pageViews; p++) {
        const t = dayStart + Math.floor(r() * 86400000);
        out.push({
          created_at: new Date(t).toISOString(),
          event_type: "page_view",
          visitor_id: vid,
          session_id: sid,
          metadata: {
            platform: src.platform,
            label: opt.label,
            destination: opt.key,
            path,
            referrer: ref,
            device,
            browser,
            url: `https://whitefairy.com${path}`,
          },
        });
      }
      // ~55% click-through
      if (r() < 0.55) {
        const t = dayStart + Math.floor(r() * 86400000);
        out.push({
          created_at: new Date(t).toISOString(),
          event_type: "cta_click",
          visitor_id: vid,
          session_id: sid,
          metadata: {
            platform: src.platform,
            label: opt.label,
            destination: opt.key,
            path,
            referrer: ref,
            device,
            browser,
            url: `https://whitefairy.com${path}`,
          },
        });
      }
    }
  }
  return out.sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function getDemoVisitorsCount(days: number): number {
  const ev = getDemoEvents(days);
  return new Set(ev.map((e) => e.visitor_id)).size;
}

export function getDemoSessionsCount(days: number): number {
  const ev = getDemoEvents(days);
  return new Set(ev.map((e) => e.session_id)).size;
}

// Helper: returns true when we should show the demo banner.
export const DEMO_BANNER_TEXT =
  "Modo demonstração — o backend de tracking ainda não recebeu eventos. Exibindo dados de exemplo para visualização.";
