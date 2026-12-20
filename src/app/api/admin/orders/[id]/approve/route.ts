import { NextResponse, after } from "next/server";
import { adminRoute } from "@/lib/admin-api";
import { dbError, fail } from "@/lib/http";
import { sendVoucherCodes } from "@/lib/notify";
import type { OrderRow } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

/** Admin confirms the transfer. The database generates the codes; the system sends them. */
export const POST = adminRoute<Ctx>(async (_req, { params }, admin) => {
  const { id } = await params;
  const sb = supabaseAdmin();
  const { data: codes, error } = await sb.rpc("approve_order", { p_order_id: id, p_admin: admin.id });
  if (error) return dbError(error);

  const { data: order } = await sb.from("orders").select("*").eq("id", id).single<OrderRow>();
  if (!order) return fail("Pesanan tidak ditemukan.", 404);

  const list = (codes ?? []) as { code: string; expires_at: string }[];
  if (!order.notified_at) {
    after(async () => {
      const sent = await sendVoucherCodes(order, list);
      if (sent.whatsapp || sent.email)
        await sb.from("orders").update({ notified_at: new Date().toISOString() }).eq("id", id);
    });
  }
  return NextResponse.json({ ok: true, codes: list.map((c) => c.code) });
});
