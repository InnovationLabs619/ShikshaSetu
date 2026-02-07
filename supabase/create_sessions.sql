-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid default gen_random_uuid() primary key,
  teacher_id uuid references auth.users not null, -- Changed to auth.users for stricter FK
  school_id uuid references schools(id) not null,
  subject text not null,
  class_grade text not null,
  period text not null,
  topics_covered text,
  video_url text,
  duration_seconds integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Teachers can insert own sessions" ON sessions
  FOR INSERT WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can view own sessions" ON sessions
  FOR SELECT USING (auth.uid() = teacher_id);

CREATE POLICY "Admins can view all sessions" ON sessions
  FOR SELECT USING (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );
