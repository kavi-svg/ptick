create table if not exists public.learning_activity_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  sessions integer not null default 1,
  created_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);

alter table public.learning_activity_days
  add column if not exists sessions integer not null default 1;

alter table public.learning_activity_days enable row level security;

drop policy if exists "Users can manage their learning activity days"
  on public.learning_activity_days;
create policy "Users can manage their learning activity days"
  on public.learning_activity_days for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on table public.learning_activity_days
  to authenticated;

create or replace function public.record_learning_activity(p_activity_date date)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in is required to record learning activity';
  end if;

  insert into public.learning_activity_days as activity_day
    (user_id, activity_date, sessions)
  values (auth.uid(), p_activity_date, 1)
  on conflict (user_id, activity_date)
  do update set sessions = activity_day.sessions + 1;
end;
$$;

revoke all on function public.record_learning_activity(date) from public;
grant execute on function public.record_learning_activity(date) to authenticated;

notify pgrst, 'reload schema';
