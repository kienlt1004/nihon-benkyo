/**
 * Shared deterministic normalization helpers for Firestore sync diffing and ID lists.
 */

export function toggleIdInList(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const cleaned: Record<string, unknown> = {};
    for (const key of Object.keys(record)) {
      const val = record[key];
      if (val !== undefined) {
        cleaned[key] = stripUndefined(val);
      }
    }
    return cleaned as T;
  }
  return value;
}

export function canonicalStringify(
  value: unknown,
  ignoredRootKeys: string[] = ["updatedAt"]
): string {
  const normalize = (val: unknown, isRoot: boolean): unknown => {
    if (Array.isArray(val)) {
      return val.map((item) => (item === undefined ? null : normalize(item, false)));
    }
    if (val !== null && typeof val === "object") {
      const record = val as Record<string, unknown>;
      const sorted: Record<string, unknown> = {};
      const keys = Object.keys(record).sort();
      for (const key of keys) {
        if (isRoot && ignoredRootKeys.includes(key)) {
          continue;
        }
        const inner = record[key];
        if (inner !== undefined) {
          sorted[key] = normalize(inner, false);
        }
      }
      return sorted;
    }
    return val;
  };

  return JSON.stringify(normalize(value, true));
}
