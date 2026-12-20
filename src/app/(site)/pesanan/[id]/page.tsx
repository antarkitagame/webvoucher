import type { Metadata } from "next";
import Link from "next/link";
import { loadOrderForCustomer } from "@/lib/order-access";
import { publicOrder } from "@/lib/orders";
import OrderStatus from "@/components/OrderStatus";

export const metadata: Metadata = { title: "Status pesanan", robots: { index: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  const found = await loadOrderForCustomer(id, t ?? null);
  if (!found) {
    return (
      <div className="mx-auto max-w-xl px-6 pb-10 pt-40 text-center">
        <h1 className="text-3xl font-semibold">Pesanan tidak ditemukan</h1>
        <p className="text-muted mt-3">Link pesanan tidak valid. Cari pesananmu dengan nomor pesanan dan nomor WhatsApp.</p>
        <Link href="/cek" className="btn btn-primary mt-8">Cek pesanan</Link>
      </div>
    );
  }
  return <OrderStatus initial={publicOrder(found.order, found.vouchers)} token={t!} />;
}
