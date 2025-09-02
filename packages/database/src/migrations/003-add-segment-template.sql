-- Add segment_template column to links if it doesn't exist
-- Note: SQLite doesn't support IF NOT EXISTS for ADD COLUMN prior to 3.35,
-- but running this once on a DB without the column will succeed.
ALTER TABLE links ADD COLUMN segment_template TEXT;
