import { QuizRecord, StudyStats } from "../../types";

export const LOCAL_STORAGE_KEY_STARRED = "nihongo_n4_starred_words";
export const LOCAL_STORAGE_KEY_MASTERED = "nihongo_n4_mastered_words";
export const LOCAL_STORAGE_KEY_STATS = "nihongo_n4_study_stats";

export const DEFAULT_STUDY_STATS: StudyStats = {
  totalQuizzes: 0,
  totalCorrect: 0,
  highestScore: 0,
};

export interface GuestProgressSnapshot {
  starredWordIds: string[];
  masteredWordIds: string[];
  studyStats: StudyStats;
}

export interface PendingGuestMigration extends GuestProgressSnapshot {
  quizHistory: QuizRecord[];
}

function getDefaultStorage(): Storage | null {
  return typeof localStorage !== "undefined" ? localStorage : null;
}

function parseStringArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function parseStudyStatsObject(rawStats: unknown): StudyStats {
  if (!rawStats || typeof rawStats !== "object") {
    return { ...DEFAULT_STUDY_STATS };
  }
  const record = rawStats as Record<string, unknown>;
  return {
    totalQuizzes: Number(record.totalQuizzes) || 0,
    totalCorrect: Number(record.totalCorrect) || 0,
    highestScore: Number(record.highestScore) || 0,
    ...(typeof record.lastActive === "string" ? { lastActive: record.lastActive } : {}),
  };
}

export function readGuestProgress(storage: Storage | null = getDefaultStorage()): GuestProgressSnapshot {
  if (!storage) {
    return {
      starredWordIds: [],
      masteredWordIds: [],
      studyStats: { ...DEFAULT_STUDY_STATS },
    };
  }

  let studyStats: StudyStats = { ...DEFAULT_STUDY_STATS };
  try {
    const rawStats = storage.getItem(LOCAL_STORAGE_KEY_STATS);
    const parsed: unknown = rawStats ? JSON.parse(rawStats) : null;
    studyStats = parseStudyStatsObject(parsed);
  } catch {
    studyStats = { ...DEFAULT_STUDY_STATS };
  }

  return {
    starredWordIds: parseStringArray(storage.getItem(LOCAL_STORAGE_KEY_STARRED)),
    masteredWordIds: parseStringArray(storage.getItem(LOCAL_STORAGE_KEY_MASTERED)),
    studyStats,
  };
}

export function clearGuestLocalStorage(storage: Storage | null = getDefaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(LOCAL_STORAGE_KEY_STARRED);
    storage.removeItem(LOCAL_STORAGE_KEY_MASTERED);
    storage.removeItem(LOCAL_STORAGE_KEY_STATS);
  } catch {
    // ignore storage errors
  }
}

export function parseUserDocSnapshot(data: Record<string, unknown>): GuestProgressSnapshot {
  const starredWordIds = Array.isArray(data.starredWordIds)
    ? data.starredWordIds.filter((id): id is string => typeof id === "string")
    : [];
  const masteredWordIds = Array.isArray(data.masteredWordIds)
    ? data.masteredWordIds.filter((id): id is string => typeof id === "string")
    : [];
  const studyStats = parseStudyStatsObject(data.studyStats);

  return { starredWordIds, masteredWordIds, studyStats };
}

export function snapshotGuestMigration(
  guestQuizHistory: readonly QuizRecord[],
  storage: Storage | null = getDefaultStorage()
): PendingGuestMigration | null {
  const guestLocal = readGuestProgress(storage);
  const hasGuestData =
    guestLocal.starredWordIds.length > 0 ||
    guestLocal.masteredWordIds.length > 0 ||
    guestLocal.studyStats.totalQuizzes > 0 ||
    guestQuizHistory.length > 0;

  if (!hasGuestData) {
    return null;
  }

  return {
    starredWordIds: guestLocal.starredWordIds,
    masteredWordIds: guestLocal.masteredWordIds,
    studyStats: guestLocal.studyStats,
    quizHistory: [...guestQuizHistory],
  };
}
