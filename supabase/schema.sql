-- PayoffX Zero-Knowledge Schema & Row-Level Security (RLS)
-- Run this script in your Supabase project's SQL Editor.
-- Also disable "Confirm email" in Authentication -> Providers -> Email
-- so synthetic <username>@vault.internal sign-ups work immediately.

create extension if not exists pgcrypto;

-- 1. User Vault Profile (stores salt and encrypted key verification token)
create table if not exists public.vault_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9._-]{3,24}$'),
  kdf_salt text not null,
  key_check_cipher text not null,
  key_check_iv text not null,
  created_at timestamptz not null default now()
);

-- 2. Encrypted Vault Records (stores opaque AES-256-GCM ciphertext only)
create table if not exists public.vault_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null check (record_type in ('loan', 'card', 'snapshot', 'profile')),
  ciphertext text not null,
  iv text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_vault_records_user_type
  on public.vault_records (user_id, record_type);

-- 3. Strict Row-Level Security (Owner-only access)
alter table public.vault_profiles enable row level security;
alter table public.vault_records enable row level security;

-- Drop existing policies safely for idempotent re-runs
drop policy if exists "vault_profiles_select_own" on public.vault_profiles;
drop policy if exists "vault_profiles_insert_own" on public.vault_profiles;
drop policy if exists "vault_profiles_update_own" on public.vault_profiles;
drop policy if exists "vault_profiles_delete_own" on public.vault_profiles;

create policy "vault_profiles_select_own"
  on public.vault_profiles for select
  using (auth.uid() = user_id);

create policy "vault_profiles_insert_own"
  on public.vault_profiles for insert
  with check (auth.uid() = user_id);

create policy "vault_profiles_update_own"
  on public.vault_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "vault_profiles_delete_own"
  on public.vault_profiles for delete
  using (auth.uid() = user_id);

drop policy if exists "vault_records_select_own" on public.vault_records;
drop policy if exists "vault_records_insert_own" on public.vault_records;
drop policy if exists "vault_records_update_own" on public.vault_records;
drop policy if exists "vault_records_delete_own" on public.vault_records;

create policy "vault_records_select_own"
  on public.vault_records for select
  using (auth.uid() = user_id);

create policy "vault_records_insert_own"
  on public.vault_records for insert
  with check (auth.uid() = user_id);

create policy "vault_records_update_own"
  on public.vault_records for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "vault_records_delete_own"
  on public.vault_records for delete
  using (auth.uid() = user_id);
