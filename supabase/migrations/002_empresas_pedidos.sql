begin;

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  created_at timestamptz not null default now()
);

create table public.company_members (
  company_id uuid not null references public.companies on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('admin','manager','operator','analyst')),
  primary key (company_id, user_id)
);
create index on public.company_members (user_id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  number text not null check (char_length(number) between 1 and 60),
  customer text not null check (char_length(customer) between 1 and 160),
  product text not null check (char_length(product) between 1 and 160),
  carrier text not null default '' check (char_length(carrier) <= 100),
  total numeric(14,2) not null check (total >= 0),
  status text not null default 'pendiente' check (status in ('pendiente','en_camino','entregado','no_entregado','devuelto')),
  created_at timestamptz not null default now(),
  unique (company_id, number)
);

create function public.has_role(cid uuid, roles text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.company_members m
    where m.company_id = cid and m.user_id = auth.uid() and m.role = any(roles));
$$;

create function public.create_company(company_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sin sesion'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if exists (select 1 from public.company_members where user_id = auth.uid()) then
    raise exception 'El usuario ya tiene empresa';
  end if;
  insert into public.companies (name) values (trim(company_name)) returning id into cid;
  insert into public.company_members values (cid, auth.uid(), 'admin');
  return cid;
end $$;

alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.orders enable row level security;

revoke all on public.companies, public.company_members, public.orders from anon, authenticated;
grant select on public.companies, public.company_members to authenticated;
grant select, insert on public.orders to authenticated;
grant update (status) on public.orders to authenticated;
revoke execute on function public.create_company(text), public.has_role(uuid, text[]) from public, anon;
grant execute on function public.create_company(text), public.has_role(uuid, text[]) to authenticated;

create policy ver_empresa on public.companies for select to authenticated
  using (public.has_role(id, array['admin','manager','operator','analyst']));
create policy ver_membresia on public.company_members for select to authenticated
  using (user_id = auth.uid());
create policy ver_pedidos on public.orders for select to authenticated
  using (public.has_role(company_id, array['admin','manager','operator','analyst']));
create policy crear_pedidos on public.orders for insert to authenticated
  with check (public.has_role(company_id, array['admin','manager','operator']));
create policy editar_pedidos on public.orders for update to authenticated
  using (public.has_role(company_id, array['admin','manager','operator']));

commit;
