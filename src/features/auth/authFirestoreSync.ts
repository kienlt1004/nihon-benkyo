import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { QuizRecord, StudyStats, UserProfileData } from "../../types";
import { getErrorMessage } from "../../utils/errorMessage";
import {
  clearGuestLocalStorage,
  DEFAULT_STUDY_STATS,
  parseUserDocSnapshot,
  PendingGuestMigration,
} from "./authProgressStorage";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo = {
    error: getErrorMessage(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
    },
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
}

export async function saveUserWordIds(
  uid: string,
  field: "starredWordIds" | "masteredWordIds",
  updated: string[]
) {
  try {
    await setDoc(
      doc(db, "users", uid),
      { [field]: updated, lastActive: new Date().toISOString() },
      { merge: true }
    );
  } catch (err: unknown) {
    logFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function saveUserQuizRecord(
  uid: string,
  record: QuizRecord,
  updatedStats: StudyStats
) {
  try {
    await addDoc(collection(db, "users", uid, "quizHistory"), record);
    await setDoc(doc(db, "users", uid), { studyStats: updatedStats }, { merge: true });
  } catch (err: unknown) {
    logFirestoreError(err, OperationType.WRITE, `users/${uid}/quizHistory`);
  }
}

interface SubscribeUserProgressOptions {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  consumeGuestMigration: () => PendingGuestMigration | null;
  onClearGuest: () => void;
  onProgressUpdate: (progress: {
    starredWordIds: string[];
    masteredWordIds: string[];
    studyStats: StudyStats;
  }) => void;
  onHistoryUpdate: (history: QuizRecord[]) => void;
}

export function subscribeUserProgress({
  uid,
  email,
  displayName,
  photoURL,
  consumeGuestMigration,
  onClearGuest,
  onProgressUpdate,
  onHistoryUpdate,
}: SubscribeUserProgressOptions): () => void {
  let isActive = true;
  let hasInitializedUserDoc = false;
  const userDocPath = `users/${uid}`;
  const userDocRef = doc(db, "users", uid);

  const unsubscribeDoc = onSnapshot(
    userDocRef,
    async (snapshot) => {
      if (!isActive) return;

      if (snapshot.exists()) {
        onClearGuest();
        clearGuestLocalStorage();
        onProgressUpdate(parseUserDocSnapshot(snapshot.data() as Record<string, unknown>));
      } else if (!hasInitializedUserDoc) {
        hasInitializedUserDoc = true;
        const guestData = consumeGuestMigration();
        onClearGuest();
        clearGuestLocalStorage();

        const migratedStarred = guestData?.starredWordIds ?? [];
        const migratedMastered = guestData?.masteredWordIds ?? [];
        const migratedStats = guestData?.studyStats ?? { ...DEFAULT_STUDY_STATS };
        const migratedQuizzes = guestData?.quizHistory ?? [];

        onProgressUpdate({
          starredWordIds: migratedStarred,
          masteredWordIds: migratedMastered,
          studyStats: migratedStats,
        });

        const initialData: Partial<UserProfileData> = {
          uid,
          email,
          displayName,
          photoURL,
          starredWordIds: migratedStarred,
          masteredWordIds: migratedMastered,
          studyStats: migratedStats,
          lastActive: new Date().toISOString(),
        };

        try {
          await setDoc(userDocRef, initialData, { merge: true });
          if (migratedQuizzes.length > 0) {
            const historyCol = collection(db, "users", uid, "quizHistory");
            for (const qItem of migratedQuizzes) {
              await addDoc(historyCol, {
                score: qItem.score,
                total: qItem.total,
                lesson: qItem.lesson,
                createdAt: qItem.createdAt,
              });
            }
          }
        } catch (err: unknown) {
          logFirestoreError(err, OperationType.WRITE, userDocPath);
        }
      }
    },
    (err: unknown) => {
      logFirestoreError(err, OperationType.GET, userDocPath);
    }
  );

  const historyPath = `users/${uid}/quizHistory`;
  const historyQuery = query(
    collection(db, "users", uid, "quizHistory"),
    orderBy("createdAt", "desc"),
    limit(20)
  );

  const unsubscribeHistory = onSnapshot(
    historyQuery,
    (snapshot) => {
      if (!isActive) return;
      const list: QuizRecord[] = [];
      snapshot.forEach((d) => {
        const item = d.data();
        list.push({
          id: d.id,
          score: Number(item.score) || 0,
          total: Number(item.total) || 0,
          lesson: typeof item.lesson === "string" ? item.lesson : "all",
          createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
        });
      });
      onHistoryUpdate(list);
    },
    (err: unknown) => {
      logFirestoreError(err, OperationType.LIST, historyPath);
    }
  );

  return () => {
    isActive = false;
    unsubscribeDoc();
    unsubscribeHistory();
  };
}
