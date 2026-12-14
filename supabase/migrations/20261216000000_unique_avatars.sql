-- One avatar per friend in a trip. Where friends already share one, whoever joined first keeps it
-- and the others get a free one. The ids match components/brand/Avatar.tsx.
do $$
declare
  duplicate record;
begin
  for duplicate in
    select id, trip_id from (
      select id, trip_id, row_number() over (partition by trip_id, avatar order by created_at, id) as place
      from public.members
    ) ranked where place > 1
  loop
    update public.members set avatar = (
      select free from unnest(array[
        'fox', 'panda', 'frog', 'owl', 'cat', 'koala', 'tiger', 'penguin', 'dog', 'rabbit',
        'bear', 'lion', 'monkey', 'pig', 'chick', 'octopus', 'turtle', 'unicorn', 'raccoon', 'hedgehog'
      ]) with ordinality as list (free, place)
      where free not in (select avatar from public.members where trip_id = duplicate.trip_id)
      order by place limit 1
    ) where id = duplicate.id;
  end loop;
end $$;

create unique index members_avatar_per_trip on public.members (trip_id, avatar);
