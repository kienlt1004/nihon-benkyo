import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import { auth, calendarGoogleProvider, googleProvider } from "../../services/firebase";
import { setCalendarAccessToken } from "../../services/googleCalendar";
import { toggleIdInList } from "../../services/syncUtils";
import { QuizRecord, StudyStats } from "../../types";
import {
  saveUserQuizRecord,
  saveUserWordIds,
  subscribeUserProgress,
} from "./authFirestoreSync";
import {
  clearGuestLocalStorage,
  DEFAULT_STUDY_STATS,
  LOCAL_STORAGE_KEY_MASTERED,
  LOCAL_STORAGE_KEY_STARRED,
  LOCAL_STORAGE_KEY_STATS,
  PendingGuestMigration,
  readGuestProgress,
  snapshotGuestMigration,
} from "./authProgressStorage";

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  calendarAccessToken: string | null;
  starredWordIds: string[];
  masteredWordIds: string[];
  studyStats: StudyStats;
  quizHistory: QuizRecord[];
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  signInWithGoogle: () => Promise<{ user: User; accessToken: string | null }>;
  requestCalendarAccess: () => Promise<string | null>;
  signOutUser: () => Promise<void>;
  toggleStarWord: (wordId: string) => Promise<void>;
  toggleMasteredWord: (wordId: string) => Promise<void>;
  saveQuizResult: (score: number, total: number, lesson: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialGuest] = useState(() => readGuestProgress());
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [calendarAccessToken, setCalendarAccessTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [starredWordIds, setStarredWordIds] = useState<string[]>(initialGuest.starredWordIds);
  const [masteredWordIds, setMasteredWordIds] = useState<string[]>(initialGuest.masteredWordIds);
  const [studyStats, setStudyStats] = useState<StudyStats>(initialGuest.studyStats);
  const [quizHistory, setQuizHistory] = useState<QuizRecord[]>([]);

  const prevUidRef = useRef<string | null>(null);
  const pendingGuestMigrationRef = useRef<PendingGuestMigration | null>(null);
  const guestQuizHistoryRef = useRef<QuizRecord[]>([]);

  const resetProgressState = () => {
    setStarredWordIds([]);
    setMasteredWordIds([]);
    setStudyStats({ ...DEFAULT_STUDY_STATS });
    setQuizHistory([]);
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      const nextUid = currentUser?.uid ?? null;
      const prevUid = prevUidRef.current;

      if (prevUid === null && nextUid !== null) {
        pendingGuestMigrationRef.current = snapshotGuestMigration(guestQuizHistoryRef.current);
        resetProgressState();
      } else if (prevUid !== null && nextUid !== prevUid) {
        pendingGuestMigrationRef.current = null;
        guestQuizHistoryRef.current = [];
        clearGuestLocalStorage();
        resetProgressState();
        setCalendarAccessToken(null);
        setCalendarAccessTokenState(null);
      }

      prevUidRef.current = nextUid;

      if (currentUser) {
        try {
          const tokenResult = await currentUser.getIdTokenResult();
          setIsAdmin(tokenResult.claims?.admin === true && currentUser.emailVerified === true);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }

      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) return;

    return subscribeUserProgress({
      uid,
      email: user?.email ?? null,
      displayName: user?.displayName ?? null,
      photoURL: user?.photoURL ?? null,
      consumeGuestMigration: () => {
        const guest = pendingGuestMigrationRef.current;
        pendingGuestMigrationRef.current = null;
        return guest;
      },
      onClearGuest: () => {
        pendingGuestMigrationRef.current = null;
        guestQuizHistoryRef.current = [];
      },
      onProgressUpdate: (parsed) => {
        setStarredWordIds(parsed.starredWordIds);
        setMasteredWordIds(parsed.masteredWordIds);
        setStudyStats(parsed.studyStats);
      },
      onHistoryUpdate: setQuizHistory,
    });
  }, [user?.uid, user?.email, user?.displayName, user?.photoURL]);

  const getIdToken = async (forceRefresh = false): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken(forceRefresh);
    } catch {
      return null;
    }
  };

  const signInWithGoogle = async (): Promise<{ user: User; accessToken: string | null }> => {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, accessToken: null };
  };

  const requestCalendarAccess = async (): Promise<string | null> => {
    try {
      const result = await signInWithPopup(auth, calendarGoogleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || null;
      if (token) {
        setCalendarAccessToken(token);
        setCalendarAccessTokenState(token);
      }
      return token;
    } catch (err: unknown) {
      console.error("Calendar OAuth Access Error:", err);
      return null;
    }
  };

  const signOutUser = async () => {
    pendingGuestMigrationRef.current = null;
    guestQuizHistoryRef.current = [];
    clearGuestLocalStorage();
    setIsAdmin(false);
    setCalendarAccessToken(null);
    setCalendarAccessTokenState(null);
    resetProgressState();
    await signOut(auth);
  };

  const toggleStarWord = async (wordId: string) => {
    const updated = toggleIdInList(starredWordIds, wordId);
    setStarredWordIds(updated);

    if (user) {
      await saveUserWordIds(user.uid, "starredWordIds", updated);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY_STARRED, JSON.stringify(updated));
    }
  };

  const toggleMasteredWord = async (wordId: string) => {
    const updated = toggleIdInList(masteredWordIds, wordId);
    setMasteredWordIds(updated);

    if (user) {
      await saveUserWordIds(user.uid, "masteredWordIds", updated);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY_MASTERED, JSON.stringify(updated));
    }
  };

  const saveQuizResult = async (score: number, total: number, lesson: string) => {
    const updatedStats: StudyStats = {
      totalQuizzes: (studyStats.totalQuizzes || 0) + 1,
      totalCorrect: (studyStats.totalCorrect || 0) + score,
      highestScore: Math.max(studyStats.highestScore || 0, score),
      lastActive: new Date().toISOString(),
    };
    setStudyStats(updatedStats);

    const record: QuizRecord = {
      score,
      total,
      lesson,
      createdAt: new Date().toISOString(),
    };
    setQuizHistory((prev) => [record, ...prev.slice(0, 19)]);

    if (user) {
      await saveUserQuizRecord(user.uid, record, updatedStats);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY_STATS, JSON.stringify(updatedStats));
      guestQuizHistoryRef.current = [record, ...guestQuizHistoryRef.current.slice(0, 19)];
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        calendarAccessToken,
        starredWordIds,
        masteredWordIds,
        studyStats,
        quizHistory,
        getIdToken,
        signInWithGoogle,
        requestCalendarAccess,
        signOutUser,
        toggleStarWord,
        toggleMasteredWord,
        saveQuizResult,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
