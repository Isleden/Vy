-- Run in the Supabase SQL editor, or via `supabase db push` if you use the Supabase CLI.
alter table vinyl_records add column if not exists image_url text;
