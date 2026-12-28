begin;

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  order_id uuid not null,
  description text not null check (char_length(description) between 1 and 1000),
  claimed numeric(14,2) not null check (claimed >= 0),
  recovered numeric(14,2) not null default 0 check (recovered >= 0),
  responsible text not null default '' check (char_length(responsible) <= 120),
  solution text not null default '' check (char_length(solution) <= 1000),
  status text not null default 'abierta' check (status in ('abierta','en_gestion','resuelta','rechazada')),
  created_at timestamptz not null default now(),
  unique (company_id, id),
  foreign key (company_id, order_id) references public.orders (company_id, id) on delete cascade
);

create table public.claim_evidence (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  claim_id uuid not null,
  path text not null unique,
  name text not null check (char_length(name) <= 200),
  created_at timestamptz not null default now(),
  check (path like company_id::text || '/' || claim_id::text || '/%'),
  foreign key (company_id, claim_id) references public.claims (company_id, id) on delete cascade
);

create function public.claims_summary()
returns table (pending bigint, recovered numeric, lost numeric)
language sql stable security invoker set search_path = '' as $$
  select count(*) filter (where status in ('abierta','en_gestion')),
    coalesce(sum(recovered), 0),
    coalesce(sum(greatest(claimed - recovered, 0)) filter (where status in ('resuelta','rechazada')), 0)
  from public.claims;
$$;

alter table public.claims enable row level security;
alter table public.claim_evidence enable row level security;
revoke all on public.claims, public.claim_evidence from anon, authenticated;
grant select, insert on public.claims to authenticated;
grant update (status, recovered, solution) on public.claims to authenticated;
grant select, insert, delete on public.claim_evidence to authenticated;
revoke execute on function public.claims_summary() from public, anon;
grant execute on function public.claims_summary() to authenticated;

create policy ver on public.claims for select to authenticated
  using (public.has_role(company_id, array['admin','manager','operator','analyst']));
create policy crear on public.claims for insert to authenticated
  with check (public.has_role(company_id, array['admin','manager','operator']));
create policy editar on public.claims for update to authenticated
  using (public.has_role(company_id, array['admin','manager','operator']));
create policy ver on public.claim_evidence for select to authenticated
  using (public.has_role(company_id, array['admin','manager','operator','analyst']));
create policy crear on public.claim_evidence for insert to authenticated
  with check (public.has_role(company_id, array['admin','manager','operator']));
create policy borrar on public.claim_evidence for delete to authenticated
  using (public.has_role(company_id, array['admin','manager']));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidencias', 'evidencias', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']);

create policy evidencias_ver on storage.objects for select to authenticated
  using (bucket_id = 'evidencias' and exists (select 1 from public.company_members m
    where m.user_id = auth.uid() and m.company_id::text = (storage.foldername(name))[1]));
create policy evidencias_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'evidencias' and exists (select 1 from public.company_members m
    where m.user_id = auth.uid() and m.role <> 'analyst' and m.company_id::text = (storage.foldername(name))[1]));
create policy evidencias_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'evidencias' and exists (select 1 from public.company_members m
    where m.user_id = auth.uid() and m.role in ('admin','manager') and m.company_id::text = (storage.foldername(name))[1]));

commit;
