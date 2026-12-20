"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ROOMS, RULES, VARIANT_HINT, type Variant } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import Reveal from "@/components/ui/Reveal";

export function VariantToggle({ value, onChange, id = "v" }: { value: Variant; onChange: (v: Variant) => void; id?: string }) {
  return (
    <LayoutGroup id={id}>
      <div role="radiogroup" aria-label="Pilih hari main" className="inline-flex rounded-full bg-white/5 p-1 ring-1 ring-line">
        {(["weekday", "weekend"] as Variant[]).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${value === v ? "text-white" : "text-mist/60 hover:text-white"}`}
          >
            {value === v && (
              <motion.span layoutId="variant-pill" className="absolute inset-0 rounded-full bg-signal" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">{v === "weekday" ? "Weekday" : "Weekend & Tgl Merah"}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}

function Price({ value }: { value: number }) {
  return (
    <span className="relative inline-flex h-9 overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-3xl font-semibold"
        >
          {rupiah(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Rooms() {
  const [variant, setVariant] = useState<Variant>("weekday");

  return (
    <Reveal as="section" id="ruangan" className="relative mx-auto max-w-7xl scroll-mt-24 px-6 pt-28">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div data-reveal>
          <p className="eyebrow">Pricelist · per {RULES.durationHours} jam</p>
          <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Pilih ruangan, beli vouchernya sekarang.
          </h2>
        </div>
        <div data-reveal className="flex flex-col items-start gap-3 md:items-end">
          <VariantToggle value={variant} onChange={setVariant} id="rooms" />
          <p className="text-muted text-xs">{VARIANT_HINT[variant]}</p>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {ROOMS.map((r, i) => (
          <motion.article
            key={r.slug}
            data-reveal
            whileHover="hover"
            className="card group flex flex-col overflow-hidden"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <motion.div variants={{ hover: { scale: 1.06 } }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0">
                <Image src={r.image} alt={r.name} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover" />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-xs font-medium ring-1 ring-line backdrop-blur">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-xs ring-1 ring-line backdrop-blur">
                Maks. {r.capacity} orang
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-xl font-semibold">{r.name}</h3>
              <p className="text-muted mt-1 text-sm">{r.tagline}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {r.entertainment.map((e) => (
                  <li key={e} className="rounded-full bg-signal/15 px-2.5 py-1 text-xs text-glow ring-1 ring-signal/30">{e}</li>
                ))}
              </ul>
              <ul className="text-muted mt-4 space-y-1.5 text-sm">
                {r.facilities.slice(0, 4).map((f) => (
                  <li key={f} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-sky" />{f}</li>
                ))}
                {r.facilities.length > 4 && <li className="pl-3 text-xs">+{r.facilities.length - 4} fasilitas lainnya</li>}
              </ul>
              <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                <div>
                  <p className="text-muted text-xs">/ {RULES.durationHours} jam</p>
                  <Price value={r.price[variant]} />
                </div>
                <Link href={`/beli/${r.slug}?v=${variant}`} className="btn btn-light !px-5 !py-2.5 !text-sm">
                  Beli
                </Link>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </Reveal>
  );
}
