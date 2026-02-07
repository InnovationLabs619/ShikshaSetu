-- Add new columns for Teacher Profile details
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS school_code text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mandal text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS district text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS state text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS pincode text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subjects text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS class_from text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS class_to text;
