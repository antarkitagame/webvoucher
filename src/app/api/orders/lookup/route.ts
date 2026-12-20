import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeWhatsapp } from "@/lib/format";
import { fail, tooMany } from "@/lib/http";
import { allow, clientIp } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hashToken, newAccessToken } from "@/lib/tokens";

const Body = z.object({ orderNo: z.string().trim().min(5).max(40), whatsapp: z.string().trim().min(8).max(20) });

/**
 * Customers who lost their link find the order with order number + WhatsApp number.
 * A fresh access link is issued (the old link stops working).
 */
export async function POST(req: Request) {
  if (!(await allow("lookup", clientIp(req), 10, 900))) return tooMany();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Isi nomor pesanan dan nomor WhatsApp.");
  // Also cap guesses per order number, whatever IP they come from.
  if (!(await allow("lookup-order", parsed.data.orderNo.toUpperCase(), 10, 3600))) return tooMany();
  const sb = supabaseAdmin();
  const { data: order } = await sb
    .from("orders")
    .select("id")
    .eq("order_no", parsed.data.orderNo.toUpperCase())
    .eq("customer_whatsapp", normalizeWhatsapp(parsed.data.whatsapp))
    .maybeSingle();
  if (!order) return fail("Pesanan tidak ditemukan. Periksa kembali nomor pesanan dan nomor WhatsApp.", 404);
  const token = newAccessToken();
  const { error } = await sb.from("orders").update({ access_token_hash: hashToken(token) }).eq("id", order.id);
  if (error) return fail("Terjadi kesalahan. Coba lagi.", 500);
  return NextResponse.json({ id: order.id, token });
}
