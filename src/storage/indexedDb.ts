import { STARTER_TEMPLATES } from '../constants/starterTemplates';
import {
  GenerationHistoryEntry,
  ReferenceItem,
  SavedTemplate,
} from '../types/exam';

const DB_NAME = 'intellekt_academy_qpg_db';
const DB_VERSION = 1;

const STORE_TEMPLATES = 'templates';
const STORE_REFERENCES = 'references';
const STORE_HISTORY = 'history';

// In-memory fallback when IndexedDB is unavailable (e.g., restricted environments)
const memoryFallback = {
  templates: new Map<string, SavedTemplate>(),
  references: new Map<string, ReferenceItem>(),
  history: new Map<string, GenerationHistoryEntry>(),
  seeded: false,
};

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_TEMPLATES)) {
        db.createObjectStore(STORE_TEMPLATES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_REFERENCES)) {
        db.createObjectStore(STORE_REFERENCES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function getAllFromStore<T>(
  storeName: string,
  fallbackMap: Map<string, T>
): Promise<T[]> {
  if (!hasIndexedDb()) {
    return Array.from(fallbackMap.values());
  }
  try {
    const db = await openDatabase();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return Array.from(fallbackMap.values());
  }
}

async function putInStore<T extends { id: string }>(
  storeName: string,
  item: T,
  fallbackMap: Map<string, T>
): Promise<void> {
  fallbackMap.set(item.id, item);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Fallback already updated
  }
}

async function deleteFromStore<T>(
  storeName: string,
  id: string,
  fallbackMap: Map<string, T>
): Promise<void> {
  fallbackMap.delete(id);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Fallback already updated
  }
}

async function clearStore<T>(
  storeName: string,
  fallbackMap: Map<string, T>
): Promise<void> {
  fallbackMap.clear();
  if (!hasIndexedDb()) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Fallback already cleared
  }
}

const STARTER_SEEDED_KEY = 'intellekt_qpg_starter_seeded_v1';

function isStarterSeeded(): boolean {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(STARTER_SEEDED_KEY) === 'true';
  }
  return memoryFallback.seeded;
}

function markStarterSeeded(val: boolean): void {
  memoryFallback.seeded = val;
  if (typeof window !== 'undefined' && window.localStorage) {
    if (val) {
      window.localStorage.setItem(STARTER_SEEDED_KEY, 'true');
    } else {
      window.localStorage.removeItem(STARTER_SEEDED_KEY);
    }
  }
}

// --- Templates API ---

export async function listTemplates(): Promise<SavedTemplate[]> {
  const existing = await getAllFromStore<SavedTemplate>(
    STORE_TEMPLATES,
    memoryFallback.templates
  );

  if (existing.length === 0 && !isStarterSeeded()) {
    for (const tpl of STARTER_TEMPLATES) {
      await putInStore(STORE_TEMPLATES, tpl, memoryFallback.templates);
    }
    markStarterSeeded(true);
    return [...STARTER_TEMPLATES];
  }

  return existing
    .map((tpl) => {
      if (
        tpl.isStarterPreset &&
        /^intellekt\s+academy/i.test(tpl.config?.branding?.academyName ?? '')
      ) {
        return {
          ...tpl,
          config: {
            ...tpl.config,
            branding: {
              ...tpl.config.branding,
              academyName: 'Intellekt',
              headerText: 'Intellekt',
            },
          },
        };
      }
      return tpl;
    })
    .sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
}

export async function saveTemplate(template: SavedTemplate): Promise<void> {
  await putInStore(STORE_TEMPLATES, template, memoryFallback.templates);
}

export async function deleteTemplate(id: string): Promise<void> {
  await deleteFromStore(STORE_TEMPLATES, id, memoryFallback.templates);
}

export async function restoreStarterTemplates(): Promise<SavedTemplate[]> {
  for (const tpl of STARTER_TEMPLATES) {
    await putInStore(STORE_TEMPLATES, tpl, memoryFallback.templates);
  }
  markStarterSeeded(true);
  return listTemplates();
}

// --- Reference Library API ---

export async function listLibraryReferences(): Promise<ReferenceItem[]> {
  const items = await getAllFromStore<ReferenceItem>(
    STORE_REFERENCES,
    memoryFallback.references
  );
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function saveLibraryReference(item: ReferenceItem): Promise<void> {
  await putInStore(STORE_REFERENCES, item, memoryFallback.references);
}

export async function deleteLibraryReference(id: string): Promise<void> {
  await deleteFromStore(STORE_REFERENCES, id, memoryFallback.references);
}

// --- Generation History API ---

export async function listHistoryEntries(): Promise<GenerationHistoryEntry[]> {
  const items = await getAllFromStore<GenerationHistoryEntry>(
    STORE_HISTORY,
    memoryFallback.history
  );
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function saveHistoryEntry(
  entry: GenerationHistoryEntry
): Promise<void> {
  await putInStore(STORE_HISTORY, entry, memoryFallback.history);
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  await deleteFromStore(STORE_HISTORY, id, memoryFallback.history);
}

// --- Clear All Local Data ---

export async function clearAllLocalStorageData(): Promise<void> {
  await clearStore(STORE_TEMPLATES, memoryFallback.templates);
  await clearStore(STORE_REFERENCES, memoryFallback.references);
  await clearStore(STORE_HISTORY, memoryFallback.history);
  markStarterSeeded(false);
}
