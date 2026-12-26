-- Leaderboards. Nobody is on them until they join, and leaving removes everything here.
-- Everyone sees a made-up garden name and points. Only friends, added with a code, also see a first name.
--
-- Points can't be claimed. Ticking a task proves nothing, so tasks don't count. Only finished focus sessions do, and the server times them
-- itself: a session is worth the minutes between its start and its end on the server's own clock, once, and one at a time.

create table private.players (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  nick      integer not null unique check (nick between 0 and 230399),
  code      text not null unique check (code ~ '^[A-HJKMNP-Z2-9]{8}$'),
  name      text not null default '' check (char_length(name) <= 24),
  joined_at timestamptz not null default now()
);
comment on column private.players.nick is 'The app turns this number into a name like Quiet Fern 42, so nobody can write anything on the public board.';

-- The focus session that is running now. There is only ever one per person.
create table private.runs (
  user_id uuid primary key references private.players (user_id) on delete cascade,
  id      uuid not null default gen_random_uuid(),
  mins    integer not null check (mins between 5 and 240),
  at      timestamptz not null default now()
);
-- Focus minutes that the server has seen, per day.
create table private.days (
  user_id uuid not null references private.players (user_id) on delete cascade,
  day     date not null,
  mins    integer not null check (mins between 1 and 1440),
  primary key (user_id, day)
);
create table private.weeks (
  user_id uuid not null references private.players (user_id) on delete cascade,
  week    date not null check (extract(isodow from week) = 1),
  pts     integer not null check (pts between 0 and 1400),
  at      timestamptz not null default now(),
  primary key (user_id, week)
);
create index weeks_rank on private.weeks (week, pts desc, at);

-- Every friendship is stored in both directions.
create table private.friends (
  a uuid not null references private.players (user_id) on delete cascade,
  b uuid not null references private.players (user_id) on delete cascade,
  primary key (a, b), check (a <> b)
);
create index friends_b on private.friends (b);

-- These tables are outside the public API. Only the function below reads and writes them.
alter table private.players enable row level security;
alter table private.runs    enable row level security;
alter table private.days    enable row level security;
alter table private.weeks   enable row level security;
alter table private.friends enable row level security;
revoke all on private.players, private.runs, private.days, private.weeks, private.friends from public, anon, authenticated;

create function private.new_code() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', get_byte(b, i) % 31 + 1, 1), '')
  from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as b) u, unnest(array[0, 1, 2, 3, 4, 5, 9, 10]) i
$$;

-- Points of one week: 1 for every minute of focus (up to 180 a day) and 20 for every day with at least 10.
create function private.tally(who uuid, wk date) returns integer
language sql volatile set search_path = '' as $$
  insert into private.weeks as w (user_id, week, pts)
  select who, wk, coalesce(sum(least(d.mins, 180) + case when d.mins >= 10 then 20 else 0 end), 0)::int from private.days d where d.user_id = who and d.day >= wk and d.day < wk + 7
  on conflict (user_id, week) do update set pts = excluded.pts, at = case when w.pts = excluded.pts then w.at else now() end
  returning pts
$$;

