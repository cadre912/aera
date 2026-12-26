#!/usr/bin/env python3
"""Attacks AERA's database rules on a throwaway Postgres. Needs only Postgres 15 or newer: python3 supabase/tests/run.py"""
import atexit, concurrent.futures as F, datetime as D, glob, json, os, shutil, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); fails = n = 0
binary = lambda x: shutil.which(x) or sorted(glob.glob('/usr/lib/postgresql/*/bin/' + x))[-1]
box = tempfile.mkdtemp(prefix='aeradb', dir='/var/tmp'); E = dict(os.environ, PGHOST=box, PGPORT='5599', PGUSER='postgres', PGDATABASE='postgres')
def server(cmd):
    if os.getuid() == 0: shutil.chown(box, 'postgres'); cmd = ['su', 'postgres', '-c', ' '.join(cmd)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, cwd='/')
def stop(): server([binary('pg_ctl'), '-D', box + '/d', '-m', 'immediate', 'stop']); shutil.rmtree(box, ignore_errors=True)
server([binary('initdb'), '-D', box + '/d', '-A', 'trust', '-U', 'postgres']); server([binary('pg_ctl'), '-D', box + '/d', '-l', box + '/log', '-o', '"-p 5599 -k %s -c listen_addresses= -c fsync=off"' % box, '-w', 'start']); atexit.register(stop)

