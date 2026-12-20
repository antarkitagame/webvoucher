import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const newAccessToken = () => randomBytes(24).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export function tokenMatches(token: string | null | undefined, hash: string) {
  if (!token) return false;
  const a = Buffer.from(hashToken(token));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Human-friendly order number, e.g. AK-261220-7Q4M */
export function newOrderNo() {
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "2-digit", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .replace(/-/g, "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(4);
  const suffix = Array.from(bytes, (b) => alphabet[b % 32]).join("");
  return `AK-${d}-${suffix}`;
}
