import { Firestore } from "firebase-admin/firestore";
import { getAdminFirestore } from "./firebaseAdmin";
import { canonicalStringify, stripUndefined } from "./syncUtils";

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  triggerType: string;
  status: "success" | "error";
  durationMs: number;
  itemsSynced: number;
  skippedCount: number;
  details?: string;
}

export interface SyncExecutionStats {
  kanji1200Count: number;
  kanji402Count: number;
  dongDuKanjiCount: number;
  vocabTopicsCount: number;
  vocabLessonsCount: number;
  vocabN3SouMatomeCount: number;
  totalItemsCount: number;
  skippedCount: number;
  durationMs: number;
  timestamp: string;
}

export interface CronState {
  active: boolean;
  mode: "manual";
  schedule: string;
  scheduleDescription: string;
  lastRun: string | null;
  nextRun: string | null;
  lastStatus: "idle" | "running" | "success" | "error";
  lastError: string | null;
  totalRuns: number;
  lastStats: SyncExecutionStats | null;
  recentLogs: SyncLogEntry[];
}

export interface DiffDocEntry {
  docId: string;
  data: Record<string, unknown>;
}

let serverDb: Firestore | null = null;
try {
  serverDb = getAdminFirestore();
  console.log("[Firebase Admin Server] Initialized Firestore client.");
} catch (err) {
  console.warn("[Firebase Admin Server] Could not init Firestore on server:", err);
}

export function getServerDb(): Firestore | null {
  return serverDb;
}

export const syncState: CronState = {
  active: false,
  mode: "manual",
  schedule: "manual",
  scheduleDescription: "Chỉ đồng bộ thủ công (Đã tắt sync khi khởi động & mỗi giờ)",
  lastRun: null,
  nextRun: null,
  lastStatus: "idle",
  lastError: null,
  totalRuns: 0,
  lastStats: null,
  recentLogs: [],
};

export async function syncServerCollectionWithDiff(
  db: Firestore,
  collectionName: string,
  entries: DiffDocEntry[],
  nowIso: string
): Promise<{ written: number; skipped: number }> {
  const existingSnap = await db.collection(collectionName).get();
  const existingHashes = new Map<string, string>();

  existingSnap.forEach((docSnap) => {
    existingHashes.set(docSnap.id, canonicalStringify(docSnap.data()));
  });

  const changedEntries: Array<{ docId: string; payload: Record<string, unknown> }> = [];
  for (const entry of entries) {
    const cleanData = stripUndefined(entry.data);
    const nextHash = canonicalStringify(cleanData);
    const prevHash = existingHashes.get(entry.docId);
    if (prevHash !== nextHash) {
      changedEntries.push({ docId: entry.docId, payload: cleanData });
    }
  }

  const skipped = entries.length - changedEntries.length;
  let written = 0;

  const CHUNK_SIZE = 200;
  for (let i = 0; i < changedEntries.length; i += CHUNK_SIZE) {
    const chunk = changedEntries.slice(i, i + CHUNK_SIZE);
    const batch = db.batch();
    for (const item of chunk) {
      const ref = db.collection(collectionName).doc(item.docId);
      batch.set(ref, {
        ...item.payload,
        updatedAt: nowIso,
      });
    }
    await batch.commit();
    written += chunk.length;
  }

  return { written, skipped };
}

export function initCronSync(): void {
  syncState.active = false;
  syncState.nextRun = null;
}

export function setCronSchedule(_newSchedule: string, _description?: string): never {
  throw new Error("Chế độ đồng bộ định kỳ tự động đã tắt. Hệ thống chỉ hỗ trợ đồng bộ thủ công.");
}

export function toggleCronActive(_enable?: boolean): never {
  throw new Error("Chế độ đồng bộ định kỳ tự động đã tắt. Hệ thống chỉ hỗ trợ đồng bộ thủ công.");
}

export function getCronSyncStatus(): CronState & { databaseConfigured: boolean } {
  return {
    ...syncState,
    databaseConfigured: Boolean(serverDb),
  };
}
