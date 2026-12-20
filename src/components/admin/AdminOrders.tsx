"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { RULES, VARIANT_LABEL } from "@/lib/catalog";
import { dateTime, rupiah } from "@/lib/format";
import CopyButton from "@/components/ui/CopyButton";

type AdminOrder = {
  id: string;
  orderNo: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  productName: string;
  variant: "weekday" | "weekend";
  quantity: number;
  totalAmount: number;
  status: "pending_payment" | "waiting_verification" | "paid" | "rejected" | "expired";
  senderName: string | null;
  proofUrl: string | null;
  transferredAt: string | null;
  verifyDeadline: string | null;
  verifiedAt: string | null;
  rejectReason: string | null;
  createdAt: string;
};

const TABS = [
  { key: "waiting_verification", label: "Menunggu verifikasi" },
  { key: "paid", label: "Lunas" },
  { key: "rejected", label: "Ditolak" },
  { key: "pending_payment", label: "Belum bayar" },
  { key: "all", label: "Semua" },
] as const;

const STATUS_BADGE: Record<AdminOrder["status"], { t: string; c: string }> = {
  pending_payment: { t: "Belum bayar", c: "bg-white/10 text-mist ring-line" },
  waiting_verification: { t: "Menunggu verifikasi", c: "bg-warn/15 text-warn ring-warn/30" },
  paid: { t: "Lunas", c: "bg-ok/15 text-ok ring-ok/30" },
  rejected: { t: "Ditolak", c: "bg-bad/15 text-bad ring-bad/30" },
  expired: { t: "Kedaluwarsa", c: "bg-white/5 text-mist/60 ring-line" },
};

const REJECT_REASONS = ["Dana belum masuk ke rekening", "Nominal transfer tidak sesuai", "Bukti transfer tidak jelas / tidak valid"];

export default function AdminOrders() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("waiting_verification");
  const [q, setQ] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [waitingCount, setWaitingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [proof, setProof] = useState<string | null>(null);
  const lastWaiting = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/orders?status=${tab}&q=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (res.status === 401) return router.push("/admin/login");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrders(data.orders);
      setWaitingCount(data.waitingCount);
      if (lastWaiting.current !== null && data.waitingCount > lastWaiting.current) ping();
      lastWaiting.current = data.waitingCount;
      setError(null);
    } catch {
      setError("Gagal memuat pesanan.");
    } finally {
      setLoading(false);
    }
  }, [tab, q, router]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    const poll = setInterval(load, 15000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [load]);

  useEffect(() => {
    document.title = waitingCount ? `(${waitingCount}) Verifikasi · Admin` : "Admin · Antarkita Gaming";
  }, [waitingCount]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Verifikasi pembayaran</h1>
          <p className="text-muted mt-1 text-sm">
            Cek mutasi BCA, lalu setujui. Kode voucher dibuat & dikirim otomatis oleh sistem. Target verifikasi ≤ {RULES.verifyMinutes} menit.
          </p>
        </div>
        <input className="field md:max-w-xs" placeholder="Cari no. pesanan / nama / WA" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => { setLoading(true); setOrders([]); setTab(t.key); }} className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm ${tab === t.key ? "text-white" : "text-mist/60 hover:text-white"}`}>
            {tab === t.key && <motion.span layoutId="order-tab" className="absolute inset-0 rounded-full bg-signal" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">
              {t.label}
              {t.key === "waiting_verification" && waitingCount > 0 && (
                <span className="ml-2 rounded-full bg-warn px-1.5 py-0.5 text-[11px] font-semibold text-ink">{waitingCount}</span>
              )}
            </span>
          </button>
        ))}
      </div>

      {error && <p className="mt-6 rounded-xl bg-bad/10 p-4 text-sm text-bad ring-1 ring-bad/30">{error}</p>}

      <div className="mt-6 space-y-4">
        {loading && orders.length === 0 && <p className="text-muted py-10 text-center text-sm">Memuat…</p>}
        {!loading && orders.length === 0 && (
          <div className="card p-12 text-center">
            <p className="text-lg font-medium">Tidak ada pesanan di sini.</p>
            {tab === "waiting_verification" && <p className="text-muted mt-1 text-sm">Halaman memeriksa pesanan baru setiap 15 detik.</p>}
          </div>
        )}
        <AnimatePresence initial={false}>
          {orders.map((o) => (
            <OrderCard key={o.id} o={o} now={now} onProof={setProof} onDone={load} />
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {proof && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur" onClick={() => setProof(null)}>
            <motion.img initial={{ scale: 0.92 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} src={proof} alt="Bukti transfer" className="max-h-[90vh] max-w-full rounded-2xl" />
            <button className="absolute right-5 top-5 rounded-full bg-white/10 px-4 py-2 text-sm" onClick={() => setProof(null)}>Tutup</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ping() {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.5);
  } catch {}
}

function Countdown({ deadline, now }: { deadline: string | null; now: number }) {
  if (!deadline) return null;
  const left = new Date(deadline).getTime() - now;
  const over = left < 0;
  const abs = Math.abs(left);
  const m = Math.floor(abs / 60000);
  const s = String(Math.floor((abs % 60000) / 1000)).padStart(2, "0");
  const warn = !over && left < 5 * 60000;
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums ring-1 ${over ? "bg-bad/15 text-bad ring-bad/40" : warn ? "bg-warn/15 text-warn ring-warn/40" : "bg-white/5 ring-line"}`}>
      {over ? `Terlambat ${m}:${s}` : `Sisa ${m}:${s}`}
    </span>
  );
}

