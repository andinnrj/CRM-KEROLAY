// Lightweight global click tracker — stores clicks in localStorage
// so a dashboard page can show every interaction inside the CRM.

export type TrackedClick = {
  id: string;
  ts: number;
  path: string;
  tag: string;
  text: string;
  label: string;
  href?: string;
  section?: string;
  x: number;
  y: number;
};

const STORAGE_KEY = "hotmetrics:clicks";
const MAX_EVENTS = 1000;
const listeners = new Set<() => void>();

export function getClicks(): TrackedClick[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TrackedClick[]) : [];
  } catch {
    return [];
  }
}

function save(list: TrackedClick[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function clearClicks() {
  save([]);
}

export function subscribeClicks(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function describe(el: HTMLElement): { label: string; section?: string; href?: string } {
  const aria = el.getAttribute("aria-label");
  const title = el.getAttribute("title");
  const text = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ");
  const link = el.closest("a") as HTMLAnchorElement | null;
  const href = link?.getAttribute("href") ?? undefined;
  const section =
    el.closest("[data-section]")?.getAttribute("data-section") ??
    el.closest("section,header,nav,aside,main")?.tagName.toLowerCase();
  const label = (aria || title || text || el.tagName).slice(0, 80);
  return { label, section: section ?? undefined, href };
}

let installed = false;
export function installClickTracker() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // ignore clicks inside the tracker page itself
      if (target.closest("[data-no-track]")) return;
      const interactive = target.closest(
        "a,button,[role='button'],input,select,textarea,summary,label,li,[data-track]",
      ) as HTMLElement | null;
      const el = interactive ?? target;
      const info = describe(el);
      const evt: TrackedClick = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ts: Date.now(),
        path: window.location.pathname,
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.textContent || "").trim().slice(0, 120),
        label: info.label,
        href: info.href,
        section: info.section,
        x: e.clientX,
        y: e.clientY,
      };
      const list = getClicks();
      list.unshift(evt);
      if (list.length > MAX_EVENTS) list.length = MAX_EVENTS;
      save(list);
    },
    { capture: true },
  );
}
