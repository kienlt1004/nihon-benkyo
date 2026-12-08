import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfigData from "../../firebase-applet-config.json";

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Default Google Auth provider (no Workspace/Calendar scopes)
export const googleProvider = new GoogleAuthProvider();

// Dedicated Google Auth provider requesting Calendar scopes only when user opens Calendar sync
export const calendarGoogleProvider = new GoogleAuthProvider();
calendarGoogleProvider.addScope("https://www.googleapis.com/auth/calendar");
calendarGoogleProvider.addScope("https://www.googleapis.com/auth/calendar.events");

const firestoreDbId = (firebaseConfigData as { firestoreDatabaseId?: string }).firestoreDatabaseId;
export const db =
  firestoreDbId && firestoreDbId !== "(default)"
    ? getFirestore(app, firestoreDbId)
    : getFirestore(app);

export default app;
