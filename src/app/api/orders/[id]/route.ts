import { NextResponse } from "next/server";
import { fail } from "@/lib/http";
import { loadOrderForCustomer } from "@/lib/order-access";
import { publicOrder } from "@/lib/orders";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("t");
  const found = await loadOrderForCustomer(id, token);
  if (!found) return fail("Pesanan tidak ditemukan.", 404);
  return NextResponse.json(publicOrder(found.order, found.vouchers), { headers: { "Cache-Control": "no-store" } });
}
