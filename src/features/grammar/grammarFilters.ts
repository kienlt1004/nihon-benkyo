import { GrammarItem } from "../../data/grammar";
import { JlptGrammarItem, JlptLevel } from "../../data/tongHopLoader";

export type GrammarSubTab = "jlpt" | "all" | "de30" | "compare";
export type GrammarStatusFilter = "all" | "starred" | "mastered" | "unmastered";

export function computeJlptGrammarLevelCounts(items: readonly JlptGrammarItem[]) {
  const counts = { all: items.length, N5: 0, N4: 0, N3: 0 };
  for (const item of items) {
    counts[item.level]++;
  }
  return counts;
}

export interface JlptGrammarFilterParams {
  level: JlptLevel | "all";
  status: GrammarStatusFilter;
  searchQuery: string;
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
}

export function filterJlptGrammar(
  items: readonly JlptGrammarItem[],
  params: JlptGrammarFilterParams
): JlptGrammarItem[] {
  const q = params.searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (params.level !== "all" && item.level !== params.level) return false;
    if (params.status === "starred" && !params.starredIds.has(item.id)) return false;
    if (params.status === "mastered" && !params.learnedIds.has(item.id)) return false;
    if (params.status === "unmastered" && params.learnedIds.has(item.id)) return false;
    if (!q) return true;
    return (
      item.pattern.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      (item.structure?.toLowerCase().includes(q) ?? false) ||
      (item.explanation?.toLowerCase().includes(q) ?? false) ||
      (item.usage?.toLowerCase().includes(q) ?? false) ||
      (item.mistakes?.toLowerCase().includes(q) ?? false) ||
      (item.notes?.toLowerCase().includes(q) ?? false) ||
      (item.lesson?.toLowerCase().includes(q) ?? false) ||
      item.examples.some(
        (ex) => ex.jp.toLowerCase().includes(q) || (ex.vi?.toLowerCase().includes(q) ?? false)
      )
    );
  });
}

export function filterCoreN4Grammar(
  data: readonly GrammarItem[],
  subTab: "all" | "de30",
  searchQuery: string
): GrammarItem[] {
  const query = searchQuery.toLowerCase();
  return data.filter((item) => {
    if (subTab === "de30" && (item.id < 31 || item.id > 44)) {
      return false;
    }
    return (
      item.structure.toLowerCase().includes(query) ||
      item.meaning.toLowerCase().includes(query) ||
      (item.formula ? item.formula.toLowerCase().includes(query) : false) ||
      item.notes.toLowerCase().includes(query)
    );
  });
}
