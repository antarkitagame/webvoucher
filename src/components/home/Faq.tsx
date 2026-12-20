"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Reveal from "@/components/ui/Reveal";
import { BANK, RULES } from "@/lib/catalog";

export const FAQS = [
  {
    q: "Berapa lama durasi satu voucher?",
    a: `Satu voucher berlaku untuk ${RULES.durationHours} jam bermain di ruangan yang kamu pilih.`,
  },
  {
    q: "Apa beda voucher Weekday dan Weekend?",
    a: "Voucher Weekday hanya bisa dipakai Senin–Jumat dan bukan tanggal merah. Voucher Weekend bisa dipakai setiap hari, termasuk Sabtu, Minggu, dan tanggal merah.",
  },
  {
    q: "Bagaimana cara bayarnya?",
    a: `Transfer ke rekening ${BANK.bank} ${BANK.accountNumberDisplay} a.n. ${BANK.accountName}, lalu upload bukti transfer di halaman pesanan. Admin akan memverifikasi maksimal ${RULES.verifyMinutes} menit setelah bukti diunggah.`,
  },
  {
    q: "Kapan dan lewat mana kode voucher dikirim?",
    a: "Begitu pembayaran diverifikasi, sistem otomatis membuat kode unik dan menampilkannya di halaman pesanan. Kode juga dikirim ke email dan WhatsApp yang kamu isi saat checkout.",
  },
  {
    q: "Berapa lama kode voucher berlaku?",
    a: `Kode berlaku ${RULES.voucherValidDays} hari sejak diterbitkan dan hanya bisa dipakai satu kali.`,
  },
  {
    q: "Apakah voucher bisa di-refund?",
    a: "Tidak. Voucher yang sudah dibayar tidak bisa di-refund atau ditukar dengan uang.",
  },
  {
    q: "Link pesanan saya hilang, bagaimana?",
    a: "Buka menu Cek Pesanan, lalu masukkan nomor pesanan dan nomor WhatsApp yang kamu pakai saat checkout.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Reveal as="section" id="faq" className="mx-auto grid max-w-7xl scroll-mt-24 gap-12 px-6 pt-32 lg:grid-cols-[1fr_1.4fr]">
      <div data-reveal>
        <p className="eyebrow">FAQ</p>
        <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">Yang sering ditanyakan.</h2>
      </div>
      <div data-reveal className="divide-y divide-line border-y border-line">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium transition-colors hover:text-glow"
              >
                {f.q}
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.3 }} className="grid size-8 shrink-0 place-items-center rounded-full ring-1 ring-line">
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="text-muted max-w-2xl pb-6 leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Reveal>
  );
}
