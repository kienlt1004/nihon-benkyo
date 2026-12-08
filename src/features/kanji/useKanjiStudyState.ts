import React, { useEffect, useState } from "react";
import {
  getFirestoreKanjiCounts,
  KanjiSyncStats,
  pushAllKanjiDataToFirestore,
} from "../../services/firestoreSync";
import { getErrorMessage } from "../../utils/errorMessage";
import {
  KANJI_LEARNING_KEY,
  KANJI_MASTERED_KEY,
  readKanjiIdList,
  saveKanjiIdList,
} from "./kanjiProgressStorage";

export function useKanjiStudyState(isAdmin: boolean) {
  const [syncStats, setSyncStats] = useState<KanjiSyncStats | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{ text: string; percent: number } | null>(null);
  const [syncSuccessToast, setSyncSuccessToast] = useState<{
    written: number;
    skipped: number;
  } | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [masteredIds, setMasteredIds] = useState<string[]>(() =>
    readKanjiIdList(KANJI_MASTERED_KEY)
  );
  const [learningIds, setLearningIds] = useState<string[]>(() =>
    readKanjiIdList(KANJI_LEARNING_KEY)
  );

  useEffect(() => {
    saveKanjiIdList(KANJI_MASTERED_KEY, masteredIds);
  }, [masteredIds]);

  useEffect(() => {
    saveKanjiIdList(KANJI_LEARNING_KEY, learningIds);
  }, [learningIds]);

  useEffect(() => {
    let isMounted = true;
    getFirestoreKanjiCounts()
      .then((stats) => {
        if (isMounted) setSyncStats(stats);
      })
      .catch((err: unknown) => console.warn("Firestore count err:", err));
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSyncToFirestore = async () => {
    if (!isAdmin) return;
    setIsSyncing(true);
    setSyncError(null);
    setSyncProgress({ text: "Đang kết nối Firestore Cloud...", percent: 5 });
    try {
      const result = await pushAllKanjiDataToFirestore((text, percent) => {
        setSyncProgress({ text, percent });
      });
      if (result.success) {
        const fresh = await getFirestoreKanjiCounts();
        setSyncStats(fresh);
        const written =
          result.uploaded1200 +
          result.uploaded402 +
          result.uploadedTopics +
          result.uploadedLessons;
        setSyncSuccessToast({ written, skipped: result.skippedCount });
        setTimeout(() => setSyncSuccessToast(null), 5000);
      }
    } catch (err: unknown) {
      setSyncError("Đồng bộ thất bại: " + getErrorMessage(err));
    } finally {
      setIsSyncing(false);
      setSyncProgress(null);
    }
  };

  const toggleMastered = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (masteredIds.includes(id)) {
      setMasteredIds((prev) => prev.filter((item) => item !== id));
    } else {
      setMasteredIds((prev) => [...prev, id]);
      setLearningIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const toggleLearning = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (learningIds.includes(id)) {
      setLearningIds((prev) => prev.filter((item) => item !== id));
    } else {
      setLearningIds((prev) => [...prev, id]);
      setMasteredIds((prev) => prev.filter((item) => item !== id));
    }
  };

  return {
    syncStats,
    isSyncing,
    syncProgress,
    syncSuccessToast,
    dismissToast: () => setSyncSuccessToast(null),
    syncError,
    dismissError: () => setSyncError(null),
    masteredIds,
    learningIds,
    toggleMastered,
    toggleLearning,
    handleSyncToFirestore,
  };
}
