const DB_NAME = 'antony-portfolio-assets';
const DB_VERSION = 1;
const STORE_NAME = 'assets';

export interface StoredAsset {
  key: string;
  name: string;
  type: string;
  dataUrl: string;
  updatedAt: number;
}

function openAssetsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveAsset(asset: StoredAsset): Promise<void> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(asset);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save asset'));
    };
  });
}

export async function getAsset(key: string): Promise<StoredAsset | null> {
  try {
    const db = await openAssetsDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredAsset | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to read asset'));
      };
    });
  } catch {
    return null;
  }
}

export async function getAssetsByPrefix(prefix: string): Promise<StoredAsset[]> {
  try {
    const db = await openAssetsDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        db.close();
        const all = (req.result as StoredAsset[] | undefined) ?? [];
        resolve(
          all
            .filter((item) => item.key.startsWith(prefix))
            .sort((a, b) => a.updatedAt - b.updatedAt)
        );
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to list assets'));
      };
    });
  } catch {
    return [];
  }
}

export async function deleteAsset(key: string): Promise<void> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete asset'));
    };
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file contents.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}
