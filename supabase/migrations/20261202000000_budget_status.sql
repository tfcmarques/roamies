-- The only ways anything about a budget leaves its owner's row.

-- Group status. Says nothing until everyone has answered, so early answers can't be singled out.
-- over_pins: unplanned priced group pins that would take the plan past the limit.
create function public.budget_status(trip uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  t public.trips;
  is_private boolean;
  is_core boolean;
  member_count int;
  answered int;
  too_high boolean;
  lowest numeric;
  budget_limit numeric;
  plan_total numeric;
  status text;
  over_pins jsonb := jsonb_build_array();
begin
  if private.my_member_id(trip) is null then
    return null;
  end if;
  select * into t from public.trips where id = trip;
  is_private := t.budget_mode = 'private_max';
  is_core := t.budget_mode = 'core_plus_extras';

  select count(*),
      count(*) filter (where case when is_private then b.private_max is not null else b.proposal_response is not null end),
      coalesce(bool_or(b.proposal_response = 'too_high'), false),
      min(b.private_max)
    into member_count, answered, too_high, lowest
    from public.members m left join public.budgets b on b.member_id = m.id
    where m.trip_id = trip;

  -- splurges are optional extras only in the shared core mode
  select coalesce(sum(p.price), 0) into plan_total
    from public.day_stops s join public.pins p on p.id = s.pin_id
    where s.trip_id = trip and not (is_core and p.splurge);

  budget_limit := case when is_private then lowest else t.proposed_max end;

  status := case
    when not is_private and t.proposed_max is null then 'no_proposal'
    when answered < member_count then 'waiting'
    when is_private and plan_total = 0 then 'nothing_priced'
    when plan_total > budget_limit or (not is_private and too_high) then 'over'
    else 'fits'
  end;

  -- a proposed limit is public; a private one only counts once everyone has answered
  if not is_private or answered = member_count then
    select coalesce(jsonb_agg(p.id), '[]') into over_pins
      from public.pins p
      where p.trip_id = trip and p.type <> 'personal' and not (is_core and p.splurge)
        and plan_total + p.price > budget_limit
        and not exists (select 1 from public.day_stops s where s.pin_id = p.id);
  end if;

  return jsonb_build_object(
    'status', status, 'answered', answered, 'members', member_count,
    'plan_total', plan_total, 'over_pins', over_pins
  );
end $$;

create function public.revealed_budgets(trip uuid)
returns table (member_id uuid, private_max numeric)
language sql stable security definer set search_path = '' as $$
  select b.member_id, b.private_max
  from public.budgets b
  where b.trip_id = trip and b.revealed and b.private_max is not null
    and private.my_member_id(trip) is not null
$$;

revoke execute on function public.budget_status(uuid), public.revealed_budgets(uuid) from public, anon;
grant execute on function public.budget_status(uuid), public.revealed_budgets(uuid) to authenticated;
