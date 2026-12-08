-- A finished trip stays locked: unlocking it would keep it out of the cleanup for good.
create or replace function private.guard_trip_dates() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.dates_locked and new.dates_locked
    and (new.start_date, new.end_date) is distinct from (old.start_date, old.end_date) then
    raise exception 'Unlock the dates before changing them' using errcode = 'check_violation';
  end if;
  if old.dates_locked and not new.dates_locked and old.end_date < current_date then
    raise exception 'This trip is over' using errcode = 'check_violation';
  end if;
  -- an end date in the past could make the cleanup job delete the trip straight away
  if new.dates_locked and not old.dates_locked and new.end_date < current_date then
    raise exception 'Trip dates are in the past' using errcode = 'check_violation';
  end if;
  return new;
end $$;

-- Caps, so one visitor can't fill the free database. All well under the API's 1000-row limit.
create function private.cap_rows_per_trip() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  total int;
begin
  execute format('select count(*) from %I.%I where trip_id = $1', tg_table_schema, tg_table_name)
    into total using new.trip_id;
  if total >= tg_argv[0]::int then
    raise exception 'limit_reached';
  end if;
  return new;
end $$;
revoke execute on function private.cap_rows_per_trip() from public;

create trigger cap_rows before insert on public.members
  for each row execute function private.cap_rows_per_trip(50);
create trigger cap_rows before insert on public.cities
  for each row execute function private.cap_rows_per_trip(50);
create trigger cap_rows before insert on public.pins
  for each row execute function private.cap_rows_per_trip(500);
create trigger cap_rows before insert on public.days
  for each row execute function private.cap_rows_per_trip(100);
create trigger cap_rows before insert on public.plan_proposals
  for each row execute function private.cap_rows_per_trip(500);

create or replace function public.create_trip(
  trip_name text, country text, trip_currency text,
  member_name text, member_avatar text, pin text,
  starts date default null, ends date default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  trip public.trips;
begin
  if (select count(*) from private.member_devices where user_id = auth.uid()) >= 20 then
    raise exception 'limit_reached';
  end if;
  insert into public.trips (name, country_code, currency, start_date, end_date)
    values (btrim(trip_name), country, trip_currency, starts, ends)
    returning * into trip;
  perform private.add_member(trip.id, member_name, member_avatar, pin, 'organizer');
  return trip.code;
end $$;

-- Never used by the app
alter table public.plan_proposals drop column note;
revoke update (name, country_code) on public.trips from authenticated;
