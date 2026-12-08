create extension if not exists pg_cron;

-- Everything of a trip goes with it (cascades). Strictly after day 14, so it's two full weeks in
-- every time zone. Trips whose dates were never locked stay.
create function private.cleanup() returns void
language sql set search_path = '' as $$
  delete from public.trips where dates_locked and end_date + 14 < current_date;
  -- browsers that aren't in any trip (anymore)
  delete from auth.users u
    where u.is_anonymous
      and u.created_at < now() - interval '30 days'
      and not exists (select 1 from private.member_devices d where d.user_id = u.id);
$$;
revoke execute on function private.cleanup() from public;

select cron.schedule('roamies-cleanup', '17 3 * * *', 'select private.cleanup()');
