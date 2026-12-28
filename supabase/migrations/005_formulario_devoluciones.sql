begin;

alter table public.returns
  alter column order_id drop not null,
  add column reference text,
  add column return_date date,
  add column customer text not null default '' check (char_length(customer) <= 160),
  add column phone text not null default '' check (char_length(phone) <= 20),
  add column city text not null default '' check (char_length(city) <= 100),
  add column product text not null default '' check (char_length(product) <= 160),
  add column recovered numeric(14,2) not null default 0 check (recovered >= 0),
  add column evidence_path text not null default '';

update public.returns r set reference = 'DV-' || left(r.id::text, 8), return_date = r.created_at::date,
  customer = o.customer, product = o.product
  from public.orders o where o.id = r.order_id;

alter table public.returns
  alter column reference set not null,
  alter column return_date set not null,
  add check (char_length(reference) between 1 and 60),
  add check (evidence_path = '' or evidence_path like company_id::text || '/%'),
  add unique (company_id, reference);

grant update (status, recovered) on public.returns to authenticated;

drop function public.returns_summary();
create function public.returns_summary()
returns table (total bigint, orders_returned bigint, cost numeric, recovered numeric, lost numeric)
language sql stable security invoker set search_path = '' as $$
  select count(*), count(distinct order_id), coalesce(sum(return_cost), 0), coalesce(sum(recovered), 0),
    coalesce(sum(greatest(value - recovered, 0)) filter (where status = 'cerrada'), 0)
  from public.returns;
$$;
revoke execute on function public.returns_summary() from public, anon;
grant execute on function public.returns_summary() to authenticated;

commit;
