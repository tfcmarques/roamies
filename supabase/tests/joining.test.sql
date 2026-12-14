-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create function pg_temp.login(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
-- Values passed between roles.
create temp table t (k text primary key, v text);
grant all on t to public;

-- a1 creates, b1/b2 are Ben's phone and laptop, c1 is another trip's organizer, d1 is a stranger.
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000b2'), ('00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000d1');

-- Grants ------------------------------------------------------------------
select is((select count(*)::int from pg_proc where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
  and has_function_privilege('anon', oid, 'execute')), 0, 'anon cannot execute any function');
select set_eq($$select proname::text from pg_proc where pronamespace = 'private'::regnamespace
  and has_function_privilege('authenticated', oid, 'execute')$$,
  array['my_member_id', 'is_organizer', 'planning_open', 'is_group_pin', 'owns_pin'], 'only policy helpers are executable in private');

-- Create ------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
insert into t values ('code', create_trip('  Japan ', 'JP', 'EUR', ' Ana ', 'fox', '1111'));
select results_eq('select name, role::text from members', $$values ('Ana', 'organizer')$$, 'creator is the organizer, name trimmed');
select is((select budgets_on from trips), false, 'budgets are off unless asked for');
select throws_ok($$select create_trip('X', 'JP', 'EUR', 'A', 'fox', '12a4')$$, '23514', null, 'PIN must be 4 digits');
select throws_ok($$select create_trip('X', 'JP', 'EUR', 'A', 'fox', null)$$, '23514', null, 'PIN is required');
select throws_ok($$select create_trip('X', 'JP', 'EUR', 'A', 'fox', '1111', '2030-02-02', '2030-02-01')$$, '23514', null, 'dates must be in order');
select is((select count(*)::int from trips), 1, 'failed creations leave nothing');

reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000c1');
insert into t values ('other', create_trip('Italy', 'IT', 'EUR', 'Zoe', 'owl', '9999'));

-- Preview and join --------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select is(trip_preview('zzzzzzzzzz'), null, 'unknown code gives nothing');
select is(trip_preview((select v from t where k = 'code')) ->> 'me', null, 'not a member yet');
select is(trip_preview((select v from t where k = 'code')) #>> '{members,0,name}', 'Ana', 'preview lists members');
select ok(not (trip_preview((select v from t where k = 'code'))::text ~* 'pin|hash|budget'), 'preview leaks no secrets');
select throws_ok($$select join_trip((select v from t where k = 'code'), 'ana', 'cat', '2222')$$, '23505', null, 'names are unique');
select throws_like($$select join_trip((select v from t where k = 'code'), 'Ben', 'fox', '2222')$$, '%members_avatar_per_trip%', 'avatars are unique in a trip');
insert into t values ('ben', join_trip((select v from t where k = 'code'), 'Ben', 'cat', '2222'));
select is(join_trip((select v from t where k = 'code'), 'Ben again', 'cat', '3333')::text, (select v from t where k = 'ben'), 'joining twice returns the same member');
select throws_ok($$update members set avatar = 'fox' where name = 'Ben'$$, '23505', null, 'nor can one be taken by editing');
select is((select role::text from members where name = 'Ben'), 'roamer', 'joiners are Roamers');
insert into budgets (member_id, trip_id, private_max)
  select id, trip_id, 1000 from members where name = 'Ben';

-- Lock --------------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
update trips set joining_locked = true;
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select throws_ok($$select join_trip((select v from t where k = 'code'), 'Dan', 'dog', '4444')$$, 'P0001', 'joining_locked', 'no joining once locked');
select throws_ok($$select join_trip('zzzzzzzzzz', 'Dan', 'dog', '4444')$$, 'P0001', 'trip_not_found', 'unknown trip');

-- Rejoin ------------------------------------------------------------------
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000b2');
select is(rejoin_trip((select v from t where k = 'other'), (select v::uuid from t where k = 'ben'), '2222') ->> 'status', 'wrong', 'right PIN with another trip''s code fails');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '0000') ->> 'status', 'wrong', 'wrong PIN');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), null) ->> 'status', 'wrong', 'null PIN');
select is_empty('select 1 from members', 'still an outsider');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '2222') ->> 'status', 'ok', 'right PIN, even while joining is locked');
select results_eq('select private_max from budgets', array[1000::numeric], 'laptop is Ben too');
reset role;
select is((select failed_attempts from private.member_pins where member_id = (select v::uuid from t where k = 'ben')), 0, 'success clears the counter');
select is((select count(*)::int from private.member_devices where member_id = (select v::uuid from t where k = 'ben')), 2, 'phone stays signed in');

