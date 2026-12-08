import { doc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { getCollectionCount, syncClientCollectionWithDiff } from "./syncDiff";
import { hanTu1200List } from "../data/hanTu1200";
import { kanjiSoTrungCapList } from "../data/kanjiSoTrungCap";
import { tuVungBaiHocList, tuVungChuDeList } from "../data/tuVungN3";

export interface KanjiSyncStats {
  kanji1200InFirestore: number;
  kanjiIntermediateInFirestore: number;
  vocabTopicsInFirestore: number;
  vocabLessonsInFirestore: number;
  localKanji1200Count: number;
  localKanjiIntermediateCount: number;
  localVocabTopicsCount: number;
  localVocabLessonsCount: number;
}

export async function getFirestoreKanjiCounts(): Promise<KanjiSyncStats> {
  const [
    kanji1200InFirestore,
    kanjiIntermediateInFirestore,
    vocabTopicsInFirestore,
    vocabLessonsInFirestore,
  ] = await Promise.all([
    getCollectionCount("kanji_1200"),
    getCollectionCount("kanji_intermediate"),
    getCollectionCount("vocab_topics"),
    getCollectionCount("vocab_lessons"),
  ]);

  return {
    kanji1200InFirestore,
    kanjiIntermediateInFirestore,
    vocabTopicsInFirestore,
    vocabLessonsInFirestore,
    localKanji1200Count: hanTu1200List.length,
    localKanjiIntermediateCount: kanjiSoTrungCapList.length,
    localVocabTopicsCount: tuVungChuDeList.length,
    localVocabLessonsCount: tuVungBaiHocList.length,
  };
}

export async function pushAllKanjiDataToFirestore(
  onProgress?: (progressText: string, percentage: number) => void
): Promise<{
  success: boolean;
  uploaded1200: number;
  uploaded402: number;
  uploadedTopics: number;
  uploadedLessons: number;
  skippedCount: number;
}> {
  const nowIso = new Date().toISOString();

  onProgress?.("Đang so sánh Hán tự 1200 với Cloud Firestore...", 10);
  const res1200 = await syncClientCollectionWithDiff(
    "kanji_1200",
    hanTu1200List.map((item) => ({
      docId: item.id,
      data: {
        id: item.id,
        stt: item.stt,
        trang: item.trang,
        khung: item.khung,
        so: item.so,
        kanji: item.kanji,
        hanViet: item.hanViet,
        meaning: item.meaning,
        note: item.note || "",
        isRadical: item.isRadical,
      },
    })),
    nowIso,
    250,
    (written, total) => {
      onProgress?.(
        `Đang ghi Hán tự 1200 thay đổi: ${written}/${total}...`,
        15 + Math.round((written / Math.max(1, total)) * 25)
      );
    }
  );

  onProgress?.("Đang so sánh Kanji Sơ Trung Cấp với Cloud Firestore...", 45);
  const res402 = await syncClientCollectionWithDiff(
    "kanji_intermediate",
    kanjiSoTrungCapList.map((item) => ({
      docId: item.id,
      data: {
        id: item.id,
        stt: item.stt,
        hang: item.hang,
        kanji: item.kanji,
        hanViet: item.hanViet,
        onyomi: item.onyomi || [],
        kunyomi: item.kunyomi || [],
        meaning: item.meaning,
        words: item.words || [],
      },
    })),
    nowIso,
    250,
    (written, total) => {
      onProgress?.(
        `Đang ghi Kanji Sơ Trung Cấp thay đổi: ${written}/${total}...`,
        45 + Math.round((written / Math.max(1, total)) * 25)
      );
    }
  );

  onProgress?.("Đang so sánh Từ vựng chủ đề với Cloud Firestore...", 75);
  const resTopics = await syncClientCollectionWithDiff(
    "vocab_topics",
    tuVungChuDeList.map((item) => ({
      docId: item.id,
      data: {
        id: item.id,
        stt: item.stt,
        topic: item.topic,
        word: item.word,
        hiragana: item.hiragana,
        hanViet: item.hanViet,
        meaning: item.meaning,
        note: item.note || "",
      },
    })),
    nowIso,
    250,
    (written, total) => {
      onProgress?.(
        `Đang ghi Từ vựng chủ đề thay đổi: ${written}/${total}...`,
        75 + Math.round((written / Math.max(1, total)) * 12)
      );
    }
  );

  onProgress?.("Đang so sánh Từ vựng bài học với Cloud Firestore...", 90);
  const resLessons = await syncClientCollectionWithDiff(
    "vocab_lessons",
    tuVungBaiHocList.map((item) => ({
      docId: item.id,
      data: {
        id: item.id,
        stt: item.stt,
        bai: item.bai,
        slide: item.slide,
        word: item.word,
        hiragana: item.hiragana,
        hanViet: item.hanViet,
        meaning: item.meaning,
        example: item.example || "",
        note: item.note || "",
      },
    })),
    nowIso,
    250
  );

  const totalWritten = res1200.written + res402.written + resTopics.written + resLessons.written;
  const totalSkipped = res1200.skipped + res402.skipped + resTopics.skipped + resLessons.skipped;

  if (totalWritten > 0) {
    try {
      const logBatch = writeBatch(db);
      const logDoc = doc(db, "sync_logs", `sync_kanji_${Date.now()}`);
      logBatch.set(logDoc, {
        timestamp: nowIso,
        type: "n3_kanji_manual_diff_sync",
        itemsSynced: totalWritten,
        skippedCount: totalSkipped,
        uploaded1200: res1200.written,
        uploaded402: res402.written,
        uploadedTopics: resTopics.written,
        uploadedLessons: resLessons.written,
        status: "success",
      });
      await logBatch.commit();
    } catch (logErr) {
      console.warn("Could not write sync log:", logErr);
    }
  }

  onProgress?.(
    totalWritten > 0
      ? `Đã ghi ${totalWritten} mục mới/thay đổi lên Cloud Firestore (bỏ qua ${totalSkipped} mục không đổi).`
      : `Dữ liệu đã đồng bộ sẵn — 0 mục thay đổi (bỏ qua ${totalSkipped} mục không đổi).`,
    100
  );

  return {
    success: true,
    uploaded1200: res1200.written,
    uploaded402: res402.written,
    uploadedTopics: resTopics.written,
    uploadedLessons: resLessons.written,
    skippedCount: totalSkipped,
  };
}
