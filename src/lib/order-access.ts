import "server-only";
import type { OrderRow, VoucherRow } from "./orders";
import { supabaseAdmin } from "./supabase/admin";
import { tokenMatches } from "./tokens";

export async function loadOrderForCustomer(id: string, token: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sb = supabaseAdmin();
  const { data: order } = await sb.from("orders").select("*").eq("id", id).maybeSingle<OrderRow>();
  if (!order || !tokenMatches(token, order.access_token_hash)) return null;
  const { data: vouchers } = await sb
    .from("vouchers")
    .select("code, product_name, variant, status, issued_at, expires_at, redeemed_at")
    .eq("order_id", id)
    .order("code");
  return { order, vouchers: (vouchers ?? []) as VoucherRow[] };
}
