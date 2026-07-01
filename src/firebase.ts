import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  collection, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  writeBatch,
  getDocs,
  getDocFromServer
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Helper to recursively clean and sanitize any `undefined` values before sending to Firestore
 */
export function sanitizeData(data: any): any {
  if (data === undefined) return null;
  if (data === null) return null;

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }

  if (typeof data === 'object') {
    const cleaned: any = {};
    for (const key of Object.keys(data)) {
      const value = data[key];
      if (value !== undefined) {
        cleaned[key] = sanitizeData(value);
      }
    }
    return cleaned;
  }

  return data;
}

// Global safety check connection to Firestore
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firestore connection test completed.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network status.");
    }
  }
}

// ----------------------------------------------------
// Core Database Helpers (Real-time and Sync)
// ----------------------------------------------------

/**
 * Checks if a collection is empty, and if so, seeds it with initial data.
 */
export async function seedCollectionIfEmpty<T extends { id: string | number }>(
  collectionName: string,
  initialData: T[]
) {
  try {
    const colRef = collection(db, collectionName);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      console.log(`Seeding initial fallback data for collection: ${collectionName}`);
      const batch = writeBatch(db);
      initialData.forEach((item) => {
        const docId = String(item.id);
        const docRef = doc(db, collectionName, docId);
        batch.set(docRef, sanitizeData(item));
      });
      await batch.commit();
    }
  } catch (err) {
    console.error(`Error seeding ${collectionName}:`, err);
  }
}

/**
 * Checks if the global site settings document already exists on Firestore.
 * Bypasses local/offline persistence caches using getDocFromServer.
 */
export async function checkSettingsExist(): Promise<boolean> {
  try {
    const docRef = doc(db, 'settings', 'current');
    const docSnap = await getDocFromServer(docRef);
    return docSnap.exists();
  } catch (err) {
    console.error('Error checking settings existence on Firestore:', err);
    // In case of any network error or permission restriction, return true to safeguard against accidental overwrites
    return true;
  }
}

/**
 * Seeds global site settings if empty
 */
export async function seedSettingsIfEmpty(initialSettings: any) {
  try {
    const docRef = doc(db, 'settings', 'current');
    const docSnap = await getDocFromServer(docRef);
    if (!docSnap.exists()) {
      console.log('Seeding initial site settings');
      await setDoc(docRef, sanitizeData(initialSettings));
    } else {
      console.log('Site settings document already exists, skipping seed.');
    }
  } catch (err) {
    console.error('Error seeding settings:', err);
  }
}

/**
 * Set global settings document
 */
export async function saveSiteSettings(settings: any) {
  const path = 'settings/current';
  try {
    const docRef = doc(db, 'settings', 'current');
    await setDoc(docRef, sanitizeData(settings), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Save/Update a document in any collection
 */
export async function saveDocument(collectionName: string, docId: string, data: any) {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, sanitizeData(data), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Delete a document from a collection
 */
export async function deleteDocument(collectionName: string, docId: string) {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Reset database collections by dropping & re-seeding them with original data
 */
export async function resetDatabaseToFactory(initialData: {
  settings: any;
  incoming: any[];
  outgoing: any[];
  students: any[];
  standards: any[];
  staff: any[];
  announcements: any[];
  notifications: any[];
  tickets: any[];
  supervisors: any[];
}) {
  try {
    const collectionsToClear = [
      'settings',
      'incoming',
      'outgoing',
      'students',
      'standards',
      'staff',
      'announcements',
      'notifications',
      'tickets',
      'supervisors'
    ];

    for (const colName of collectionsToClear) {
      const snap = await getDocs(collection(db, colName));
      for (const d of snap.docs) {
        await deleteDoc(doc(db, colName, d.id));
      }
    }

    // Seed back
    await setDoc(doc(db, 'settings', 'current'), sanitizeData(initialData.settings));

    const reseed = async (col: string, arr: any[]) => {
      const batch = writeBatch(db);
      arr.forEach(item => {
        const id = String(item.id);
        batch.set(doc(db, col, id), sanitizeData(item));
      });
      await batch.commit();
    };

    await reseed('incoming', initialData.incoming);
    await reseed('outgoing', initialData.outgoing);
    await reseed('students', initialData.students);
    await reseed('standards', initialData.standards);
    await reseed('staff', initialData.staff);
    await reseed('announcements', initialData.announcements);
    await reseed('notifications', initialData.notifications);
    await reseed('tickets', initialData.tickets);
    await reseed('supervisors', initialData.supervisors);

    console.log("Factory reset database completed on Firestore!");
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'all_collections');
  }
}
