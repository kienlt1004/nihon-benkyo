import { hanTu1200List } from "../data/hanTu1200";
import { kanjiSoTrungCapList } from "../data/kanjiSoTrungCap";
import { dongDuKanjiList } from "../data/dongDuKanji";
import { tuVungChuDeList, tuVungBaiHocList } from "../data/tuVungN3";
import { tuVungN3SouMatomeData } from "../data/tuVungN3SouMatome";
import { getErrorMessage } from "../utils/errorMessage";
import {
  getCronSyncStatus,
  getServerDb,
  initCronSync,
  setCronSchedule,
  syncServerCollectionWithDiff,
  syncState,
  toggleCronActive,
} from "./serverSyncState";

export type { CronState, SyncExecutionStats, SyncLogEntry } from "./serverSyncState";
export { getCronSyncStatus, initCronSync, setCronSchedule, toggleCronActive };

let isSyncInProgress = false;

export async function executeServerSync(triggerType: string = "manual") {
  const serverDb = getServerDb();
  if (!serverDb) {
    throw new Error("Firebase Firestore chưa được cấu hình trên server.");
  }
  if (isSyncInProgress) {
    throw new Error("Đang có một tiến trình đồng bộ khác đang chạy. Vui lòng đợi hoàn tất.");
  }

  isSyncInProgress = true;
  const startTime = Date.now();
  syncState.lastStatus = "running";
  console.log(`[Firebase Sync ${triggerType}] Bắt đầu đồng bộ thủ công (chỉ ghi dữ liệu thay đổi)...`);

  try {
    const nowIso = new Date().toISOString();

    const kanji1200Res = await syncServerCollectionWithDiff(
      serverDb,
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
          isRadical: Boolean(item.isRadical),
        },
      })),
      nowIso
    );

    const kanji402Res = await syncServerCollectionWithDiff(
      serverDb,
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
      nowIso
    );

    const dongDuRes = await syncServerCollectionWithDiff(
      serverDb,
      "dongdu_kanji",
      dongDuKanjiList.map((item) => ({
        docId: item.id,
        data: {
          id: item.id,
          kanji: item.kanji,
          hanViet: item.hanViet,
          onyomi: item.onyomi || [],
          kunyomi: item.kunyomi || [],
          meaning: item.meaning,
          radical: item.radical,
          radicalMeaning: item.radicalMeaning,
          strokeCount: item.strokeCount,
          mnemonic: item.mnemonic,
          words: item.words || [],
          col: item.col,
          row: item.row,
          order: item.order,
        },
      })),
      nowIso
    );

    const vocabTopicsRes = await syncServerCollectionWithDiff(
      serverDb,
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
      nowIso
    );

    const vocabLessonsRes = await syncServerCollectionWithDiff(
      serverDb,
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
      nowIso
    );

    const souMatomeRes = await syncServerCollectionWithDiff(
      serverDb,
      "vocabulary_n3_soumatome",
      tuVungN3SouMatomeData.map((item) => ({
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
      nowIso
    );

    const totalWrittenCount =
      kanji1200Res.written +
      kanji402Res.written +
      dongDuRes.written +
      vocabTopicsRes.written +
      vocabLessonsRes.written +
      souMatomeRes.written;

    const totalSkippedCount =
      kanji1200Res.skipped +
      kanji402Res.skipped +
      dongDuRes.skipped +
      vocabTopicsRes.skipped +
      vocabLessonsRes.skipped +
      souMatomeRes.skipped;

    const durationMs = Date.now() - startTime;
    const logId = `sync_${Date.now()}`;

    if (totalWrittenCount > 0) {
      const logBatch = serverDb.batch();
      logBatch.set(serverDb.collection("sync_logs").doc(logId), {
        id: logId,
        timestamp: nowIso,
        type: triggerType,
        durationMs,
        totalItemsCount: totalWrittenCount,
        skippedCount: totalSkippedCount,
        kanji1200Count: kanji1200Res.written,
        kanji402Count: kanji402Res.written,
        dongDuKanjiCount: dongDuRes.written,
        vocabTopicsCount: vocabTopicsRes.written,
        vocabLessonsCount: vocabLessonsRes.written,
        vocabN3SouMatomeCount: souMatomeRes.written,
        status: "success",
      });
      await logBatch.commit();
    }

    syncState.lastRun = nowIso;
    syncState.nextRun = null;
    syncState.lastStatus = "success";
    syncState.lastError = null;
    syncState.totalRuns += 1;
    syncState.lastStats = {
      kanji1200Count: kanji1200Res.written,
      kanji402Count: kanji402Res.written,
      dongDuKanjiCount: dongDuRes.written,
      vocabTopicsCount: vocabTopicsRes.written,
      vocabLessonsCount: vocabLessonsRes.written,
      vocabN3SouMatomeCount: souMatomeRes.written,
      totalItemsCount: totalWrittenCount,
      skippedCount: totalSkippedCount,
      durationMs,
      timestamp: nowIso,
    };

    syncState.recentLogs.unshift({
      id: logId,
      timestamp: nowIso,
      triggerType,
      status: "success",
      durationMs,
      itemsSynced: totalWrittenCount,
      skippedCount: totalSkippedCount,
      details:
        totalWrittenCount > 0
          ? `Đã ghi ${totalWrittenCount} mục, bỏ qua ${totalSkippedCount} mục không đổi (${(durationMs / 1000).toFixed(1)}s)`
          : `Không có thay đổi — bỏ qua ${totalSkippedCount} mục (${(durationMs / 1000).toFixed(1)}s)`,
    });
    if (syncState.recentLogs.length > 10) {
      syncState.recentLogs.pop();
    }

    console.log(
      `[Firebase Sync ${triggerType}] Hoàn tất: đã ghi ${totalWrittenCount} mục, bỏ qua ${totalSkippedCount} mục không đổi (${(durationMs / 1000).toFixed(1)}s).`
    );

    return {
      success: true,
      timestamp: nowIso,
      durationMs,
      stats: syncState.lastStats,
    };
  } catch (err: unknown) {
    const durationMs = Date.now() - startTime;
    const message = getErrorMessage(err);
    syncState.lastStatus = "error";
    syncState.lastError = message;
    syncState.recentLogs.unshift({
      id: `err_${Date.now()}`,
      timestamp: new Date().toISOString(),
      triggerType,
      status: "error",
      durationMs,
      itemsSynced: 0,
      skippedCount: 0,
      details: message,
    });
    if (syncState.recentLogs.length > 10) {
      syncState.recentLogs.pop();
    }
    console.error(`[Firebase Sync ${triggerType}] Lỗi đồng bộ:`, err);
    throw err;
  } finally {
    isSyncInProgress = false;
  }
}
