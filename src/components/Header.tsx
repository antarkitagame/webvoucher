"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Logo from "./Logo";

const NAV = [
  { href: "/#ruangan", label: "Ruangan" },
  { href: "/#cara-beli", label: "Cara Beli" },
  { href: "/#galeri", label: "Galeri" },
  { href: "/#faq", label: "FAQ" },
  { href: "/cek", label: "Cek Pesanan" },
];

export default function Header() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !open);
    setSolid(y > 24);
  });

  return (
    <motion.header
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className={`mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-full px-5 py-3 transition-colors duration-500 md:px-7 ${
          solid || open ? "bg-ink/80 shadow-[0_10px_40px_-20px_rgba(0,0,0,.8)] ring-1 ring-line backdrop-blur-xl" : ""
        } mx-3 md:mx-auto`}
      >
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-mist/80 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="relative transition-colors hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/admin/login" className="btn btn-ghost hidden !px-4 !py-2.5 !text-sm sm:inline-flex">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6c0-2.2 2.2-4 5-4s5 1.8 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
            Admin
          </Link>
          <Link href="/#ruangan" className="btn btn-primary hidden !py-2.5 !text-sm sm:inline-flex">
            Beli Voucher
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid size-10 place-items-center rounded-full ring-1 ring-line lg:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 h-0.5 w-4 bg-white transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-4 bg-white transition-all ${open ? "top-1.5 -rotate-45" : "top-2.5"}`} />
            </span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="mx-3 mt-2 rounded-3xl bg-ink/95 p-4 ring-1 ring-line backdrop-blur-xl lg:hidden"
          >
            {NAV.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg hover:bg-white/5">
                  {n.label}
                </Link>
              </motion.div>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link href="/admin/login" onClick={() => setOpen(false)} className="btn btn-ghost w-full">
                Admin
              </Link>
              <Link href="/#ruangan" onClick={() => setOpen(false)} className="btn btn-primary w-full">
                Beli Voucher
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
