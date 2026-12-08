export const KANJI_MASTERED_KEY = "n3_study_mastered_ids";
export const KANJI_LEARNING_KEY = "n3_study_learning_ids";

export function readKanjiIdList(key: string): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const saved = localStorage.getItem(key);
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveKanjiIdList(key: string, ids: string[]): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // ignore quota errors
  }
}
