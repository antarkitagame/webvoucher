import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRoom } from "@/lib/catalog";
import Checkout from "@/components/Checkout";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const room = getRoom((await params).slug);
  return { title: room ? `Beli voucher ${room.name}` : "Beli voucher" };
}

export default async function BuyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ v?: string }>;
}) {
  const room = getRoom((await params).slug);
  if (!room) notFound();
  const { v } = await searchParams;
  return <Checkout room={room} initialVariant={v === "weekend" ? "weekend" : "weekday"} />;
}
