import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  setLogLevel,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Firestore
} from 'firebase/firestore';
import { RelatoEntry } from './types';

// Silence verbose Firebase connection warning logs in offline or preview environments
try {
  setLogLevel('silent');
} catch {
  // Ignore if already configured
}

// User's provided Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAxFmQtAjWqNoXpcGRnmAA_ouXsgw3RvT8",
  authDomain: "meus-apps---cerebro.firebaseapp.com",
  projectId: "meus-apps---cerebro",
  storageBucket: "meus-apps---cerebro.firebasestorage.app",
  messagingSenderId: "980266889768",
  appId: "1:980266889768:web:123d0e4b8f42dc61a53b1d"
};

let db: Firestore | null = null;
let firebaseInitialized = false;

try {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  // initializeFirestore with auto long-polling to prevent WebSocket/webchannel failures in sandboxes
  db = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true
  });
  firebaseInitialized = true;
} catch (err) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    firebaseInitialized = true;
  } catch (fallbackErr) {
    console.warn('Firebase em modo offline (armazenamento local ativo):', fallbackErr);
  }
}

const LOCAL_STORAGE_KEY = 'diario_sentimentos_relatos_v2';

// Helper to get local records
function getLocalRelatos(): RelatoEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Erro ao ler do LocalStorage:', e);
    return [];
  }
}

// Helper to save local records
function saveLocalRelatos(relatos: RelatoEntry[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(relatos));
  } catch (e) {
    console.error('Erro ao salvar no LocalStorage:', e);
  }
}

// Helper with timeout for network calls
function withTimeout<T>(promise: Promise<T>, timeoutMs = 3500): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Firebase timeout - operando em modo offline'));
    }, timeoutMs);

    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function salvarRelato(
  texto: string,
  escala: number,
  tags: string[] = []
): Promise<{ success: boolean; id: string; storageType: 'firebase' | 'local'; error?: string }> {
  const nowISO = new Date().toISOString();
  const localId = 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

  const localRecord: RelatoEntry = {
    id: localId,
    texto,
    escala,
    data: nowISO,
    tags,
    timestamp: {
      toDate: () => new Date()
    }
  };

  // Always save a local copy as backup
  const existingLocal = getLocalRelatos();
  saveLocalRelatos([localRecord, ...existingLocal]);

  // Attempt Firebase save with timeout protection
  if (db && firebaseInitialized) {
    try {
      const docRef = await withTimeout(
        addDoc(collection(db, 'relatos'), {
          texto,
          escala,
          tags,
          timestamp: serverTimestamp(),
          data: nowISO
        }),
        3500
      );

      // Update the local record id with the Firestore ID
      const updatedLocal = getLocalRelatos().map(item =>
        item.id === localId ? { ...item, id: docRef.id } : item
      );
      saveLocalRelatos(updatedLocal);

      return { success: true, id: docRef.id, storageType: 'firebase' };
    } catch (err: any) {
      return {
        success: true,
        id: localId,
        storageType: 'local',
        error: `Salvo localmente com segurança (Nuvem em modo offline)`
      };
    }
  }

  return { success: true, id: localId, storageType: 'local' };
}

export async function buscarRelatos(): Promise<{ relatos: RelatoEntry[]; fromFirebase: boolean; error?: string }> {
  const localList = getLocalRelatos();

  if (!db || !firebaseInitialized) {
    return { relatos: localList, fromFirebase: false };
  }

  try {
    const q = query(collection(db, 'relatos'), orderBy('timestamp', 'desc'), limit(100));
    const snapshot = await withTimeout(getDocs(q), 3500);

    const remoteDocs: RelatoEntry[] = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      remoteDocs.push({
        id: docSnap.id,
        texto: data.texto || '',
        escala: typeof data.escala === 'number' ? data.escala : 5,
        tags: Array.isArray(data.tags) ? data.tags : [],
        timestamp: data.timestamp || { toDate: () => (data.data ? new Date(data.data) : new Date()) },
        data: data.data || new Date().toISOString()
      });
    });

    if (remoteDocs.length > 0) {
      // Merge remote with local to avoid losing offline entries
      const mergedMap = new Map<string, RelatoEntry>();
      localList.forEach(item => mergedMap.set(item.id, item));
      remoteDocs.forEach(item => mergedMap.set(item.id, item));
      const combined = Array.from(mergedMap.values()).sort((a, b) => {
        const timeA = a.timestamp?.toMillis?.() || (a.data ? new Date(a.data).getTime() : 0);
        const timeB = b.timestamp?.toMillis?.() || (b.data ? new Date(b.data).getTime() : 0);
        return timeB - timeA;
      });

      saveLocalRelatos(combined);
      return { relatos: combined, fromFirebase: true };
    }

    return { relatos: localList, fromFirebase: true };
  } catch (err: any) {
    return {
      relatos: localList,
      fromFirebase: false,
      error: `Exibindo registros locais`
    };
  }
}

export async function excluirRelato(id: string): Promise<boolean> {
  // Remove from local storage
  const current = getLocalRelatos().filter(r => r.id !== id);
  saveLocalRelatos(current);

  // If connected to Firestore and id is not local-only
  if (db && !id.startsWith('local_')) {
    try {
      await withTimeout(deleteDoc(doc(db, 'relatos', id)), 3000);
    } catch (e) {
      // Ignore deletion failure if offline
    }
  }

  return true;
}
