-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

select results_eq($$select schedule, command, active from cron.job where jobname = 'roamies-cleanup'$$,
  $$values ('17 3 * * *', 'select private.cleanup()', true)$$, 'cleanup runs every night');
select ok(not has_function_privilege('authenticated', 'private.cleanup()', 'execute'), 'nobody can call it through the API');

insert into auth.users (id, is_anonymous, created_at) values
  ('00000000-0000-0000-0000-0000000000e1', true, now() - interval '90 days'),  -- in a live trip
  ('00000000-0000-0000-0000-0000000000e2', true, now() - interval '90 days'),  -- only in the expired trip
  ('00000000-0000-0000-0000-0000000000e3', true, now() - interval '31 days'),  -- in no trip
  ('00000000-0000-0000-0000-0000000000e4', true, now() - interval '29 days'),  -- in no trip, recent
  ('00000000-0000-0000-0000-0000000000e5', false, now() - interval '90 days'); -- not anonymous
insert into trips (id, name, country_code, start_date, end_date, dates_locked) values
  ('e0000000-0000-0000-0000-000000000001', 'expired', 'JP', current_date - 20, current_date - 15, true),
  ('e0000000-0000-0000-0000-000000000002', 'day 14', 'JP', current_date - 20, current_date - 14, true),
  ('e0000000-0000-0000-0000-000000000003', 'never locked', 'JP', current_date - 900, current_date - 800, false),
  ('e0000000-0000-0000-0000-000000000004', 'no dates', 'JP', null, null, false),
  ('e0000000-0000-0000-0000-000000000005', 'upcoming', 'JP', current_date, current_date + 5, true);
insert into members (id, trip_id, name, avatar) values
  ('e1000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 'Ex', 'fox'),
  ('e1000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000005', 'Up', 'fox');
insert into private.member_devices (user_id, trip_id, member_id) values
  ('00000000-0000-0000-0000-0000000000e2', 'e0000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-0000-0000-000000000005', 'e1000000-0000-0000-0000-000000000002');
insert into budgets (member_id, trip_id, private_max) values ('e1000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 100);

select lives_ok('select private.cleanup()', 'cleanup runs');
select set_eq($$select name from trips where id::text like 'e0000000%'$$,
  array['day 14', 'never locked', 'no dates', 'upcoming'], 'only the expired trip goes');
select is((select count(*)::int from members where name = 'Ex') + (select count(*)::int from budgets where member_id = 'e1000000-0000-0000-0000-000000000001'), 0, 'with everything in it');
select set_eq($$select right(id::text, 2) from auth.users where id::text like '00000000-0000-0000-0000-0000000000e_'$$,
  array['e1', 'e4', 'e5'], 'and browsers in no trip for 30 days');

select * from finish();
rollback;