function OrderCard({ o, now, onProof, onDone }: { o: AdminOrder; now: number; onProof: (u: string) => void; onDone: () => void }) {
  const [mode, setMode] = useState<"idle" | "approve" | "reject">("idle");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const badge = STATUS_BADGE[o.status];

  async function act(kind: "approve" | "reject") {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${o.id}/${kind}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(kind === "reject" ? { reason } : {}),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, t: data.error ?? "Gagal." });
    setMsg({ ok: true, t: kind === "approve" ? `Disetujui. Kode terkirim: ${data.codes.join(", ")}` : "Pesanan ditolak." });
    setMode("idle");
    setTimeout(onDone, 1500);
  }

  return (
    <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }} className="card grid gap-5 p-5 md:grid-cols-[140px_1fr_auto] md:p-6">
      <button type="button" onClick={() => o.proofUrl && onProof(o.proofUrl)} disabled={!o.proofUrl} className="relative h-40 overflow-hidden rounded-xl bg-white/5 ring-1 ring-line md:h-full md:min-h-36">
        {o.proofUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={o.proofUrl} alt="Bukti transfer" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="text-muted text-xs">Belum ada bukti</span>
        )}
      </button>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-lg font-semibold">{o.orderNo}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] ring-1 ${badge.c}`}>{badge.t}</span>
          {o.status === "waiting_verification" && <Countdown deadline={o.verifyDeadline} now={now} />}
        </div>
        <p className="mt-2 text-2xl font-semibold">{rupiah(o.totalAmount)} <CopyButton value={String(o.totalAmount)} /></p>
        <p className="text-muted mt-1 text-sm">{o.productName} · {VARIANT_LABEL[o.variant]} · {o.quantity} voucher</p>
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <div><dt className="text-muted inline">Pembeli: </dt><dd className="inline">{o.customerName}</dd></div>
          <div><dt className="text-muted inline">WA: </dt><dd className="inline"><a className="hover:text-glow" href={`https://wa.me/${o.customerWhatsapp}`} target="_blank" rel="noreferrer">+{o.customerWhatsapp}</a></dd></div>
          <div><dt className="text-muted inline">Rek. pengirim: </dt><dd className="inline font-medium">{o.senderName ?? "-"}</dd></div>
          <div><dt className="text-muted inline">Upload bukti: </dt><dd className="inline">{dateTime(o.transferredAt)}</dd></div>
          {o.verifiedAt && <div><dt className="text-muted inline">Diproses: </dt><dd className="inline">{dateTime(o.verifiedAt)}</dd></div>}
          {o.rejectReason && <div className="sm:col-span-2"><dt className="text-muted inline">Alasan tolak: </dt><dd className="inline text-bad">{o.rejectReason}</dd></div>}
        </dl>
        {msg && <p className={`mt-3 rounded-xl px-3 py-2 text-sm ring-1 ${msg.ok ? "bg-ok/10 text-ok ring-ok/30" : "bg-bad/10 text-bad ring-bad/30"}`}>{msg.t}</p>}
      </div>

      {o.status === "waiting_verification" && (
        <div className="flex flex-col gap-2 md:w-60">
          <AnimatePresence mode="wait" initial={false}>
            {mode === "idle" && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-2">
                <button className="btn btn-primary" onClick={() => setMode("approve")}>Setujui</button>
                <button className="btn btn-ghost" onClick={() => setMode("reject")}>Tolak</button>
              </motion.div>
            )}
            {mode === "approve" && (
              <motion.div key="approve" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-2 text-sm">
                <p>Dana <b>{rupiah(o.totalAmount)}</b> sudah masuk ke BCA?</p>
                <button className="btn btn-primary" disabled={busy} onClick={() => act("approve")}>{busy ? "Memproses…" : "Ya, setujui & kirim kode"}</button>
                <button className="text-muted py-1 text-xs hover:text-white" onClick={() => setMode("idle")}>Batal</button>
              </motion.div>
            )}
            {mode === "reject" && (
              <motion.div key="reject" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-2 text-sm">
                <div className="flex flex-wrap gap-1">
                  {REJECT_REASONS.map((r) => (
                    <button key={r} type="button" onClick={() => setReason(r)} className={`rounded-full px-2.5 py-1 text-[11px] ring-1 ${reason === r ? "bg-white/10 ring-white/40" : "ring-line"}`}>{r}</button>
                  ))}
                </div>
                <textarea className="field min-h-20 text-sm" placeholder="Alasan penolakan" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button className="btn !bg-bad !text-white" disabled={busy || reason.trim().length < 3} onClick={() => act("reject")}>{busy ? "Memproses…" : "Tolak pembayaran"}</button>
                <button className="text-muted py-1 text-xs hover:text-white" onClick={() => setMode("idle")}>Batal</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.article>
  );
}
