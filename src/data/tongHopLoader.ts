export type JlptLevel = "N5" | "N4" | "N3";

export interface JlptExample {
  jp: string;
  vi?: string;
}

export interface JlptSouMatomeMeta {
  id: string;
  stt: number;
  week: number;
  weekTitle: string;
  day: number;
  dayTitle: string;
  topic: string;
}

export interface JlptVocabItem {
  id: string;
  level: JlptLevel;
  category: string;
  word: string;
  reading?: string;
  meaning: string;
  verbGroup?: string;
  transitivity?: string;
  pair?: string;
  examples?: JlptExample[];
  source?: string;
  posSource?: string;
  souMatome?: JlptSouMatomeMeta;
}

export interface JlptGrammarItem {
  id: string;
  level: JlptLevel;
  number: number;
  pattern: string;
  meaning: string;
  structure?: string;
  explanation?: string;
  usage?: string;
  examples: JlptExample[];
  mistakes?: string;
  notes?: string;
  comparison?: string;
  mnemonic?: string;
  lesson?: string;
  source?: string;
  aiDraftFields?: string;
}

let cachedVocab: JlptVocabItem[] | null = null;
let vocabPromise: Promise<JlptVocabItem[]> | null = null;

let cachedGrammar: JlptGrammarItem[] | null = null;
let grammarPromise: Promise<JlptGrammarItem[]> | null = null;

export async function loadTongHopVocab(): Promise<JlptVocabItem[]> {
  if (cachedVocab) return cachedVocab;
  if (!vocabPromise) {
    vocabPromise = fetch("/data/tong-hop-tu-vung.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Không thể tải dữ liệu từ vựng (${res.status})`);
        }
        return res.json() as Promise<JlptVocabItem[]>;
      })
      .then((data) => {
        cachedVocab = data;
        return data;
      })
      .catch((err) => {
        vocabPromise = null;
        throw err;
      });
  }
  return vocabPromise;
}

export async function loadTongHopGrammar(): Promise<JlptGrammarItem[]> {
  if (cachedGrammar) return cachedGrammar;
  if (!grammarPromise) {
    grammarPromise = fetch("/data/tong-hop-ngu-phap.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Không thể tải dữ liệu ngữ pháp (${res.status})`);
        }
        return res.json() as Promise<JlptGrammarItem[]>;
      })
      .then((data) => {
        cachedGrammar = data;
        return data;
      })
      .catch((err) => {
        grammarPromise = null;
        throw err;
      });
  }
  return grammarPromise;
}
