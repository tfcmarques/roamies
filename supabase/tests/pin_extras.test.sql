-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create function pg_temp.login(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- Trip A: Ana organizes, Ben owns the pin. Zoe is in trip B.
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000c1');
insert into trips (id, name, country_code) values
  ('a0000000-0000-0000-0000-000000000000', 'A', 'PT'), ('b0000000-0000-0000-0000-000000000000', 'B', 'PT');
insert into members (id, trip_id, name, avatar, role) values
  ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ana', 'fox', 'organizer'),
  ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ben', 'cat', 'roamer'),
  ('b1000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'Zoe', 'owl', 'organizer');
insert into private.member_devices (user_id, trip_id, member_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000b1', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000c1', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000');
insert into cities (id, trip_id, added_by, name, lat, lng) values
  ('ac000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'Porto', 41, -8);
insert into pins (id, trip_id, member_id, city_id, name, category, type, lat, lng) values
  ('a9000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'Lello', 'see', 'want', 41, -8);

select is((select count(*)::int from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'pin_photos'), 0, 'photos are not broadcast');

-- Owner -------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select lives_ok($$insert into pin_photos (trip_id, pin_id, data) select 'a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/AAAA' from generate_series(1, 3)$$, 'owner adds 3 photos');
select is((select photo_count from pins), 3, 'they are counted');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/AAAA')$$, 'P0001', 'limit_reached', 'not a fourth');
select throws_ok($$update pins set photo_count = 0$$, '42501', null, 'the count is not editable');
select lives_ok($$delete from pin_photos where id = (select id from pin_photos limit 1)$$, 'owner removes one');
select is((select photo_count from pins), 2, 'and the count follows');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'PHN2Zz48L3N2Zz4=')$$, '23514', null, 'only JPEGs');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/"><script>')$$, '23514', null, 'only base64');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/' || repeat('A', 400000))$$, '23514', null, 'not too big');
select lives_ok($$update pins set wiki_checked = true, wiki_title = 'Livraria Lello'$$, 'owner saves what was found');
select throws_ok($$update pins set wiki_about = repeat('x', 601)$$, '23514', null, 'descriptions are short');

-- Others ------------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from pin_photos), 2, 'members see photos');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/AAAA')$$, '42501', null, 'organizers cannot add to others'' pins');
select is_empty($$delete from pin_photos returning 1$$, 'nor remove');
select is_empty($$update pins set wiki_title = 'x' returning 1$$, 'nor change what was found');
select lives_ok($$insert into pin_comments (trip_id, pin_id, member_id, body) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000000', 'Go early')$$, 'members comment on any pin');
select throws_ok($$insert into pin_comments (trip_id, pin_id, member_id, body) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000000', 'Fake')$$, '42501', null, 'not as someone else');
select throws_ok($$insert into pin_comments (trip_id, pin_id, member_id, body) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000000', '  ')$$, '23514', null, 'not empty');
select throws_ok($$update pin_comments set body = 'x'$$, '42501', null, 'comments are not editable');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::int from pin_comments), 1, 'others read comments');
select is_empty($$delete from pin_comments returning 1$$, 'the pin''s owner cannot remove others'' comments');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000c1');
select is_empty('select 1 from pin_photos', 'outsiders see no photos');
select is_empty('select 1 from pin_comments', 'outsiders see no comments');
select throws_ok($$insert into pin_comments (trip_id, pin_id, member_id, body) values ('b0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000000', 'x')$$, '23503', null, 'cannot comment on another trip''s pin');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('b0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/AAAA')$$, '42501', null, 'cannot add photos to another trip''s pin');

-- Locked ------------------------------------------------------------------
reset role;
update trips set start_date = current_date, end_date = current_date, dates_locked = true where id = 'a0000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$insert into pin_photos (trip_id, pin_id, data) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', '/9j/AAAA')$$, '42501', null, 'no new photos once locked');
select isnt_empty($$delete from pin_photos where id = (select id from pin_photos limit 1) returning 1$$, 'but you can take yours down');
select lives_ok($$insert into pin_comments (trip_id, pin_id, member_id, body) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000000', 'Still open')$$, 'comments stay open');
select isnt_empty($$delete from pin_comments where body = 'Still open' returning 1$$, 'authors remove their own');

-- Cleanup -----------------------------------------------------------------
reset role;
select lives_ok($$delete from trips where id = 'a0000000-0000-0000-0000-000000000000'$$, 'the trip goes');
select is((select count(*)::int from pin_photos where trip_id = 'a0000000-0000-0000-0000-000000000000') + (select count(*)::int from pin_comments where trip_id = 'a0000000-0000-0000-0000-000000000000'), 0, 'with its photos and comments');

select * from finish();
rollback;
