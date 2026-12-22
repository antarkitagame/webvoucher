"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import QRCode from "qrcode";
import { ADMIN_WA, BANK, RULES, VARIANT_HINT, VARIANT_LABEL } from "@/lib/catalog";
import { dateTime, rupiah } from "@/lib/format";
import type { PublicOrder } from "@/lib/orders";
import CopyButton from "./ui/CopyButton";
import BookingNotice from "./BookingNotice";
import { saveOrder } from "@/lib/saved-orders";

const STEPS = ["Pesanan dibuat", "Transfer & upload bukti", "Verifikasi admin", "Kode tiket terbit"];

function stepIndex(s: PublicOrder["status"]) {
  if (s === "paid") return 4;
  if (s === "waiting_verification") return 2;
  return 1;
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

const ease = [0.16, 1, 0.3, 1] as const;

export default function OrderStatus({ initial, token }: { initial: PublicOrder; token: string }) {
  const [order, setOrder] = useState(initial);
  const waiting = order.status === "waiting_verification";

  // Remember this order on the device so the customer can reopen it from "Cek Pesanan" later.
  useEffect(() => {
    if (!token) return;
    saveOrder({
      id: initial.id,
      token,
      orderNo: initial.orderNo,
      productName: initial.productName,
      quantity: initial.quantity,
      createdAt: initial.createdAt,
    });
  }, [initial, token]);

  // Poll while the admin is verifying, so the codes appear without a reload.
  useEffect(() => {
    if (!waiting || !token) return;
    const t = setInterval(async () => {
      const res = await fetch(`/api/orders/${order.id}?t=${encodeURIComponent(token)}`, { cache: "no-store" });
      if (res.ok) setOrder(await res.json());
    }, 8000);
    return () => clearInterval(t);
  }, [waiting, order.id, token]);

  const idx = stepIndex(order.status);


  return (
    <div className="mx-auto max-w-5xl px-6 pb-10 pt-32">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Pesanan</p>
          <h1 className="mt-3 flex flex-wrap items-center gap-3 text-3xl font-semibold tracking-tight md:text-4xl">
            {order.orderNo} <CopyButton value={order.orderNo} />
          </h1>
          <p className="text-muted mt-2 text-sm">
            {order.productName} · {VARIANT_LABEL[order.variant]} · {order.quantity} tiket · dibuat {dateTime(order.createdAt)}
          </p>
        </div>
        {token && (
          <div className="flex items-center gap-2 text-xs text-mist/70">
            Simpan link halaman ini <CopyButton value={() => window.location.href} label="Salin link" />
          </div>
        )}
      </div>

      {/* Stepper */}
      <ol className="mt-10 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => {
          const done = i < idx;
          const current = i === idx && order.status !== "expired";
          return (
            <li key={s} className="min-w-0">
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={`h-full ${order.status === "rejected" && i === 1 ? "bg-bad" : "bg-gradient-to-r from-sky to-signal"}`}
                  initial={{ width: 0 }}
                  animate={{ width: done ? "100%" : current ? "50%" : "0%" }}
                  transition={{ duration: 1, delay: i * 0.15, ease }}
                />
              </div>
              <p className={`mt-2 truncate text-xs ${done || current ? "text-white" : "text-mist/40"}`}>{s}</p>
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={order.status} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6, ease }} className="mt-10">
          {(order.status === "pending_payment" || order.status === "rejected") && (
            <PayStep order={order} token={token} onUpdated={setOrder} />
          )}
          {order.status === "waiting_verification" && <Waiting order={order} />}
          {order.status === "paid" && <Vouchers order={order} />}
          {order.status === "expired" && (
            <div className="card p-8 text-center">
              <h2 className="text-2xl font-semibold">Pesanan kedaluwarsa</h2>
              <p className="text-muted mt-2">
                Bukti transfer tidak diunggah dalam {RULES.unpaidExpiryHours} jam. Silakan buat pesanan baru.
              </p>
              <Link href="/#ruangan" className="btn btn-primary mt-6">Pesan lagi</Link>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PayStep({ order, token, onUpdated }: { order: PublicOrder; token: string; onUpdated: (o: PublicOrder) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  function pick(f: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }
  const [sender, setSender] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const payBy = new Date(new Date(order.createdAt).getTime() + RULES.unpaidExpiryHours * 3600_000).toISOString();

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) return setError("Pilih foto bukti transfer.");
    setBusy(true);
    const fd = new FormData();
    fd.set("token", token);
    fd.set("senderName", sender);
    fd.set("proof", file);
    try {
      const res = await fetch(`/api/orders/${order.id}/proof`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal mengunggah.");
      onUpdated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card relative overflow-hidden p-6 md:p-8">
        <div className="absolute -right-20 -top-20 size-56 rounded-full bg-signal/40 blur-[90px]" aria-hidden />
        {order.status === "rejected" && (
          <div className="relative mb-6 rounded-2xl bg-bad/10 p-4 text-sm ring-1 ring-bad/30">
            <p className="font-semibold text-bad">Pembayaran belum bisa diverifikasi</p>
            <p className="text-muted mt-1">Alasan: {order.rejectReason}</p>
            <p className="text-muted mt-1">Silakan unggah ulang bukti transfer yang benar.</p>
          </div>
        )}
        <p className="eyebrow relative">Langkah 1 · Transfer</p>
        <p className="text-muted relative mt-5 text-sm">Total yang harus ditransfer</p>
        <div className="relative mt-1 flex items-center gap-3">
          <span className="text-4xl font-semibold tracking-tight">{rupiah(order.totalAmount)}</span>
          <CopyButton value={String(order.totalAmount)} />
        </div>
        <p className="text-muted relative mt-1 text-xs">Transfer sesuai nominal agar verifikasi lebih cepat.</p>

        <div className="relative mt-8 rounded-2xl bg-ink/60 p-5 ring-1 ring-line">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-white px-2 py-0.5 text-sm font-bold tracking-wide text-[#0060af]">{BANK.bank}</span>
            <span className="text-muted text-xs">Transfer bank</span>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-2xl font-semibold tabular-nums tracking-wider">{BANK.accountNumberDisplay}</span>
            <CopyButton value={BANK.accountNumber} />
          </div>
          <p className="text-muted mt-1 text-sm">a.n. {BANK.accountName}</p>
        </div>
        <p className="text-muted relative mt-5 text-xs leading-relaxed">
          Cantumkan nomor pesanan <b className="text-white">{order.orderNo}</b> di berita transfer jika bisa. Unggah bukti
          sebelum {dateTime(payBy)}.
        </p>
      </div>

      <form onSubmit={upload} className="card p-6 md:p-8">
        <p className="eyebrow">Langkah 2 · Upload bukti</p>
        <label className="label mt-6" htmlFor="sender">Nama pemilik rekening pengirim</label>
        <input id="sender" className="field" required minLength={2} maxLength={80} value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Sesuai nama di rekening" />

        <p className="label mt-5">Foto / screenshot bukti transfer</p>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="relative grid h-52 w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-mist/25 bg-white/[.02] text-sm transition-colors hover:border-glow"
        >
          {preview ? (
            <Image src={preview} alt="Pratinjau bukti transfer" fill unoptimized className="object-contain p-2" />
          ) : (
            <span className="text-muted px-6 text-center">
              Klik untuk pilih gambar
              <br />
              <span className="text-xs">JPG, PNG, WEBP, HEIC · maks. 5 MB</span>
            </span>
          )}
        </button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="hidden" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        {file && <p className="text-muted mt-2 truncate text-xs">{file.name}</p>}

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} role="alert" className="mt-4 rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30">
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
          {busy ? "Mengunggah…" : "Kirim bukti transfer"}
        </button>
        <p className="text-muted mt-3 text-center text-xs">Admin memverifikasi maksimal {RULES.verifyMinutes} menit setelah bukti diterima.</p>
      </form>
    </div>
  );
}

function Waiting({ order }: { order: PublicOrder }) {
  const now = useNow(true);
  const deadline = order.verifyDeadline ? new Date(order.verifyDeadline).getTime() : now;
  const left = Math.max(0, deadline - now);
  const total = RULES.verifyMinutes * 60_000;
  const mm = String(Math.floor(left / 60_000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, "0");
  const wa = ADMIN_WA.number;
  const r = 70;
  const c = 2 * Math.PI * r;

  return (
    <div className="card grid items-center gap-10 p-8 md:grid-cols-[auto_1fr] md:p-12">
      <div className="relative mx-auto grid size-44 place-items-center">
        <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90">
          <circle cx="80" cy="80" r={r} fill="none" stroke="rgb(255 255 255 / .08)" strokeWidth="6" />
          <motion.circle
            cx="80" cy="80" r={r} fill="none" stroke="url(#g)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={c}
            animate={{ strokeDashoffset: c * (1 - left / total) }}
            transition={{ duration: 1, ease: "linear" }}
          />
          <defs><linearGradient id="g"><stop stopColor="#38c6ff" /><stop offset="1" stopColor="#0030cf" /></linearGradient></defs>
        </svg>
        <div className="text-center">
          <p className="text-3xl font-semibold tabular-nums">{mm}:{ss}</p>
          <p className="text-muted text-xs">batas verifikasi</p>
        </div>
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-warn opacity-75" /><span className="relative inline-flex size-2.5 rounded-full bg-warn" /></span>
          <p className="text-sm font-medium text-warn">Menunggu verifikasi admin</p>
        </div>
        <h2 className="mt-3 text-2xl font-semibold">Bukti transfer sudah kami terima.</h2>
        <p className="text-muted mt-2 leading-relaxed">
          Admin akan memverifikasi pembayaran maksimal {RULES.verifyMinutes} menit (sampai {dateTime(order.verifyDeadline)}).
          Halaman ini akan otomatis menampilkan kode tiket begitu pembayaran disetujui, dan kode juga dikirim ke WhatsApp/email kamu.
        </p>
        {left === 0 && (
          <p className="mt-4 rounded-xl bg-white/5 p-4 text-sm ring-1 ring-line">
            Verifikasi sedikit lebih lama dari biasanya. Halaman ini tetap memeriksa status secara otomatis.
            {wa && (
              <> Kamu juga bisa <a className="text-glow underline" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Halo admin, saya mau konfirmasi pesanan ${order.orderNo}`)}`} target="_blank" rel="noreferrer">menghubungi admin via WhatsApp</a>.</>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

function VoucherCard({ v, i, productName }: { v: PublicOrder["vouchers"][number]; i: number; productName: string }) {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(v.code, { margin: 1, width: 240, color: { dark: "#13171b", light: "#ffffff" } }).then(setQr).catch(() => {});
  }, [v.code]);
  const badge = {
    active: { t: "Aktif", c: "bg-ok/15 text-ok ring-ok/30" },
    redeemed: { t: "Sudah dipakai", c: "bg-white/10 text-mist ring-line" },
    expired: { t: "Kedaluwarsa", c: "bg-bad/15 text-bad ring-bad/30" },
  }[v.state];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, delay: 0.1 * i, ease }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-signal to-[#001a73] p-[1px] ${v.state !== "active" ? "opacity-60 grayscale" : ""}`}
    >
      <div className="relative flex h-full flex-col gap-5 rounded-[calc(1.5rem-1px)] bg-ink/40 p-6 sm:flex-row sm:items-center">
        <div className="absolute -right-10 -top-16 size-48 rounded-full bg-sky/30 blur-3xl" aria-hidden />
        <div className="relative flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.25em] text-mist/80">{productName}</p>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] ring-1 ${badge.c}`}>{badge.t}</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="whitespace-nowrap font-mono text-xl font-semibold tracking-[0.06em] sm:text-2xl">{v.code}</p>
            <CopyButton value={v.code} />
          </div>
          <p className="mt-4 text-sm text-mist/90">{VARIANT_LABEL[v.variant]} · {RULES.durationHours} jam</p>
          <p className="text-xs text-mist/70">{VARIANT_HINT[v.variant]}</p>
          <p className="mt-2 text-xs text-mist/70">
            {v.state === "redeemed" ? `Dipakai ${dateTime(v.redeemedAt)}` : `Berlaku sampai ${dateTime(v.expiresAt)}`}
          </p>
        </div>
        {qr && (
          <div className="relative shrink-0 self-center rounded-2xl bg-white p-2">
            <Image src={qr} alt={`QR ${v.code}`} width={120} height={120} unoptimized />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Vouchers({ order }: { order: PublicOrder }) {
  return (
    <div>
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-ok">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="m5.5 9.2 2.3 2.3 4.7-4.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Pembayaran terverifikasi
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Ini kode tiket kamu.</h2>
        </div>
        <p className="text-muted max-w-sm text-sm">Tunjukkan kode atau QR di kasir Antarkita Gaming. Setiap kode hanya bisa dipakai 1x, berlaku {RULES.voucherValidDays} hari sejak pembelian, dan tidak bisa di-refund.</p>
      </div>
      <div className="mt-8 grid gap-5 [perspective:1200px] md:grid-cols-2">
        {order.vouchers.map((v, i) => (
          <VoucherCard key={v.code} v={v} i={i} productName={order.productName} />
        ))}
      </div>
      <BookingNotice className="mt-8" />
    </div>
  );
}
