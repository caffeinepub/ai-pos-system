import type { Bill, Product } from "@/backend";
// IndexedDB utilities using idb
import { type DBSchema, type IDBPDatabase, openDB } from "idb";

interface PosDB extends DBSchema {
  products: {
    key: string;
    value: Product & { _id: string };
  };
  bills: {
    key: string;
    value: Bill & { _id: string };
  };
  settings: {
    key: string;
    value: { key: string; value: unknown };
  };
  pendingOps: {
    key: string;
    value: {
      id: string;
      type: string;
      payload: unknown;
      timestamp: number;
    };
  };
}

let db: IDBPDatabase<PosDB> | null = null;

async function getDB(): Promise<IDBPDatabase<PosDB>> {
  if (db) return db;
  db = await openDB<PosDB>("pos-db", 1, {
    upgrade(database) {
      database.createObjectStore("products", { keyPath: "_id" });
      database.createObjectStore("bills", { keyPath: "_id" });
      database.createObjectStore("settings", { keyPath: "key" });
      database.createObjectStore("pendingOps", { keyPath: "id" });
    },
  });
  return db;
}

export async function saveProducts(products: Product[]): Promise<void> {
  try {
    const database = await getDB();
    const tx = database.transaction("products", "readwrite");
    await tx.store.clear();
    for (const p of products) {
      await tx.store.put({ ...p, _id: String(p.barcode) });
    }
    await tx.done;
  } catch (e) {
    console.warn("IndexedDB save products failed:", e);
  }
}

export async function loadProducts(): Promise<Product[]> {
  try {
    const database = await getDB();
    const items = await database.getAll("products");
    return items.map(({ _id: _unused, ...rest }) => rest as Product);
  } catch (e) {
    console.warn("IndexedDB load products failed:", e);
    return [];
  }
}

export async function saveBills(bills: Bill[]): Promise<void> {
  try {
    const database = await getDB();
    const tx = database.transaction("bills", "readwrite");
    for (const b of bills) {
      await tx.store.put({ ...b, _id: String(b.id) });
    }
    await tx.done;
  } catch (e) {
    console.warn("IndexedDB save bills failed:", e);
  }
}

export async function loadBills(): Promise<Bill[]> {
  try {
    const database = await getDB();
    const items = await database.getAll("bills");
    return items.map(({ _id: _unused, ...rest }) => rest as Bill);
  } catch (e) {
    console.warn("IndexedDB load bills failed:", e);
    return [];
  }
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  try {
    const database = await getDB();
    await database.put("settings", { key, value });
  } catch (e) {
    console.warn("IndexedDB save setting failed:", e);
  }
}

export async function loadSetting<T>(key: string): Promise<T | null> {
  try {
    const database = await getDB();
    const item = await database.get("settings", key);
    return item ? (item.value as T) : null;
  } catch (e) {
    console.warn("IndexedDB load setting failed:", e);
    return null;
  }
}

export async function queuePendingOp(
  type: string,
  payload: unknown,
): Promise<void> {
  try {
    const database = await getDB();
    await database.add("pendingOps", {
      id: `${type}-${Date.now()}-${Math.random()}`,
      type,
      payload,
      timestamp: Date.now(),
    });
  } catch (e) {
    console.warn("IndexedDB queue pending op failed:", e);
  }
}

export async function getPendingOps() {
  try {
    const database = await getDB();
    return database.getAll("pendingOps");
  } catch (e) {
    console.warn("IndexedDB get pending ops failed:", e);
    return [];
  }
}

export async function clearPendingOp(id: string): Promise<void> {
  try {
    const database = await getDB();
    await database.delete("pendingOps", id);
  } catch (e) {
    console.warn("IndexedDB clear pending op failed:", e);
  }
}
