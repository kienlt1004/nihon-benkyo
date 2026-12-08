import { describe, expect, it } from "vitest";
import type { GrammarItem } from "../data/grammar";
import type { JlptGrammarItem, JlptVocabItem } from "../data/tongHopLoader";
import type { TuVungN3SouMatomeItem } from "../data/tuVungN3SouMatome";
import type { VocabularyItem } from "../data/vocabulary";
import { filterCoreN4Grammar, filterJlptGrammar } from "../features/grammar/grammarFilters";
import { buildUnifiedKanjiItems, filterKanjiItems } from "../features/kanji/kanjiFilters";
import {
  filterJlptVocab,
  filterN4Vocabulary,
  mergeTongHopWithSouMatome,
} from "../features/vocabulary/vocabFilters";
import { computePagination } from "../hooks/usePagination";
import { buildMultipleChoiceQuestions } from "../hooks/useQuizGenerator";

const sampleN4Vocab: VocabularyItem[] = [
  {
    id: 1,
    lesson: 26,
    word: "みます",
    hanViet: "KIẾN",
    type: "V2",
    meaning: "xem, nhìn",
    example: "テレビをみます。",
  },
  {
    id: 2,
    lesson: 26,
    word: "さがします",
    hanViet: "TÌM",
    type: "V1",
    meaning: "tìm kiếm",
    example: "仕事をさがします。",
  },
  {
    id: 3,
    lesson: 27,
    word: "かいます",
    hanViet: "MÃI",
    type: "V1",
    meaning: "nuôi (động vật)",
    example: "犬をかいます。",
  },
];

const sampleBaseJlptVocab: JlptVocabItem[] = [
  {
    id: "v1",
    level: "N5",
    category: "Danh từ",
    word: "先生",
    reading: "せんせい",
    meaning: "giáo viên",
    examples: [{ jp: "先生に聞く。", vi: "Hỏi giáo viên." }],
  },
  {
    id: "v2",
    level: "N3",
    category: "Động từ",
    word: "片付ける",
    reading: "かたづける",
    meaning: "dọn dẹp",
    verbGroup: "V2",
    transitivity: "Tha động từ",
    pair: "片付く",
  },
];

const sampleSouMatome: TuVungN3SouMatomeItem[] = [
  {
    id: "sm-1",
    stt: 1,
    week: 1,
    weekTitle: "Tuần 1",
    day: 1,
    dayTitle: "Ngày 1",
    category: "Việc nhà",
    japanese: "片付ける",
    hiragana: "かたづける",
    vietnamese: "dọn dẹp",
    type: "verb",
    exampleSentence: "部屋を片付ける。",
    exampleMeaning: "Dọn phòng.",
  },
  {
    id: "sm-2",
    stt: 2,
    week: 2,
    weekTitle: "Tuần 2",
    day: 3,
    dayTitle: "Ngày 3",
    category: "Giao thông",
    japanese: "踏切",
    hiragana: "ふみきり",
    vietnamese: "đường ngang xe lửa",
    type: "noun",
  },
];

describe("vocabulary filters", () => {
  it("filters N4 vocabulary by query, starred, and mastered lists", () => {
    expect(filterN4Vocabulary(sampleN4Vocab, "tìm", "all", [], [])).toHaveLength(1);
    expect(filterN4Vocabulary(sampleN4Vocab, "KIẾN", "all", [], []).map((w) => w.id)).toEqual([1]);
    expect(filterN4Vocabulary(sampleN4Vocab, "", "starred", ["2", "3"], []).map((w) => w.id)).toEqual([
      2, 3,
    ]);
    expect(filterN4Vocabulary(sampleN4Vocab, "", "mastered", [], ["1"]).map((w) => w.id)).toEqual([1]);
  });

  it("merges TongHop vocabulary with Sou Matome without duplicating existing words", () => {
    const merged = mergeTongHopWithSouMatome(sampleBaseJlptVocab, sampleSouMatome);
    expect(merged).toHaveLength(3);

    const mergedKatazukeru = merged.find((item) => item.word === "片付ける");
    expect(mergedKatazukeru?.souMatome?.week).toBe(1);
    expect(mergedKatazukeru?.examples).toHaveLength(1);

    const addedFumikiri = merged.find((item) => item.word === "踏切");
    expect(addedFumikiri?.level).toBe("N3");
    expect(addedFumikiri?.category).toBe("Danh từ");
  });

  it("filters JLPT vocab by level, soumatome metadata, verb filter, status, and search", () => {
    const merged = mergeTongHopWithSouMatome(sampleBaseJlptVocab, sampleSouMatome);

    const smOnly = filterJlptVocab(merged, {
      selectedScope: "soumatome",
      selectedWeek: 2,
      selectedDay: "all",
      selectedTopic: "all",
      selectedCategory: "all",
      verbFilter: "all",
      statusFilter: "all",
      searchQuery: "",
      starredIds: new Set(),
      learnedIds: new Set(),
    });
    expect(smOnly.map((w) => w.word)).toEqual(["踏切"]);

    const vtPairOnly = filterJlptVocab(merged, {
      selectedScope: "N3",
      selectedWeek: "all",
      selectedDay: "all",
      selectedTopic: "all",
      selectedCategory: "Động từ",
      verbFilter: "pair",
      statusFilter: "starred",
      searchQuery: "部屋を片付ける",
      starredIds: new Set(["v2"]),
      learnedIds: new Set(),
    });
    expect(vtPairOnly.map((w) => w.id)).toEqual(["v2"]);
  });
});

