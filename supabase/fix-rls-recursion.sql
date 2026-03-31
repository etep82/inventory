-- Fix RLS Recursion Issue + Create Missing Profile
-- Run this in Supabase SQL Editor

-- 1. Create admin check function (SECURITY DEFINER bypasses RLS)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER;

-- 2. Drop the recursive policy
DROP POLICY IF EXISTS "Admin can read all profiles" ON profiles;

-- 3. Recreate with the helper function
CREATE POLICY "Admin can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_admin());

-- 4. Insert your profile (REPLACE EMAIL WITH YOURS)
INSERT INTO profiles (id, full_name, email, role)
VALUES ('9890a930-3773-474a-b0d8-c225232ac283', 'Admin', 'etep82@gmail.com', 'admin')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
