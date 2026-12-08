import type { JlptLevel, JlptVocabItem } from "../../data/tongHopLoader";
import type { TuVungN3SouMatomeItem } from "../../data/tuVungN3SouMatome";
import type { VocabularyItem } from "../../data/vocabulary";

export const VOCAB_CATEGORIES = [
  "Danh từ",
  "Động từ",
  "Tính từ い",
  "Tính từ な",
  "Phó từ",
  "Khác",
] as const;

export type N4ListFilterType = "all" | "starred" | "mastered";
export type DatasetScope = "all" | JlptLevel | "soumatome";
export type VerbFilter = "all" | "V1" | "V2" | "V3" | "vi" | "vt" | "pair";
export type VocabStatusFilter = "all" | "with-example" | "starred" | "unmastered" | "mastered";

export function filterN4Vocabulary(
  data: readonly VocabularyItem[],
  searchQuery: string,
  filterType: N4ListFilterType,
  starredWordIds: readonly string[],
  masteredWordIds: readonly string[]
): VocabularyItem[] {
  const query = searchQuery.toLowerCase();
  return data.filter((item) => {
    const matchesSearch =
      item.word.toLowerCase().includes(query) ||
      (item.hanViet && item.hanViet.toLowerCase().includes(query)) ||
      item.meaning.toLowerCase().includes(query) ||
      (item.example && item.example.toLowerCase().includes(query));

    if (!matchesSearch) return false;
    if (filterType === "starred") return starredWordIds.includes(String(item.id));
    if (filterType === "mastered") return masteredWordIds.includes(String(item.id));
    return true;
  });
}

export function mapSouMatomeTypeToCategory(
  type: TuVungN3SouMatomeItem["type"],
  hiragana: string,
  japanese: string
): string {
  if (type === "noun") return "Danh từ";
  if (type === "verb") return "Động từ";
  if (type === "adverb") return "Phó từ";
  if (type === "adj") {
    const clean = (hiragana || japanese).trim();
    if (clean.endsWith("い") && !clean.endsWith("きれい")) {
      return "Tính từ い";
    }
    return "Tính từ な";
  }
  return "Khác";
}

export function mergeTongHopWithSouMatome(
  baseItems: readonly JlptVocabItem[],
  souMatomeItems: readonly TuVungN3SouMatomeItem[]
): JlptVocabItem[] {
  if (baseItems.length === 0) return [];

  const merged: JlptVocabItem[] = baseItems.map((item) => ({ ...item }));
  const wordToIndex = new Map<string, number>();
  for (let i = 0; i < merged.length; i++) {
    const key = merged[i].word.trim();
    if (!wordToIndex.has(key)) {
      wordToIndex.set(key, i);
    }
  }

  for (const sm of souMatomeItems) {
    const existingIdx = wordToIndex.get(sm.japanese.trim());
    const smMeta = {
      id: sm.id,
      stt: sm.stt,
      week: sm.week,
      weekTitle: sm.weekTitle,
      day: sm.day,
      dayTitle: sm.dayTitle,
      topic: sm.category,
    };

    if (existingIdx !== undefined && !merged[existingIdx].souMatome) {
      const target = merged[existingIdx];
      target.souMatome = smMeta;
      if (sm.exampleSentence) {
        const existingExamples = target.examples ? [...target.examples] : [];
        const hasExample = existingExamples.some(
          (ex) => ex.jp.trim() === sm.exampleSentence!.trim()
        );
        if (!hasExample) {
          existingExamples.push({
            jp: sm.exampleSentence,
            vi: sm.exampleMeaning,
          });
        }
        target.examples = existingExamples;
      }
    } else {
      const newExamples = sm.exampleSentence
        ? [{ jp: sm.exampleSentence, vi: sm.exampleMeaning }]
        : undefined;
      merged.push({
        id: sm.id,
        level: "N3",
        category: mapSouMatomeTypeToCategory(sm.type, sm.hiragana, sm.japanese),
        word: sm.japanese,
        reading: sm.hiragana || undefined,
        meaning: sm.vietnamese,
        examples: newExamples,
        source: `Sou Matome N3 · ${sm.dayTitle} (${sm.category})`,
        posSource: "app",
        souMatome: smMeta,
      });
    }
  }

  return merged;
}

export function computeJlptScopeCounts(items: readonly JlptVocabItem[]) {
  const counts = { all: items.length, N5: 0, N4: 0, N3: 0, soumatome: 0 };
  for (const item of items) {
    counts[item.level]++;
    if (item.souMatome) counts.soumatome++;
  }
  return counts;
}

