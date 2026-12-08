import {
  collection,
  doc,
  writeBatch,
  getDocs,
  getCountFromServer,
} from "firebase/firestore";
import { db } from "./firebase";
import { canonicalStringify, stripUndefined } from "./syncUtils";

export interface ClientDiffDoc {
  docId: string;
  data: Record<string, unknown>;
}

export async function getCollectionCount(collectionName: string): Promise<number> {
  try {
    const snap = await getCountFromServer(collection(db, collectionName));
    return snap.data().count;
  } catch (err) {
    console.warn(`Could not count ${collectionName} in Firestore:`, err);
    return 0;
  }
}

export async function syncClientCollectionWithDiff(
  collectionName: string,
  entries: ClientDiffDoc[],
  nowIso: string,
  chunkSize: number,
  onChunkCommitted?: (writtenInCollection: number, totalToWrite: number) => void
): Promise<{ written: number; skipped: number }> {
  const existingSnap = await getDocs(collection(db, collectionName));
  const existingHashes = new Map<string, string>();
  existingSnap.forEach((docSnap) => {
    existingHashes.set(docSnap.id, canonicalStringify(docSnap.data()));
  });

  const changed: Array<{ docId: string; payload: Record<string, unknown> }> = [];
  for (const entry of entries) {
    const cleanData = stripUndefined(entry.data);
    const nextHash = canonicalStringify(cleanData);
    if (existingHashes.get(entry.docId) !== nextHash) {
      changed.push({ docId: entry.docId, payload: cleanData });
    }
  }

  const skipped = entries.length - changed.length;
  let written = 0;

  for (let i = 0; i < changed.length; i += chunkSize) {
    const chunk = changed.slice(i, i + chunkSize);
    const batch = writeBatch(db);

    for (const item of chunk) {
      const docRef = doc(db, collectionName, item.docId);
      batch.set(docRef, {
        ...item.payload,
        updatedAt: nowIso,
      });
    }

    await batch.commit();
    written += chunk.length;
    onChunkCommitted?.(written, changed.length);
  }

  return { written, skipped };
}
