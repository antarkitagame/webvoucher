"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";

export default function LookupForm({ initialNo }: { initialNo: string }) {
  const router = useRouter();
  const [orderNo, setOrderNo] = useState(initialNo);
  const [whatsapp, setWhatsapp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNo, whatsapp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Pesanan tidak ditemukan.");
      router.push(`/pesanan/${data.id}?t=${data.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pesanan tidak ditemukan.");
      setBusy(false);
    }
  }

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="card mt-10 space-y-4 p-6 md:p-8">
      <div>
        <label className="label" htmlFor="no">Nomor pesanan</label>
        <input id="no" className="field uppercase" required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="AK-261220-XXXX" />
      </div>
      <div>
        <label className="label" htmlFor="wa">Nomor WhatsApp</label>
        <input id="wa" className="field" required inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="08xxxxxxxxxx" />
      </div>
      {error && <p role="alert" className="rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Mencari…" : "Cek pesanan"}</button>
    </motion.form>
  );
}
