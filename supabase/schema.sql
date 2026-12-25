-- Jalankan di Supabase Dashboard -> SQL Editor.
-- Auth memakai Supabase Auth (auth.users). Tabel di bawah mencatat
-- profil, order, dan API key milik tiap user.
-- Nilai API key lengkap TIDAK disimpan, hanya nama, id xrouter, dan masked.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  username text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key,
  user_id uuid references auth.users (id) on delete set null,
  package_id text not null,
  amount integer not null,
  status text not null default 'pending',
  xrouter_key_name text,
  xrouter_key_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  package_id text not null,
  key_name text not null,
  xrouter_key_id text,
  masked_key text,
  created_at timestamptz not null default now()
);

create index if not exists user_keys_user_id_idx on public.user_keys (user_id);
create index if not exists orders_user_id_idx on public.orders (user_id);

-- Row Level Security aktif tanpa policy publik: hanya service role key
-- (di server) yang bisa membaca/menulis. Browser tidak akses tabel langsung.
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.user_keys enable row level security;
