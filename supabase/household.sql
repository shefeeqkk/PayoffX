-- PayoffX Shared Household (End-to-End Encrypted) Migration
-- Run this in Supabase -> SQL Editor -> New query -> Run.

-- 1. Households table (stores invite-wrapped key only; never plaintext)
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_data_url text,
  invite_code text unique not null,
  invite_salt text not null,
  invite_wrapped_key text not null,
  invite_iv text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Household members (each member stores household key wrapped with their own key)
create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null default '',
  role text not null default 'member' check (role in ('owner', 'member')),
  designation text not null default 'Member',
  wrapped_key text not null,
  wrapped_key_iv text not null,
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

-- Idempotent upgrades for existing deployments
alter table public.households
  add column if not exists avatar_data_url text;

alter table public.household_members
  add column if not exists designation text not null default 'Member';

-- 3. Add optional household_id to vault_records (null = personal/profile)
alter table public.vault_records
  add column if not exists household_id uuid references public.households(id) on delete set null;

create index if not exists idx_vault_records_household
  on public.vault_records (household_id, record_type);

-- Ensure profile record_type is allowed
alter table public.vault_records
  drop constraint if exists vault_records_record_type_check;
alter table public.vault_records
  add constraint vault_records_record_type_check
  check (record_type in ('loan', 'card', 'snapshot', 'profile'));

-- 4. Helper function to avoid RLS recursion on household_members
create or replace function public.my_household_ids()
returns setof uuid
language sql
security definer
stable
set search_path = public
as $$
  select household_id
  from public.household_members
  where user_id = auth.uid();
$$;

-- 5. Exact-match invite code lookup (prevents listing other households)
create or replace function public.lookup_household_by_code(p_code text)
returns table (
  id uuid,
  name text,
  invite_salt text,
  invite_wrapped_key text,
  invite_iv text
)
language sql
security definer
stable
set search_path = public
as $$
  select h.id, h.name, h.invite_salt, h.invite_wrapped_key, h.invite_iv
  from public.households h
  where upper(h.invite_code) = upper(trim(p_code))
  limit 1;
$$;

revoke all on function public.lookup_household_by_code(text) from public;
grant execute on function public.lookup_household_by_code(text) to authenticated;

-- 6. RLS for households
alter table public.households enable row level security;

drop policy if exists "households_select_member" on public.households;
drop policy if exists "households_insert_own" on public.households;
drop policy if exists "households_update_owner" on public.households;
drop policy if exists "households_delete_owner" on public.households;

create policy "households_select_member"
  on public.households for select
  using (id in (select public.my_household_ids()) or created_by = auth.uid());

create policy "households_insert_own"
  on public.households for insert
  with check (created_by = auth.uid());

create policy "households_update_owner"
  on public.households for update
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "households_delete_owner"
  on public.households for delete
  using (created_by = auth.uid());

-- 7. RLS for household_members
alter table public.household_members enable row level security;

drop policy if exists "hm_select_member" on public.household_members;
drop policy if exists "hm_insert_self" on public.household_members;
drop policy if exists "hm_update_owner_or_self" on public.household_members;
drop policy if exists "hm_delete_self_or_owner" on public.household_members;

create policy "hm_select_member"
  on public.household_members for select
  using (household_id in (select public.my_household_ids()) or user_id = auth.uid());

create policy "hm_insert_self"
  on public.household_members for insert
  with check (user_id = auth.uid());

create policy "hm_update_owner_or_self"
  on public.household_members for update
  using (
    user_id = auth.uid()
    or household_id in (select id from public.households where created_by = auth.uid())
  )
  with check (
    user_id = auth.uid()
    or household_id in (select id from public.households where created_by = auth.uid())
  );

create policy "hm_delete_self_or_owner"
  on public.household_members for delete
  using (
    user_id = auth.uid()
    or household_id in (select id from public.households where created_by = auth.uid())
  );

-- 8. Updated RLS for vault_records (owner OR household member)
drop policy if exists "vault_records_select_own" on public.vault_records;
drop policy if exists "vault_records_insert_own" on public.vault_records;
drop policy if exists "vault_records_update_own" on public.vault_records;
drop policy if exists "vault_records_delete_own" on public.vault_records;

create policy "vault_records_select_own"
  on public.vault_records for select
  using (
    auth.uid() = user_id
    or (
      household_id is not null
      and record_type <> 'profile'
      and household_id in (select public.my_household_ids())
    )
  );

create policy "vault_records_insert_own"
  on public.vault_records for insert
  with check (
    auth.uid() = user_id
    and (
      household_id is null
      or household_id in (select public.my_household_ids())
    )
  );

create policy "vault_records_update_own"
  on public.vault_records for update
  using (
    auth.uid() = user_id
    or (
      household_id is not null
      and record_type <> 'profile'
      and household_id in (select public.my_household_ids())
    )
  )
  with check (
    household_id is null
    or household_id in (select public.my_household_ids())
  );

create policy "vault_records_delete_own"
  on public.vault_records for delete
  using (
    auth.uid() = user_id
    or (
      household_id is not null
      and record_type <> 'profile'
      and household_id in (select public.my_household_ids())
    )
  );