-- op: see (default), join, leave, nick (another garden name), code (another friend code), add (friend, "with": their code), drop (friend, "who": their nick), start (a focus session of "mins" minutes).
-- Every call may bring "week" (the Monday of the person's own week), "name", "off" (where the list starts) and "fin": {"run", "day"}, a finished session. Sending the same "fin" twice counts once.
create function private.board(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  op text := coalesce(q ->> 'op', 'see');
  today date := (now() at time zone 'utc')::date;
  wk date; p private.players; r private.runs; o uuid; why text; n integer; d date; got integer; run uuid; mine integer; rnk bigint; prev jsonb; skip integer := 0;
begin
  if me is null then raise exception 'not signed in' using errcode = '28000'; end if;

  -- The week on the person's own calendar, which can be a day ahead or behind.
  select w into wk from unnest(array[date_trunc('week', today - 1)::date, date_trunc('week', today)::date, date_trunc('week', today + 1)::date]) w where to_char(w, 'YYYY-MM-DD') = q ->> 'week' limit 1;
  wk := coalesce(wk, date_trunc('week', today)::date);
  if jsonb_typeof(q -> 'off') = 'number' then skip := least(greatest(trunc((q -> 'off')::numeric), 0), 950)::int; end if;

  if op = 'leave' then
    delete from private.players where user_id = me;
  elsif op = 'join' then
    while not exists (select from private.players where user_id = me) loop
      insert into private.players (user_id, nick, code) values (me, floor(random() * 230400)::int, private.new_code()) on conflict do nothing;
    end loop;
  end if;

  select * into p from private.players where user_id = me for no key update; -- lets two people add each other at the same moment
  if not found then
    return jsonb_build_object('in', false, 'all', (select count(*) from private.weeks w where w.week = wk and w.pts > 0));
  end if;

  if jsonb_typeof(q -> 'fin') = 'object' then
    delete from private.runs x where x.user_id = me and x.id::text = q -> 'fin' ->> 'run' returning * into r;
    if found then
      n := least(r.mins, floor((extract(epoch from now() - r.at) + 10) / 60)::int); -- ten seconds for a slow connection
      if n >= 5 then
        d := ((r.at + r.mins * interval '1 minute') at time zone 'utc')::date;
        select x into d from unnest(array[d, d - 1, d + 1]) x order by (to_char(x, 'YYYY-MM-DD') = q -> 'fin' ->> 'day') desc nulls last, x = d desc limit 1; -- the day on the person's own calendar
        got := -coalesce((select w.pts from private.weeks w where w.user_id = me and w.week = date_trunc('week', d)::date), 0);
        insert into private.days as x (user_id, day, mins) values (me, d, n) on conflict (user_id, day) do update set mins = least(1440, x.mins + excluded.mins);
        got := got + private.tally(me, date_trunc('week', d)::date);
        delete from private.days x where x.user_id = me and x.day < today - 40;
        delete from private.weeks w where w.user_id = me and w.week < today - 40;
      end if;
    end if;
  end if;

  if op = 'start' and jsonb_typeof(q -> 'mins') = 'number' and (q -> 'mins')::numeric between 5 and 240 then
    insert into private.runs as x (user_id, mins) values (me, (q -> 'mins')::numeric::int) on conflict (user_id) do update set id = gen_random_uuid(), mins = excluded.mins, at = now() returning x.id into run;
  elsif op = 'nick' then
    loop
      begin update private.players set nick = floor(random() * 230400)::int where user_id = me returning * into p; exit; exception when unique_violation then null; end;
    end loop;
  elsif op = 'code' then
    update private.players set code = private.new_code() where user_id = me returning * into p;
  elsif op = 'add' then
    select user_id into o from private.players where code = upper(regexp_replace(left(coalesce(q ->> 'with', ''), 40), '[^A-Za-z0-9]', '', 'g'));
    if o is null then why := 'code';
    elsif o = me then why := 'self';
    elsif exists (select from private.friends where a = me and b = o) then null;
    elsif greatest((select count(*) from private.friends where a = me), (select count(*) from private.friends where a = o)) >= 50 then why := 'full';
    else insert into private.friends (a, b) values (me, o), (o, me) on conflict do nothing;
    end if;
  elsif op = 'drop' and jsonb_typeof(q -> 'who') = 'number' then
    select user_id into o from private.players where nick = (q -> 'who')::numeric;
    delete from private.friends where (a = me and b = o) or (a = o and b = me);
  end if;

  if q ? 'name' then
    update private.players set name = left(btrim(regexp_replace(coalesce(q ->> 'name', ''), '[\u0001-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]', '', 'g')), 24) where user_id = me returning * into p;
  end if;

  select w.pts into mine from private.weeks w where w.user_id = me and w.week = wk;
  mine := coalesce(mine, 0);
  if mine > 0 then select 1 + count(*) into rnk from private.weeks w where w.week = wk and w.pts > mine; end if;
  select jsonb_build_object('p', l.pts, 'r', (select 1 + count(*) from private.weeks w where w.week = wk - 7 and w.pts > l.pts), 'of', (select count(*) from private.weeks w where w.week = wk - 7 and w.pts > 0))
    into prev from private.weeks l where l.user_id = me and l.week = wk - 7 and l.pts > 0;

  return jsonb_strip_nulls(jsonb_build_object(
    'in', true, 'no', why, 'run', run, 'got', got, 'week', wk,
    'me', jsonb_build_object('n', p.nick, 'c', p.code, 'f', p.name, 'p', mine, 'r', rnk),
    'all', (select count(*) from private.weeks w where w.week = wk and w.pts > 0),
    'top', (select coalesce(jsonb_agg(jsonb_build_array(t.nick, t.pts) order by t.pts desc, t.at, t.nick), '[]') from (
        select x.nick, w.pts, w.at from private.weeks w join private.players x using (user_id) where w.week = wk and w.pts > 0 order by w.pts desc, w.at, x.nick limit 50 offset skip) t),
    'friends', (select coalesce(jsonb_agg(jsonb_build_array(x.nick, coalesce(w.pts, 0), x.name) order by coalesce(w.pts, 0) desc, w.at, x.nick), '[]')
        from private.friends f join private.players x on x.user_id = f.b left join private.weeks w on w.user_id = f.b and w.week = wk where f.a = me),
    'last', prev));
end $$;
revoke execute on function private.tally(uuid, date), private.new_code(), private.board(jsonb) from public, anon, authenticated;
