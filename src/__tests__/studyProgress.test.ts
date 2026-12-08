import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearGuestLocalStorage,
  LOCAL_STORAGE_KEY_MASTERED,
  LOCAL_STORAGE_KEY_STARRED,
  LOCAL_STORAGE_KEY_STATS,
  parseUserDocSnapshot,
  readGuestProgress,
  snapshotGuestMigration,
} from "../features/auth/authProgressStorage";
import { readStorageIdSet } from "../hooks/useLocalStorageSet";
import { canonicalStringify, stripUndefined, toggleIdInList } from "../services/syncUtils";

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe("guest study progress & migration", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads and snapshots guest progress before first login, then clears storage", () => {
    const storage = createMemoryStorage({
      [LOCAL_STORAGE_KEY_STARRED]: JSON.stringify(["10", "22"]),
      [LOCAL_STORAGE_KEY_MASTERED]: JSON.stringify(["10"]),
      [LOCAL_STORAGE_KEY_STATS]: JSON.stringify({
        totalQuizzes: 2,
        totalCorrect: 18,
        highestScore: 10,
      }),
    });

    const loaded = readGuestProgress(storage);
    expect(loaded.starredWordIds).toEqual(["10", "22"]);
    expect(loaded.masteredWordIds).toEqual(["10"]);
    expect(loaded.studyStats.highestScore).toBe(10);

    const migration = snapshotGuestMigration(
      [{ score: 9, total: 10, lesson: "26", createdAt: "2026-01-01T00:00:00.000Z" }],
      storage
    );
    expect(migration).not.toBeNull();
    expect(migration?.quizHistory).toHaveLength(1);
    expect(migration?.starredWordIds).toEqual(["10", "22"]);

    clearGuestLocalStorage(storage);
    expect(storage.getItem(LOCAL_STORAGE_KEY_STARRED)).toBeNull();
    expect(storage.getItem(LOCAL_STORAGE_KEY_MASTERED)).toBeNull();
    expect(storage.getItem(LOCAL_STORAGE_KEY_STATS)).toBeNull();
  });

  it("returns null migration when guest has no progress", () => {
    const storage = createMemoryStorage();
    expect(snapshotGuestMigration([], storage)).toBeNull();
  });

  it("sanitizes Firestore user document snapshots safely", () => {
    const parsed = parseUserDocSnapshot({
      starredWordIds: ["1", 2, null, "3"],
      masteredWordIds: "not-an-array",
      studyStats: { totalQuizzes: "4", totalCorrect: 30, highestScore: 9 },
    });
    expect(parsed.starredWordIds).toEqual(["1", "3"]);
    expect(parsed.masteredWordIds).toEqual([]);
    expect(parsed.studyStats).toEqual({ totalQuizzes: 4, totalCorrect: 30, highestScore: 9 });
  });

  it("merges legacy and primary localStorage sets while ignoring corrupted JSON", () => {
    const mockStorage = createMemoryStorage({
      jlpt_tonghop_vocab_learned: JSON.stringify(["a", "b"]),
      n3_soumatome_learned: JSON.stringify(["b", "c", 123]),
    });
    vi.stubGlobal("localStorage", mockStorage);

    const merged = readStorageIdSet("jlpt_tonghop_vocab_learned", ["n3_soumatome_learned"]);
    expect(Array.from(merged)).toEqual(["a", "b", "c"]);

    mockStorage.setItem("broken_key", "{invalid-json");
    expect(readStorageIdSet("broken_key").size).toBe(0);
  });
});

describe("sync utilities", () => {
  it("toggles ids immutably", () => {
    const added = toggleIdInList(["1", "2"], "3");
    expect(added).toEqual(["1", "2", "3"]);
    const removed = toggleIdInList(added, "2");
    expect(removed).toEqual(["1", "3"]);
  });

  it("strips undefined and produces deterministic canonical JSON ignoring updatedAt", () => {
    const cleaned = stripUndefined({ a: 1, b: undefined, nested: { x: 2, y: undefined } });
    expect(cleaned).toEqual({ a: 1, nested: { x: 2 } });

    const docA = canonicalStringify({ b: 2, a: 1, updatedAt: "2026-01-01" });
    const docB = canonicalStringify({ a: 1, b: 2, updatedAt: "2026-12-01" });
    expect(docA).toBe(docB);
  });
});
