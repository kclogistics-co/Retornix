begin;

create table public.subscriptions (
  company_id uuid primary key references public.companies on delete cascade,
  plan text not null check (plan in ('starter','growth','business')),
  expires_at timestamptz not null
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  plan text not null,
  amount numeric(14,2) not null check (amount > 0),
  method text not null,
  reference text not null unique check (char_length(reference) between 3 and 80),
  created_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
revoke all on public.subscriptions, public.payments from anon, authenticated;

create function public.my_plan() returns text
language sql stable security definer set search_path = '' as $$
  select case when public.is_superadmin() then 'business' else (
    select s.plan from public.subscriptions s
    join public.company_members m on m.company_id = s.company_id
    where m.user_id = auth.uid() and s.expires_at > now() limit 1) end;
$$;

create function public.admin_subscriptions() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado'; end if;
  return (select coalesce(jsonb_agg(x), '[]') from (
    select c.id, c.name, s.plan, to_char(s.expires_at, 'YYYY-MM-DD') as expires,
      coalesce(s.expires_at > now(), false) as active,
      (select u.email from public.company_members m join auth.users u on u.id = m.user_id
        where m.company_id = c.id and m.role = 'admin' limit 1) as email
    from public.companies c left join public.subscriptions s on s.company_id = c.id
    order by c.created_at desc) x);
end $$;

create function public.admin_activate(cid uuid, new_plan text, amount numeric, method text, reference text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado'; end if;
  insert into public.payments (company_id, plan, amount, method, reference)
    values (cid, new_plan, amount, method, trim(reference));
  insert into public.subscriptions as s values (cid, new_plan, now() + interval '30 days')
    on conflict (company_id) do update set plan = excluded.plan,
      expires_at = case when s.plan = excluded.plan then greatest(s.expires_at, now()) + interval '30 days' else excluded.expires_at end;
end $$;

create function public.check_plan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.is_superadmin() then return new; end if;
  if not exists (select 1 from public.subscriptions s where s.company_id = new.company_id
      and s.expires_at > now() and (tg_argv[0] = 'starter' or s.plan <> 'starter')) then
    raise exception 'Plan inactivo';
  end if;
  return new;
end $$;

create trigger plan_orders before insert or update on public.orders for each row execute function public.check_plan('starter');
create trigger plan_returns before insert or update on public.returns for each row execute function public.check_plan('starter');
create trigger plan_claims before insert or update on public.claims for each row execute function public.check_plan('growth');

revoke execute on function public.my_plan(), public.admin_subscriptions(), public.admin_activate(uuid,text,numeric,text,text) from public, anon;
grant execute on function public.my_plan(), public.admin_subscriptions(), public.admin_activate(uuid,text,numeric,text,text) to authenticated;

insert into public.subscriptions select id, 'business', now() + interval '30 days' from public.companies;

commit;