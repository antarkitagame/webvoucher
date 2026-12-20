"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RULES } from "@/lib/catalog";
import { dateTime } from "@/lib/format";

type Info = {
  code: string;
  productName: string;
  variant: "weekday" | "weekend";
  variantLabel: string;
  state: "active" | "redeemed" | "expired";
  issuedAt: string;
  expiresAt: string;
  redeemedAt: string | null;
  orderNo: string | null;
  customerName: string | null;
};

export default function AdminRedeem() {
  const [code, setCode] = useState("");
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function call(action: "check" | "redeem") {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/vouchers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, action }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Gagal.");
      if (action === "check") setInfo(null);
      return;
    }
    setInfo(data);
    setDone(action === "redeem");
  }

  const stateUi = info && {
    active: { t: "Bisa dipakai", c: "text-ok bg-ok/10 ring-ok/30" },
    redeemed: { t: "Sudah dipakai", c: "text-mist bg-white/10 ring-line" },
    expired: { t: "Kedaluwarsa", c: "text-bad bg-bad/10 ring-bad/30" },
  }[info.state];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Redeem voucher</h1>
      <p className="text-muted mt-1 text-sm">
        Masukkan kode dari pelanggan, cek, lalu tandai terpakai. Satu kode hanya bisa dipakai 1x ({RULES.durationHours} jam).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setDone(false);
          call("check");
        }}
        className="card mt-6 flex flex-col gap-3 p-5 sm:flex-row"
      >
        <input
          autoFocus
          className="field font-mono text-lg uppercase tracking-widest"
          placeholder="AKG-XXXX-XXXX"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setInfo(null);
            setDone(false);
          }}
        />
        <button className="btn btn-primary shrink-0" disabled={busy || code.length < 8}>Cek kode</button>
      </form>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-4 rounded-2xl bg-bad/10 p-4 text-sm text-bad ring-1 ring-bad/30">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {info && stateUi && (
          <motion.div key={info.code + info.state} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card mt-6 p-6">
            {done && (
              <motion.p initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-5 rounded-xl bg-ok/15 p-4 text-center font-semibold text-ok ring-1 ring-ok/30">
                ✓ Voucher berhasil di-redeem. Selamat bermain!
              </motion.p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-2xl font-semibold tracking-widest">{info.code}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${stateUi.c}`}>{stateUi.t}</span>
            </div>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted">Ruangan</dt><dd className="font-medium">{info.productName}</dd></div>
              <div><dt className="text-muted">Jenis</dt><dd className="font-medium">{info.variantLabel}</dd></div>
              <div><dt className="text-muted">Pembeli</dt><dd>{info.customerName ?? "-"} · {info.orderNo ?? "-"}</dd></div>
              <div><dt className="text-muted">Berlaku sampai</dt><dd>{dateTime(info.expiresAt)}</dd></div>
              {info.redeemedAt && <div><dt className="text-muted">Dipakai</dt><dd>{dateTime(info.redeemedAt)}</dd></div>}
            </dl>
            {info.variant === "weekday" && info.state === "active" && (
              <p className="text-muted mt-4 text-xs">Voucher Weekday: tidak berlaku Sabtu, Minggu, dan tanggal merah (sistem akan menolak otomatis).</p>
            )}
            {info.state === "active" && !done && (
              <button className="btn btn-primary mt-6 w-full" disabled={busy} onClick={() => call("redeem")}>
                {busy ? "Memproses…" : "Tandai terpakai & mulai main"}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
