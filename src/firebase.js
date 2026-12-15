import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  query,
  where,
  limit,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  uploadString,
  getDownloadURL,
} from "firebase/storage";
import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const storage = getStorage(app);

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error(
        "Impossible de joindre Firestore. Vérifiez la configuration Firebase."
      );
    }
  }
}

testConnection();

/**
 * Upload a student photo (File, Blob, or dataURL) to Firebase Storage
 * and return its public download URL.
 */
export async function uploadStudentPhoto(studentKey, fileOrDataUrl) {
  if (!fileOrDataUrl) return null;
  // Already a remote HTTPS URL or local static asset path
  if (
    typeof fileOrDataUrl === "string" &&
    !fileOrDataUrl.startsWith("data:")
  ) {
    return fileOrDataUrl;
  }

  const safeKey = String(studentKey || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "_");
  const storagePath = `students/${safeKey}/avatar_${Date.now()}.jpg`;
  const storageRef = ref(storage, storagePath);

  if (typeof fileOrDataUrl === "string" && fileOrDataUrl.startsWith("data:")) {
    await uploadString(storageRef, fileOrDataUrl, "data_url");
    return await getDownloadURL(storageRef);
  }

  if (fileOrDataUrl instanceof Blob || fileOrDataUrl instanceof File) {
    await uploadBytes(storageRef, fileOrDataUrl, {
      contentType: fileOrDataUrl.type || "image/jpeg",
    });
    return await getDownloadURL(storageRef);
  }

  return null;
}

export {
  app,
  db,
  auth,
  storage,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  query,
  where,
  limit,
};
