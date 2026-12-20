import "server-only";
import { supabaseServer } from "./supabase/server";
import { supabaseAdmin } from "./supabase/admin";

export type AdminUser = { id: string; email: string | null; name: string };

/** Returns the logged-in admin, or null if not logged in / not an admin. */
export async function getAdmin(): Promise<AdminUser | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: row } = await supabaseAdmin()
    .from("admin_users")
    .select("name")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!row) return null;
  return { id: user.id, email: user.email ?? null, name: row.name };
}
