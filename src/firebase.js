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

function blobOrDataUrlToCompactImage(input) {
  return new Promise((resolve, reject) => {
    const processImageSrc = (src) => {
      if (typeof Image === "undefined" || typeof document === "undefined") {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const MAX_DIM = 960;
          let { width, height } = img;
          if (width > height && width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else if (height >= width && height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          let out = canvas.toDataURL("image/jpeg", 0.72);
          if (out.length > 700000) {
            out = canvas.toDataURL("image/jpeg", 0.5);
          }
          if (out.length > 700000) {
            out = canvas.toDataURL("image/jpeg", 0.35);
          }
          resolve(out);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Impossible de lire le fichier image."));
      img.src = src;
    };

    if (typeof input === "string") {
      if (input.length <= 700000 && /^data:image\/(jpeg|jpg|png|webp|gif);base64,/.test(input)) {
        resolve(input);
      } else {
        processImageSrc(input);
      }
      return;
    }

    if (input instanceof Blob || input instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => processImageSrc(e.target.result);
      reader.onerror = () => reject(new Error("Erreur de lecture du fichier."));
      reader.readAsDataURL(input);
      return;
    }

    reject(new Error("Format d'image non pris en charge."));
  });
}

/**
 * Persist an uploaded photo (File, Blob, or dataURL) in Firestore (`media/{id}`)
 * and return its permanent `/api/media/{id}` URL so it survives page refreshes and deployments.
 */
export async function uploadStudentPhoto(studentKey, fileOrDataUrl) {
  if (!fileOrDataUrl) return null;
  // Already a remote HTTPS URL, /api/media/ URL, or static asset path
  if (
    typeof fileOrDataUrl === "string" &&
    !fileOrDataUrl.startsWith("data:")
  ) {
    return fileOrDataUrl;
  }

  const compactDataUrl = await blobOrDataUrlToCompactImage(fileOrDataUrl);
  const mimeMatch = compactDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";

  const safeKey = String(studentKey || "img")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  const mediaId = `${safeKey}_${Date.now()}_${rand}`;

  const mediaRef = doc(db, "media", mediaId);
  const payload = {
    id: mediaId,
    dataUrl: compactDataUrl,
    mimeType,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(mediaRef, payload);
    const verifySnap = await getDoc(mediaRef);
    if (!verifySnap.exists()) {
      throw new Error("La photo n'a pas pu être confirmée dans la base de données.");
    }
    return `/api/media/${mediaId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `media/${mediaId}`);
  }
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
