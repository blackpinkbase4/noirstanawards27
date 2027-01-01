-- =========================================================
-- NSAwards '27 — Supabase Schema (Fast, Indexed, Real-Time)
-- Paste this into Supabase -> SQL Editor -> Run
-- =========================================================

-- 1. Show Settings (single row id = 1, synced in real time to all visitors)
create table if not exists public.show_settings (
  id integer primary key default 1,
  nominations_open boolean not null default true,
  nominees_visible boolean not null default false,
  voting_open boolean not null default false,
  winners_published boolean not null default false,
  ceremony_mode text not null default 'countdown',
  countdown_target text not null default '2027-10-31T18:00:00+05:30',
  power_hour_active boolean not null default false,
  cooldown_hours double precision not null default 3,
  updated_at timestamptz not null default now()
);

insert into public.show_settings (id)
values (1)
on conflict (id) do nothing;

-- 2. User Nominations (Phase 1 submissions)
create table if not exists public.nominations (
  id uuid primary key default gen_random_uuid(),
  category_id text not null,
  handle text not null,
  display_name text not null,
  photo_url text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists idx_nominations_cat on public.nominations (category_id, created_at desc);

-- 3. Official Finalist Nominees (Approved by Admin for Voting)
create table if not exists public.nominees (
  id uuid primary key default gen_random_uuid(),
  category_id text not null,
  handle text not null,
  display_name text not null,
  photo_url text not null default '',
  votes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_nominees_cat_votes on public.nominees (category_id, votes_count desc);

-- 4. Votes Log
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  category_id text not null,
  nominee_id uuid not null references public.nominees(id) on delete cascade,
  voter_token text not null,
  weight integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_votes_cat on public.votes (category_id, created_at desc);

-- 5. Official Winners (Manual or Auto-tallied per category)
create table if not exists public.winners (
  category_id text primary key,
  nominee_id uuid references public.nominees(id) on delete set null,
  handle text not null,
  display_name text not null,
  photo_url text not null default '',
  runner_up_handle text not null default '',
  third_place_handle text not null default '',
  updated_at timestamptz not null default now()
);

-- 6. Fast Atomic Vote Function (prevents lag or lost votes during traffic spikes)
create or replace function public.cast_vote(
  p_category_id text,
  p_nominee_id uuid,
  p_weight integer default 1,
  p_voter_token text default ''
)
returns integer
language plpgsql
security definer
as $$
declare
  v_new_count integer;
begin
  insert into public.votes (category_id, nominee_id, voter_token, weight)
  values (p_category_id, p_nominee_id, coalesce(p_voter_token, ''), greatest(1, p_weight));

  update public.nominees
  set votes_count = votes_count + greatest(1, p_weight)
  where id = p_nominee_id
  returning votes_count into v_new_count;

  return coalesce(v_new_count, 0);
end;
$$;

-- 7. Row Level Security (public read/submit, fast access)
alter table public.show_settings enable row level security;
alter table public.nominations enable row level security;
alter table public.nominees enable row level security;
alter table public.votes enable row level security;
alter table public.winners enable row level security;

drop policy if exists "Public read show_settings" on public.show_settings;
create policy "Public read show_settings" on public.show_settings for select using (true);
drop policy if exists "Public update show_settings" on public.show_settings;
create policy "Public update show_settings" on public.show_settings for all using (true) with check (true);

drop policy if exists "Public all nominations" on public.nominations;
create policy "Public all nominations" on public.nominations for all using (true) with check (true);

drop policy if exists "Public all nominees" on public.nominees;
create policy "Public all nominees" on public.nominees for all using (true) with check (true);

drop policy if exists "Public all votes" on public.votes;
create policy "Public all votes" on public.votes for all using (true) with check (true);

drop policy if exists "Public all winners" on public.winners;
create policy "Public all winners" on public.winners for all using (true) with check (true);

-- 8. Enable Realtime so Admin switches update everyone's screen immediately
alter publication supabase_realtime add table public.show_settings;
alter publication supabase_realtime add table public.nominees;
alter publication supabase_realtime add table public.winners;