describe("grammar filters", () => {
  const jlptGrammar: JlptGrammarItem[] = [
    {
      id: "g-n5",
      level: "N5",
      number: 1,
      pattern: "〜てみる",
      meaning: "thử làm gì",
      examples: [{ jp: "食べてみる。", vi: "Ăn thử." }],
    },
    {
      id: "g-n3",
      level: "N3",
      number: 2,
      pattern: "〜おかげで",
      meaning: "nhờ vào",
      explanation: "kết quả tốt đẹp",
      examples: [{ jp: "先生のおかげで合格した。", vi: "Nhờ thầy cô mà đã đỗ." }],
    },
  ];

  const coreGrammar: GrammarItem[] = [
    { id: 1, structure: "〜てあげる", meaning: "làm cho ai", example: "本をかしてあげる", notes: "tặng" },
    { id: 35, structure: "〜ながら", meaning: "vừa làm A vừa B", example: "音楽を聞きながら", notes: "đề 30" },
  ];

  it("filters JLPT grammar by level, status, and search query", () => {
    const res = filterJlptGrammar(jlptGrammar, {
      level: "N3",
      status: "mastered",
      searchQuery: "nhờ thầy cô",
      starredIds: new Set(),
      learnedIds: new Set(["g-n3"]),
    });
    expect(res.map((g) => g.id)).toEqual(["g-n3"]);
  });

  it("filters core N4 grammar and de30 range", () => {
    expect(filterCoreN4Grammar(coreGrammar, "de30", "")).toHaveLength(1);
    expect(filterCoreN4Grammar(coreGrammar, "de30", "")[0].id).toBe(35);
    expect(filterCoreN4Grammar(coreGrammar, "all", "tặng")).toHaveLength(1);
  });
});

describe("kanji filters", () => {
  it("builds and filters unified kanji datasets", () => {
    const kanji100 = buildUnifiedKanjiItems("100_kanji");
    expect(kanji100.length).toBeGreaterThan(50);

    const col1 = filterKanjiItems(kanji100, {
      datasetTab: "100_kanji",
      selectedCol100: 1,
      selectedRow402: "all",
      selectedTrang1200: "all",
      filterRadicalsOnly: false,
      selectedTopic: "all",
      statusFilter: "all",
      masteredIds: [],
      learningIds: [],
      searchQuery: "",
    });
    expect(col1.length).toBeGreaterThan(0);
    expect(col1.every((k) => k.subInfo.includes("Cột 1 "))).toBe(true);

    const hantu1200 = buildUnifiedKanjiItems("hantu_1200");
    const radicals = filterKanjiItems(hantu1200, {
      datasetTab: "hantu_1200",
      selectedCol100: "all",
      selectedRow402: "all",
      selectedTrang1200: "all",
      filterRadicalsOnly: true,
      selectedTopic: "all",
      statusFilter: "new",
      masteredIds: [],
      learningIds: [],
      searchQuery: "",
    });
    expect(radicals.length).toBeGreaterThan(0);
    expect(radicals.every((item) => item.isRadical)).toBe(true);
  });
});

describe("pagination and quiz helpers", () => {
  it("computes bounded pages correctly", () => {
    const data = Array.from({ length: 12 }, (_, idx) => idx + 1);
    const page2 = computePagination(data, 2, 5);
    expect(page2.totalPages).toBe(3);
    expect(page2.safePage).toBe(2);
    expect(page2.pageItems).toEqual([6, 7, 8, 9, 10]);

    const clamped = computePagination(data, 99, 5);
    expect(clamped.safePage).toBe(3);
    expect(clamped.pageItems).toEqual([11, 12]);
  });

  it("builds multiple-choice questions with valid target answers and distractors", () => {
    const pool = [
      { id: "1", meaning: "một" },
      { id: "2", meaning: "hai" },
      { id: "3", meaning: "ba" },
      { id: "4", meaning: "bốn" },
      { id: "5", meaning: "năm" },
    ];
    const questions = buildMultipleChoiceQuestions(pool, {
      getId: (item) => item.id,
      getAnswer: (item) => item.meaning,
      limit: 3,
    });
    expect(questions).toHaveLength(3);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.correctIndex]).toBe(q.item.meaning);
    }
  });
});
