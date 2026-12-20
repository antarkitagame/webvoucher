import type { Metadata } from "next";
import { BANK, RULES } from "@/lib/catalog";

export const metadata: Metadata = { title: "Syarat & ketentuan" };

const TERMS = [
  `Satu voucher berlaku untuk ${RULES.durationHours} jam bermain di ruangan sesuai voucher yang dibeli.`,
  "Voucher Weekday hanya berlaku Senin–Jumat dan tidak berlaku di tanggal merah. Voucher Weekend & Tanggal Merah berlaku setiap hari.",
  `Pembayaran melalui transfer ke rekening ${BANK.bank} ${BANK.accountNumberDisplay} a.n. ${BANK.accountName}.`,
  `Pembayaran diverifikasi oleh admin maksimal ${RULES.verifyMinutes} menit setelah bukti transfer diunggah.`,
  `Pesanan yang belum mengunggah bukti transfer dalam ${RULES.unpaidExpiryHours} jam otomatis kedaluwarsa.`,
  "Kode voucher dibuat dan dikirim otomatis oleh sistem setelah pembayaran terverifikasi.",
  `Setiap kode voucher hanya dapat digunakan 1 (satu) kali dan berlaku ${RULES.voucherValidDays} hari sejak diterbitkan.`,
  "Voucher yang sudah dibayar tidak dapat di-refund atau ditukar dengan uang.",
  "Voucher hanya dapat digunakan di Antarkita Gaming dengan menunjukkan kode atau QR kepada kasir.",
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-10 pt-36">
      <p className="eyebrow">Syarat & ketentuan</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Syarat & ketentuan voucher</h1>
      <ol className="mt-10 space-y-4">
        {TERMS.map((t, i) => (
          <li key={i} className="card flex gap-4 p-5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-signal text-sm font-semibold">{i + 1}</span>
            <p className="text-muted pt-1 leading-relaxed">{t}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
