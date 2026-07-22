create extension if not exists pgcrypto;

create table if not exists vinyl_records (
  id uuid primary key default gen_random_uuid(),
  blockchain_hash text unique,
  title text not null,
  artist text not null,
  price float not null check (price >= 0),
  status text not null default 'pending' check (status in ('pending', 'verified', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_vinyl_records_blockchain_hash on vinyl_records (blockchain_hash);
