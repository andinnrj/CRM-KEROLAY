import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { callAnalytics } from "./analytics.functions";

export type AnalyticsType =
  | "totals"
  | "summary_by_source"
  | "daily_visits"
  | "device_share"
  | "browser_share"
  | "os_share"
  | "top_referrers"
  | "clicks_by_button"
  | "clicks_matrix"
  | "network_summary"
  | "recent_visits";

export type AnalyticsPeriod = "1d" | "7d" | "30d" | "90d" | "all";

export function periodFromDays(days: number): AnalyticsPeriod {
  if (days <= 7) return "7d";
  if (days <= 30) return "30d";
  if (days <= 90) return "90d";
  return "all";
}

export function useAnalytics<T = unknown>(
  type: AnalyticsType,
  params: Record<string, unknown> = {},
  options: { enabled?: boolean; refetchInterval?: number | false } = {},
) {
  const call = useServerFn(callAnalytics);
  return useQuery<T>({
    queryKey: ["analytics", type, params],
    queryFn: async () => {
      const data = await call({ data: { type, params } });
      return data as T;
    },
    enabled: options.enabled ?? true,
    staleTime: 60_000,
    refetchInterval: options.refetchInterval,
    refetchIntervalInBackground: false,
  });
}

/* ---------- Helpers compartilhados ---------- */

export const SOURCE_LABELS: Record<string, string> = {
  telegram_vibx: "Telegram Vibx",
  instagram_storie: "Instagram Story",
  instagram_story: "Instagram Story",
  kwai: "Kwai",
  tiktok: "TikTok",
  youtube: "YouTube",
  twitter: "Twitter",
};

export const REDE_TO_SOURCE: Record<string, string | null> = {
  twitter: "twitter",
  instagram: "instagram_storie",
  tiktok: "tiktok",
  kwai: "kwai",
  youtube: "youtube",
};

export const REDE_DISPLAY: Record<string, string> = {
  twitter: "Twitter",
  instagram: "Instagram",
  tiktok: "TikTok",
  kwai: "Kwai",
  youtube: "YouTube",
};

export const BUTTON_LABELS: Record<string, string> = {
  home: "HOME (tela inicial)",
  fatalfans: "FatalFans",
  privacy: "Privacy",
  closefans: "CloseFans",
  telegram: "Telegram",
};

export const TRACKED_BUTTONS = ["home", "fatalfans", "privacy", "closefans", "telegram"] as const;

export const labelSource = (s: string | null | undefined) =>
  s == null || s === "" ? "(direto)" : (SOURCE_LABELS[s] ?? s);

export function fmtDateBR(iso: string) {
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
    });
  } catch {
    return iso;
  }
}
