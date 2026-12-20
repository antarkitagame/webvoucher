import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-api";
import { effectiveStatus, type OrderRow } from "@/lib/orders";
import { PROOF_BUCKET, supabaseAdmin } from "@/lib/supabase/admin";

const VIEWS = ["waiting_verification", "paid", "rejected", "pending_payment", "all"] as const;

export const GET = adminRoute(async (req) => {
  const url = new URL(req.url);
  const view = (VIEWS as readonly string[]).includes(url.searchParams.get("status") ?? "")
    ? (url.searchParams.get("status") as (typeof VIEWS)[number])
    : "waiting_verification";
  const q = (url.searchParams.get("q") ?? "").trim();

  const sb = supabaseAdmin();
  let query = sb.from("orders").select("*").limit(100);
  if (view !== "all") query = query.eq("status", view);
  if (q) {
    const safe = q.replace(/[%,()]/g, "");
    query = query.or(`order_no.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_whatsapp.ilike.%${safe}%`);
  }
  query =
    view === "waiting_verification"
      ? query.order("verify_deadline", { ascending: true })
      : query.order("created_at", { ascending: false });
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []) as OrderRow[];
  const paths = rows.map((r) => r.proof_path).filter(Boolean) as string[];
  const signed = paths.length
    ? (await sb.storage.from(PROOF_BUCKET).createSignedUrls(paths, 60 * 30)).data ?? []
    : [];
  const urlByPath = new Map(signed.map((s) => [s.path, s.signedUrl]));

  const { count: waiting } = await sb
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "waiting_verification");

  return NextResponse.json(
    {
      waitingCount: waiting ?? 0,
      orders: rows.map((o) => ({
        id: o.id,
        orderNo: o.order_no,
        customerName: o.customer_name,
        customerEmail: o.customer_email,
        customerWhatsapp: o.customer_whatsapp,
        productName: o.product_name,
        variant: o.variant,
        quantity: o.quantity,
        totalAmount: o.total_amount,
        status: effectiveStatus(o),
        senderName: o.sender_name,
        proofUrl: o.proof_path ? urlByPath.get(o.proof_path) ?? null : null,
        transferredAt: o.transferred_at,
        verifyDeadline: o.verify_deadline,
        verifiedAt: o.verified_at,
        rejectReason: o.reject_reason,
        createdAt: o.created_at,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
