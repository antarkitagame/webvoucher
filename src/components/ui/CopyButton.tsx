"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function CopyButton({ value, label = "Salin" }: { value: string | (() => string); label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {}
      }}
      className="relative inline-flex h-8 min-w-[4.5rem] items-center justify-center overflow-hidden rounded-full px-3 text-xs font-medium ring-1 ring-line transition-colors hover:bg-white/5"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "y" : "n"} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.18 }} className={done ? "text-ok" : ""}>
          {done ? "Tersalin" : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
