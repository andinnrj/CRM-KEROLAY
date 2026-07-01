// Configuration for per-platform analytics breakdown pages.
// Each "source" has a list of link options whose clicks/views we surface.

export type LinkOption = {
  key: string; // matches metadata.label (case-insensitive) — fallback to destination/platform
  label: string; // human label
  aliases?: string[]; // alternative metadata values to match
};

export type AnalyticsSource = {
  slug: string;
  name: string; // human label
  platform: string; // matches metadata.platform (case-insensitive)
  platformAliases?: string[];
  description: string;
  options: LinkOption[];
};

export const ANALYTICS_SOURCES: AnalyticsSource[] = [
  {
    slug: "x",
    name: "X — Bio e Post",
    platform: "x",
    platformAliases: ["twitter"],
    description: "Cliques e visualizações vindos de links do X (Twitter).",
    options: [
      { key: "bio", label: "Bio", aliases: ["x-bio", "twitter-bio", "perfil"] },
      { key: "post", label: "Post", aliases: ["x-post", "tweet", "twitter-post"] },
    ],
  },
  {
    slug: "instagram",
    name: "Instagram — Bio e Feed",
    platform: "instagram",
    platformAliases: ["ig"],
    description: "Cliques e visualizações vindos do Instagram.",
    options: [
      { key: "bio", label: "Bio", aliases: ["ig-bio", "instagram-bio", "linktree"] },
      { key: "feed", label: "Feed", aliases: ["ig-feed", "instagram-feed", "post"] },
    ],
  },
  {
    slug: "telegram",
    name: "Telegram — Canal de prévias",
    platform: "telegram",
    description: "Cliques originados do canal de prévias no Telegram.",
    options: [
      {
        key: "canal-previas",
        label: "Canal de prévias",
        aliases: ["previa", "previas", "tg-previas"],
      },
    ],
  },
  {
    slug: "youtube",
    name: "YouTube — Bio",
    platform: "youtube",
    platformAliases: ["yt"],
    description: "Cliques vindos da bio do canal no YouTube.",
    options: [{ key: "bio", label: "Bio", aliases: ["yt-bio", "youtube-bio", "descricao"] }],
  },
  {
    slug: "tiktok",
    name: "TikTok — Bio",
    platform: "tiktok",
    platformAliases: ["tt"],
    description: "Cliques vindos da bio do TikTok.",
    options: [{ key: "bio", label: "Bio", aliases: ["tt-bio", "tiktok-bio"] }],
  },
];

export function getSource(slug: string): AnalyticsSource | undefined {
  return ANALYTICS_SOURCES.find((s) => s.slug === slug);
}

function norm(v: unknown): string {
  return String(v ?? "")
    .toLowerCase()
    .trim();
}

export function matchesPlatform(
  metadata: Record<string, unknown> | null | undefined,
  source: AnalyticsSource,
): boolean {
  const p = norm(metadata?.platform);
  if (!p) return false;
  if (p === source.platform) return true;
  return (source.platformAliases ?? []).some((a) => p === a.toLowerCase());
}

export function matchOption(
  metadata: Record<string, unknown> | null | undefined,
  source: AnalyticsSource,
): LinkOption | undefined {
  if (!metadata) return undefined;
  const label = norm(metadata.label);
  const destination = norm(metadata.destination);
  const location = norm(metadata.location);
  const candidates = [label, destination, location].filter(Boolean);
  for (const opt of source.options) {
    const keys = [
      opt.key,
      opt.label.toLowerCase(),
      ...(opt.aliases ?? []).map((a) => a.toLowerCase()),
    ];
    if (candidates.some((c) => keys.some((k) => c === k || c.includes(k)))) return opt;
  }
  return undefined;
}
