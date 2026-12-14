-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000f1');
insert into trips (id, name, country_code, start_date, end_date, dates_locked) values
  ('f0000000-0000-0000-0000-000000000001', 'over', 'PT', current_date - 9, current_date - 1, true),
  ('f0000000-0000-0000-0000-000000000002', 'last day', 'PT', current_date - 9, current_date, true);
insert into members (id, trip_id, name, avatar, role) values
  ('f1000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'A', 'fox', 'organizer'),
  ('f1000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000002', 'A', 'fox', 'organizer');
insert into private.member_devices (user_id, trip_id, member_id) values
  ('00000000-0000-0000-0000-0000000000f1', 'f0000000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-0000000000f1', 'f0000000-0000-0000-0000-000000000002', 'f1000000-0000-0000-0000-000000000002');
insert into cities (id, trip_id, added_by, name, lat, lng) values
  ('fc000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000002', 'f1000000-0000-0000-0000-000000000002', 'Porto', 41, -8);

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}', true);
set local role authenticated;

-- Unlocking ---------------------------------------------------------------
select throws_ok($$update trips set dates_locked = false where name = 'over'$$, '23514', 'This trip is over', 'a finished trip stays locked');
select lives_ok($$update trips set dates_locked = false where name = 'last day'$$, 'the last day can still be unlocked');

-- Caps --------------------------------------------------------------------
select lives_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng)
  select 'f0000000-0000-0000-0000-000000000002', 'f1000000-0000-0000-0000-000000000002', 'fc000000-0000-0000-0000-000000000002', 'p' || g, 'see', 'want', 41, -8
  from generate_series(1, 500) g$$, '500 pins fit');
select throws_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng)
  values ('f0000000-0000-0000-0000-000000000002', 'f1000000-0000-0000-0000-000000000002', 'fc000000-0000-0000-0000-000000000002', 'x', 'see', 'want', 41, -8)$$,
  'P0001', 'limit_reached', 'the 501st pin does not');
select throws_ok($$insert into cities (trip_id, added_by, name, lat, lng)
  select 'f0000000-0000-0000-0000-000000000002', 'f1000000-0000-0000-0000-000000000002', 'c' || g, 41, -8 from generate_series(1, 50) g$$,
  'P0001', 'limit_reached', 'at most 50 cities, counted within one insert too');
select throws_ok($$insert into days (trip_id, position) select 'f0000000-0000-0000-0000-000000000002', g from generate_series(1, 101) g$$,
  'P0001', 'limit_reached', 'at most 100 days');
select lives_ok($$select create_trip('T' || g, 'PT', 'EUR', 'A', 'fox', '1111') from generate_series(1, 18) g$$, 'up to 20 trips in all');
select throws_ok($$select create_trip('T', 'PT', 'EUR', 'A', 'fox', '1111')$$, 'P0001', 'limit_reached', 'not a 21st');
select throws_ok($$update trips set name = 'x'$$, '42501', null, 'trip names are not editable');

reset role;
select throws_ok($$insert into members (trip_id, name, avatar) select 'f0000000-0000-0000-0000-000000000002', 'm' || g, 'a' || g from generate_series(1, 50) g$$,
  'P0001', 'limit_reached', 'at most 50 members');

select * from finish();
rollback;
