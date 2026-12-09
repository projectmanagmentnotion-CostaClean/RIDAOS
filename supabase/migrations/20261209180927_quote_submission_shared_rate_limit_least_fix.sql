create or replace function public.consume_quote_submission_rate_limit(
  p_key text,
  p_window_seconds integer,
  p_limit integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_count integer;
begin
  if p_key is null
    or p_key !~ '^[0-9a-f]{64}$'
    or p_window_seconds is null
    or p_window_seconds < 1
    or p_window_seconds > 3600
    or p_limit is null
    or p_limit < 1
    or p_limit > 100
  then
    return false;
  end if;

  insert into private.quote_submission_rate_limits as stored (
    key_hash, window_started_at, request_count
  ) values (p_key, v_now, 1)
  on conflict (key_hash) do update
  set window_started_at = case
        when stored.window_started_at <= v_now - pg_catalog.make_interval(secs => p_window_seconds)
          then v_now
        else stored.window_started_at
      end,
      request_count = case
        when stored.window_started_at <= v_now - pg_catalog.make_interval(secs => p_window_seconds)
          then 1
        else least(stored.request_count + 1, p_limit + 1)
      end
  returning stored.request_count into v_count;

  with stale as (
    select rate.key_hash
    from private.quote_submission_rate_limits as rate
    where rate.window_started_at < v_now - interval '24 hours'
    order by rate.window_started_at
    limit 100
  )
  delete from private.quote_submission_rate_limits as rate
  using stale
  where rate.key_hash = stale.key_hash;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.consume_quote_submission_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_quote_submission_rate_limit(text, integer, integer) to service_role;
