"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { RULES } from "@/lib/catalog";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const WORDS = ["PS5", "Nintendo", "Netflix", "Disney Plus", "Karaoke", "Board Game", "Home Theater", "Private Room"];

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".hero-title", { type: "lines,words", linesClass: "split-line", mask: "lines" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero-media", { scale: 1.18, duration: 2.2, ease: "power3.out" }, 0)
          .from(".hero-media", { autoAlpha: 0, duration: 1.2 }, 0)
          .from(split.words, { yPercent: 115, duration: 1.3, stagger: 0.05 }, 0.25)
          .from(".hero-fade", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.1 }, 0.8)
          .from(".hero-stat", { autoAlpha: 0, y: 30, duration: 1, stagger: 0.08 }, 1);

        gsap.to(".hero-media", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-content", {
          yPercent: -20,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".marquee-track", { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="absolute inset-0">
        <div className="hero-media absolute inset-0 will-change-transform">
          <Image src="/images/hero-fun.webp" alt="Teman-teman main game dan karaoke bareng di private room" fill priority sizes="100vw" className="object-cover object-[72%_center] md:object-center" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/30 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/20 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_30%,rgba(0,48,207,.35),transparent)]" />
      </div>

      <div className="hero-content relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-14 pt-36">
        <p className="hero-fade eyebrow">Game Center · Malang</p>
        <h1 className="hero-title mt-6 max-w-5xl text-[clamp(2.6rem,7.5vw,6.5rem)] font-semibold leading-[0.98] tracking-tight">
          Private room untuk main, nonton & karaoke bareng.
        </h1>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="hero-fade text-muted max-w-xl text-base leading-relaxed md:text-lg">
            Beli tiket main {RULES.durationHours} jam secara online. Transfer, upload bukti, dan kode tiket dikirim
            otomatis setelah pembayaran diverifikasi.
          </p>
          <div className="hero-fade flex flex-wrap gap-3">
            <Link href="#ruangan" className="btn btn-primary">
              Pilih Ruangan
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
            <Link href="#cara-beli" className="btn btn-ghost">Cara Beli</Link>
          </div>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line md:grid-cols-4">
          {[
            ["6", "Tipe ruangan privat"],
            [`${RULES.durationHours} jam`, "Durasi per tiket"],
            [`≤ ${RULES.verifyMinutes} mnt`, "Verifikasi pembayaran"],
            [`${RULES.voucherValidDays} hari`, "Masa berlaku kode"],
          ].map(([v, l]) => (
            <div key={l} className="hero-stat bg-ink/70 p-5 backdrop-blur-md">
              <dt className="text-muted text-xs">{l}</dt>
              <dd className="mt-1 text-2xl font-semibold md:text-3xl">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative z-10 border-y border-line bg-ink/80 py-4 backdrop-blur">
        <div className="overflow-hidden">
          <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-sm font-medium uppercase tracking-[0.3em] text-mist/70">
            {[...WORDS, ...WORDS, ...WORDS, ...WORDS].map((w, i) => (
              <span key={i} className="flex items-center gap-10">
                {w}
                <span className="size-1.5 rounded-full bg-sky" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
