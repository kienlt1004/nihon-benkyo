export type KanjiViewMode = "grid" | "flashcard" | "quiz" | "writing" | "guide";

export type DatasetTab = "100_kanji" | "kanji_402" | "hantu_1200" | "vocab_n3";

export type KanjiStatusFilter = "all" | "learning" | "mastered" | "new";

export type ModalWordFilter = "all" | "verb" | "noun" | "kun" | "on";

export interface KanjiWordItem {
  word: string;
  reading: string;
  meaning: string;
  pos?: "verb" | "noun" | "adj" | "other";
  readingType?: "on" | "kun" | "mixed";
}

export interface UnifiedKanjiItem {
  id: string;
  sourceDataset: DatasetTab;
  displayChar: string;
  reading?: string;
  onyomi?: string[];
  kunyomi?: string[];
  words?: KanjiWordItem[];
  hanViet: string;
  meaning: string;
  subInfo: string;
  note?: string;
  example?: string;
  isRadical?: boolean;
}
