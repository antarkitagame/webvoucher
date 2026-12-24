-- Revisi owner: tiket berlaku 30 hari sejak tanggal pembelian (orders.created_at).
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
        values (c, o.id, o.product_slug, o.product_name, o.variant,
                greatest(o.created_at + interval '30 days', now() + interval '1 day'));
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

-- Tiket aktif yang sudah terbit ikut diperpanjang ke 30 hari sejak pembelian.
update public.vouchers v
   set expires_at = o.created_at + interval '30 days'
  from public.orders o
 where o.id = v.order_id
   and v.status = 'active'
   and v.expires_at < o.created_at + interval '30 days';
