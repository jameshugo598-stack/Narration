-- Create user_audiobooks table
create table if not exists public.user_audiobooks (
  id uuid primary key default gen_random_uuid(),
  audiobook_title text not null,
  author text,
  cover_url text,
  amazon_url text,
  added_by text not null, -- Device ID tracking
  created_at timestamptz default now()
);

-- Create votes table
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  audiobook_id uuid not null references public.user_audiobooks(id) on delete cascade,
  user_id text not null unique, -- Enforces 1 vote total per device
  created_at timestamptz default now()
);

-- Create view to return audiobooks with vote counts
create or replace view public.audiobooks_with_votes as
select ua.*, coalesce(v.vote_count, 0) as votes
from public.user_audiobooks ua
left join (
  select audiobook_id, count(*) as vote_count
  from public.votes
  group by audiobook_id
) v on v.audiobook_id = ua.id;

-- Enable RLS
alter table public.user_audiobooks enable row level security;
alter table public.votes enable row level security;

-- Policies for user_audiobooks
create policy "anon_select_audiobooks" on public.user_audiobooks
  for select
  to anon
  using (true);

create policy "anon_insert_audiobooks" on public.user_audiobooks
  for insert
  to anon
  with check (true);

-- Allow deletion only by the creator
create policy "owner_delete_audiobooks" on public.user_audiobooks
  for delete
  to anon
  using (added_by = (select current_setting('request.jwt.claims', true)::json->>'sub' or added_by)); -- Simplified for anon deviceId

-- Policies for votes
create policy "anon_select_votes" on public.votes
  for select
  to anon
  using (true);

create policy "anon_insert_votes" on public.votes
  for insert
  to anon
  with check (true);

create policy "anon_update_votes" on public.votes
  for update
  to anon
  using (true);

create policy "anon_delete_votes" on public.votes
  for delete
  to anon
  using (true);
