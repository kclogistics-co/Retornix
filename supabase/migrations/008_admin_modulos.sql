begin;

create function public.is_superadmin() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'superadmin', false);
$$;

create table public.admin_plans (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 1 and 60), price numeric(14,2) not null check (price >= 0), order_limit integer not null check (order_limit >= 0), created_at timestamptz not null default now());
create table public.admin_providers (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 1 and 120), service text not null check (char_length(service) between 1 and 120), contact text not null default '' check (char_length(contact) <= 160), created_at timestamptz not null default now());
create table public.admin_notices (id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 1 and 120), body text not null check (char_length(body) between 1 and 500), created_at timestamptz not null default now());

alter table public.admin_plans enable row level security;
alter table public.admin_providers enable row level security;
alter table public.admin_notices enable row level security;
revoke all on public.admin_plans, public.admin_providers, public.admin_notices from anon, authenticated;
grant select, insert, delete on public.admin_plans, public.admin_providers, public.admin_notices to authenticated;
create policy solo_super on public.admin_plans for all to authenticated using (public.is_superadmin()) with check (public.is_superadmin());
create policy solo_super on public.admin_providers for all to authenticated using (public.is_superadmin()) with check (public.is_superadmin());
create policy solo_super on public.admin_notices for all to authenticated using (public.is_superadmin()) with check (public.is_superadmin());
create policy leer_avisos on public.admin_notices for select to authenticated using (true);

create function public.admin_list(section text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare result json;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  if section = 'empresas' then
    select json_agg(x) into result from (select c.name as "Empresa",
      (select count(*) from public.company_members m where m.company_id = c.id) as "Usuarios",
      (select count(*) from public.orders o where o.company_id = c.id) as "Pedidos",
      (select count(*) from public.returns r where r.company_id = c.id) as "Devoluciones",
      to_char(c.created_at, 'YYYY-MM-DD') as "Registro"
      from public.companies c order by c.created_at desc) x;
  elsif section = 'usuarios' then
    select json_agg(x) into result from (select u.email as "Correo", c.name as "Empresa",
      coalesce(u.raw_app_meta_data ->> 'role', m.role) as "Rol",
      to_char(u.last_sign_in_at, 'YYYY-MM-DD') as "Último acceso", to_char(u.created_at, 'YYYY-MM-DD') as "Registro"
      from auth.users u left join public.company_members m on m.user_id = u.id
      left join public.companies c on c.id = m.company_id order by u.created_at desc) x;
  elsif section = 'devoluciones' then
    select json_agg(x) into result from (select c.name as "Empresa", r.reference as "Referencia", r.customer as "Cliente",
      r.product as "Producto", r.reason as "Motivo", r.value as "Valor", r.recovered as "Recuperado", r.status as "Estado", r.return_date as "Fecha"
      from public.returns r join public.companies c on c.id = r.company_id order by r.created_at desc) x;
  elsif section = 'analitica' then
    select json_agg(x) into result from (select to_char(return_date, 'YYYY-MM') as "Mes", reason as "Motivo",
      count(*) as "Casos", sum(value) as "Valor", sum(recovered) as "Recuperado"
      from public.returns group by 1, 2 order by 1 desc, 3 desc) x;
  elsif section = 'reportes' then
    select json_agg(x) into result from (select c.name as "Empresa", count(r.id) as "Devoluciones",
      coalesce(sum(r.value), 0) as "Valor devuelto", coalesce(sum(r.recovered), 0) as "Recuperado", coalesce(sum(r.return_cost), 0) as "Costo de envíos"
      from public.companies c left join public.returns r on r.company_id = c.id group by c.id, c.name order by 3 desc) x;
  end if;
  return coalesce(result, '[]'::json);
end $$;
revoke execute on function public.admin_list(text) from public, anon;
grant execute on function public.admin_list(text) to authenticated;

commit;
