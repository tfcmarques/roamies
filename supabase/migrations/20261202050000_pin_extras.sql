-- What the pin's owner's browser found on Wikimedia. Only names and text: the app builds the URLs,
-- so nobody can point friends' browsers at another site.
alter table public.pins
  add column wiki_checked boolean not null default false,
  add column wiki_title text check (length(wiki_title) <= 200),
  add column wiki_about text check (length(wiki_about) <= 600),
  add column wiki_file text check (length(wiki_file) <= 250),
  add column wiki_credit text check (length(wiki_credit) <= 200),
  -- kept by a trigger; its change is also the live signal that photos changed
  add column photo_count int not null default 0;
grant update (wiki_checked, wiki_title, wiki_about, wiki_file, wiki_credit) on public.pins to authenticated;

create function private.owns_pin(pin uuid, trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.pins
    where id = pin and trip_id = trip and member_id = private.my_member_id(trip)
  )
$$;
revoke execute on function private.owns_pin(uuid, uuid) from public;
grant execute on function private.owns_pin(uuid, uuid) to authenticated;

-- Photos live here rather than in Storage, whose files the nightly cleanup couldn't delete without
-- a secret key. Base64 JPEG, shrunk by the browser. Not in Realtime: too big to broadcast.
create table public.pin_photos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  pin_id uuid not null,
  data text not null check (length(data) <= 400000 and data ~ '^/9j/[A-Za-z0-9+/]+={0,2}$'),
  created_at timestamptz not null default now(),
  foreign key (trip_id, pin_id) references public.pins (trip_id, id) on delete cascade
);
create index on public.pin_photos (trip_id, pin_id);

create function private.count_photos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    -- the row lock makes parallel uploads take turns
    update public.pins set photo_count = photo_count + 1 where id = new.pin_id and photo_count < 3;
    if not found then
      raise exception 'limit_reached';
    end if;
  else
    update public.pins set photo_count = photo_count - 1 where id = old.pin_id;
  end if;
  return null;
end $$;
revoke execute on function private.count_photos() from public;
create trigger count_photos after insert or delete on public.pin_photos
  for each row execute function private.count_photos();
create trigger cap_rows before insert on public.pin_photos
  for each row execute function private.cap_rows_per_trip(100);

alter table public.pin_photos enable row level security;
grant select, insert (trip_id, pin_id, data), delete on public.pin_photos to authenticated;
create policy "members read" on public.pin_photos for select to authenticated
  using (private.my_member_id(trip_id) is not null);
create policy "pin owner adds" on public.pin_photos for insert to authenticated
  with check (private.owns_pin(pin_id, trip_id) and private.planning_open(trip_id));
-- also once the dates are locked: you can always take your own photo down
create policy "pin owner removes" on public.pin_photos for delete to authenticated
  using (private.owns_pin(pin_id, trip_id));

-- Friends' comments. They stay open once the dates are locked.
create table public.pin_comments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  pin_id uuid not null,
  member_id uuid not null,
  body text not null check (body = btrim(body) and length(body) between 1 and 280),
  created_at timestamptz not null default now(),
  foreign key (trip_id, pin_id) references public.pins (trip_id, id) on delete cascade,
  foreign key (trip_id, member_id) references public.members (trip_id, id) on delete cascade
);
create index on public.pin_comments (trip_id, pin_id);
create trigger cap_rows before insert on public.pin_comments
  for each row execute function private.cap_rows_per_trip(2000);

alter table public.pin_comments enable row level security;
grant select, insert (trip_id, pin_id, member_id, body), delete on public.pin_comments to authenticated;
create policy "members read" on public.pin_comments for select to authenticated
  using (private.my_member_id(trip_id) is not null);
create policy "comment as yourself" on public.pin_comments for insert to authenticated
  with check (member_id = private.my_member_id(trip_id));
create policy "remove own" on public.pin_comments for delete to authenticated
  using (member_id = private.my_member_id(trip_id));

alter publication supabase_realtime add table public.pin_comments;
