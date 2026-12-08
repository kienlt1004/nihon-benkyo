import {
  tuVungN3SouMatomeData,
  TuVungN3SouMatomeItem,
} from "../../data/tuVungN3SouMatome";

export const SOUMATOME_STORAGE_KEY = "n3_soumatome_all_data";

export function readSouMatomeItems(): TuVungN3SouMatomeItem[] {
  if (typeof localStorage === "undefined") return tuVungN3SouMatomeData;
  try {
    const saved = localStorage.getItem(SOUMATOME_STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as TuVungN3SouMatomeItem[];
      }
    }
  } catch {
    // ignore invalid storage
  }
  return tuVungN3SouMatomeData;
}

export function saveSouMatomeItems(items: TuVungN3SouMatomeItem[]): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(SOUMATOME_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota error
  }
}

export function clearSouMatomeItems(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(SOUMATOME_STORAGE_KEY);
  } catch {
    // ignore
  }
}
