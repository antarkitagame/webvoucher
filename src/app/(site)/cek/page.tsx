import type { Metadata } from "next";
import LookupForm from "@/components/LookupForm";
import SavedOrders from "@/components/SavedOrders";

export const metadata: Metadata = { title: "Cek pesanan" };

export default async function CekPage({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const { no } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-6 pb-10 pt-36">
      <p className="eyebrow">Cek pesanan</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Lihat status & kode voucher.</h1>
      <p className="text-muted mt-3">Masukkan nomor pesanan dan nomor WhatsApp yang kamu pakai saat checkout.</p>
      <SavedOrders />
      <LookupForm initialNo={no ?? ""} />
    </div>
  );
}
