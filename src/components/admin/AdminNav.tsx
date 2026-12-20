"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import Logo from "@/components/Logo";

const LINKS = [
  { href: "/admin", label: "Verifikasi pembayaran" },
  { href: "/admin/redeem", label: "Redeem voucher" },
  { href: "/admin/tanggal-merah", label: "Tanggal merah" },
];

export default function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="rounded-full bg-signal/20 px-2.5 py-0.5 text-[11px] font-medium text-glow ring-1 ring-signal/40">ADMIN</span>
        </div>
        <nav className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
          {LINKS.map((l) => {
            const active = path === l.href;
            return (
              <Link key={l.href} href={l.href} className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors ${active ? "text-white" : "text-mist/60 hover:text-white"}`}>
                {active && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-line" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <form action="/api/admin/logout" method="post" className="flex items-center gap-3 text-sm">
          <span className="text-muted hidden sm:inline">{name}</span>
          <button className="rounded-full px-3 py-1.5 ring-1 ring-line hover:bg-white/5">Keluar</button>
        </form>
      </div>
    </header>
  );
}
