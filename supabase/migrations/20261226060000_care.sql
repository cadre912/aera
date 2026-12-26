-- Looking after the service: a limit on requests, a daily version of every copy, and response times.

-- At most 60 requests a minute per person. After that: "429 Too Many Requests" until the minute is over.
create unlogged table private.hits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  since   timestamptz not null default now(),
  n       integer not null default 1
);
alter table private.hits enable row level security;
revoke all on private.hits from public, anon, authenticated;
create function private.gate() returns void
language plpgsql security definer set search_path = '' as $$
declare c integer;
begin
  if (select auth.uid()) is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into private.hits as h (user_id) values ((select auth.uid()))
  on conflict (user_id) do update set n = case when h.since < now() - interval '1 minute' then 1 else h.n + 1 end, since = case when h.since < now() - interval '1 minute' then now() else h.since end
  returning n into c;
  if c > 60 then raise sqlstate 'PGRST' using message = '{"code":"429","message":"Too many requests"}', detail = '{"status":429,"headers":{"Retry-After":"60"}}'; end if;
end $$;

-- How long requests take, as counts per day and bucket. Nothing in here belongs to a person. See it with: select * from private.p95;
create table private.pulse (day date not null, op text not null, ms integer not null, n bigint not null, primary key (day, op, ms));
alter table private.pulse enable row level security;
revoke all on private.pulse from public, anon, authenticated;
create function private.beat(what text) returns void
language sql security definer set search_path = '' as $$
  insert into private.pulse as p values ((now() at time zone 'utc')::date, what,
    (select min(b) from unnest(array[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 60000]) b where b >= least(extract(epoch from clock_timestamp() - transaction_timestamp()) * 1000, 60000)), 1)
  on conflict (day, op, ms) do update set n = p.n + 1;
  delete from private.pulse where day < (now() at time zone 'utc')::date - 30 and random() < .01;
$$;
create view private.p95 with (security_invoker = true) as
  select day, op, sum(n)::bigint as requests, min(ms) filter (where upto >= .5 * whole) as p50_ms, min(ms) filter (where upto >= .95 * whole) as p95_ms
  from (select *, sum(n) over (partition by day, op order by ms) as upto, sum(n) over (partition by day, op) as whole from private.pulse) x group by day, op order by day desc, op;
revoke all on private.p95 from public, anon, authenticated;

-- One older version of every copy per day, for the last three days on which something changed. They go when the account goes.
create table private.versions (
  user_id uuid not null references auth.users (id) on delete cascade,
  rev     bigint not null,
  data    text not null,
  at      timestamptz not null,
  kept_at timestamptz not null default now(),
  primary key (user_id, rev)
);
alter table private.versions enable row level security;
revoke all on private.versions from public, anon, authenticated;
create function private.keep_version() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select from private.versions v where v.user_id = old.user_id and v.kept_at > now() - interval '1 day') then
    insert into private.versions (user_id, rev, data, at) values (old.user_id, old.rev, old.data, old.updated_at) on conflict do nothing;
    delete from private.versions v where v.user_id = old.user_id and v.rev not in (select x.rev from private.versions x where x.user_id = old.user_id order by x.rev desc limit 3);
  end if;
  return new;
end $$;
create trigger keep_version before update on public.saves for each row execute function private.keep_version();
-- The person's own older versions: without a number the list, with one its content.
create function private.versions(which bigint) returns jsonb
language sql security definer set search_path = '' as $$
  select case when which is null then coalesce(jsonb_agg(jsonb_build_object('rev', v.rev, 'at', extract(epoch from v.at)::bigint) order by v.rev desc), '[]') else to_jsonb(min(v.data)) end
  from private.versions v where v.user_id = (select auth.uid()) and (which is null or v.rev = which)
$$;

-- The public functions: first the limit, then the work, then the time it took.
create or replace function public.push_save(base bigint, body text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare r bigint;
begin
  perform private.gate();
  if base = 0 then
    insert into public.saves (data) values (body) on conflict (user_id) do nothing returning rev into r;
  else
    update public.saves set data = body, rev = rev + 1, updated_at = now()
    where user_id = (select auth.uid()) and rev = base returning rev into r;
  end if;
  perform private.beat('save');
  return r;
end $$;
create function public.board(q jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare r jsonb;
begin
  perform private.gate();
  r := private.board(q);
  perform private.beat('board');
  return r;
end $$;
create function public.old_saves(which bigint default null) returns jsonb
language plpgsql security invoker set search_path = '' as $$
begin
  perform private.gate();
  return private.versions(which);
end $$;
revoke execute on function private.gate(), private.beat(text), private.keep_version(), private.versions(bigint), public.board(jsonb), public.old_saves(bigint) from public, anon, authenticated;
grant execute on function private.gate(), private.beat(text), private.board(jsonb), private.versions(bigint), public.board(jsonb), public.old_saves(bigint) to authenticated;
