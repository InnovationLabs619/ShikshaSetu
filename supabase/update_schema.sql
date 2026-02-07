-- 1. Add missing columns to 'profiles' table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS teacher_id text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_image text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone default timezone('utc'::text, now());

-- 2. Add RLS Policies to allow Users to Insert and Update their own profile
-- (Required for .upsert() to work)

-- Allow Insert
CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow Update
CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);
