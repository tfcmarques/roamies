-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create function pg_temp.login(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- Trip A: Ana (organizer) and Ben (roamer, two devices). Trip B: Zoe (organizer). Olaf belongs nowhere.
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000b2'), ('00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000d1');
insert into trips (id, name, country_code) values
  ('a0000000-0000-0000-0000-000000000000', 'Japan', 'JP'),
  ('b0000000-0000-0000-0000-000000000000', 'Italy', 'IT');
insert into members (id, trip_id, name, avatar, role) values
  ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ana', 'fox', 'organizer'),
  ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ben', 'cat', 'roamer'),
  ('b1000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'Zoe', 'owl', 'organizer');
insert into private.member_devices (user_id, trip_id, member_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000b1', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000b2', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000c1', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000');
insert into private.member_pins (member_id, pin_hash) values ('a1000000-0000-0000-0000-000000000000', 'x');
insert into cities (id, trip_id, added_by, name, lat, lng) values
  ('ac000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'Tokyo', 35, 139),
  ('bc000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000', 'Rome', 41, 12);
insert into pins (id, trip_id, member_id, city_id, name, category, type, lat, lng) values
  ('a9000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'Ana want', 'see', 'want', 35, 139),
  ('a9000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'Ben want', 'eat', 'want', 35, 139),
  ('a9000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'Ana solo', 'see', 'personal', 35, 139),
  ('b9000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000', 'bc000000-0000-0000-0000-000000000000', 'Zoe want', 'see', 'want', 41, 12);
insert into budgets (member_id, trip_id, private_max, proposal_response, revealed) values
  ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 2500, 'works_for_me', true),
  ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1000, 'too_high', false);
insert into days (id, trip_id, position) values
  ('ad000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1),
  ('bd000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 1);

-- Structure ---------------------------------------------------------------
select is((select count(*)::int from pg_class where relnamespace in ('public'::regnamespace, 'private'::regnamespace)
  and relkind = 'r' and not relrowsecurity), 0, 'every table has RLS on');
select is((select count(*)::int from information_schema.role_table_grants
  where table_schema in ('public', 'private') and grantee = 'anon'), 0, 'anon has no table grants');
select is((select count(*)::int from information_schema.role_table_grants
  where table_schema = 'private' and grantee = 'authenticated'), 0, 'private tables have no grants');
select is((select count(*)::int from pg_publication_tables
  where pubname = 'supabase_realtime' and tablename = 'budgets'), 0, 'budgets are not in Realtime');
select ok((select bool_and(private.new_trip_code() ~ '^[0-9a-z]{10}$') from generate_series(1, 200)), 'trip codes are 10 characters');
select is((select count(distinct private.new_trip_code())::int from generate_series(1, 200)), 200, 'trip codes differ');

-- Outsider ----------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is_empty('select 1 from trips', 'outsider sees no trips');
select is_empty('select 1 from members', 'outsider sees no members');
select is_empty('select 1 from pins', 'outsider sees no pins');
select is_empty('select 1 from budgets', 'outsider sees no budgets');
select throws_ok($$insert into trips (name, country_code) values ('X', 'PT')$$, '42501', null, 'nobody inserts trips directly');
select throws_ok($$insert into members (trip_id, name, avatar) values ('a0000000-0000-0000-0000-000000000000', 'X', 'x')$$, '42501', null, 'nobody inserts members directly');
select throws_ok('select * from private.member_pins', '42501', null, 'PIN hashes are unreadable');
select throws_ok('select * from private.member_devices', '42501', null, 'devices are unreadable');
select throws_ok('select private.new_trip_code()', '42501', null, 'private functions are not callable');

-- Other trip's organizer --------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000c1');
select results_eq('select name from trips', array['Italy'], 'Zoe sees only her trip');
select results_eq('select name from pins', array['Zoe want'], 'Zoe sees only her trip''s pins');
select is_empty($$update trips set joining_locked = true where id = 'a0000000-0000-0000-0000-000000000000' returning 1$$, 'cannot edit another trip');
select throws_ok($$insert into votes (trip_id, pin_id, member_id) values ('b0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000000')$$, '42501', null, 'cannot vote on another trip''s pin');
select throws_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('b0000000-0000-0000-0000-000000000000', 'bd000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 1)$$, '42501', null, 'cannot plan another trip''s pin');
select throws_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('b0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'b9000000-0000-0000-0000-000000000001', 1)$$, '23503', null, 'cannot use another trip''s day');
select throws_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng) values ('b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'X', 'see', 'want', 0, 0)$$, '23503', null, 'cannot use another trip''s city');

-- Roamer ------------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::int from pins), 3, 'Ben sees all pins in the trip, personal included');
select results_eq('select private_max from budgets', array[1000::numeric], 'Ben reads only his own budget, even when another is revealed');
select is_empty($$update budgets set private_max = 1 where member_id = 'a1000000-0000-0000-0000-000000000000' returning 1$$, 'cannot edit another budget');
select throws_ok($$insert into budgets (member_id, trip_id, private_max) values ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1)$$, '42501', null, 'cannot insert a budget for someone else');
select lives_ok($$update budgets set private_max = 1100 where member_id = 'a2000000-0000-0000-0000-000000000000'$$, 'edits own budget');
select is_empty($$update trips set joining_locked = true returning 1$$, 'cannot change trip settings');
select throws_ok($$update trips set code = 'aaaaaaaaaa'$$, '42501', null, 'trip code is not editable');
select throws_ok($$update members set role = 'organizer' where id = 'a2000000-0000-0000-0000-000000000000'$$, '42501', null, 'cannot promote self');
select is_empty($$update members set name = 'Hax' where id = 'a1000000-0000-0000-0000-000000000000' returning 1$$, 'cannot rename others');
select isnt_empty($$update members set avatar = 'dog' where id = 'a2000000-0000-0000-0000-000000000000' returning 1$$, 'edits own avatar');
select throws_ok($$update members set name = 'ANA' where id = 'a2000000-0000-0000-0000-000000000000'$$, '23505', null, 'names are unique per trip');
select is_empty($$update pins set name = 'x' where id = 'a9000000-0000-0000-0000-000000000001' returning 1$$, 'cannot edit another pin');
select is_empty($$delete from pins where id = 'a9000000-0000-0000-0000-000000000001' returning 1$$, 'cannot delete another pin');
select isnt_empty($$update pins set price = 12.5 where id = 'a9000000-0000-0000-0000-000000000002' returning 1$$, 'edits own pin');
select throws_ok($$update pins set member_id = 'a1000000-0000-0000-0000-000000000000' where id = 'a9000000-0000-0000-0000-000000000002'$$, '42501', null, 'cannot hand a pin to someone else');
select throws_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng) values ('a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'X', 'see', 'want', 0, 0)$$, '42501', null, 'cannot pin as someone else');
select lives_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng) values ('a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'Ben new', 'see', 'want', 0, 0)$$, 'adds own pin');
select lives_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000000')$$, 'votes on a group pin');
select throws_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000000')$$, '42501', null, 'cannot vote as someone else');
select throws_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000003', 'a2000000-0000-0000-0000-000000000000')$$, '42501', null, 'cannot vote on a personal pin');
select throws_ok($$insert into days (trip_id, position) values ('a0000000-0000-0000-0000-000000000000', 2)$$, '42501', null, 'cannot add days');
select throws_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000002', 1)$$, '42501', null, 'cannot add stops');
select is_empty($$delete from days returning 1$$, 'cannot remove days');
select lives_ok($$insert into plan_proposals (trip_id, member_id, kind, pin_id, day_id, position) values ('a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'add', 'a9000000-0000-0000-0000-000000000001', 'ad000000-0000-0000-0000-000000000000', 1)$$, 'proposes a change');
select throws_ok($$update plan_proposals set status = 'approved'$$, '42501', null, 'cannot approve directly');
select throws_ok($$insert into plan_proposals (trip_id, member_id, kind, pin_id, status) values ('a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'remove', 'a9000000-0000-0000-0000-000000000001', 'approved')$$, '42501', null, 'cannot insert an approved proposal');
select is_empty($$delete from cities returning 1$$, 'cannot remove a city someone else added');

reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b2');
select results_eq('select private_max from budgets', array[1100::numeric], 'second device is the same member');

-- Organizer ---------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select results_eq('select private_max from budgets', array[2500::numeric], 'organizer cannot read others'' budgets');
select is_empty($$update pins set name = 'x' where id = 'a9000000-0000-0000-0000-000000000002' returning 1$$, 'organizer cannot edit others'' pins');
select is_empty($$delete from pins where id = 'a9000000-0000-0000-0000-000000000002' returning 1$$, 'organizer cannot delete others'' pins');
select is_empty($$delete from votes where member_id = 'a2000000-0000-0000-0000-000000000000' returning 1$$, 'organizer cannot remove others'' votes');
select is((select count(*)::int from votes), 1, 'but sees who voted');
select is_empty($$delete from plan_proposals returning 1$$, 'organizer cannot withdraw others'' proposals');
select lives_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 1)$$, 'organizer plans a stop');
select throws_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000003', 2)$$, '42501', null, 'personal pins stay out of the plan');
select throws_ok($$delete from cities where id = 'ac000000-0000-0000-0000-000000000000'$$, '23503', null, 'a city with pins stays');
select lives_ok($$update trips set proposed_max = 1500, budget_mode = 'organizer_proposes'$$, 'organizer proposes a budget');
reset role;
select is((select count(*)::int from budgets where proposal_response is not null and trip_id = 'a0000000-0000-0000-0000-000000000000'), 0, 'a new proposal clears everyone''s response');
select is((select private_max from budgets where member_id = 'a2000000-0000-0000-0000-000000000000'), 1100::numeric, 'but keeps their private max');

-- Pin turned personal -----------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$update pins set type = 'personal' where id = 'a9000000-0000-0000-0000-000000000001'$$, 'owner makes a pin personal');
select is_empty($$select 1 from votes$$, 'its votes are gone');
select is_empty($$select 1 from day_stops$$, 'its stop is gone');
select is_empty($$select 1 from plan_proposals$$, 'its pending proposals are gone');

-- Locked dates ------------------------------------------------------------
select throws_ok($$update trips set dates_locked = true$$, '23514', null, 'cannot lock without dates');
select throws_ok($$update trips set start_date = current_date - 30, end_date = current_date - 20, dates_locked = true$$, '23514', null, 'cannot lock past dates');
select lives_ok($$update trips set start_date = current_date + 5, end_date = current_date + 9, dates_locked = true$$, 'organizer locks dates');
select throws_ok($$update trips set end_date = end_date + 1$$, '23514', null, 'locked dates cannot change');
select throws_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000000')$$, '42501', null, 'no voting once locked');
select is_empty($$update pins set name = 'x' returning 1$$, 'no pin edits once locked');
select throws_ok($$insert into pins (trip_id, member_id, city_id, name, category, type, lat, lng) values ('a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'X', 'see', 'want', 0, 0)$$, '42501', null, 'no new pins once locked');
select is_empty($$delete from pins returning 1$$, 'no pin removal once locked');
select throws_ok($$insert into plan_proposals (trip_id, member_id, kind, pin_id) values ('a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'remove', 'a9000000-0000-0000-0000-000000000002')$$, '42501', null, 'no proposals once locked');
select throws_ok($$insert into cities (trip_id, added_by, name, lat, lng) values ('a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'Osaka', 34, 135)$$, '42501', null, 'no new cities once locked');
select lives_ok($$insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000002', 1)$$, 'organizer still edits days');
select lives_ok($$update trips set dates_locked = false$$, 'organizer unlocks');
select lives_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000000')$$, 'voting reopens');
select throws_ok($$insert into votes (trip_id, pin_id, member_id) values ('a0000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000000')$$, '23505', null, 'one vote per person per pin');
select lives_ok($$update trips set dates_locked = true$$, 'lock again');
select is_empty($$delete from votes returning 1$$, 'no taking votes back once locked');
select lives_ok($$update trips set dates_locked = false$$, 'unlock again');
select isnt_empty($$delete from votes returning 1$$, 'takes own vote back');

-- Cleanup -----------------------------------------------------------------
reset role;
select lives_ok($$delete from trips where id = 'a0000000-0000-0000-0000-000000000000'$$, 'deleting a trip cascades cleanly');
select is((select count(*)::int from members where trip_id = 'a0000000-0000-0000-0000-000000000000') + (select count(*)::int from pins where trip_id = 'a0000000-0000-0000-0000-000000000000') + (select count(*)::int from budgets where trip_id = 'a0000000-0000-0000-0000-000000000000'), 0, 'nothing of trip A is left');
select is((select count(*)::int from private.member_pins where member_id = 'a1000000-0000-0000-0000-000000000000') + (select count(*)::int from private.member_devices where trip_id = 'a0000000-0000-0000-0000-000000000000'), 0, 'secrets go with the trip');

select * from finish();
rollback;
