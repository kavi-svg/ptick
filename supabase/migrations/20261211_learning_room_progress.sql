create table if not exists public.learning_activity_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);

alter table public.learning_activity_days enable row level security;

drop policy if exists "Users can manage their learning activity days"
  on public.learning_activity_days;
create policy "Users can manage their learning activity days"
  on public.learning_activity_days for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

do $$
begin
  alter publication supabase_realtime add table public.community_messages;
exception
  when duplicate_object then null;
end;
$$;
