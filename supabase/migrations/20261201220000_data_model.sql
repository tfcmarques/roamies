-- Data model and RLS. Trips and members are only ever created by definer functions (step 3).

create extension if not exists pgcrypto with schema extensions;

-- Nothing is reachable through the API unless granted below.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- Not exposed by the API. authenticated needs usage only so policies can call the helpers.
create schema private;
grant usage on schema private to authenticated;

create type public.member_role as enum ('roamer', 'organizer');
create type public.pin_type as enum ('want', 'wouldnt_mind', 'personal');
create type public.pin_category as enum ('see', 'eat');
create type public.budget_mode as enum ('private_max', 'organizer_proposes', 'core_plus_extras');
create type public.budget_response as enum ('works_for_me', 'too_high');
create type public.proposal_kind as enum ('add', 'move', 'remove');
create type public.proposal_status as enum ('pending', 'approved', 'declined');

-- 10 characters from a 32-letter alphabet without i, l, o, u: 50 random bits.
create function private.new_trip_code() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('0123456789abcdefghjkmnpqrstvwxyz', (get_byte(r.b, i) & 31) + 1, 1), '')
  from (select extensions.gen_random_bytes(10) as b) r, generate_series(0, 9) i
$$;

-- Tables ------------------------------------------------------------------

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default private.new_trip_code() check (code ~ '^[0-9a-z]{10}$'),
  name text not null check (name = btrim(name) and length(name) between 1 and 80),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  budget_mode public.budget_mode not null default 'private_max',
  -- organizer_proposes: the proposed range. core_plus_extras: proposed_max is the core budget.
  proposed_min numeric(10, 2) check (proposed_min >= 0),
  proposed_max numeric(10, 2) check (proposed_max >= 0),
  joining_locked boolean not null default false,
  start_date date,
  end_date date,
  dates_locked boolean not null default false,
  created_at timestamptz not null default now(),
  check (proposed_min <= proposed_max),
  check (start_date <= end_date),
  check (not dates_locked or (start_date is not null and end_date is not null))
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  name text not null check (name = btrim(name) and length(name) between 1 and 30),
  avatar text not null check (length(avatar) between 1 and 40),
  role public.member_role not null default 'roamer',
  created_at timestamptz not null default now(),
  unique (trip_id, id)
);
create unique index members_name_per_trip on public.members (trip_id, lower(name));

create table private.member_pins (
  member_id uuid primary key references public.members on delete cascade,
  pin_hash text not null,
  failed_attempts int not null default 0,
  locked_until timestamptz
);

-- Which member a browser's anonymous user is, per trip. A member can have many devices.
create table private.member_devices (
  user_id uuid not null references auth.users on delete cascade,
  trip_id uuid not null,
  member_id uuid not null,
  primary key (user_id, trip_id),
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade
);
create index on private.member_devices (trip_id, member_id);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  added_by uuid not null,
  name text not null check (name = btrim(name) and length(name) between 1 and 80),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  unique (trip_id, id),
  foreign key (trip_id, added_by) references public.members (trip_id, id) on delete cascade
);
create unique index cities_name_per_trip on public.cities (trip_id, lower(name));

create table public.pins (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  member_id uuid not null,
  city_id uuid not null,
  name text not null check (name = btrim(name) and length(name) between 1 and 120),
  category public.pin_category not null,
  type public.pin_type not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  price numeric(10, 2) check (price >= 0),
  splurge boolean not null default false,
  note text check (length(note) <= 280),
  created_at timestamptz not null default now(),
  unique (trip_id, id),
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade,
  -- no cascade: a city with pins can't be removed
  foreign key (trip_id, city_id) references public.cities (trip_id, id)
);
create index on public.pins (trip_id, city_id);

create table public.votes (
  trip_id uuid not null,
  pin_id uuid not null,
  member_id uuid not null,
  primary key (pin_id, member_id),
  foreign key (trip_id, pin_id) references public.pins (trip_id, id) on delete cascade,
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade
);
create index on public.votes (trip_id);

create table public.budgets (
  member_id uuid primary key,
  trip_id uuid not null,
  private_max numeric(10, 2) check (private_max >= 0),
  proposal_response public.budget_response,
  revealed boolean not null default false,
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade
);
create index on public.budgets (trip_id);

-- A day's date is trips.start_date plus its rank by position.
create table public.days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  position double precision not null,
  unique (trip_id, id)
);

