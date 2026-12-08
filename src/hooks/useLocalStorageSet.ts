import { useCallback, useEffect, useState } from "react";

export function readStorageIdSet(primaryKey: string, legacyKeys: string[] = []): Set<string> {
  const merged = new Set<string>();
  if (typeof localStorage === "undefined") return merged;

  const keys = [primaryKey, ...legacyKeys];
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === "string") {
            merged.add(id);
          }
        }
      }
    } catch {
      // ignore corrupted localStorage entry
    }
  }
  return merged;
}

export function useLocalStorageSet(primaryKey: string, legacyKeys: string[] = []) {
  const [ids, setIds] = useState<Set<string>>(() => readStorageIdSet(primaryKey, legacyKeys));

  useEffect(() => {
    try {
      localStorage.setItem(primaryKey, JSON.stringify(Array.from(ids)));
    } catch {
      // ignore storage quota errors
    }
  }, [primaryKey, ids]);

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return { ids, setIds, toggle };
}
