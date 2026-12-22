"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BANK, RULES } from "@/lib/catalog";
import BookingNotice from "@/components/BookingNotice";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  { t: "Pilih ruangan & hari", d: "Pilih ruangan, tiket Weekday atau Weekend, lalu jumlah tiket yang mau dibeli." },
  { t: `Transfer ke ${BANK.bank}`, d: `Transfer sesuai total ke rekening ${BANK.bank} ${BANK.accountNumberDisplay} a.n. ${BANK.accountName}.` },
  { t: "Upload bukti transfer", d: `Admin memverifikasi pembayaranmu maksimal ${RULES.verifyMinutes} menit setelah bukti diunggah.` },
  { t: "Terima kode & main", d: `Kode unik terbit otomatis, berlaku ${RULES.voucherValidDays} hari sejak pembelian dan sekali pakai. Konfirmasi ketersediaan ruangan ke admin, lalu tunjukkan kode di kasir.` },
];

export default function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".hiw-progress",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".hiw-list", start: "top 70%", end: "bottom 60%", scrub: true } },
        );
        gsap.utils.toArray<HTMLElement>(".hiw-step").forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0.15,
            x: 30,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 75%", toggleActions: "play none none reverse" },
          });
          gsap.to(el.querySelector(".hiw-dot"), {
            backgroundColor: "#0030cf",
            borderColor: "#6f8cff",
            scrollTrigger: { trigger: el, start: "top 65%", toggleActions: "play none none reverse" },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="cara-beli" className="relative mx-auto max-w-7xl scroll-mt-24 px-6 pt-32">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow">Cara beli</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Empat langkah, kode langsung di tanganmu.
          </h2>
          <p className="text-muted mt-5 max-w-md leading-relaxed">
            Tanpa aplikasi tambahan. Semua status pesanan bisa kamu pantau dari halaman pesanan, dan kode tiket dibuat
            serta dikirim otomatis oleh sistem.
          </p>
          <BookingNotice className="mt-8 max-w-md" compact />
        </div>
        <ol className="hiw-list relative">
          <span className="absolute left-[19px] top-2 h-[calc(100%-1rem)] w-px bg-line" aria-hidden />
          <span className="hiw-progress absolute left-[19px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-gradient-to-b from-sky to-signal" aria-hidden />
          {STEPS.map((s, i) => (
            <li key={s.t} className="hiw-step relative flex gap-6 pb-14 last:pb-0">
              <span className="hiw-dot relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink-2 text-sm font-semibold">
                {i + 1}
              </span>
              <div className="card flex-1 p-6">
                <h3 className="text-lg font-semibold">{s.t}</h3>
                <p className="text-muted mt-2 text-sm leading-relaxed">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
