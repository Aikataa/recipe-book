-- Supabase Database Setup Script
-- Run this in your Supabase SQL Editor

-- ============================================
-- RECIPES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  imageUrl TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('breakfast', 'lunch', 'dinner', 'dessert', 'snack')),
  cookingTime INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  ingredients JSONB DEFAULT '[]'::JSONB,
  instructions JSONB DEFAULT '[]'::JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can read recipes"
  ON public.recipes FOR SELECT
  TO public
  USING (true);

-- Allow authenticated users to insert/update/delete (role check done in frontend)
CREATE POLICY "Auth can insert recipes"
  ON public.recipes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Auth can update recipes"
  ON public.recipes FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Auth can delete recipes"
  ON public.recipes FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- PROFILES TABLE (User Metadata)
-- ============================================
-- Drop ALL existing policies on profiles table to fix recursion
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Only admin can modify profiles" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can read profiles" ON public.profiles;

-- Recreate table (will fail if exists, so just add policies)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read profiles
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT TO public USING (true);

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- RECIPES TABLE (already exists - just add RLS)
-- ============================================
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can read recipes"
  ON public.recipes FOR SELECT
  TO public
  USING (true);

-- Admin only insert/update/delete
CREATE POLICY "Admin can insert recipes"
  ON public.recipes FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin can update recipes"
  ON public.recipes FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin can delete recipes"
  ON public.recipes FOR DELETE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- CREATE ADMIN USER
-- ============================================
-- 1. Create user in Supabase Dashboard: Authentication > Users > Add User
-- 2. Enter email and a temporary password
-- 3. Run this SQL to make them admin (replace with actual email):

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';

-- Or if you know the user ID:
-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE id = 'user-uuid-here';