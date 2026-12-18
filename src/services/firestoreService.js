import {
  db,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  limit,
  query,
  OperationType,
  handleFirestoreError,
} from "../firebase";

const COLLECTION_NAMES = [
  "eleves",
  "frais",
  "paiements",
  "equipements",
  "utilisateurs",
  "classes",
  "salles",
  "enseignants",
  "cours",
  "horaires",
  "pointages",
  "incidents",
  "resultats",
  "depenses",
  "messages",
  "notifications",
  "studentAlerts",
  "correctionRequests",
];

function sanitizeDoc(obj) {
  if (!obj || typeof obj !== "object") return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  );
}

/**
 * Save a single document in a structured Firestore collection, then re-read it from DB.
 */
export async function saveCollectionDoc(collectionName, docId, payload) {
  const safeId = String(docId).replace(/[^a-zA-Z0-9_-]/g, "_");
  const path = `${collectionName}/${safeId}`;
  try {
    const clean = sanitizeDoc({
      ...payload,
      id: payload?.id ?? docId,
      updatedAt: new Date().toISOString(),
    });
    const docRef = doc(db, collectionName, safeId);
    await setDoc(docRef, clean, { merge: true });
    const reread = await getDoc(docRef);
    return reread.exists() ? reread.data() : clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Delete a single document from a Firestore collection.
 */
export async function deleteCollectionDoc(collectionName, docId) {
  const safeId = String(docId).replace(/[^a-zA-Z0-9_-]/g, "_");
  const path = `${collectionName}/${safeId}`;
  try {
    await deleteDoc(doc(db, collectionName, safeId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Load all documents from a bounded Firestore collection.
 */
export async function fetchCollectionDocs(collectionName, maxRows = 500) {
  try {
    const q = query(collection(db, collectionName), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

/**
 * Save ecoleConfig document and re-read it from Firestore.
 */
export async function saveEcoleConfigDoc(config) {
  const path = "ecoleConfig/default";
  try {
    const clean = sanitizeDoc({
      ...config,
      updatedAt: new Date().toISOString(),
    });
    const ref = doc(db, "ecoleConfig", "default");
    await setDoc(ref, clean, { merge: true });
    const reread = await getDoc(ref);
    return reread.exists() ? reread.data() : clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Fetch ecoleConfig from Firestore.
 */
export async function fetchEcoleConfigDoc() {
  const path = "ecoleConfig/default";
  try {
    const snap = await getDoc(doc(db, "ecoleConfig", "default"));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Synchronize modified collections + AppState snapshot to Firestore and re-read.
 */
export async function loadFullFirestoreState() {
  const result = {};
  await Promise.all(
    COLLECTION_NAMES.map(async (colName) => {
      try {
        const docs = await fetchCollectionDocs(colName);
        if (docs && docs.length > 0) {
          result[colName] = docs;
        }
      } catch (err) {
        console.warn(`Lecture collection ${colName}:`, err?.message || err);
      }
    })
  );

  try {
    const cfg = await fetchEcoleConfigDoc();
    if (cfg) result.ecoleConfig = cfg;
  } catch (err) {
    console.warn("Lecture ecoleConfig:", err?.message || err);
  }

  return result;
}