export function computeJlptCategoryCounts(
  items: readonly JlptVocabItem[],
  selectedScope: DatasetScope
): Record<string, number> {
  const map: Record<string, number> = { all: 0 };
  for (const cat of VOCAB_CATEGORIES) map[cat] = 0;
  for (const item of items) {
    if (selectedScope === "soumatome") {
      if (!item.souMatome) continue;
    } else if (selectedScope !== "all" && item.level !== selectedScope) {
      continue;
    }
    map.all++;
    map[item.category] = (map[item.category] || 0) + 1;
  }
  return map;
}

export function getSouMatomeDays(
  souMatomeItems: readonly TuVungN3SouMatomeItem[],
  selectedWeek: number | "all"
): [number, string][] {
  const dayMap = new Map<number, string>();
  for (const sm of souMatomeItems) {
    if (selectedWeek !== "all" && sm.week !== selectedWeek) continue;
    if (!dayMap.has(sm.day)) {
      dayMap.set(sm.day, sm.dayTitle);
    }
  }
  return Array.from(dayMap.entries()).sort((a, b) => a[0] - b[0]);
}

export function getSouMatomeTopics(
  souMatomeItems: readonly TuVungN3SouMatomeItem[],
  selectedWeek: number | "all",
  selectedDay: number | "all"
): string[] {
  const set = new Set<string>();
  for (const sm of souMatomeItems) {
    if (selectedWeek !== "all" && sm.week !== selectedWeek) continue;
    if (selectedDay !== "all" && sm.day !== selectedDay) continue;
    set.add(sm.category);
  }
  return Array.from(set);
}

export interface JlptVocabFilterParams {
  selectedScope: DatasetScope;
  selectedWeek: number | "all";
  selectedDay: number | "all";
  selectedTopic: string;
  selectedCategory: string;
  verbFilter: VerbFilter;
  statusFilter: VocabStatusFilter;
  searchQuery: string;
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
}

export function filterJlptVocab(
  items: readonly JlptVocabItem[],
  params: JlptVocabFilterParams
): JlptVocabItem[] {
  const q = params.searchQuery.trim().toLowerCase();
  const list = items.filter((item) => {
    if (params.selectedScope === "soumatome") {
      if (!item.souMatome) return false;
      if (params.selectedWeek !== "all" && item.souMatome.week !== params.selectedWeek) return false;
      if (params.selectedDay !== "all" && item.souMatome.day !== params.selectedDay) return false;
      if (params.selectedTopic !== "all" && item.souMatome.topic !== params.selectedTopic) return false;
    } else if (params.selectedScope !== "all" && item.level !== params.selectedScope) {
      return false;
    }

    if (params.selectedCategory !== "all" && item.category !== params.selectedCategory) return false;

    if (params.verbFilter !== "all") {
      if (params.verbFilter === "V1" || params.verbFilter === "V2" || params.verbFilter === "V3") {
        if (item.verbGroup !== params.verbFilter) return false;
      } else if (params.verbFilter === "vi") {
        if (!item.transitivity?.includes("Tự")) return false;
      } else if (params.verbFilter === "vt") {
        if (!item.transitivity?.includes("Tha")) return false;
      } else if (params.verbFilter === "pair") {
        if (!item.pair) return false;
      }
    }

    if (params.statusFilter === "with-example" && (!item.examples || item.examples.length === 0)) {
      return false;
    }
    if (params.statusFilter === "starred" && !params.starredIds.has(item.id)) return false;
    if (params.statusFilter === "mastered" && !params.learnedIds.has(item.id)) return false;
    if (params.statusFilter === "unmastered" && params.learnedIds.has(item.id)) return false;

    if (q) {
      const matchWord = item.word.toLowerCase().includes(q);
      const matchReading = item.reading?.toLowerCase().includes(q) ?? false;
      const matchMeaning = item.meaning.toLowerCase().includes(q);
      const matchPair = item.pair?.toLowerCase().includes(q) ?? false;
      const matchSource = item.source?.toLowerCase().includes(q) ?? false;
      const matchTopic = item.souMatome?.topic.toLowerCase().includes(q) ?? false;
      const matchEx =
        item.examples?.some(
          (ex) =>
            ex.jp.toLowerCase().includes(q) || (ex.vi?.toLowerCase().includes(q) ?? false)
        ) ?? false;
      if (
        !matchWord &&
        !matchReading &&
        !matchMeaning &&
        !matchPair &&
        !matchSource &&
        !matchTopic &&
        !matchEx
      ) {
        return false;
      }
    }
    return true;
  });

  if (params.selectedScope === "soumatome") {
    list.sort((a, b) => (a.souMatome?.stt ?? 0) - (b.souMatome?.stt ?? 0));
  }

  return list;
}
