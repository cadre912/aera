-- AERA's cloud: one private, encrypted copy per account. The phone always keeps the main copy.

create table public.saves (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  rev        bigint not null default 1 check (rev > 0),
  data       text not null check (octet_length(data) between 40 and 2000000),
  updated_at timestamptz not null default now()
);
comment on table public.saves is 'One encrypted copy of a person''s AERA data. rev goes up by one with every save, so two phones never overwrite each other.';

-- Only the signed-in owner can see or change a row. Visitors without an account have no rights at all.
alter table public.saves enable row level security;
revoke all on public.saves from public, anon, authenticated;
grant select on public.saves to authenticated;
grant insert (data), update (data, rev, updated_at) on public.saves to authenticated;
create policy "read own save"   on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own save"    on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own save" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Saves only if nobody saved since revision "base" (0: the account has no copy yet). Returns the new revision, or null if another phone was first.
create function public.push_save(base bigint, body text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare r bigint;
begin
  if base = 0 then
    insert into public.saves (data) values (body) on conflict (user_id) do nothing returning rev into r;
  else
    update public.saves set data = body, rev = rev + 1, updated_at = now()
    where user_id = (select auth.uid()) and rev = base returning rev into r;
  end if;
  return r;
end $$;
revoke execute on function public.push_save(bigint, text) from public, anon;
grant execute on function public.push_save(bigint, text) to authenticated;

-- "Delete my account": removes the account, and its copy with it. The part with extra rights is kept out of the public API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create function private.delete_me() returns void
language sql security definer set search_path = '' as $$ delete from auth.users where id = (select auth.uid()) $$;
revoke execute on function private.delete_me() from public, anon;
grant execute on function private.delete_me() to authenticated;
create function public.delete_me() returns void
language sql security invoker set search_path = '' as $$ select private.delete_me() $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
