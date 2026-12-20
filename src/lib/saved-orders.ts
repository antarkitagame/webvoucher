"use client";

/** Orders opened on this device, so customers can find their vouchers again without logging in. */
export type SavedOrder = { id: string; token: string; orderNo: string; productName: string; quantity: number; createdAt: string };

const KEY = "akg-orders";

export function loadSavedOrders(): SavedOrder[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveOrder(o: SavedOrder) {
  try {
    const rest = loadSavedOrders().filter((x) => x.id !== o.id);
    localStorage.setItem(KEY, JSON.stringify([o, ...rest].slice(0, 20)));
  } catch {}
}
