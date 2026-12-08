-- Swap the whole plan in one go, so a failed save never leaves half a plan.
-- plan: [[pin id, ...], ...] in day order. Runs as the caller: RLS still decides.
create function public.replace_plan(trip uuid, plan jsonb) returns void
language plpgsql set search_path = '' as $$
declare
  day record;
  new_day uuid;
begin
  -- only organizers can lock the trip row; two of them accepting at once take turns
  perform 1 from public.trips where id = trip for update;
  if not found then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;
  delete from public.days where trip_id = trip;
  for day in select value, ordinality from jsonb_array_elements(plan) with ordinality loop
    insert into public.days (trip_id, position) values (trip, day.ordinality) returning id into new_day;
    insert into public.day_stops (trip_id, day_id, pin_id, position)
      select trip, new_day, p.value::uuid, p.ordinality
      from jsonb_array_elements_text(day.value) with ordinality p;
  end loop;
end $$;

-- Organizers approve or decline. Approving applies the change, or raises 'stale' if the plan has
-- moved on since it was proposed.
create function public.decide_proposal(proposal uuid, approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.plan_proposals;
begin
  select * into p from public.plan_proposals where id = proposal for update;
  if not found or not private.is_organizer(p.trip_id) then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;
  if not private.planning_open(p.trip_id) then
    raise exception 'planning_closed';
  end if;
  if p.status <> 'pending' then
    raise exception 'stale';
  end if;

  if approve then
    case p.kind
      when 'add' then
        if not private.is_group_pin(p.pin_id, p.trip_id)
          or exists (select 1 from public.day_stops where pin_id = p.pin_id) then
          raise exception 'stale';
        end if;
        insert into public.day_stops (trip_id, day_id, pin_id, position)
          values (p.trip_id, p.day_id, p.pin_id, p.position);
      when 'move' then
        update public.day_stops set day_id = p.day_id, position = p.position where pin_id = p.pin_id;
        if not found then
          raise exception 'stale';
        end if;
      when 'remove' then
        delete from public.day_stops where pin_id = p.pin_id;
        if not found then
          raise exception 'stale';
        end if;
    end case;
  end if;

  update public.plan_proposals
    set status = (case when approve then 'approved' else 'declined' end)::public.proposal_status,
        decided_by = private.my_member_id(p.trip_id)
    where id = p.id;
end $$;

revoke execute on function public.replace_plan(uuid, jsonb), public.decide_proposal(uuid, boolean) from public, anon;
grant execute on function public.replace_plan(uuid, jsonb), public.decide_proposal(uuid, boolean) to authenticated;
