import { dongDuKanjiList } from "../../data/dongDuKanji";
import { hanTu1200List } from "../../data/hanTu1200";
import { kanjiSoTrungCapList } from "../../data/kanjiSoTrungCap";
import { tuVungBaiHocList, tuVungChuDeList } from "../../data/tuVungN3";
import { DatasetTab, KanjiStatusFilter, UnifiedKanjiItem } from "./kanjiTypes";

export function buildUnifiedKanjiItems(datasetTab: DatasetTab): UnifiedKanjiItem[] {
  if (datasetTab === "100_kanji") {
    return dongDuKanjiList.map((item) => ({
      id: item.id,
      sourceDataset: "100_kanji",
      displayChar: item.kanji,
      onyomi: item.onyomi,
      kunyomi: item.kunyomi,
      words: item.words,
      reading: `On: ${item.onyomi.join(", ") || "-"} | Kun: ${item.kunyomi.join(", ") || "-"}`,
      hanViet: item.hanViet,
      meaning: item.meaning,
      subInfo: `Cột ${item.col} • Hàng ${item.row} (#${item.order})`,
      note: item.mnemonic,
      example: item.words.map((w) => `${w.word} (${w.reading}): ${w.meaning}`).join(" • "),
    }));
  }

  if (datasetTab === "kanji_402") {
    return kanjiSoTrungCapList.map((item) => ({
      id: item.id,
      sourceDataset: "kanji_402",
      displayChar: item.kanji,
      onyomi: item.onyomi || [],
      kunyomi: item.kunyomi || [],
      words: item.words || [],
      reading: `On: ${(item.onyomi || []).join(", ") || "-"} | Kun: ${(item.kunyomi || []).join(", ") || "-"}`,
      hanViet: item.hanViet,
      meaning: item.meaning,
      subInfo: `Hàng ${item.hang} trên bảng in (#${item.stt})`,
      example:
        item.words && item.words.length > 0
          ? item.words.map((w) => `${w.word} (${w.reading}): ${w.meaning}`).join(" • ")
          : undefined,
    }));
  }

  if (datasetTab === "hantu_1200") {
    return hanTu1200List.map((item) => ({
      id: item.id,
      sourceDataset: "hantu_1200",
      displayChar: item.kanji,
      hanViet: item.hanViet,
      meaning: item.meaning,
      subInfo: `Trang ${item.trang} • Khung ${item.khung} • Số ${item.so} (#${item.stt})`,
      note: item.note,
      isRadical: item.isRadical,
    }));
  }

  const topicItems: UnifiedKanjiItem[] = tuVungChuDeList.map((item) => ({
    id: item.id,
    sourceDataset: "vocab_n3",
    displayChar: item.word,
    reading: item.hiragana,
    hanViet: item.hanViet,
    meaning: item.meaning,
    subInfo: `${item.topic} (#${item.stt})`,
    note: item.note,
  }));

  const lessonItems: UnifiedKanjiItem[] = tuVungBaiHocList.map((item) => ({
    id: item.id,
    sourceDataset: "vocab_n3",
    displayChar: item.word,
    reading: item.hiragana,
    hanViet: item.hanViet,
    meaning: item.meaning,
    subInfo: `Bài ${item.bai} • Slide ${item.slide} (#${item.stt})`,
    example: item.example,
    note: item.note,
  }));

  return [...topicItems, ...lessonItems];
}

export interface KanjiFilterParams {
  datasetTab: DatasetTab;
  selectedCol100: number | "all";
  selectedRow402: number | "all";
  selectedTrang1200: number | "all";
  filterRadicalsOnly: boolean;
  selectedTopic: string;
  statusFilter: KanjiStatusFilter;
  masteredIds: readonly string[];
  learningIds: readonly string[];
  searchQuery: string;
}

export function filterKanjiItems(
  items: readonly UnifiedKanjiItem[],
  params: KanjiFilterParams
): UnifiedKanjiItem[] {
  const q = params.searchQuery.toLowerCase().trim();
  return items.filter((item) => {
    if (params.datasetTab === "100_kanji" && params.selectedCol100 !== "all") {
      if (!item.subInfo.includes(`Cột ${params.selectedCol100} `)) return false;
    }

    if (params.datasetTab === "kanji_402" && params.selectedRow402 !== "all") {
      if (!item.subInfo.includes(`Hàng ${params.selectedRow402} `)) return false;
    }

    if (params.datasetTab === "hantu_1200") {
      if (
        params.selectedTrang1200 !== "all" &&
        !item.subInfo.includes(`Trang ${params.selectedTrang1200} `)
      ) {
        return false;
      }
      if (params.filterRadicalsOnly && !item.isRadical) return false;
    }

    if (params.datasetTab === "vocab_n3" && params.selectedTopic !== "all") {
      if (!item.subInfo.toLowerCase().includes(params.selectedTopic.toLowerCase())) {
        return false;
      }
    }

    if (params.statusFilter === "mastered" && !params.masteredIds.includes(item.id)) {
      return false;
    }
    if (params.statusFilter === "learning" && !params.learningIds.includes(item.id)) {
      return false;
    }
    if (
      params.statusFilter === "new" &&
      (params.masteredIds.includes(item.id) || params.learningIds.includes(item.id))
    ) {
      return false;
    }

    if (q) {
      const matchChar = item.displayChar.includes(q);
      const matchReading = item.reading?.toLowerCase().includes(q) ?? false;
      const matchOn = item.onyomi?.some((o) => o.toLowerCase().includes(q)) ?? false;
      const matchKun = item.kunyomi?.some((k) => k.toLowerCase().includes(q)) ?? false;
      const matchHanViet = item.hanViet.toLowerCase().includes(q);
      const matchMeaning = item.meaning.toLowerCase().includes(q);
      const matchSub = item.subInfo.toLowerCase().includes(q);
      const matchNote = item.note?.toLowerCase().includes(q) ?? false;
      const matchExample = item.example?.toLowerCase().includes(q) ?? false;
      return (
        matchChar ||
        matchReading ||
        matchOn ||
        matchKun ||
        matchHanViet ||
        matchMeaning ||
        matchSub ||
        matchNote ||
        matchExample
      );
    }

    return true;
  });
}
