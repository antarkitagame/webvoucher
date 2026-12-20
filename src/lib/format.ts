export const rupiah = (n: number) =>
  "Rp" + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);

export const shortK = (n: number) => `${Math.round(n / 1000)}K`;

export const dateTime = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Jakarta",
      }).format(new Date(iso)) + " WIB"
    : "-";

export const dateOnly = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(iso))
    : "-";

/** Normalise Indonesian phone numbers to 62xxxxxxxxx. */
export function normalizeWhatsapp(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
}
