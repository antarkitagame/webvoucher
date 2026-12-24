"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Cta() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".cta-box",
          { clipPath: "inset(12% 8% 12% 8% round 2rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 2rem)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 30%", scrub: true } },
        );
        gsap.fromTo(".cta-img", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} className="mx-auto max-w-7xl px-6 pt-32">
      <div className="cta-box relative overflow-hidden rounded-[2rem]">
        <div className="cta-img absolute inset-0">
          <Image src="/images/g-lorong-lt2.webp" alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-signal/40" />
        <div className="relative px-8 py-20 md:px-16 md:py-28">
          <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">Amankan sesi main kamu sekarang.</h2>
          <p className="text-muted mt-5 max-w-lg">Beli tiket dari rumah, datang ke Antarkita Gaming, tunjukkan kode, langsung main.</p>
          <Link href="#ruangan" className="btn btn-primary mt-9">Beli Tiket</Link>
        </div>
      </div>
    </section>
  );
}
