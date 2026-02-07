-- 1. Create 'schools' table first (referenced by profiles)
CREATE TABLE IF NOT EXISTS schools (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  district text not null,
  state text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for schools
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schools are viewable by everyone" ON schools
  FOR SELECT USING ( true );

-- 2. Create 'user_role' type if not exists
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('teacher', 'student', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Create 'profiles' table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid references auth.users on delete cascade primary key,
  role user_role default 'student'::user_role,
  full_name text,
  school_id uuid references schools(id),
  teacher_id text,
  profile_image text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies for Profiles

-- View own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING ( auth.uid() = id );

-- Insert own profile
CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Update own profile
CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- 5. Insert Mock School Data
INSERT INTO schools (id, name, district, state) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Govt High School, Kampur', 'Nagaon', 'Assam'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Model School, Raha', 'Nagaon', 'Assam')
ON CONFLICT (id) DO NOTHING;
