import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-api";
import { VARIANT_LABEL } from "@/lib/catalog";
import { dbError, fail } from "@/lib/http";
import { voucherState } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/supabase/admin";

const clean = (c: unknown) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);

/** Cashier: check a code (action "check") or mark it used (action "redeem"). */
export const POST = adminRoute(async (req, _ctx, admin) => {
  const body = (await req.json().catch(() => ({}))) as { code?: string; action?: string };
  let code = clean(body.code);
  if (/^[A-Z0-9]{8}$/.test(code)) code = `AKG-${code.slice(0, 4)}-${code.slice(4)}`;
  else if (/^AKG[A-Z0-9]{8}$/.test(code)) code = `AKG-${code.slice(3, 7)}-${code.slice(7)}`;
  if (!/^AKG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return fail("Format kode: AKG-XXXX-XXXX");

  const sb = supabaseAdmin();
  if (body.action === "redeem") {
    const { error } = await sb.rpc("redeem_voucher", { p_code: code, p_admin: admin.id });
    if (error) return dbError(error);
  }

  const { data: v } = await sb
    .from("vouchers")
    .select("code, product_name, variant, status, issued_at, expires_at, redeemed_at, orders(order_no, customer_name, customer_whatsapp)")
    .eq("code", code)
    .maybeSingle();
  if (!v) return fail("Kode voucher tidak ditemukan.", 404);
  const order = (Array.isArray(v.orders) ? v.orders[0] : v.orders) as
    | { order_no: string; customer_name: string; customer_whatsapp: string }
    | null;
  return NextResponse.json({
    code: v.code,
    productName: v.product_name,
    variant: v.variant,
    variantLabel: VARIANT_LABEL[v.variant as "weekday" | "weekend"],
    state: voucherState(v),
    issuedAt: v.issued_at,
    expiresAt: v.expires_at,
    redeemedAt: v.redeemed_at,
    orderNo: order?.order_no ?? null,
    customerName: order?.customer_name ?? null,
  });
});
