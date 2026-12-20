-- =====================================================================
-- Antarkita Gaming — Web Voucher v1.0 (B2C)
-- Jalankan seluruh file ini sekali di Supabase: Dashboard > SQL Editor.
-- Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------- Tabel admin (akun login dibuat di Authentication > Users) ----
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null default 'Admin',
  created_at timestamptz not null default now()
);

-- ---------- Pesanan ---------------------------------------------------
create table if not exists public.orders (
  id                  uuid primary key default gen_random_uuid(),
  order_no            text not null unique,
  access_token_hash   text not null,
  customer_name       text not null,
  customer_email      text not null,
  customer_whatsapp   text not null,
  product_slug        text not null,
  product_name        text not null,
  variant             text not null check (variant in ('weekday', 'weekend')),
  quantity            int  not null check (quantity between 1 and 10),
  unit_price          int  not null check (unit_price > 0),
  total_amount        int  not null check (total_amount > 0),
  status              text not null default 'pending_payment'
                      check (status in ('pending_payment', 'waiting_verification', 'paid', 'rejected', 'expired')),
  sender_name         text,
  proof_path          text,
  transferred_at      timestamptz,
  verify_deadline     timestamptz,
  verified_at         timestamptz,
  verified_by         uuid references auth.users (id),
  reject_reason       text,
  notified_at         timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status, verify_deadline);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------- Voucher ---------------------------------------------------
create table if not exists public.vouchers (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  order_id      uuid not null references public.orders (id) on delete restrict,
  product_slug  text not null,
  product_name  text not null,
  variant       text not null check (variant in ('weekday', 'weekend')),
  status        text not null default 'active' check (status in ('active', 'redeemed')),
  issued_at     timestamptz not null default now(),
  expires_at    timestamptz not null,
  redeemed_at   timestamptz,
  redeemed_by   uuid references auth.users (id)
);
create index if not exists vouchers_order_idx on public.vouchers (order_id);

-- ---------- Tanggal merah (harga weekend) -----------------------------
create table if not exists public.holidays (
  day   date primary key,
  name  text not null
);

-- ---------- updated_at otomatis ---------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
for each row execute function public.touch_updated_at();

-- ---------- Kode voucher acak: AKG-XXXX-XXXX --------------------------
-- 32 karakter tanpa huruf/angka yang mirip (0/O, 1/I). Sumber acak:
-- gen_random_uuid() (CSPRNG bawaan Postgres), hanya byte yang benar-benar acak.
create or replace function public.generate_voucher_code() returns text
language plpgsql volatile set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea;
  idx int[] := array[0,1,2,3,4,5,10,11];
  s text := '';
  i int;
begin
  b := uuid_send(gen_random_uuid());
  for i in 1..8 loop
    s := s || substr(alphabet, (get_byte(b, idx[i]) % 32) + 1, 1);
  end loop;
  return 'AKG-' || substr(s, 1, 4) || '-' || substr(s, 5, 4);
end $$;

-- ---------- Approve pembayaran: sistem membuat kode -------------------
create or replace function public.approve_order(p_order_id uuid, p_admin uuid)
returns setof public.vouchers
language plpgsql security definer set search_path = public as $$
declare
  o public.orders%rowtype;
  n int;
  c text;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.status = 'paid' then
    return query select * from public.vouchers where order_id = o.id order by issued_at, code;
    return;
  end if;
  if o.status <> 'waiting_verification' then raise exception 'ORDER_NOT_WAITING'; end if;

  for n in 1..o.quantity loop
    loop
      c := public.generate_voucher_code();
      begin
        insert into public.vouchers (code, order_id, product_slug, product_name, variant, expires_at)
        values (c, o.id, o.product_slug, o.product_name, o.variant, now() + interval '7 days');
        exit;
      exception when unique_violation then
        -- kode bentrok (sangat jarang): ulangi
      end;
    end loop;
  end loop;

  update public.orders
     set status = 'paid', verified_at = now(), verified_by = p_admin, reject_reason = null
   where id = o.id;

  return query select * from public.vouchers where order_id = o.id order by issued_at, code;
end $$;

-- ---------- Tolak pembayaran ------------------------------------------
create or replace function public.reject_order(p_order_id uuid, p_admin uuid, p_reason text)
returns public.orders
language plpgsql security definer set search_path = public as $$
declare o public.orders%rowtype;
begin
  update public.orders
     set status = 'rejected', verified_at = now(), verified_by = p_admin, reject_reason = p_reason
   where id = p_order_id and status = 'waiting_verification'
  returning * into o;
  if not found then raise exception 'ORDER_NOT_WAITING'; end if;
  return o;
end $$;

-- ---------- Redeem di kasir (1x pakai) --------------------------------
-- Voucher weekday tidak bisa dipakai Sabtu, Minggu, atau tanggal merah (WIB).
create or replace function public.redeem_voucher(p_code text, p_admin uuid)
returns public.vouchers
language plpgsql security definer set search_path = public as $$
declare
  v public.vouchers%rowtype;
  today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into v from public.vouchers where code = upper(trim(p_code)) for update;
  if not found then raise exception 'VOUCHER_NOT_FOUND'; end if;
  if v.status = 'redeemed' then raise exception 'VOUCHER_ALREADY_USED'; end if;
  if v.expires_at <= now() then raise exception 'VOUCHER_EXPIRED'; end if;
  if v.variant = 'weekday' and (
       extract(isodow from today) in (6, 7)
       or exists (select 1 from public.holidays h where h.day = today)
     ) then
    raise exception 'VOUCHER_WEEKDAY_ONLY';
  end if;

  update public.vouchers
     set status = 'redeemed', redeemed_at = now(), redeemed_by = p_admin
   where id = v.id
  returning * into v;
  return v;
end $$;

-- ---------- Keamanan: semua akses lewat server (service role) ---------
alter table public.admin_users enable row level security;
alter table public.orders      enable row level security;
alter table public.vouchers    enable row level security;
alter table public.holidays    enable row level security;

-- Admin yang login boleh membaca datanya sendiri di admin_users (untuk cek peran).
drop policy if exists "admin can read self" on public.admin_users;
create policy "admin can read self" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

revoke all on function public.approve_order(uuid, uuid)        from public, anon, authenticated;
revoke all on function public.reject_order(uuid, uuid, text)   from public, anon, authenticated;
revoke all on function public.redeem_voucher(text, uuid)       from public, anon, authenticated;
revoke all on function public.generate_voucher_code()          from public, anon, authenticated;

-- ---------- Storage: bukti transfer (privat) ---------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
