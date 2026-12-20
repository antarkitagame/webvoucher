import "server-only";
import { NextResponse } from "next/server";

export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export const tooMany = () => fail("Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.", 429);

const DB_ERRORS: Record<string, string> = {
  ORDER_NOT_FOUND: "Pesanan tidak ditemukan.",
  ORDER_NOT_WAITING: "Pesanan ini tidak sedang menunggu verifikasi.",
  VOUCHER_NOT_FOUND: "Kode voucher tidak ditemukan.",
  VOUCHER_ALREADY_USED: "Kode voucher sudah pernah dipakai.",
  VOUCHER_EXPIRED: "Kode voucher sudah kedaluwarsa.",
  VOUCHER_WEEKDAY_ONLY: "Voucher Weekday tidak berlaku di hari Sabtu, Minggu, atau tanggal merah.",
};

export function dbError(err: { message?: string } | null | undefined) {
  const key = Object.keys(DB_ERRORS).find((k) => err?.message?.includes(k));
  if (key) return fail(DB_ERRORS[key], 409);
  console.error(err);
  return fail("Terjadi kesalahan di server. Coba lagi.", 500);
}
