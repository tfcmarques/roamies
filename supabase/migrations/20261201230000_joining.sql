-- Create, join, rejoin, PIN reset and promote. The only ways to become or change a member.

-- True while pin_hash holds a one-time code from an organizer instead of the member's own PIN.
alter table private.member_pins add column is_reset_code boolean not null default false;

create function private.hash_pin(pin text) returns text
language plpgsql volatile set search_path = '' as $$
begin
  if pin is null or pin !~ '^[0-9]{4}$' then
    raise exception 'invalid_pin' using errcode = 'check_violation';
  end if;
  return extensions.crypt(pin, extensions.gen_salt('bf', 10));
end $$;

-- Adds a member and makes the calling browser one of their devices.
create function private.add_member(
  trip uuid, member_name text, member_avatar text, pin text, member_role public.member_role
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
begin
  insert into public.members (trip_id, name, avatar, role)
    values (trip, btrim(member_name), member_avatar, member_role)
    returning id into new_id;
  insert into private.member_pins (member_id, pin_hash) values (new_id, private.hash_pin(pin));
  insert into private.member_devices (user_id, trip_id, member_id) values (auth.uid(), trip, new_id);
  return new_id;
end $$;

create function public.create_trip(
  trip_name text, country text, trip_currency text,
  member_name text, member_avatar text, pin text,
  starts date default null, ends date default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  trip public.trips;
begin
  insert into public.trips (name, country_code, currency, start_date, end_date)
    values (btrim(trip_name), country, trip_currency, starts, ends)
    returning * into trip;
  perform private.add_member(trip.id, member_name, member_avatar, pin, 'organizer');
  return trip.code;
end $$;

-- What the invite link shows before someone is a member. Null for cleared and unknown codes alike.
create function public.trip_preview(trip_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', t.id,
    'name', t.name,
    'joining_locked', t.joining_locked,
    'me', private.my_member_id(t.id),
    'members', (
      select coalesce(jsonb_agg(
        jsonb_build_object('id', m.id, 'name', m.name, 'avatar', m.avatar) order by m.created_at, m.id
      ), '[]')
      from public.members m where m.trip_id = t.id
    )
  )
  from public.trips t where t.code = trip_code
$$;

create function public.join_trip(trip_code text, member_name text, member_avatar text, pin text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  trip public.trips;
  existing uuid;
begin
  -- share lock: an organizer locking the trip at the same moment wins or waits
  select * into trip from public.trips where code = trip_code for share;
  if not found then
    raise exception 'trip_not_found';
  end if;
  existing := private.my_member_id(trip.id);
  if existing is not null then
    return existing;
  end if;
  if trip.joining_locked then
    raise exception 'joining_locked';
  end if;
  return private.add_member(trip.id, member_name, member_avatar, pin, 'roamer');
end $$;

-- Returns a status instead of raising on a wrong PIN: an error would roll back the attempt counter.
-- The trip code is required because member ids alone are not secret (Realtime deletes expose them).
create function public.rejoin_trip(trip_code text, member uuid, secret text, new_pin text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  trip uuid;
  stored private.member_pins;
  fails int;
  wait_until timestamptz;
begin
  select m.trip_id into trip
    from public.members m join public.trips t on t.id = m.trip_id
    where m.id = member and t.code = trip_code;
  if not found then
    return jsonb_build_object('status', 'wrong');
  end if;
  -- row lock: parallel guesses queue up instead of sharing one attempt
  select * into stored from private.member_pins where member_id = member for update;

  if stored.locked_until > now() then
    return jsonb_build_object('status', 'wait', 'until', stored.locked_until);
  end if;

  if extensions.crypt(coalesce(secret, ''), stored.pin_hash) <> stored.pin_hash then
    fails := stored.failed_attempts + 1;
    if fails >= 5 then
      wait_until := now() + least(interval '15 minutes' * power(2, least(fails - 5, 10)), interval '24 hours');
    end if;
    update private.member_pins set failed_attempts = fails, locked_until = wait_until
      where member_id = member;
    return jsonb_build_object('status', case when wait_until is null then 'wrong' else 'wait' end, 'until', wait_until);
  end if;

  if stored.is_reset_code then
    if new_pin is null then
      return jsonb_build_object('status', 'new_pin_required');
    end if;
    update private.member_pins set pin_hash = private.hash_pin(new_pin), is_reset_code = false
      where member_id = member;
  end if;

  update private.member_pins set failed_attempts = 0, locked_until = null where member_id = member;
  insert into private.member_devices (user_id, trip_id, member_id) values (auth.uid(), trip, member)
    on conflict (user_id, trip_id) do update set member_id = excluded.member_id;
  return jsonb_build_object('status', 'ok');
end $$;

-- Erases the budget and signs the member out everywhere, so whoever resets a PIN can't use it to
-- read that member's budget.
create function public.reset_pin(member uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  trip uuid;
  code text := substr(private.new_trip_code(), 1, 8);
begin
  select trip_id into trip from public.members where id = member;
  if trip is null or not private.is_organizer(trip) then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;
  -- signing yourself out before noting the code could leave a trip without an organizer
  if member = private.my_member_id(trip) then
    raise exception 'own_pin' using errcode = 'insufficient_privilege';
  end if;
  update private.member_pins
    set pin_hash = extensions.crypt(code, extensions.gen_salt('bf', 10)),
        is_reset_code = true, failed_attempts = 0, locked_until = null
    where member_id = member;
  delete from private.member_devices where member_id = member;
  delete from public.budgets where member_id = member;
  return code;
end $$;

create function public.promote_member(member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  trip uuid;
begin
  select trip_id into trip from public.members where id = member;
  if trip is null or not private.is_organizer(trip) then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;
  update public.members set role = 'organizer' where id = member;
end $$;

revoke execute on function
  private.hash_pin(text),
  private.add_member(uuid, text, text, text, public.member_role),
  public.create_trip(text, text, text, text, text, text, date, date),
  public.trip_preview(text),
  public.join_trip(text, text, text, text),
  public.rejoin_trip(text, uuid, text, text),
  public.reset_pin(uuid),
  public.promote_member(uuid)
  from public, anon;
grant execute on function
  public.create_trip(text, text, text, text, text, text, date, date),
  public.trip_preview(text),
  public.join_trip(text, text, text, text),
  public.rejoin_trip(text, uuid, text, text),
  public.reset_pin(uuid),
  public.promote_member(uuid)
  to authenticated;
