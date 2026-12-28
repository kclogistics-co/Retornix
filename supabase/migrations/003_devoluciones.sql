begin;

alter table public.orders add unique (company_id, id);

create table public.returns (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  order_id uuid not null,
  reason text not null check (char_length(reason) between 1 and 200),
  quantity integer not null check (quantity > 0),
  value numeric(14,2) not null check (value >= 0),
  return_cost numeric(14,2) not null default 0 check (return_cost >= 0),
  responsible text not null default '' check (char_length(responsible) <= 120),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'solicitada' check (status in ('solicitada','en_transito','recibida','cerrada','rechazada')),
  created_at timestamptz not null default now(),
  foreign key (company_id, order_id) references public.orders (company_id, id) on delete cascade
);
create index on public.returns (company_id, created_at desc);

create table public.return_history (
  id bigint generated always as identity primary key,
  return_id uuid not null references public.returns on delete cascade,
  company_id uuid not null,
  status text not null,
  user_id uuid,
  created_at timestamptz not null default now()
);

create function public.log_return() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.return_history (return_id, company_id, status, user_id)
    values (new.id, new.company_id, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger returns_log after insert or update on public.returns
  for each row execute function public.log_return();

create function public.returns_summary()
returns table (total bigint, orders_returned bigint, cost numeric)
language sql stable security invoker set search_path = '' as $$
  select count(*), count(distinct order_id), coalesce(sum(return_cost), 0) from public.returns;
$$;

alter table public.returns enable row level security;
alter table public.return_history enable row level security;
revoke all on public.returns, public.return_history from anon, authenticated;
grant select, insert on public.returns to authenticated;
grant update (status) on public.returns to authenticated;
grant select on public.return_history to authenticated;
revoke execute on function public.returns_summary(), public.log_return() from public, anon;
grant execute on function public.returns_summary() to authenticated;

create policy ver on public.returns for select to authenticated
  using (public.has_role(company_id, array['admin','manager','operator','analyst']));
create policy crear on public.returns for insert to authenticated
  with check (public.has_role(company_id, array['admin','manager','operator']));
create policy editar on public.returns for update to authenticated
  using (public.has_role(company_id, array['admin','manager','operator']));
create policy ver on public.return_history for select to authenticated
  using (public.has_role(company_id, array['admin','manager','operator','analyst']));

commit;
