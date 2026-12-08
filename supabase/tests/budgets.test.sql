-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create function pg_temp.login(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- Ana organizes, Ben and Cy roam, Olaf (d1) is a stranger.
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000d1');
insert into trips (id, name, country_code, budgets_on) values ('a0000000-0000-0000-0000-000000000000', 'Japan', 'JP', true);
insert into members (id, trip_id, name, avatar, role) values
  ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ana', 'fox', 'organizer'),
  ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Ben', 'cat', 'roamer'),
  ('a3000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Cy', 'owl', 'roamer');
insert into private.member_devices (user_id, trip_id, member_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000b1', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000'),
  ('00000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-000000000000', 'a3000000-0000-0000-0000-000000000000');
insert into cities (id, trip_id, added_by, name, lat, lng) values
  ('ac000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'Tokyo', 35, 139);
insert into pins (id, trip_id, member_id, city_id, name, category, type, lat, lng, price, splurge) values
  ('a9000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'planned', 'see', 'want', 35, 139, 400, false),
  ('a9000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'cheap', 'eat', 'want', 35, 139, 100, false),
  ('a9000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'pricey', 'eat', 'want', 35, 139, 700, false),
  ('a9000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'free', 'see', 'want', 35, 139, null, false),
  ('a9000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'solo', 'see', 'personal', 35, 139, 9000, false),
  ('a9000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'splurge', 'see', 'want', 35, 139, 5000, true);
insert into days (id, trip_id, position) values ('ad000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1);

-- Outsider ----------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is(budget_status('a0000000-0000-0000-0000-000000000000'), null, 'outsider gets no status');

-- Private max -------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
insert into budgets (member_id, trip_id, private_max) values ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1000);
reset role;
insert into budgets (member_id, trip_id, private_max, revealed) values ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 2500, true);
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'waits for everyone');
select is((budget_status('a0000000-0000-0000-0000-000000000000') ->> 'answered')::int, 2, 'counts answers');
select is(budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins', '[]', 'flags nothing while waiting');
reset role;
insert into budgets (member_id, trip_id, private_max, revealed) values ('a3000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', null, true);
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'a row without a number is no answer');
reset role;
update budgets set private_max = 1500 where member_id = 'a3000000-0000-0000-0000-000000000000';
update budgets set revealed = false where member_id = 'a3000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'nothing_priced', 'an empty plan is not a fit');
select is(budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins', '["a9000000-0000-0000-0000-000000000006"]', 'flags only the pin past the lowest budget, never personal ones');
insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000001', 1);
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'fits', 'fits everyone');
select is((budget_status('a0000000-0000-0000-0000-000000000000') ->> 'plan_total')::numeric, 400::numeric, 'adds up the plan');
select ok(budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins' @> '["a9000000-0000-0000-0000-000000000003"]', 'flags a pin that would go over on top of the plan');
select ok(not budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins' @> '["a9000000-0000-0000-0000-000000000002"]', 'not one that still fits');
select set_eq($$select jsonb_object_keys(budget_status('a0000000-0000-0000-0000-000000000000'))$$,
  array['status', 'answered', 'members', 'plan_total', 'over_pins'], 'the status carries nothing else');
select ok(budget_status('a0000000-0000-0000-0000-000000000000')::text !~ '1000|1500|2500', 'and no one''s number');
select results_eq($$select private_max from revealed_budgets('a0000000-0000-0000-0000-000000000000')$$, array[2500::numeric], 'only revealed numbers are shared');
insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000003', 2);
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'over', 'over the lowest budget');
select ok(not budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins' @> '["a9000000-0000-0000-0000-000000000003"]', 'pins already planned aren''t flagged');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is_empty($$select * from revealed_budgets('a0000000-0000-0000-0000-000000000000')$$, 'outsider gets no revealed budgets, even when there are some');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
delete from day_stops where pin_id = 'a9000000-0000-0000-0000-000000000003';
reset role;
update budgets set private_max = 400 where member_id = 'a2000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'fits', 'exactly the budget still fits');

-- Switched off ------------------------------------------------------------
update trips set budgets_on = false where id = 'a0000000-0000-0000-0000-000000000000';
select is(budget_status('a0000000-0000-0000-0000-000000000000'),
  '{"status": "off", "answered": 0, "members": 0, "plan_total": 0, "over_pins": []}', 'off says nothing');
select is_empty($$select * from revealed_budgets('a0000000-0000-0000-0000-000000000000')$$, 'off shares no revealed numbers');
select results_eq('select private_max from budgets', array[2500::numeric], 'but keeps your own row');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select is_empty($$update trips set budgets_on = true returning 1$$, 'Roamers cannot switch budgets');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
update trips set budgets_on = true where id = 'a0000000-0000-0000-0000-000000000000';

-- Organizer proposes ------------------------------------------------------
update trips set budget_mode = 'organizer_proposes' where id = 'a0000000-0000-0000-0000-000000000000';
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'no_proposal', 'needs a proposal');
update trips set proposed_min = 300, proposed_max = 600 where id = 'a0000000-0000-0000-0000-000000000000';
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'waits for answers');
select ok(budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins' @> '["a9000000-0000-0000-0000-000000000003"]', 'a public limit flags pins straight away');
reset role;
update budgets set proposal_response = 'works_for_me' where member_id in ('a1000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000');
update budgets set proposal_response = 'too_high' where member_id = 'a2000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'one "too high" stays hidden until all answer');
reset role;
update budgets set proposal_response = 'works_for_me' where member_id = 'a3000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'over', 'someone flagged too high');
reset role;
update budgets set proposal_response = 'works_for_me' where trip_id = 'a0000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'fits', 'all agree');
insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000003', 2);
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'over', 'agreed, but the plan costs more');
delete from day_stops where pin_id = 'a9000000-0000-0000-0000-000000000003';

-- Shared core -------------------------------------------------------------
update trips set budget_mode = 'core_plus_extras' where id = 'a0000000-0000-0000-0000-000000000000';
insert into day_stops (trip_id, day_id, pin_id, position) values ('a0000000-0000-0000-0000-000000000000', 'ad000000-0000-0000-0000-000000000000', 'a9000000-0000-0000-0000-000000000006', 3);
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'switching mode asks again');
reset role;
update budgets set proposal_response = 'works_for_me' where trip_id = 'a0000000-0000-0000-0000-000000000000';
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'fits', 'splurges stay out of the core budget');
delete from day_stops where pin_id = 'a9000000-0000-0000-0000-000000000006';
select ok(not budget_status('a0000000-0000-0000-0000-000000000000') -> 'over_pins' @> '["a9000000-0000-0000-0000-000000000006"]', 'splurges aren''t flagged');

-- PIN reset ---------------------------------------------------------------
reset role;
insert into private.member_pins (member_id, pin_hash) values ('a2000000-0000-0000-0000-000000000000', 'x');
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select reset_pin('a2000000-0000-0000-0000-000000000000')$$, 'organizer resets Ben');
select is(budget_status('a0000000-0000-0000-0000-000000000000') ->> 'status', 'waiting', 'and Ben has to answer again');

select * from finish();
rollback;
