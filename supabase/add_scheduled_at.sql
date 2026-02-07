-- Add scheduled_at column
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS scheduled_at timestamp with time zone;

-- Backfill existing records (assume they happened at created_at)
UPDATE sessions SET scheduled_at = created_at WHERE scheduled_at IS NULL;

-- Default new records to created_at if not provided (optional, but good practice if logic relies on it)
-- ALTER TABLE sessions ALTER COLUMN scheduled_at SET DEFAULT now(); 
-- (Actually, let's keep it nullable or explicit to distinguish "scheduled" vs "ad-hoc" if needed, 
-- but for sorting, having a value is easier. Let's make it not null after backfill if we want, 
-- or just handle it in code. For simplicity, let's just add it.)
