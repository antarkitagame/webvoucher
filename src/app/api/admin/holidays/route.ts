import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-api";
import { fail } from "@/lib/http";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const GET = adminRoute(async () => {
  const { data } = await supabaseAdmin().from("holidays").select("day, name").order("day");
  return NextResponse.json(data ?? []);
});

export const POST = adminRoute(async (req) => {
  const b = (await req.json().catch(() => ({}))) as { day?: string; name?: string };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.day ?? "")) return fail("Tanggal tidak valid.");
  const name = (b.name ?? "").trim().slice(0, 80) || "Tanggal merah";
  const { error } = await supabaseAdmin().from("holidays").upsert({ day: b.day, name });
  if (error) return fail(error.message, 500);
  return NextResponse.json({ ok: true });
});

export const DELETE = adminRoute(async (req) => {
  const day = new URL(req.url).searchParams.get("day") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("Tanggal tidak valid.");
  await supabaseAdmin().from("holidays").delete().eq("day", day);
  return NextResponse.json({ ok: true });
});