create table public.day_stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  day_id uuid not null,
  pin_id uuid not null unique,
  position double precision not null,
  foreign key (trip_id, day_id) references public.days (trip_id, id) on delete cascade,
  foreign key (trip_id, pin_id) references public.pins (trip_id, id) on delete cascade
);
create index on public.day_stops (trip_id, day_id);

create table public.plan_proposals (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  member_id uuid not null,
  kind public.proposal_kind not null,
  pin_id uuid not null,
  day_id uuid,
  position double precision,
  note text check (length(note) <= 280),
  status public.proposal_status not null default 'pending',
  decided_by uuid,
  created_at timestamptz not null default now(),
  check ((kind = 'remove') = (day_id is null)),
  check ((day_id is null) = (position is null)),
  check ((status = 'pending') = (decided_by is null)),
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade,
  foreign key (trip_id, pin_id) references public.pins (trip_id, id) on delete cascade,
  foreign key (trip_id, day_id) references public.days (trip_id, id) on delete cascade,
  foreign key (trip_id, decided_by) references public.members (trip_id, id) on delete cascade
);
create index on public.plan_proposals (trip_id);

-- Policy helpers ----------------------------------------------------------

create function private.my_member_id(trip uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select member_id from private.member_devices
  where user_id = (select auth.uid()) and trip_id = trip
$$;

create function private.is_organizer(trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members
    where id = private.my_member_id(trip) and role = 'organizer'
  )
$$;

-- Locking the dates closes planning: pins, votes, cities and proposals become read-only.
create function private.planning_open(trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.trips where id = trip and not dates_locked)
$$;

-- Personal pins can't be voted on or planned.
create function private.is_group_pin(pin uuid, trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.pins where id = pin and trip_id = trip and type <> 'personal'
  )
$$;

-- Triggers ----------------------------------------------------------------

create function private.guard_trip_dates() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.dates_locked and new.dates_locked
    and (new.start_date, new.end_date) is distinct from (old.start_date, old.end_date) then
    raise exception 'Unlock the dates before changing them' using errcode = 'check_violation';
  end if;
  -- an end date in the past could make the cleanup job delete the trip straight away
  if new.dates_locked and not old.dates_locked and new.end_date < current_date then
    raise exception 'Trip dates are in the past' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger guard_trip_dates before update on public.trips
  for each row execute function private.guard_trip_dates();

-- A response only counts for the proposal it answered.
create function private.reset_budget_responses() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.budgets set proposal_response = null where trip_id = new.id;
  return null;
end $$;
create trigger reset_budget_responses after update on public.trips
  for each row when (
    (new.budget_mode, new.proposed_min, new.proposed_max)
    is distinct from (old.budget_mode, old.proposed_min, old.proposed_max)
  )
  execute function private.reset_budget_responses();

create function private.remove_personal_pin_from_plan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.votes where pin_id = new.id;
  delete from public.day_stops where pin_id = new.id;
  delete from public.plan_proposals where pin_id = new.id and status = 'pending';
  return null;
end $$;
create trigger remove_personal_pin_from_plan after update on public.pins
  for each row when (new.type = 'personal' and old.type <> 'personal')
  execute function private.remove_personal_pin_from_plan();

revoke execute on all functions in schema private from public;
grant execute on function
  private.my_member_id(uuid), private.is_organizer(uuid),
  private.planning_open(uuid), private.is_group_pin(uuid, uuid)
  to authenticated;

-- Row level security ------------------------------------------------------

alter table private.member_pins enable row level security;
alter table private.member_devices enable row level security;
alter table public.trips enable row level security;
alter table public.members enable row level security;
alter table public.cities enable row level security;
alter table public.pins enable row level security;
alter table public.votes enable row level security;
alter table public.budgets enable row level security;
alter table public.days enable row level security;
alter table public.day_stops enable row level security;
alter table public.plan_proposals enable row level security;

-- Column grants keep ids, owners, roles, trip codes and proposal status out of clients' hands.
grant select on
  public.trips, public.members, public.cities, public.pins, public.votes,
  public.budgets, public.days, public.day_stops, public.plan_proposals
  to authenticated;

-- trips
create policy "members read" on public.trips for select to authenticated
  using (private.my_member_id(id) is not null);
grant update (name, country_code, budget_mode, proposed_min, proposed_max,
  joining_locked, start_date, end_date, dates_locked) on public.trips to authenticated;
create policy "organizers update" on public.trips for update to authenticated
  using (private.is_organizer(id));

-- members
create policy "members read" on public.members for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant update (name, avatar) on public.members to authenticated;
create policy "update own profile" on public.members for update to authenticated
  using (id = private.my_member_id(trip_id));

-- cities
create policy "members read" on public.cities for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, added_by, name, lat, lng), delete on public.cities to authenticated;
create policy "members add" on public.cities for insert to authenticated
  with check (added_by = private.my_member_id(trip_id) and private.planning_open(trip_id));
