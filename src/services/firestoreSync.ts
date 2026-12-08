import { doc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { getCollectionCount, syncClientCollectionWithDiff } from "./syncDiff";
import { n4Vocabulary } from "../data/vocabulary";
import { n4Grammar } from "../data/grammar";
import { TuVungN3SouMatomeItem, tuVungN3SouMatomeData } from "../data/tuVungN3SouMatome";

export type { KanjiSyncStats } from "./kanjiFirestoreSync";
export { getFirestoreKanjiCounts, pushAllKanjiDataToFirestore } from "./kanjiFirestoreSync";

export interface SyncStats {
  vocabCountInFirestore: number;
  grammarCountInFirestore: number;
  localVocabCount: number;
  localGrammarCount: number;
}

export async function getFirestoreDataCounts(): Promise<SyncStats> {
  const [vocabCountInFirestore, grammarCountInFirestore] = await Promise.all([
    getCollectionCount("vocabulary"),
    getCollectionCount("grammar"),
  ]);

  return {
    vocabCountInFirestore,
    grammarCountInFirestore,
    localVocabCount: n4Vocabulary.length,
    localGrammarCount: n4Grammar.length,
  };
}

export async function pushAllDataToFirestore(
  onProgress?: (progressText: string, percentage: number) => void
): Promise<{
  success: boolean;
  uploadedWords: number;
  uploadedGrammar: number;
  skippedCount: number;
}> {
  const nowIso = new Date().toISOString();

  onProgress?.("Đang kiểm tra thay đổi từ vựng trên Cloud Firestore...", 10);
  const vocabRes = await syncClientCollectionWithDiff(
    "vocabulary",
    n4Vocabulary.map((item) => ({
      docId: String(item.id),
      data: {
        id: item.id,
        lesson: item.lesson,
        word: item.word,
        hanViet: item.hanViet || "",
        type: item.type,
        meaning: item.meaning,
        example: item.example,
      },
    })),
    nowIso,
    250,
    (written, total) => {
      const pct = 10 + Math.round((written / Math.max(1, total)) * 45);
      onProgress?.(`Đang ghi từ vựng thay đổi: ${written}/${total} từ...`, pct);
    }
  );

  onProgress?.("Đang kiểm tra thay đổi ngữ pháp trên Cloud Firestore...", 60);
  const grammarRes = await syncClientCollectionWithDiff(
    "grammar",
    n4Grammar.map((item) => ({
      docId: String(item.id),
      data: {
        id: item.id,
        structure: item.structure,
        meaning: item.meaning,
        formula: item.formula || "",
        example: item.example,
        notes: item.notes,
      },
    })),
    nowIso,
    250,
    (written, total) => {
      const pct = 60 + Math.round((written / Math.max(1, total)) * 35);
      onProgress?.(`Đang ghi ngữ pháp thay đổi: ${written}/${total} mục...`, pct);
    }
  );

  const totalWritten = vocabRes.written + grammarRes.written;
  const totalSkipped = vocabRes.skipped + grammarRes.skipped;

  onProgress?.(
    totalWritten > 0
      ? `Hoàn tất: đã ghi ${vocabRes.written} từ vựng & ${grammarRes.written} ngữ pháp (bỏ qua ${totalSkipped} mục không đổi).`
      : `Dữ liệu đã đồng bộ sẵn — 0 mục thay đổi (bỏ qua ${totalSkipped} mục không đổi).`,
    100
  );

  return {
    success: true,
    uploadedWords: vocabRes.written,
    uploadedGrammar: grammarRes.written,
    skippedCount: totalSkipped,
  };
}

export async function getFirestoreN3VocabCount(): Promise<number> {
  return getCollectionCount("vocabulary_n3_soumatome");
}

export async function pushN3SouMatomeDataToFirestore(
  items: TuVungN3SouMatomeItem[] = tuVungN3SouMatomeData,
  onProgress?: (progressText: string, percentage: number) => void
): Promise<{ success: boolean; uploadedCount: number; skippedCount: number }> {
  const nowIso = new Date().toISOString();

  onProgress?.("Đang so sánh Từ Vựng N3 với Cloud Firestore...", 15);
  const res = await syncClientCollectionWithDiff(
    "vocabulary_n3_soumatome",
    items.map((item) => ({
      docId: item.id,
      data: {
        id: item.id,
        stt: item.stt,
        week: item.week,
        weekTitle: item.weekTitle,
        day: item.day,
        dayTitle: item.dayTitle,
        category: item.category,
        japanese: item.japanese,
        hiragana: item.hiragana,
        vietnamese: item.vietnamese,
        type: item.type,
        exampleSentence: item.exampleSentence || "",
        exampleMeaning: item.exampleMeaning || "",
      },
    })),
    nowIso,
    200,
    (written, total) => {
      const pct = 15 + Math.round((written / Math.max(1, total)) * 80);
      onProgress?.(`Đang ghi Từ Vựng N3 thay đổi: ${written}/${total} từ...`, pct);
    }
  );

  if (res.written > 0) {
    try {
      const logBatch = writeBatch(db);
      const logDoc = doc(db, "sync_logs", `sync_n3_soumatome_${Date.now()}`);
      logBatch.set(logDoc, {
        timestamp: nowIso,
        type: "n3_soumatome_vocab_sync",
        itemsSynced: res.written,
        skippedCount: res.skipped,
        uploadedCount: res.written,
        status: "success",
      });
      await logBatch.commit();
    } catch (logErr) {
      console.warn("Could not write sync log for n3 sou matome:", logErr);
    }
  }

  onProgress?.(
    res.written > 0
      ? `Đã ghi ${res.written} từ vựng N3 thay đổi (bỏ qua ${res.skipped} từ không đổi).`
      : `Kho từ vựng N3 đã đồng bộ sẵn — 0 mục thay đổi (bỏ qua ${res.skipped} từ không đổi).`,
    100
  );

  return {
    success: true,
    uploadedCount: res.written,
    skippedCount: res.skipped,
  };
}
