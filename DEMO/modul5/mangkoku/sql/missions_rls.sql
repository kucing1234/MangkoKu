create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null check (length(trim(title)) > 0),
  reward_points integer not null default 100 check (reward_points > 0),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now()
);

alter table public.missions enable row level security;

drop policy if exists "Users can view their own missions" on public.missions;
create policy "Users can view their own missions"
  on public.missions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own missions" on public.missions;
create policy "Users can create their own missions"
  on public.missions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own missions" on public.missions;
create policy "Users can update their own missions"
  on public.missions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own missions" on public.missions;
create policy "Users can delete their own missions"
  on public.missions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.missions to authenticated;
