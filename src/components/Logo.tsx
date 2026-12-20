import Image from "next/image";
import Link from "next/link";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Antarkita Gaming — beranda">
      <Image src="/images/logo-mark.png" alt="" width={44} height={30} priority className="h-7 w-auto transition-transform duration-500 group-hover:-rotate-6" />
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-semibold tracking-[0.18em]">ANTARKITA</span>
          <span className="block text-[10px] font-medium tracking-[0.42em] text-sky">GAMING</span>
        </span>
      )}
    </Link>
  );
}
