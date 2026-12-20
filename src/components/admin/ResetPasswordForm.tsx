"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabaseBrowser } from "@/lib/supabase/browser";

type Stage = "checking" | "ready" | "invalid" | "done";

/**
 * Landing page for Supabase password-recovery links. Handles all link styles:
 * #access_token=… (implicit), ?code=… (PKCE) and ?token_hash=…&type=recovery.
 */
export default function ResetPasswordForm() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabaseBrowser();
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.slice(1));
    const query = url.searchParams;

    async function establish(): Promise<boolean> {
      const linkError = hash.get("error_description") || query.get("error_description");
      if (linkError) return false;
      const at = hash.get("access_token");
      const rt = hash.get("refresh_token");
      if (at && rt) return !(await sb.auth.setSession({ access_token: at, refresh_token: rt })).error;
      const code = query.get("code");
      if (code) return !(await sb.auth.exchangeCodeForSession(code)).error;
      const tokenHash = query.get("token_hash");
      if (tokenHash) return !(await sb.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })).error;
      return !!(await sb.auth.getSession()).data.session;
    }

    establish().then((ok) => {
      window.history.replaceState(null, "", "/admin/reset-password");
      setStage(ok ? "ready" : "invalid");
    });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password minimal 8 karakter.");
    if (password !== confirm) return setError("Konfirmasi password tidak sama.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError("Gagal menyimpan password. Minta link reset baru lalu coba lagi.");
    setStage("done");
    setTimeout(() => {
      router.replace("/admin");
      router.refresh();
    }, 1200);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="card w-full max-w-sm p-8">
      <Image src="/images/logo-mark.png" alt="" width={52} height={36} className="h-9 w-auto" />
      <h1 className="mt-6 text-2xl font-semibold">Atur password baru</h1>

      {stage === "checking" && <p className="text-muted mt-3 text-sm">Memeriksa link…</p>}

      {stage === "invalid" && (
        <>
          <p className="text-muted mt-3 text-sm">Link reset sudah kedaluwarsa atau tidak valid. Minta link baru dari halaman login.</p>
          <Link href="/admin/login" className="btn btn-primary mt-6 w-full">Ke halaman login</Link>
        </>
      )}

      {stage === "done" && <p className="mt-3 rounded-xl bg-ok/10 p-3 text-sm text-ok ring-1 ring-ok/30">Password tersimpan. Mengalihkan ke dashboard…</p>}

      {stage === "ready" && (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="pw">Password baru</label>
            <input id="pw" type="password" className="field" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="pw2">Ulangi password</label>
            <input id="pw2" type="password" className="field" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          {error && <p role="alert" className="rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Menyimpan…" : "Simpan password"}</button>
        </form>
      )}
    </motion.div>
  );
}
