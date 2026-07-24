# Migrations

Plain SQL files, applied in filename order.

**Option A — Supabase dashboard:** open your project's SQL Editor and paste each file's contents in, in order (001, then 002, then 003).

**Option B — Supabase CLI:**
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Schema notes (deviations from the original spec)

The original spec listed `blockchain_hash` as the primary key on both tables, but the API flow inserts a row *before* the blockchain transaction exists (step 1: save as pending) and only learns the real hash afterward (step 4-5). A primary key can't be assigned that way, so:

- Both tables got a surrogate `id uuid primary key default gen_random_uuid()`.
- `blockchain_hash` is a nullable `unique` column, populated once the transaction is submitted.
- `orders.vinyl_id` references `vinyl_records.id` (not the hash), since the hash may still be null at insert time.
- `status` gained a third value, `'failed'`, and both tables gained an `error_message` column — needed to satisfy the "error handling for failed transactions" requirement; without them a failed blockchain call had nowhere to record what happened.

The public API request/response shapes are unchanged — clients still pass/receive `vinyl_hash` and `blockchain_hash`, never the internal `id`.

`vinyl_records.image_url` (added in 003) is a plain text URL supplied by the client — cover images are linked, not uploaded/stored by this app.
