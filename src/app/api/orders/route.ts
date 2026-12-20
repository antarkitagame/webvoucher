import { NextResponse } from "next/server";
import { z } from "zod";
import { getRoom, RULES } from "@/lib/catalog";
import { normalizeWhatsapp } from "@/lib/format";
import { fail, tooMany } from "@/lib/http";
import { allow, clientIp } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hashToken, newAccessToken, newOrderNo } from "@/lib/tokens";

const Body = z.object({
  productSlug: z.string(),
  variant: z.enum(["weekday", "weekend"]),
  quantity: z.number().int().min(1).max(RULES.maxQty),
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  whatsapp: z.string().trim().min(8).max(20),
  agree: z.literal(true),
});

export async function POST(req: Request) {
  if (!(await allow("order", clientIp(req), 10, 600))) return tooMany();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Data pesanan belum lengkap atau tidak valid.");
  const b = parsed.data;

  const room = getRoom(b.productSlug);
  if (!room) return fail("Produk tidak ditemukan.", 404);
  const wa = normalizeWhatsapp(b.whatsapp);
  if (!/^62\d{8,13}$/.test(wa)) return fail("Nomor WhatsApp tidak valid.");

  const unit = room.price[b.variant];
  const token = newAccessToken();
  const sb = supabaseAdmin();

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await sb
      .from("orders")
      .insert({
        order_no: newOrderNo(),
        access_token_hash: hashToken(token),
        customer_name: b.name,
        customer_email: b.email.toLowerCase(),
        customer_whatsapp: wa,
        product_slug: room.slug,
        product_name: room.name,
        variant: b.variant,
        quantity: b.quantity,
        unit_price: unit,
        total_amount: unit * b.quantity,
      })
      .select("id, order_no")
      .single();
    if (!error) return NextResponse.json({ id: data.id, orderNo: data.order_no, token });
    if (error.code !== "23505") {
      console.error(error);
      return fail("Gagal membuat pesanan. Coba lagi.", 500);
    }
  }
  return fail("Gagal membuat pesanan. Coba lagi.", 500);
}
