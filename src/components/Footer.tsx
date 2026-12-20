import Link from "next/link";
import Logo from "./Logo";
import { BANK, RULES } from "@/lib/catalog";

export default function Footer() {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const ig = process.env.NEXT_PUBLIC_INSTAGRAM;
  return (
    <footer className="relative mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="text-muted mt-5 max-w-sm text-sm leading-relaxed">
            Game center dengan private room di Malang. Beli voucher main {RULES.durationHours} jam secara online,
            tunjukkan kodenya di kasir, langsung main.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-semibold">Navigasi</p>
          <ul className="text-muted space-y-2.5">
            <li><Link className="hover:text-white" href="/#ruangan">Daftar ruangan</Link></li>
            <li><Link className="hover:text-white" href="/cek">Cek pesanan</Link></li>
            <li><Link className="hover:text-white" href="/syarat">Syarat & ketentuan</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-semibold">Pembayaran & kontak</p>
          <ul className="text-muted space-y-2.5">
            <li>Transfer {BANK.bank} · {BANK.accountNumberDisplay}</li>
            <li>a.n. {BANK.accountName}</li>
            {wa && (
              <li><a className="hover:text-white" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp admin</a></li>
            )}
            {ig && (
              <li><a className="hover:text-white" href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer">Instagram @{ig}</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="text-muted mx-auto max-w-7xl px-6 py-6 text-xs">© {new Date().getFullYear()} Antarkita Gaming, Malang.</p>
      </div>
    </footer>
  );
}
