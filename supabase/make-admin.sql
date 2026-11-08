-- Promote your own account to admin.
-- 1. Sign up on the site first (as a customer is fine).
-- 2. Replace the email below with yours.
-- 3. Run this in Supabase > SQL Editor.
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');

-- Check it worked (should show role = admin):
select p.full_name, u.email, p.role
from public.profiles p join auth.users u on u.id = p.id
where u.email = 'you@example.com';
