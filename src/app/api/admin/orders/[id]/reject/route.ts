import { NextResponse, after } from "next/server";
import { adminRoute } from "@/lib/admin-api";
import { dbError, fail } from "@/lib/http";
import { sendRejected } from "@/lib/notify";
import type { OrderRow } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

export const POST = adminRoute<Ctx>(async (req, { params }, admin) => {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { reason?: string };
  const reason = (body.reason ?? "").trim().slice(0, 300);
  if (reason.length < 3) return fail("Tulis alasan penolakan.");
  const { data, error } = await supabaseAdmin().rpc("reject_order", { p_order_id: id, p_admin: admin.id, p_reason: reason });
  if (error) return dbError(error);
  after(() => sendRejected(data as OrderRow, reason));
  return NextResponse.json({ ok: true });
});
