import "server-only";
import { RULES, VARIANT_LABEL, VARIANT_HINT } from "./catalog";
import { dateTime, rupiah } from "./format";
import type { OrderRow } from "./orders";

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/**
 * WhatsApp via Fonnte (optional: only if FONNTE_TOKEN is set).
 * `target` may hold several numbers separated by commas. Fonnte answers HTTP 200 even when it
 * refuses a message, so success is read from the JSON `status` field.
 */
async function sendWhatsapp(target: string, message: string) {
  const token = process.env.FONNTE_TOKEN;
  if (!token || !target) return false;
  try {
    const body = new FormData();
    body.set("target", target);
    body.set("message", message);
    body.set("countryCode", "62");
    const res = await fetch("https://api.fonnte.com/send", { method: "POST", headers: { Authorization: token }, body });
    const data = (await res.json().catch(() => null)) as { status?: boolean; Status?: boolean; reason?: string } | null;
    const ok = res.ok && (data?.status ?? data?.Status) === true;
    if (!ok) console.error("whatsapp send failed", res.status, data?.reason ?? "");
    return ok;
  } catch (e) {
    console.error("whatsapp send failed", e);
    return false;
  }
}

/** Customer messages over WhatsApp are opt-in, so turning on admin alerts never messages customers by surprise. */
const customerWhatsapp = (n: string) => (process.env.WHATSAPP_NOTIFY_CUSTOMER === "true" ? n : "");

/** Email via Resend (optional: only if RESEND_API_KEY is set). */
async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) console.error("email send failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("email send failed", e);
    return false;
  }
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** System sends the tiket codes after the admin approves the payment. */
export async function sendVoucherCodes(order: OrderRow, codes: { code: string; expires_at: string }[]) {
  const link = `${siteUrl()}/cek?no=${encodeURIComponent(order.order_no)}`;
  const expires = dateTime(codes[0]?.expires_at);
  const list = codes.map((c) => c.code).join("\n");

  const wa =
    `Halo ${order.customer_name}, pembayaran pesanan *${order.order_no}* sudah terverifikasi ✅\n\n` +
    `Tiket ${order.product_name} (${VARIANT_LABEL[order.variant]}, ${RULES.durationHours} jam):\n${list}\n\n` +
    `Berlaku sampai: ${expires}\n${VARIANT_HINT[order.variant]}.\n` +
    `Tunjukkan kode di kasir Antarkita Gaming. Kode hanya bisa dipakai 1x dan tidak bisa di-refund.\n\n` +
    `Detail pesanan: ${link}`;

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#13171B">
    <h2 style="color:#0030CF">Tiket kamu sudah siap!</h2>
    <p>Halo ${esc(order.customer_name)}, pembayaran pesanan <b>${esc(order.order_no)}</b> sudah terverifikasi.</p>
    <p><b>${esc(order.product_name)}</b> · ${VARIANT_LABEL[order.variant]} · ${RULES.durationHours} jam</p>
    ${codes
      .map(
        (c) =>
          `<div style="font-size:22px;font-weight:700;letter-spacing:2px;background:#D7E1EC;padding:14px;border-radius:10px;margin:8px 0;text-align:center">${esc(c.code)}</div>`,
      )
      .join("")}
    <p>Berlaku sampai <b>${expires}</b>. ${VARIANT_HINT[order.variant]}.</p>
    <p>Tunjukkan kode ini di kasir Antarkita Gaming. Setiap kode hanya bisa dipakai 1x dan tidak bisa di-refund.</p>
    <p><a href="${link}" style="color:#0030CF">Lihat pesanan</a></p>
  </div>`;

  const [w, e] = await Promise.all([
    sendWhatsapp(customerWhatsapp(order.customer_whatsapp), wa),
    sendEmail(order.customer_email, `Tiket Antarkita Gaming — ${order.order_no}`, html),
  ]);
  return { whatsapp: w, email: e };
}

export async function sendRejected(order: OrderRow, reason: string) {
  const msg =
    `Halo ${order.customer_name}, pembayaran pesanan *${order.order_no}* belum bisa kami verifikasi.\n` +
    `Alasan: ${reason}\n\nSilakan hubungi admin Antarkita Gaming untuk bantuan.`;
  await Promise.all([
    sendWhatsapp(customerWhatsapp(order.customer_whatsapp), msg),
    sendEmail(order.customer_email, `Pembayaran ${order.order_no} belum terverifikasi`, `<p>${esc(msg).replace(/\n/g, "<br>")}</p>`),
  ]);
}

/** Ping the admin when a customer uploads proof of transfer, so payment is checked within the target time. */
export async function notifyAdminNewProof(order: OrderRow) {
  const msg =
    `🔔 *Pembayaran baru, mohon dicek*\n\n` +
    `Pesanan: ${order.order_no}\n` +
    `Tiket: ${order.product_name} (${VARIANT_LABEL[order.variant]}) x${order.quantity}\n` +
    `Total: *${rupiah(order.total_amount)}*\n` +
    `Pengirim transfer: ${order.sender_name ?? "-"}\n` +
    `Customer: ${order.customer_name} · ${order.customer_whatsapp}\n\n` +
    `Cek mutasi BCA, lalu setujui sebelum ${dateTime(order.verify_deadline)} (maks. ${RULES.verifyMinutes} menit).\n` +
    `${siteUrl()}/admin`;
  await Promise.all([
    sendWhatsapp(process.env.ADMIN_WHATSAPP ?? "", msg),
    process.env.ADMIN_EMAIL
      ? sendEmail(process.env.ADMIN_EMAIL, `Pembayaran baru ${order.order_no}`, `<p>${esc(msg).replace(/\n/g, "<br>")}</p>`)
      : Promise.resolve(false),
  ]);
}
