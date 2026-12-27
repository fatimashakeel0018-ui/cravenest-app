-- ============================================================
-- Helper: Promote an existing signed-up user to Admin role
-- ============================================================
-- 1. Sign up normally through CraveNest at /signup
-- 2. Replace the email below with your account email
-- 3. Run this query inside the Supabase SQL Editor

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@cravenest.example';

-- Verify:
SELECT id, full_name, email, role
FROM public.profiles
WHERE role = 'admin';
