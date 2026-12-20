"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dateOnly } from "@/lib/format";

type Holiday = { day: string; name: string };

export default function AdminHolidays() {
  const [list, setList] = useState<Holiday[]>([]);
  const [day, setDay] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let alive = true;
    fetch("/api/admin/holidays", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Holiday[]) => alive && setList(d));
    return () => {
      alive = false;
    };
  }, [version]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/holidays", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, name }) });
    if (!res.ok) return setError((await res.json()).error ?? "Gagal.");
    setDay("");
    setName("");
    load();
  }

  async function remove(d: string) {
    await fetch(`/api/admin/holidays?day=${d}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Tanggal merah</h1>
      <p className="text-muted mt-1 text-sm">
        Voucher Weekday tidak bisa di-redeem pada Sabtu, Minggu, dan tanggal yang ada di daftar ini.
      </p>
      <form onSubmit={add} className="card mt-6 grid gap-3 p-5 sm:grid-cols-[auto_1fr_auto]">
        <input type="date" required className="field" value={day} onChange={(e) => setDay(e.target.value)} />
        <input className="field" placeholder="Keterangan, mis. Tahun Baru" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-primary">Tambah</button>
      </form>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
      <ul className="mt-6 divide-y divide-line">
        <AnimatePresence initial={false}>
          {list.map((h) => (
            <motion.li key={h.day} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">{dateOnly(h.day + "T00:00:00+07:00")}</p>
                <p className="text-muted text-sm">{h.name}</p>
              </div>
              <button className="text-muted rounded-full px-3 py-1 text-xs ring-1 ring-line hover:text-bad" onClick={() => remove(h.day)}>Hapus</button>
            </motion.li>
          ))}
        </AnimatePresence>
        {list.length === 0 && <li className="text-muted py-6 text-center text-sm">Belum ada tanggal merah.</li>}
      </ul>
    </div>
  );
}
