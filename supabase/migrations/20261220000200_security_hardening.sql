-- Hardening hasil audit keamanan.
-- 1) Rate limit untuk endpoint publik (buat pesanan, upload bukti, cek pesanan).
create table if not exists public.rate_limits (
  key     text        not null,
  bucket  timestamptz not null,
  hits    int         not null default 0,
  primary key (key, bucket)
);
alter table public.rate_limits enable row level security;

-- Menambah 1 hit dan mengembalikan true jika masih di bawah batas.
create or replace function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  b timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into public.rate_limits as r (key, bucket, hits) values (p_key, b, 1)
  on conflict (key, bucket) do update set hits = r.hits + 1
  returning hits into n;
  if random() < 0.02 then
    delete from public.rate_limits where bucket < now() - interval '1 day';
  end if;
  return n <= p_limit;
end $$;

revoke all on table public.rate_limits from public, anon, authenticated;
revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant select, insert, update, delete on public.rate_limits to service_role;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;

-- 2) Cabut hak sisa (TRUNCATE/TRIGGER/REFERENCES) dari role publik di tabel aplikasi.
revoke all on table public.admin_users, public.orders, public.vouchers, public.holidays from anon, authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