-- Rate limit --------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is((select array_agg(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '0000') ->> 'status')
  from generate_series(1, 5)), array['wrong', 'wrong', 'wrong', 'wrong', 'wait'], 'fifth wrong PIN starts a wait');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '2222') ->> 'status', 'wait', 'even the right PIN waits');
select is_empty('select 1 from members', 'and grants nothing');
reset role;
select is((select locked_until - now() from private.member_pins where member_id = (select v::uuid from t where k = 'ben')), interval '15 minutes', 'first wait is 15 minutes');
update private.member_pins set locked_until = now() - interval '1 second' where member_id = (select v::uuid from t where k = 'ben');
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '0000') ->> 'status', 'wait', 'one more wrong PIN waits again');
reset role;
select is((select locked_until - now() from private.member_pins where member_id = (select v::uuid from t where k = 'ben')), interval '30 minutes', 'and doubles');
update private.member_pins set failed_attempts = 5000, locked_until = null where member_id = (select v::uuid from t where k = 'ben');
select pg_temp.login('00000000-0000-0000-0000-0000000000d1');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '0000') ->> 'status', 'wait', 'huge counters still work');
reset role;
select is((select locked_until - now() from private.member_pins where member_id = (select v::uuid from t where k = 'ben')), interval '24 hours', 'capped at 24 hours');

-- Reset and promote -------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$select reset_pin(id) from members where name = 'Ana'$$, '42501', 'not_allowed', 'Roamers cannot reset PINs');
select throws_ok($$select promote_member(id) from members where name = 'Ben'$$, '42501', 'not_allowed', 'Roamers cannot promote');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000c1');
select throws_ok($$select reset_pin((select v::uuid from t where k = 'ben'))$$, '42501', 'not_allowed', 'other trips'' organizers cannot reset');
select throws_ok($$select promote_member((select v::uuid from t where k = 'ben'))$$, '42501', 'not_allowed', 'other trips'' organizers cannot promote');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select reset_pin(id) from members where name = 'Ana'$$, '42501', 'own_pin', 'organizers cannot reset themselves');
insert into t select 'reset', reset_pin(v::uuid) from t where k = 'ben';
reset role;
select is((select count(*)::int from budgets where member_id = (select v::uuid from t where k = 'ben')), 0, 'reset erases the budget');
select is((select count(*)::int from private.member_devices where member_id = (select v::uuid from t where k = 'ben')), 0, 'reset signs out every device');
select pg_temp.login('00000000-0000-0000-0000-0000000000b1');
select is_empty('select 1 from members', 'Ben is out');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '2222') ->> 'status', 'wrong', 'old PIN is dead');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), (select v from t where k = 'reset')) ->> 'status', 'new_pin_required', 'code alone asks for a new PIN');
select throws_ok($$select rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), (select v from t where k = 'reset'), 'abcd')$$, '23514', null, 'new PIN must be 4 digits');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), (select v from t where k = 'reset'), '5555') ->> 'status', 'ok', 'code plus new PIN works');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), (select v from t where k = 'reset'), '6666') ->> 'status', 'wrong', 'code works once');
select is(rejoin_trip((select v from t where k = 'code'), (select v::uuid from t where k = 'ben'), '5555') ->> 'status', 'ok', 'new PIN works');
reset role;
select pg_temp.login('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select promote_member((select v::uuid from t where k = 'ben'))$$, 'organizer promotes');
select is((select role::text from members where name = 'Ben'), 'organizer', 'Ben is an organizer');

select * from finish();
rollback;
