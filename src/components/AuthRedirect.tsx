"use client";
import { useEffect } from "react";

/**
 * Supabase sends recovery links to the Site URL (the homepage) when no redirect is given,
 * e.g. links sent from the dashboard. Forward them to the reset-password page.
 */
export default function AuthRedirect() {
  useEffect(() => {
    const { hash, search, pathname } = window.location;
    if (pathname.startsWith("/admin/reset-password")) return;
    const h = new URLSearchParams(hash.slice(1));
    const q = new URLSearchParams(search);
    const isRecovery =
      h.get("type") === "recovery" || q.get("type") === "recovery" || (pathname === "/" && q.has("code"));
    if (isRecovery || (h.has("error_description") && pathname === "/")) {
      window.location.replace(`/admin/reset-password${search}${hash}`);
    }
  }, []);
  return null;
}
