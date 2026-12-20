"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function forgot() {
    setError(null);
    setInfo(null);
    if (!email) return setError("Isi email dulu, lalu klik Lupa password.");
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    if (error)
      return setError(
        error.status === 429
          ? "Batas kirim email Supabase tercapai. Tunggu sekitar 1 jam, lalu coba lagi."
          : "Gagal mengirim link reset. Coba lagi beberapa saat lagi.",
      );
    setInfo("Kalau email terdaftar, link untuk atur password baru sudah dikirim.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email atau password salah.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="card w-full max-w-sm p-8">
      <Image src="/images/logo-mark.png" alt="" width={52} height={36} className="h-9 w-auto" />
      <h1 className="mt-6 text-2xl font-semibold">Admin Antarkita Gaming</h1>
      <p className="text-muted mt-1 text-sm">Masuk untuk verifikasi pembayaran dan redeem voucher.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="field" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="pw">Password</label>
          <input id="pw" type="password" className="field" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30">{error}</p>}
      {info && <p className="mt-4 rounded-xl bg-ok/10 px-4 py-3 text-sm text-ok ring-1 ring-ok/30">{info}</p>}
      <button className="btn btn-primary mt-6 w-full" disabled={busy}>{busy ? "Masuk…" : "Masuk"}</button>
      <button type="button" onClick={forgot} className="text-muted mt-3 w-full text-center text-xs hover:text-white">Lupa password?</button>
    </motion.form>
  );
}
