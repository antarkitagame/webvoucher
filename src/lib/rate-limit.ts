import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "./supabase/admin";

/** Caller IP as Vercel reports it. Hashed before it is stored. */
export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Counts one hit for `scope` + `id` and returns false once `limit` hits happen within `windowSeconds`.
 * Fails open (returns true) if the database call itself errors, so a hiccup never blocks real customers.
 */
export async function allow(scope: string, id: string, limit: number, windowSeconds: number) {
  const key = `${scope}:${createHash("sha256").update(id).digest("hex").slice(0, 32)}`;
  const { data, error } = await supabaseAdmin().rpc("hit_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("rate limit", error);
    return true;
  }
  return data !== false;
}
