-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create function pg_temp.login(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- Trip A: Ana organizes, Ben roams. Trip B: Zoe organizes.
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000c1');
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
  ('00000000-0000-0000-0000-0000000000c1', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000');
insert into cities (id, trip_id, added_by, name, lat, lng) values
  ('ac000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'Tokyo', 35, 139),
  ('bc000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000', 'Rome', 41, 12);
insert into pins (id, trip_id, member_id, city_id, name, category, type, lat, lng) values
  ('a9000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'one', 'see', 'want', 35, 139),
  ('a9000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'two', 'see', 'want', 35, 139),
  ('a9000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 'solo', 'see', 'personal', 35, 139),
  ('b9000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000', 'bc000000-0000-0000-0000-000000000000', 'zoe', 'see', 'want', 41, 12);

-- Replace plan ------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select replace_plan('a0000000-0000-0000-0000-000000000000', '[["a9000000-0000-0000-0000-000000000002", "a9000000-0000-0000-0000-000000000001"], []]')$$, 'organizer accepts a plan');
select results_eq('select position::int from days order by position', array[1, 2], 'empty days are kept');
select results_eq($$select p.name from day_stops s join pins p on p.id = s.pin_id order by s.position$$, array['two', 'one'], 'stops keep their order');
select throws_ok($$select replace_plan('a0000000-0000-0000-0000-000000000000', '[["a9000000-0000-0000-0000-000000000003"]]')$$, '42501', null, 'personal pins are refused');
select throws_ok($$select replace_plan('a0000000-0000-0000-0000-000000000000', '[["b9000000-0000-0000-0000-000000000001"]]')$$, '42501', null, 'other trips'' pins are refused');
select is((select count(*)::int from day_stops), 2, 'a refused plan leaves the old one');
select throws_ok($$select replace_plan('b0000000-0000-0000-0000-000000000000', '[]')$$, '42501', 'not_allowed', 'cannot replace another trip''s plan');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$select replace_plan('a0000000-0000-0000-0000-000000000000', '[]')$$, '42501', 'not_allowed', 'Roamers cannot replace the plan');
select is_empty($$update day_stops set travel = 'foot' returning 1$$, 'Roamers cannot change how the group travels');
select is((select count(*)::int from days), 2, 'and nothing was deleted');

reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select results_eq($$select distinct travel::text from day_stops$$, array['car'], 'stops start out by car');
select isnt_empty($$update day_stops set travel = 'transit' returning 1$$, 'organizers change how the group travels');

-- Proposals ---------------------------------------------------------------
reset role;
delete from days where trip_id = 'a0000000-0000-0000-0000-000000000000';
insert into days (id, trip_id, position) values
  ('ad000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 1),
  ('ad000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 2);
insert into plan_proposals (id, trip_id, member_id, kind, pin_id, day_id, position) values
  ('af000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'add', 'a9000000-0000-0000-0000-000000000001', 'ad000000-0000-0000-0000-000000000001', 1),
  ('af000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'add', 'a9000000-0000-0000-0000-000000000001', 'ad000000-0000-0000-0000-000000000002', 1),
  ('af000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'move', 'a9000000-0000-0000-0000-000000000001', 'ad000000-0000-0000-0000-000000000002', 7),
  ('af000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'remove', 'a9000000-0000-0000-0000-000000000001', null, null),
  ('af000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'move', 'a9000000-0000-0000-0000-000000000002', 'ad000000-0000-0000-0000-000000000002', 1),
  ('af000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'add', 'a9000000-0000-0000-0000-000000000002', 'ad000000-0000-0000-0000-000000000002', 1),
  ('af000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000', 'add', 'a9000000-0000-0000-0000-000000000003', 'ad000000-0000-0000-0000-000000000002', 1);

select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000001', true)$$, '42501', 'not_allowed', 'Roamers cannot approve their own');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000c1');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000001', true)$$, '42501', 'not_allowed', 'other trips'' organizers cannot decide');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select decide_proposal('af000000-0000-0000-0000-000000000001', true)$$, 'approve an add');
select results_eq('select day_id, position::int from day_stops', $$values ('ad000000-0000-0000-0000-000000000001'::uuid, 1)$$, 'the stop is in the plan');
select results_eq($$select status::text, decided_by from plan_proposals where id = 'af000000-0000-0000-0000-000000000001'$$, $$values ('approved', 'a1000000-0000-0000-0000-000000000000'::uuid)$$, 'recorded as approved by Ana');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000001', false)$$, 'P0001', 'stale', 'a decision is final');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000002', true)$$, 'P0001', 'stale', 'cannot add a planned pin again');
select is((select status::text from plan_proposals where id = 'af000000-0000-0000-0000-000000000002'), 'pending', 'and it stays pending');
select lives_ok($$select decide_proposal('af000000-0000-0000-0000-000000000002', false)$$, 'but can be declined');
select is((select count(*)::int from day_stops), 1, 'declining changes nothing');
select lives_ok($$select decide_proposal('af000000-0000-0000-0000-000000000003', true)$$, 'approve a move');
select results_eq('select day_id, position::int from day_stops', $$values ('ad000000-0000-0000-0000-000000000002'::uuid, 7)$$, 'the stop moved');
select lives_ok($$select decide_proposal('af000000-0000-0000-0000-000000000004', true)$$, 'approve a removal');
select is_empty('select 1 from day_stops', 'the stop is gone');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000005', true)$$, 'P0001', 'stale', 'cannot move an unplanned pin');
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000007', true)$$, 'P0001', 'stale', 'cannot add a personal pin');
update trips set start_date = current_date, end_date = current_date, dates_locked = true where id = 'a0000000-0000-0000-0000-000000000000';
select throws_ok($$select decide_proposal('af000000-0000-0000-0000-000000000006', true)$$, 'P0001', 'planning_closed', 'no decisions once dates are locked');
select lives_ok($$select replace_plan('a0000000-0000-0000-0000-000000000000', '[]')$$, 'organizers still edit days');

select * from finish();
rollback;