create policy "adder or organizer removes" on public.cities for delete to authenticated
  using (
    (added_by = private.my_member_id(trip_id) or private.is_organizer(trip_id))
    and private.planning_open(trip_id)
  );

-- pins: owner only, organizers included
create policy "members read" on public.pins for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, member_id, city_id, name, category, type, lat, lng, price, splurge, note),
  update (city_id, name, category, type, lat, lng, price, splurge, note),
  delete on public.pins to authenticated;
create policy "add own" on public.pins for insert to authenticated
  with check (member_id = private.my_member_id(trip_id) and private.planning_open(trip_id));
create policy "edit own" on public.pins for update to authenticated
  using (member_id = private.my_member_id(trip_id) and private.planning_open(trip_id));
create policy "remove own" on public.pins for delete to authenticated
  using (member_id = private.my_member_id(trip_id) and private.planning_open(trip_id));

-- votes
create policy "members read" on public.votes for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, pin_id, member_id), delete on public.votes to authenticated;
create policy "vote" on public.votes for insert to authenticated
  with check (
    member_id = private.my_member_id(trip_id)
    and private.planning_open(trip_id)
    and private.is_group_pin(pin_id, trip_id)
  );
create policy "unvote" on public.votes for delete to authenticated
  using (member_id = private.my_member_id(trip_id) and private.planning_open(trip_id));

-- budgets: only ever your own row. Group status and revealed numbers come from functions (step 6).
create policy "read own" on public.budgets for select to authenticated
  using (member_id = private.my_member_id(trip_id));
grant insert (member_id, trip_id, private_max, proposal_response, revealed),
  update (private_max, proposal_response, revealed) on public.budgets to authenticated;
create policy "add own" on public.budgets for insert to authenticated
  with check (member_id = private.my_member_id(trip_id));
create policy "edit own" on public.budgets for update to authenticated
  using (member_id = private.my_member_id(trip_id));

-- days: organizers, also after the dates are locked
create policy "members read" on public.days for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, position), update (position), delete on public.days to authenticated;
create policy "organizers add" on public.days for insert to authenticated
  with check (private.is_organizer(trip_id));
create policy "organizers edit" on public.days for update to authenticated
  using (private.is_organizer(trip_id));
create policy "organizers remove" on public.days for delete to authenticated
  using (private.is_organizer(trip_id));

-- day_stops
create policy "members read" on public.day_stops for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, day_id, pin_id, position), update (day_id, position), delete
  on public.day_stops to authenticated;
create policy "organizers add" on public.day_stops for insert to authenticated
  with check (private.is_organizer(trip_id) and private.is_group_pin(pin_id, trip_id));
create policy "organizers edit" on public.day_stops for update to authenticated
  using (private.is_organizer(trip_id));
create policy "organizers remove" on public.day_stops for delete to authenticated
  using (private.is_organizer(trip_id));

-- plan_proposals: decided only through a function (step 7)
create policy "members read" on public.plan_proposals for select to authenticated
  using (private.my_member_id(trip_id) is not null);
grant insert (trip_id, member_id, kind, pin_id, day_id, position, note), delete
  on public.plan_proposals to authenticated;
create policy "propose" on public.plan_proposals for insert to authenticated
  with check (
    member_id = private.my_member_id(trip_id)
    and private.planning_open(trip_id)
    and private.is_group_pin(pin_id, trip_id)
  );
create policy "withdraw own pending" on public.plan_proposals for delete to authenticated
  using (
    member_id = private.my_member_id(trip_id)
    and status = 'pending'
    and private.planning_open(trip_id)
  );

-- Realtime: everything the group sees. Never budgets.
alter publication supabase_realtime add table
  public.trips, public.members, public.cities, public.pins, public.votes,
  public.days, public.day_stops, public.plan_proposals;
