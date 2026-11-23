const DB_NAME = 'snappop_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'strips';
const LEGACY_STORAGE_KEY = 'snappop_gallery_v1';

function openGalleryDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAtMs', 'createdAtMs', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Gagal membuka IndexedDB.'));
  });
}

function getAllFromStore(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error || new Error('Gagal membaca data galeri.'));
  });
}

function putItemsInStore(db, items) {
  return new Promise((resolve, reject) => {
    if (!items.length) {
      resolve();
      return;
    }
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan data galeri.'));
  });
}

function readLegacyLocalStorage() {
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function loadGalleryStrips() {
  try {
    const db = await openGalleryDb();
    let items = await getAllFromStore(db);

    // One-time migration from legacy localStorage
    const legacyItems = readLegacyLocalStorage();
    if (legacyItems.length > 0) {
      const existingIds = new Set(items.map((item) => item.id));
      const baseTime = Date.now();
      const toMigrate = legacyItems
        .filter((item) => item && item.id && item.dataUrl && !existingIds.has(item.id))
        .map((item, idx) => ({
          ...item,
          createdAtMs: item.createdAtMs || baseTime - idx,
        }));

      if (toMigrate.length > 0) {
        await putItemsInStore(db, toMigrate);
        items = [...items, ...toMigrate];
      }

      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignore storage cleanup error
      }
    }

    db.close();
    return items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch {
    return readLegacyLocalStorage();
  }
}

export async function saveGalleryStrip(item) {
  const record = {
    ...item,
    createdAtMs: item.createdAtMs || Date.now(),
  };

  try {
    const db = await openGalleryDb();
    await putItemsInStore(db, [record]);
    db.close();
  } catch {
    // Graceful no-op if IndexedDB is blocked
  }

  return record;
}

export async function deleteGalleryStrip(id) {
  try {
    const db = await openGalleryDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal menghapus strip.'));
    });
    db.close();
  } catch {
    // Graceful no-op if IndexedDB is blocked
  }
}
