-- How the group gets from a stop to the next one that day. Organizers change it, like the rest of the plan.
create type public.travel_mode as enum ('car', 'foot', 'bike', 'transit');
alter table public.day_stops add column travel public.travel_mode not null default 'car';
grant update (travel) on public.day_stops to authenticated;
