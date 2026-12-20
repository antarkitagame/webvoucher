-- Project Supabase baru tidak otomatis memberi akses Data API ke tabel baru.
-- Server (service_role) butuh akses ini; anon/authenticated sengaja tidak diberi.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.admin_users, public.orders, public.vouchers, public.holidays to service_role;
grant execute on function public.approve_order(uuid, uuid), public.reject_order(uuid, uuid, text),
  public.redeem_voucher(text, uuid), public.generate_voucher_code() to service_role;
