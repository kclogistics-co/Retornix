begin;

create function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'superadmin' then
    raise exception 'No autorizado' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'companies', (select count(*) from public.companies),
    'active_users', (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'users', (select count(*) from auth.users),
    'returns', (select count(*) from public.returns),
    'recovered', (select coalesce(sum(recovered), 0) from public.returns) + (select coalesce(sum(recovered), 0) from public.claims),
    'lost', (select coalesce(sum(return_cost), 0) + coalesce(sum(greatest(value - recovered, 0)) filter (where status = 'cerrada'), 0) from public.returns)
      + (select coalesce(sum(greatest(claimed - recovered, 0)) filter (where status in ('resuelta','rechazada')), 0) from public.claims),
    'tickets', (select count(*) from public.tickets where status <> 'resuelto'),
    'demos', (select count(*) from public.demo_requests),
    'latest', (select coalesce(jsonb_agg(x), '[]') from (select name, created_at from public.companies order by created_at desc limit 5) x),
    'growth', (select jsonb_agg(jsonb_build_object('month', to_char(m, 'MM/YY'),
        'total', (select count(*) from public.companies c where c.created_at < m + interval '1 month')) order by m)
      from generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') m)
  );
end $$;

revoke execute on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

commit;
