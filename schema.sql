create table boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  color text not null default 'blue',
  starred boolean not null default false,
  last_opened timestamptz,
  created_at timestamptz default now()
);
create table lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  board_id uuid not null references boards on delete cascade,
  title text not null,
  created_at timestamptz default now()
);
create table cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  list_id uuid not null references lists on delete cascade,
  title text not null,
  description text not null default '',
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  position double precision not null
);

alter table boards enable row level security;
alter table lists enable row level security;
alter table cards enable row level security;

create policy own_boards on boards for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_lists on lists for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists
    (select 1 from boards b where b.id = board_id and b.user_id = auth.uid()));
create policy own_cards on cards for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists
    (select 1 from lists l where l.id = list_id and l.user_id = auth.uid()));

grant select, insert, update, delete on boards, lists, cards to authenticated;

notify pgrst, 'reload schema';