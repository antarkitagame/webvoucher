"use client";
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EXTRAS } from "@/lib/catalog";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PHOTOS = [
  { src: "/images/hero-lorong.webp", label: "Lorong lantai 1" },
  { src: "/images/g-lorong-lt2.webp", label: "Lorong lantai 2" },
  { src: "/images/g-vip-a-2.webp", label: "VIP Room A" },
  { src: "/images/g-suite-a.webp", label: "Suite A" },
  { src: "/images/g-vip-a-3.webp", label: "VIP Room A" },
  { src: "/images/g-lorong.webp", label: "Lorong ruangan" },
  { src: "/images/g-musholla.webp", label: "Musholla" },
  { src: "/images/g-toilet.webp", label: "Toilet & tempat wudhu" },
];

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".gallery-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".gallery-img").forEach((img) => {
          gsap.fromTo(img, { xPercent: -8 }, {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="galeri" className="relative mt-32 scroll-mt-24">
      <div className="gallery-pin flex min-h-[100svh] flex-col justify-center overflow-hidden py-16">
        <div className="mx-auto mb-10 flex w-full max-w-7xl flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Galeri</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">Lihat suasananya dulu.</h2>
          </div>
          <p className="text-muted max-w-sm text-sm">Ruangan privat dengan TV gaming 4K 100 Hz, sofa nyaman, dan pencahayaan yang bikin betah.</p>
        </div>
        <div ref={track} className="flex gap-5 overflow-x-auto px-6 pb-4 md:w-max md:overflow-visible md:pb-0 md:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          {PHOTOS.map((p) => (
            <figure key={p.src} className="relative h-[52svh] w-[78vw] shrink-0 overflow-hidden rounded-3xl ring-1 ring-line md:h-[58vh] md:w-[44vw]">
              <div className="gallery-img absolute inset-[-10%]">
                <Image src={p.src} alt={p.label} fill sizes="(min-width:768px) 50vw, 80vw" className="object-cover" />
              </div>
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-ink/70 px-4 py-1.5 text-sm ring-1 ring-line backdrop-blur">{p.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pt-20">
        <div className="card relative overflow-hidden p-8 md:p-12">
          <div className="absolute -right-24 -top-24 size-72 rounded-full bg-signal/40 blur-[110px]" aria-hidden />
          <p className="eyebrow">Extra facility</p>
          <h3 className="mt-4 text-3xl font-semibold tracking-tight">Bikin sesi main makin seru</h3>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {EXTRAS.map((e) => (
              <li key={e.title} className="border-t border-line pt-5">
                <p className="font-semibold">{e.title}</p>
                <p className="text-muted mt-2 text-sm leading-relaxed">{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
