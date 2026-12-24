import { ADMIN_WA } from "@/lib/catalog";

/** Reminds customers to confirm room availability with the admin before coming to redeem. */
export default function BookingNotice({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={`rounded-2xl bg-warn/10 p-4 text-sm ring-1 ring-warn/30 ${className}`} role="note">
      <p className="font-semibold text-warn">Konfirmasi ketersediaan ruangan dulu</p>
      <p className="text-muted mt-1.5 leading-relaxed">
        Sebelum datang memakai tiket, tanyakan dulu ke admin apakah ruangannya tersedia di jam yang kamu mau. Tiket bisa dipakai dengan
        datang langsung ke Antarkita Gaming atau booking lewat WhatsApp admin.
        {!compact && " Saat jam ramai ruangan bisa penuh, jadi tanpa konfirmasi tiket belum tentu bisa langsung dipakai."}
      </p>
      <a
        href={ADMIN_WA.url}
        target="_blank"
        rel="noreferrer"
        className="btn btn-ghost mt-3 !px-4 !py-2 !text-sm"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
        Chat admin WhatsApp
      </a>
    </div>
  );
}
