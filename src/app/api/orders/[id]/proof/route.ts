import { NextResponse, after } from "next/server";
import { RULES } from "@/lib/catalog";
import { fail, tooMany } from "@/lib/http";
import { allow, clientIp } from "@/lib/rate-limit";
import { notifyAdminNewProof } from "@/lib/notify";
import { effectiveStatus, publicOrder, type OrderRow } from "@/lib/orders";
import { PROOF_BUCKET, supabaseAdmin } from "@/lib/supabase/admin";
import { loadOrderForCustomer } from "@/lib/order-access";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await allow("proof", clientIp(req), 15, 600))) return tooMany();
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Form tidak valid.");
  const token = String(form.get("token") ?? "");
  const senderName = String(form.get("senderName") ?? "").trim().slice(0, 80);
  const file = form.get("proof");

  const found = await loadOrderForCustomer(id, token);
  if (!found) return fail("Pesanan tidak ditemukan.", 404);
  const { order } = found;

  const status = effectiveStatus(order);
  if (status === "expired") return fail("Pesanan sudah kedaluwarsa. Silakan buat pesanan baru.", 409);
  if (status !== "pending_payment" && status !== "rejected")
    return fail("Bukti transfer untuk pesanan ini sudah diterima.", 409);
  if (senderName.length < 2) return fail("Isi nama pemilik rekening pengirim.");
  if (!(file instanceof File) || file.size === 0) return fail("Pilih foto bukti transfer.");
  if (file.size > 5 * 1024 * 1024) return fail("Ukuran file maksimal 5 MB.");
  const ext = TYPES[file.type];
  if (!ext) return fail("Format file harus JPG, PNG, WEBP, atau HEIC.");
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!looksLikeImage(head, ext)) return fail("File bukan gambar yang valid. Upload foto JPG, PNG, WEBP, atau HEIC.");

  const sb = supabaseAdmin();
  const path = `${order.order_no}/${Date.now()}.${ext}`;
  const up = await sb.storage.from(PROOF_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) {
    console.error(up.error);
    return fail("Gagal mengunggah bukti transfer. Coba lagi.", 500);
  }

  const now = new Date();
  const { data: updated, error } = await sb
    .from("orders")
    .update({
      status: "waiting_verification",
      proof_path: path,
      sender_name: senderName,
      transferred_at: now.toISOString(),
      verify_deadline: new Date(now.getTime() + RULES.verifyMinutes * 60_000).toISOString(),
      reject_reason: null,
    })
    .eq("id", order.id)
    .in("status", ["pending_payment", "rejected"])
    .select("*")
    .single<OrderRow>();
  if (error || !updated) return fail("Status pesanan berubah. Muat ulang halaman.", 409);

  after(() => notifyAdminNewProof(updated));
  return NextResponse.json(publicOrder(updated, []));
}

/** Checks the file's first bytes, so a renamed non-image file is refused. */
function looksLikeImage(h: Uint8Array, ext: string) {
  const ascii = (from: number, to: number) => String.fromCharCode(...h.slice(from, to));
  if (ext === "jpg") return h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff;
  if (ext === "png") return h[0] === 0x89 && ascii(1, 4) === "PNG";
  if (ext === "webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  return ascii(4, 8) === "ftyp"; // heic / heif
}
