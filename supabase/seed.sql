-- Jalankan SETELAH membuat akun admin di Authentication > Users.
-- Ganti email di bawah dengan email admin/kasir.
insert into public.admin_users (user_id, name)
select id, 'Admin' from auth.users where email = 'email-admin@contoh.com'
on conflict (user_id) do nothing;
