# Antarkita Gaming — Web Tiket v1.0 (B2C)

Toko online tiket main 2 jam untuk Antarkita Gaming, Malang.

- **Frontend:** Next.js 16 (App Router) + Tailwind CSS 4, animasi **GSAP** (ScrollTrigger, SplitText), **Motion**, dan smooth scroll **Lenis**.
- **Database, login admin, penyimpanan bukti transfer:** Supabase.
- **Hosting:** Vercel.

## Alur

**Pembeli:** pilih ruangan → pilih Weekday / Weekend & Tanggal Merah + jumlah → isi nama, WA, email → transfer BCA 816 213 2368 a.n. Septian Taufan Widayanto → upload bukti → tunggu verifikasi (target ≤ 20 menit, ada hitung mundur) → kode muncul otomatis di halaman pesanan dan dikirim ke WA/email.

**Admin:** login di `/admin` → tab *Menunggu verifikasi* (urut dari batas waktu terdekat, ada bunyi saat pesanan baru masuk) → lihat bukti, cek mutasi BCA → **Setujui** atau **Tolak** dengan alasan. Setelah disetujui, **sistem** yang membuat kode unik dan mengirimkannya.

**Kasir:** `/admin/redeem` → ketik kode → *Tandai terpakai*. Sistem menolak kode yang sudah dipakai, kedaluwarsa, atau tiket Weekday yang dipakai Sabtu/Minggu/tanggal merah.

## Aturan yang sudah diterapkan

| Aturan | Nilai | Lokasi di kode |
| --- | --- | --- |
| Durasi tiket | 2 jam | `src/lib/catalog.ts` (`RULES`) |
| Target verifikasi | 20 menit sejak bukti diunggah | `RULES.verifyMinutes` |
| Masa berlaku tiket | 30 hari sejak tanggal pembelian | `supabase/migrations` (`approve_order`) |
| Pemakaian kode | 1x | `redeem_voucher` |
| Refund | Tidak bisa | Syarat & ketentuan, checkbox checkout |
| Pesanan tanpa bukti | Kedaluwarsa setelah 24 jam | `RULES.unpaidExpiryHours` |
| Maks. tiket per pesanan | 10 | `RULES.maxQty` |
| Format kode | `AKG-XXXX-XXXX` (acak, tanpa 0/O/1/I) | `generate_voucher_code` |

Harga dan fasilitas ruangan ada di `src/lib/catalog.ts` (`ROOMS`). Ubah di sana lalu deploy ulang.

## Cara online-kan (± 20 menit)

### 1. Supabase
1. Buat project baru di https://supabase.com (region **Southeast Asia (Singapore)**).
2. Buat tabel & fungsi, pilih salah satu:
   - **Lewat dashboard:** buka **SQL Editor** → tempel isi `supabase/migrations/20261220000000_init.sql` → **Run**.
   - **Lewat Supabase CLI:** `npx supabase login` → `npx supabase link --project-ref <ref-project>` → `npx supabase db push`.
3. Buka **Authentication → Users → Add user** → buat akun admin (email + password, centang *Auto Confirm*).
4. Kembali ke **SQL Editor**, daftarkan akun itu sebagai admin (contoh juga ada di `supabase/seed.sql`):
   ```sql
   insert into public.admin_users (user_id, name)
   select id, 'Admin' from auth.users where email = 'email-admin@contoh.com';
   ```
   Ulangi untuk setiap admin/kasir.
5. **Authentication → Sign In / Providers → Email**: matikan *Allow new users to sign up* supaya orang lain tidak bisa daftar.
6. Catat dari **Project Settings → API**: Project URL, anon key, service_role key.

### 2. Vercel
1. Upload folder ini ke GitHub (repo private), lalu di https://vercel.com → **Add New → Project** → pilih repo.
2. Di **Environment Variables**, isi semua yang ada di `.env.example`.
3. **Deploy**. Setelah dapat domain, isi `NEXT_PUBLIC_SITE_URL` dengan domain itu lalu **Redeploy**.

### 3. Pengiriman kode otomatis
Kode **selalu** tampil di halaman pesanan pembeli (halaman memperbarui sendiri). Agar sistem juga mengirim ke:
- **Notifikasi admin (WhatsApp):** daftar di Fonnte, sambungkan satu nomor WA sebagai pengirim, isi `FONNTE_TOKEN` dan `ADMIN_WHATSAPP` (nomor penerima, boleh beberapa dipisah koma). Setiap customer upload bukti transfer, admin menerima pesan berisi nomor pesanan, total, nama pengirim, dan link panel.
- **WhatsApp ke customer (opsional):** isi `WHATSAPP_NOTIFY_CUSTOMER=true` agar kode tiket juga dikirim ke WA customer.
- **Email:** daftar di Resend, verifikasi domain, isi `RESEND_API_KEY` dan `EMAIL_FROM`.

### 4. Tanggal merah
Isi daftar tanggal merah di `/admin/tanggal-merah`. Tiket Weekday otomatis ditolak di tanggal tersebut (Sabtu & Minggu sudah otomatis).

## Jalankan di komputer sendiri
```bash
npm install
cp .env.example .env.local   # isi nilainya
npm run dev                  # http://localhost:3000
```

## Struktur
```
src/app/(site)/          halaman publik: beranda, /beli/[slug], /pesanan/[id], /cek, /syarat
src/app/admin/           login, verifikasi pembayaran, redeem, tanggal merah
src/app/api/             API pesanan, upload bukti, approve/tolak, redeem
src/components/          komponen UI & animasi (home/, admin/)
src/lib/catalog.ts       daftar ruangan, harga, aturan, rekening
supabase/migrations/     tabel, fungsi approve/redeem, keamanan, bucket bukti transfer
supabase/seed.sql        contoh mendaftarkan akun admin
```
