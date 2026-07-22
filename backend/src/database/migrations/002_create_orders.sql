create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  blockchain_hash text unique,
  vinyl_id uuid not null references vinyl_records (id),
  customer_name text not null,
  quantity integer not null check (quantity > 0),
  status text not null default 'pending' check (status in ('pending', 'verified', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_blockchain_hash on orders (blockchain_hash);
create index if not exists idx_orders_vinyl_id on orders (vinyl_id);
