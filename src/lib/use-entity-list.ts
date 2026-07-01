import { useCallback, useEffect, useState } from "react";

const PREFIX = "hotmetrics:";

function readStorage<T>(key: string): T[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

export function useEntityList<T extends { id: number | string }>(key: string, seed: T[]) {
  const [items, setItems] = useState<T[]>(seed);

  // Hydrate from localStorage on mount (client-only)
  useEffect(() => {
    const stored = readStorage<T>(key);
    if (stored) setItems(stored);
  }, [key]);

  const persist = useCallback(
    (next: T[]) => {
      setItems(next);
      writeStorage(key, next);
    },
    [key],
  );

  const add = useCallback(
    (item: Omit<T, "id"> & { id?: T["id"] }) => {
      const nextId =
        item.id ??
        (typeof seed[0]?.id === "string"
          ? (`${key}-${Date.now()}` as T["id"])
          : ((items.reduce((max, it) => Math.max(max, Number(it.id) || 0), 0) + 1) as T["id"]));
      const next = [{ ...(item as T), id: nextId } as T, ...items];
      persist(next);
      return next[0];
    },
    [items, key, persist, seed],
  );

  const remove = useCallback(
    (id: T["id"]) => {
      persist(items.filter((it) => it.id !== id));
    },
    [items, persist],
  );

  const reset = useCallback(() => {
    persist(seed);
  }, [persist, seed]);

  return { items, add, remove, reset };
}
