import { Track } from '../types';

const DB_NAME = 'OmniStream_Offline_DB';
const DB_VERSION = 1;
const STORE_TRACKS = 'tracks';
const STORE_AUDIO = 'audio_blobs';

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_TRACKS)) {
        db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO, { keyPath: 'trackId' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

export interface OfflineStoredTrack {
  track: Track;
  downloadDate: string;
  sizeBytes: number;
  format: string;
  blobType: string;
}

export async function saveTrackToOffline(track: Track, audioBlob: Blob): Promise<void> {
  const db = await getDB();
  const downloadDate = new Date().toISOString();
  const sizeBytes = audioBlob.size || Math.round((track.downloadSizeMb || 4.2) * 1024 * 1024);

  const updatedTrack: Track = {
    ...track,
    isDownloaded: true,
    downloadDate,
    downloadSizeMb: parseFloat((sizeBytes / (1024 * 1024)).toFixed(2)),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_TRACKS, STORE_AUDIO], 'readwrite');
    
    tx.objectStore(STORE_TRACKS).put(updatedTrack);
    tx.objectStore(STORE_AUDIO).put({
      trackId: track.id,
      blob: audioBlob,
      timestamp: Date.now(),
      size: sizeBytes,
    });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineTracks(): Promise<Track[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_TRACKS, 'readonly');
    const store = tx.objectStore(STORE_TRACKS);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result as Track[]);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getOfflineTrackBlob(trackId: string): Promise<Blob | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readonly');
    const store = tx.objectStore(STORE_AUDIO);
    const request = store.get(trackId);

    request.onsuccess = () => {
      if (request.result && request.result.blob) {
        resolve(request.result.blob as Blob);
      } else {
        resolve(null);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function removeTrackFromOffline(trackId: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_TRACKS, STORE_AUDIO], 'readwrite');
    tx.objectStore(STORE_TRACKS).delete(trackId);
    tx.objectStore(STORE_AUDIO).delete(trackId);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllOfflineTracks(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_TRACKS, STORE_AUDIO], 'readwrite');
    tx.objectStore(STORE_TRACKS).clear();
    tx.objectStore(STORE_AUDIO).clear();

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineStorageStats(): Promise<{ totalBytes: number; count: number; totalMb: number }> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const store = tx.objectStore(STORE_AUDIO);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = request.result || [];
        const totalBytes = items.reduce((acc, item) => acc + (item.size || 0), 0);
        resolve({
          totalBytes,
          count: items.length,
          totalMb: parseFloat((totalBytes / (1024 * 1024)).toFixed(2)),
        });
      };
      request.onerror = () => reject(request.error);
    });
  } catch {
    return { totalBytes: 0, count: 0, totalMb: 0 };
  }
}
