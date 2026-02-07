-- Create tables

-- Schools (Metadata for grouping)
create table schools (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  district text not null,
  state text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Profiles (Extends auth.users)
create type user_role as enum ('teacher', 'student', 'admin');

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  role user_role default 'student'::user_role,
  full_name text,
  school_id uuid references schools(id),
  teacher_id text,
  profile_image text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Teaching Sessions
create table sessions (
  id uuid default gen_random_uuid() primary key,
  teacher_id uuid references profiles(id) not null,
  school_id uuid references schools(id) not null,
  subject text not null,
  class_grade text not null, -- e.g. "Class 10"
  period text not null, -- e.g. "Period 1"
  topics_covered text,
  video_url text, -- Path to storage
  duration_seconds integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table schools enable row level security;
alter table profiles enable row level security;
alter table sessions enable row level security;

-- Policies

-- Schools: Readable by authenticated users
create policy "Schools are viewable by everyone" on schools
  for select using ( true );

-- Profiles:
-- Users can view their own profile
create policy "Users can view own profile" on profiles
  for select using ( auth.uid() = id );

-- Admins can view all profiles (simplified for demo: assuming admin check via role if needed, or open for prototyping)
-- securely: check if auth.uid() is admin. For now, public read for prototype or self only.
-- Let's stick to strict:
create policy "Admins can view all profiles" on profiles
  for select using ( 
    (select role from profiles where id = auth.uid()) = 'admin' 
  );

-- Users can insert their own profile
create policy "Users can insert own profile" on profiles
  for insert with check ( auth.uid() = id );

-- Users can update their own profile
create policy "Users can update own profile" on profiles
  for update using ( auth.uid() = id );

-- Sessions:
-- Teachers can insert their own sessions
create policy "Teachers can insert own sessions" on sessions
  for insert with check ( 
    auth.uid() = teacher_id
  );

-- Teachers can view own sessions
create policy "Teachers can view own sessions" on sessions
  for select using ( 
    auth.uid() = teacher_id
  );

-- Students can view sessions from their school (and maybe class)
create policy "Students can view school sessions" on sessions
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'student'
      and profiles.school_id = sessions.school_id
    )
  );

-- Admins can view all sessions
create policy "Admins can view all sessions" on sessions
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

-- Storage buckets setup (conceptual)
-- insert into storage.buckets (id, name) values ('videos', 'videos');
-- Policy for objects: Teachers insert, Students select.
