"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RULES, VARIANT_HINT, VARIANT_LABEL, type Room, type Variant } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import BookingNotice from "./BookingNotice";
import { VariantToggle } from "./home/Rooms";

export default function Checkout({ room, initialVariant }: { room: Room; initialVariant: Variant }) {
  const router = useRouter();
  const [variant, setVariant] = useState<Variant>(initialVariant);
  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unit = room.price[variant];
  const total = unit * qty;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!agree) return setError("Centang persetujuan syarat & ketentuan dulu.");
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug: room.slug, variant, quantity: qty, ...form, agree }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat pesanan.");
      router.push(`/pesanan/${data.id}?t=${data.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat pesanan.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-10 pt-32">
      <Link href="/#ruangan" className="text-muted text-sm hover:text-white">← Kembali ke daftar ruangan</Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl ring-1 ring-line">
            <Image src={room.image} alt={room.name} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="eyebrow">Tiket {RULES.durationHours} jam</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">{room.name}</h1>
            </div>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="label">Hiburan</p>
              <ul className="flex flex-wrap gap-1.5">
                {room.entertainment.map((e) => (
                  <li key={e} className="rounded-full bg-signal/15 px-2.5 py-1 text-xs text-glow ring-1 ring-signal/30">{e}</li>
                ))}
              </ul>
              <p className="label mt-6">Kapasitas</p>
              <p className="text-sm">Maksimal {room.capacity} orang</p>
              {room.smokingOption && <p className="text-muted mt-1 text-xs">Tersedia pilihan smoking / non-smoking room.</p>}
            </div>
            <div>
              <p className="label">Fasilitas</p>
              <ul className="text-muted space-y-1.5 text-sm">
                {room.facilities.map((f) => (
                  <li key={f} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-sky" />{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="card h-fit p-6 md:p-8 lg:sticky lg:top-28"
        >
          <h2 className="text-xl font-semibold">Detail pesanan</h2>

          <p className="label mt-6">Hari main</p>
          <VariantToggle value={variant} onChange={setVariant} id="checkout" />
          <p className="text-muted mt-2 text-xs">{VARIANT_HINT[variant]}</p>

          <p className="label mt-6">Jumlah tiket</p>
          <div className="flex items-center gap-3">
            <button type="button" className="grid size-11 place-items-center rounded-full ring-1 ring-line hover:bg-white/5 disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Kurangi">−</button>
            <span className="w-10 text-center text-xl font-semibold tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" className="grid size-11 place-items-center rounded-full ring-1 ring-line hover:bg-white/5 disabled:opacity-40" onClick={() => setQty((q) => Math.min(RULES.maxQty, q + 1))} disabled={qty >= RULES.maxQty} aria-label="Tambah">+</button>
            <span className="text-muted text-xs">× {RULES.durationHours} jam · 1 kode per tiket</span>
          </div>

          <div className="mt-6 grid gap-4">
            <div>
              <label className="label" htmlFor="name">Nama lengkap</label>
              <input id="name" className="field" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama kamu" />
            </div>
            <div>
              <label className="label" htmlFor="whatsapp">Nomor WhatsApp</label>
              <input id="whatsapp" className="field" required inputMode="tel" autoComplete="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="08xxxxxxxxxx" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="field" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="kamu@email.com" />
            </div>
          </div>

          <div className="mt-6 space-y-2 rounded-2xl bg-white/[.03] p-4 text-sm ring-1 ring-line">
            <div className="flex justify-between"><span className="text-muted">{room.name} · {VARIANT_LABEL[variant]}</span><span>{rupiah(unit)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Jumlah</span><span>× {qty}</span></div>
            <div className="flex items-end justify-between border-t border-line pt-3">
              <span className="font-medium">Total</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={total} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="text-2xl font-semibold">
                  {rupiah(total)}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <BookingNotice className="mt-5" />

          <label className="mt-5 flex cursor-pointer gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#0030cf]" />
            <span className="text-muted">
              Saya setuju dengan <Link href="/syarat" target="_blank" className="text-glow underline">syarat & ketentuan</Link>: tiket berlaku {RULES.voucherValidDays} hari sejak pembelian, sekali pakai, tidak bisa di-refund, dan saya akan konfirmasi ketersediaan ruangan ke admin sebelum datang.
            </span>
          </label>

          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30" role="alert">
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
            {busy ? "Membuat pesanan…" : `Lanjut ke pembayaran · ${rupiah(total)}`}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
