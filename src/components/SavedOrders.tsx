"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { loadSavedOrders, type SavedOrder } from "@/lib/saved-orders";
import { dateTime } from "@/lib/format";

let cache: { raw: string | null; list: SavedOrder[] } = { raw: null, list: [] };
function snapshot() {
  const raw = localStorage.getItem("akg-orders");
  if (raw !== cache.raw) cache = { raw, list: loadSavedOrders() };
  return cache.list;
}
const empty: SavedOrder[] = [];
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function SavedOrders() {
  const orders = useSyncExternalStore(subscribe, snapshot, () => empty);
  if (orders.length === 0) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="mt-10">
      <p className="label">Pesanan di perangkat ini</p>
      <ul className="space-y-2">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/pesanan/${o.id}?t=${o.token}`} className="card flex items-center justify-between gap-4 p-4 transition-colors hover:border-glow/50">
              <span>
                <span className="block font-mono font-semibold">{o.orderNo}</span>
                <span className="text-muted block text-xs">{o.productName} · {o.quantity} voucher · {dateTime(o.createdAt)}</span>
              </span>
              <span className="text-glow text-sm">Lihat →</span>
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