def psql(q, *a): return subprocess.run([binary('psql'), '-qAtX', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', *a, *(['-c', q] if q else [])], env=E, capture_output=True, text=True)
def sql(q):
    r = psql(q)
    if r.returncode: raise Exception(r.stderr)
    return r.stdout.strip()
def raw(who, q, role='authenticated'): return psql(f"set role {role}; set request.jwt.sub='{who}'; {q}")
lit = lambda x: "'" + json.dumps(x).replace("'", "''") + "'"
def board(person, **q):
    r = raw(person, f"select public.board({lit(q)}::jsonb)")
    if r.returncode: raise Exception(r.stderr)
    return json.loads(r.stdout)
def ok(good, what):
    global fails, n; n += 1; fails += not good; print(('  ok   ' if good else '  FAIL ') + what)
def user(): return sql('insert into auth.users default values returning id')

# what Supabase brings along
sql("""create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on functions to anon, authenticated, service_role;""")
files = sorted(glob.glob(HERE + '/../migrations/*.sql'))
ok(all(psql('', '-1', '-f', f).returncode == 0 for f in files), f'{len(files)} migrations load')
bad = box + '/bad.sql'; open(bad, 'w').write('create table public.half (x int); alter table public.saves drop column data; select nonsense();'); os.chmod(bad, 0o644)
ok(psql('', '-1', '-f', bad).returncode != 0 and sql("select to_regclass('public.half') is null and exists(select from information_schema.columns where table_name='saves' and column_name='data')") == 't', 'a migration that fails halfway is rolled back completely')

utc = D.datetime.now(D.timezone.utc).date(); mon = utc - D.timedelta(days=utc.weekday()); W = mon.isoformat(); today = utc.isoformat(); far = lambda k: (utc + D.timedelta(days=k)).isoformat()
def ago(who, minutes): sql(f"update private.runs set at = now() - interval '{minutes} minutes' where user_id = '{who}'")
def focus(who, mins, after=None, day=today, **q):
    run = board(who, op='start', mins=mins, week=W)['run']; ago(who, mins if after is None else after); return board(who, week=W, fin={'run': run, 'day': day}, **q)
def fresh(k): return [user() for _ in range(k)]

def scores():
    a, b, c = fresh(3)
    r = board(a, week=W, mins=25, op='start'); ok(r == {'in': False, 'all': 0}, 'before joining nothing is stored')
    r = board(a, op='join', week=W, name='Ann'); A = r['me']; ok(r['in'] and r['me']['p'] == 0 and 'r' not in r['me'] and not r['top'] and r['me']['f'] == 'Ann', 'everyone starts from zero')
    r2 = board(a, op='join', week=W)['me']; ok((r2['n'], r2['c']) == (A['n'], A['c']), 'joining twice changes nothing')
    for q in [{'days': [[12, 120]] * 7}, {'tasks': 99}, {'pts': 1400}, {'p': 1400, 'me': {'p': 1400}}, {'hist': {today: 99}}, {'got': 500}, {'fin': {'run': None, 'mins': 240, 'day': today}}, {'fin': {'mins': 240}}, {'fin': 'x'}, {'fin': {'run': A['c'], 'day': today}}, {'op': 'tick', 'tasks': 50}]:
        if board(a, week=W, **q)['me']['p']: ok(False, f'claimed points with {q}')
    ok(True, 'finished tasks and claimed points count for nothing')
    r = board(a, op='start', mins=25, week=W); run = r['run']; r = board(a, week=W, fin={'run': run, 'day': today}); ok(r['me']['p'] == 0 and 'got' not in r, 'a 25-minute session that ends at once is worth nothing')
    ok(board(a, week=W, fin={'run': run, 'day': today})['me']['p'] == 0, 'and can’t be tried again')
    ok(focus(a, 25, 7)['me']['p'] == 7, 'a phone with a fast clock gets the 7 minutes that really passed')
    r = focus(a, 25); ok(r['got'] == 45 and r['me']['p'] == 52, 'a finished one: 25 for the minutes, 20 for the day '+str(r['got']))
    run = board(a, op='start', mins=25, week=W)['run']; ago(a, 25); x = [board(a, week=W, fin={'run': run, 'day': today})['me']['p'] for _ in range(3)]; ok(x == [77, 77, 77], 'sent three times, counted once '+str(x))
    ok(focus(a, 10, 600)['me']['p'] == 87, 'left open for ten hours: still only its own minutes')
    one = board(a, op='start', mins=60, week=W)['run']; two = board(a, op='start', mins=60, week=W)['run']; ago(a, 60); r = board(a, week=W, fin={'run': one, 'day': today}); ok(r['me']['p'] == 87 and board(a, week=W, fin={'run': two, 'day': today})['me']['p'] == 147, 'two phones at the same time: one session counts')
    board(b, op='join', week=W, name='Bo'); run = board(a, op='start', mins=30, week=W)['run']; ago(a, 30); ok(board(b, week=W, fin={'run': run, 'day': today})['me']['p'] == 0, 'nobody can finish someone else’s session')
    ok(all('run' not in board(b, op='start', mins=m, week=W) for m in [0, 4, 241, -5, 1e9, '25', None, [], {}]), 'only sessions of 5 to 240 minutes')
    ok([focus(b, 5)['me']['p'], focus(b, 5)['me']['p']] == [5, 30], 'the 20 points for a day need 10 minutes')
    for _ in range(2): r = focus(b, 120)
    ok(r['me']['p'] == 200, 'three hours a day at most '+str(r['me']['p']))
    board(c, op='join', week=W); 
    for d in ['2020-01-01', '2099-01-01', 'x', '2026-02-31', None, 5]: focus(c, 5, day=d)
    ok(sql(f"select string_agg(day::text||' '||mins, ',') from private.days where user_id='{c}'") == today + ' 30', 'sessions land on the day they happened, whatever the phone says')
    focus(c, 5, day=far(1)); ok(sql(f"select mins from private.days where user_id='{c}' and day='{far(1)}'") == '5', 'a phone further east may be a day ahead')
    for w in ['2020-01-06', far(28), far(2) if (utc + D.timedelta(days=2)).weekday() else far(3), 'x', None, 5]:
        if board(c, week=w)['week'] not in [(mon + D.timedelta(days=7 * k)).isoformat() for k in (-1, 0, 1)]: ok(False, f'week {w}')
    # a session that ended last week and is reported now
    run = board(c, op='start', mins=30, week=W)['run']; sun = mon - D.timedelta(days=1); sql(f"update private.runs set at='{sun} 12:00+00' where user_id='{c}'"); p = board(c, week=W)['me']['p']; r = board(c, week=W, fin={'run': run, 'day': sun.isoformat()}); ok(r['me']['p'] == p and r['last'] == {'p': 50, 'r': 1, 'of': 1}, 'reported late, it counts for the week it belongs to '+str(r['last']))

def people():
    a, b, c = fresh(3); A, B, C = [board(u, op='join', week=W, name=x)['me'] for u, x in ((a, 'Ann'), (b, 'Bo'), (c, 'Cy'))]
    focus(a, 30); s = json.dumps(board(b, week=W)); ok(not any(x in s for x in ('Ann', 'Cy', A['c'], a, b)), 'the public board has no first names, codes or IDs of others')
    r = board(a, op='add', **{'with': B['c'][:4].lower() + '-' + B['c'][4:]}, week=W); ok(r['friends'] == [[B['n'], 0, 'Bo']] and 'no' not in r, 'a friend code works in any spelling')
    ok(board(b, week=W)['friends'] == [[A['n'], 50, 'Ann']] and len(board(a, op='add', **{'with': B['c']}, week=W)['friends']) == 1, 'both see each other, once')
    ok([board(a, op='add', week=W, **q).get('no') for q in ({'with': 'AAAABBBB'}, {'with': A['c']}, {})] == ['code', 'self', 'code'], 'wrong code, own code, no code')
    board(c, op='drop', who=B['n'], week=W); ok(len(board(a, week=W)['friends']) == 1, 'nobody can end someone else’s friendship')
    new = board(b, op='code', week=W)['me']['c']; ok(new != B['c'] and board(c, op='add', **{'with': B['c']}, week=W)['no'] == 'code' and len(board(a, week=W)['friends']) == 1, 'a new code replaces the old one, friends stay')
    ok(board(a, op='drop', who=B['n'], week=W)['friends'] == [] == board(b, week=W)['friends'], 'removing a friend works both ways')
    ok(0 <= board(a, op='nick', week=W)['me']['n'] < 230400, 'a new garden name')
    r = board(a, name='<b>\u202eEvil\u200b\n' + 'x' * 99, week=W); ok(r['me']['f'].startswith('<b>Evilxxx') and len(r['me']['f']) == 24, 'a first name is cut and cleaned')
    for evil in ["'; drop table private.players; --", "x' or '1'='1", "\\'; delete from auth.users; --", '$$; select 1; $$', '%', '\\u0000']:
        for q in [{'op': evil}, {'week': evil}, {'name': evil}, {'op': 'add', 'with': evil}, {'op': 'drop', 'who': evil}, {'fin': {'run': evil, 'day': evil}}, {'op': 'start', 'mins': evil}, {'off': evil}]: board(a, **q)
        sql('update private.hits set n = 1')
    ok(int(sql('select count(*) from private.players')) >= 3, 'SQL hidden in any field is only ever text')
    focus(b, 30); r = [board(x, week=W)['me']['r'] for x in (a, b)]; ok(r[0] == r[1], 'equal points share a place '+str(r))
    board(a, op='add', **{'with': new}, week=W); r = board(c, op='leave', week=W); ok(not r['in'] and sql(f"select count(*) from private.players where user_id='{c}'") == '0', 'leaving removes everything')
    raw(a, 'select public.delete_me()'); left = sql(f"select (select count(*) from private.players where user_id='{a}')+(select count(*) from private.weeks where user_id='{a}')+(select count(*) from private.days where user_id='{a}')+(select count(*) from private.hits where user_id='{a}')+(select count(*) from private.friends where a='{a}' or b='{a}')"); ok(left == '0' and board(b, week=W)['friends'] == [], 'deleting the account does too')
    ok('23503' in raw(a, """select public.board('{"op":"join"}')""").stderr, 'a deleted account can’t come back')

def doors():
    a = user(); board(a, op='join', week=W); T = ['players', 'runs', 'days', 'weeks', 'friends', 'hits', 'pulse', 'versions']
    ok(all(raw(a, q, role).returncode for t in T for role in ('anon', 'authenticated') for q in (f'select * from private.{t}', f'delete from private.{t}', f'insert into private.{t} default values', f'update private.{t} set {"n" if t in ("hits", "pulse") else "user_id" if t != "friends" else "a"} = null')), f'nobody but AERA’s own functions reaches its {len(T)} inner tables')
    ok(all(raw(a, q).returncode for q in ('select private.new_code()', f"select private.tally('{a}', '{W}')", 'select * from private.p95', 'select private.keep_version()')), 'nor its inner functions')
    ok(all(raw('', q, 'anon').returncode for q in ("select public.board('{}')", 'select public.old_saves()', "select public.push_save(0, repeat('x', 50))", 'select public.delete_me()', 'select * from public.saves')), 'visitors without an account can do nothing at all')
    ok('not signed in' in raw('', "select public.board('{}')").stderr, 'nor a request without a person')
    left = [raw(a, "select public.board('{}')").returncode for _ in range(62)]; ok(left.count(0) == 59 and left[-1] and '"status":429' in raw(a, "select public.board('{}')").stderr, f'after 60 requests in a minute: 429, slow down ({left.count(0)} + 1)')
    ok(raw(a, "select public.push_save(0, repeat('x', 50))").returncode != 0, 'the same limit for saving'); sql(f"update private.hits set since = now() - interval '61 seconds' where user_id = '{a}'"); ok(raw(a, "select public.board('{}')").returncode == 0, 'a minute later it goes on')
    r = sql('select op, requests > 0, p50_ms <= p95_ms, p95_ms from private.p95').split('\n'); ok(r and all('|t|t|' in x for x in r), 'response times are measured: '+', '.join(r)); ok(sql("select count(*) from information_schema.columns where table_schema='private' and table_name='pulse' and column_name like '%user%'") == '0', 'without saying whose they were')

def copies():
    a, b = fresh(2); push = lambda base, x, u=a: raw(u, f"select public.push_save({base}, '{x * 50}')").stdout.strip(); old = lambda u=a, r='null': json.loads(raw(u, f'select public.old_saves({r})').stdout.strip() or 'null')
    ok([push(0, 'a'), push(0, 'b'), push(5, 'b'), push(1, 'b'), push(1, 'c')] == ['1', '', '', '2', ''], 'a save only counts on top of the latest one, so none is ever overwritten by accident')
    ok([v['rev'] for v in old()] == [1] and old(r=1) == 'a' * 50, 'the version before today’s first change is kept'); push(2, 'c'); ok(len(old()) == 1, 'one a day')
    for i, x in enumerate('defg'): sql("update private.versions set kept_at = kept_at - interval '25 hours'"); push(3 + i, x)
    ok([v['rev'] for v in old()] == [6, 5, 4], 'the last three days '+str([v['rev'] for v in old()])); ok(old(b) == [] and old(b, 6) is None, 'only the owner sees them')
    raw(a, 'select public.delete_me()'); ok(sql(f"select count(*) from private.versions where user_id='{a}'") == '0', 'they go with the account')

def crowd():
    U = sql('insert into auth.users select gen_random_uuid() from generate_series(1, 120) returning id').split('\n')
    with F.ThreadPoolExecutor(16) as x: R = list(x.map(lambda u: board(u, op='join', week=W), U[:60] * 2))
    ok(len({r['me']['n'] for r in R}) == 60, 'two phones of 60 people join at the same moment'); C = {u: r['me']['c'] for u, r in zip(U[:60] * 2, R)}
    pairs = [(U[k], U[k + 1]) for k in range(0, 40, 2)]
    with F.ThreadPoolExecutor(16) as x: R = list(x.map(lambda z: raw(z[0], f"select public.board({lit({'op': 'add', 'with': C[z[1]]})}::jsonb)"), [q for a, b in pairs for q in ((a, b), (b, a), (a, b), (b, a))]))
    ok(not any(r.returncode for r in R), 'people adding each other at the same moment')
    run = board(U[0], op='start', mins=25, week=W)['run']; ago(U[0], 25)
    with F.ThreadPoolExecutor(16) as x: R = list(x.map(lambda _: board(U[0], week=W, fin={'run': run, 'day': today}), range(24)))
    ok(sum('got' in r for r in R) == 1 and board(U[0], week=W)['me']['p'] == 45, 'one session sent 24 times at once still counts once')
    sql(f"""insert into private.players (user_id, nick, code) select id, 230399 - row_number() over (), private.new_code() from auth.users u where not exists (select from private.players p where p.user_id = u.id);
    insert into private.weeks (user_id, week, pts) select user_id, '{W}', 100 + (random() * 1000)::int from private.players on conflict do nothing""")
    pages = [board(U[0], week=W, off=k)['top'] for k in (0, 50, 100, 150)]; seen = [x[0] for p in pages for x in p]; ok([len(p) for p in pages][:2] == [50, 50] and len(seen) == len(set(seen)) and sorted((x[1] for p in pages for x in p), reverse=True) == [x[1] for p in pages for x in p], 'the list comes in pages of 50, without gaps or repeats '+str([len(p) for p in pages]))
    ok(all(isinstance(board(U[1], week=W, off=k)['top'], list) for k in (-5, 1e12, 'x', None, 1.5)), 'odd page numbers do no harm')
    sql("""insert into auth.users select gen_random_uuid() from generate_series(1, 100000);
    insert into private.players (user_id, nick, code) select id, x, private.new_code() from (select id, row_number() over () x from auth.users u where not exists (select from private.players p where p.user_id = u.id)) y where not exists (select from private.players p where p.nick = x) on conflict do nothing""")
    sql(f"insert into private.weeks (user_id, week, pts) select user_id, '{W}', (random() * 1399 + 1)::int from private.players on conflict do nothing; analyze private.weeks; analyze private.players; delete from private.pulse")
    r = [board(U[2], week=W) for _ in range(20)][-1]; ms = int(sql("select p95_ms from private.p95 where op='board'")); ok(ms <= 100, f'with {r["all"]:,} players, 95 of 100 answers take at most {ms} ms')

for f in (scores, people, doors, copies, crowd):
    print(f.__name__)
    try: f()
    except Exception as e: ok(False, f'{f.__name__} stopped: {type(e).__name__} {str(e)[:400]}')
print(f'{n - fails}/{n} passed'); sys.exit(bool(fails))
