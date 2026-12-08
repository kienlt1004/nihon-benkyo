import fs from "fs";
import path from "path";
import { initializeApp, getApps, getApp, App } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;

function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;

  const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
  if (!fs.existsSync(configPath)) {
    throw new Error("firebase-applet-config.json not found.");
  }

  const raw = fs.readFileSync(configPath, "utf-8");
  const parsed = JSON.parse(raw) as FirebaseAppletConfig;

  if (
    !parsed.projectId ||
    parsed.projectId === "remixed-project-id" ||
    parsed.firestoreDatabaseId === "remixed-firestore-database-id"
  ) {
    throw new Error("Firebase project is not configured (placeholder config detected).");
  }

  cachedConfig = parsed;
  return parsed;
}

export function getFirebaseAdminApp(): App {
  const cfg = loadFirebaseAppletConfig();
  return getApps().length > 0
    ? getApp()
    : initializeApp({
        projectId: cfg.projectId,
      });
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp());
}

let cachedDb: Firestore | null = null;

export function getAdminFirestore(): Firestore {
  if (cachedDb) return cachedDb;
  const cfg = loadFirebaseAppletConfig();
  const app = getFirebaseAdminApp();
  const dbId = cfg.firestoreDatabaseId;

  cachedDb =
    dbId && dbId !== "(default)"
      ? getFirestore(app, dbId)
      : getFirestore(app);

  return cachedDb;
}
