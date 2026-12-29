begin;

create function public.is_support() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in ('superadmin','support'), false);
$$;

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  email text not null default coalesce(auth.jwt() ->> 'email', ''),
  kind text not null check (kind in ('Ayuda','Consulta','Problema')),
  subject text not null check (char_length(subject) between 1 and 150),
  message text not null check (char_length(message) between 1 and 2000),
  photo_path text not null default '' check (photo_path = '' or photo_path like user_id::text || '/%'),
  status text not null default 'abierto' check (status in ('abierto','en_proceso','resuelto')),
  assigned_to text not null default '' check (char_length(assigned_to) <= 160),
  created_at timestamptz not null default now()
);

create table public.ticket_messages (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets on delete cascade,
  from_support boolean not null default public.is_support(),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;
revoke all on public.tickets, public.ticket_messages from anon, authenticated;
grant select on public.tickets, public.ticket_messages to authenticated;
grant insert (kind, subject, message, photo_path) on public.tickets to authenticated;
grant update (status, assigned_to) on public.tickets to authenticated;
grant insert (ticket_id, body) on public.ticket_messages to authenticated;

create policy ver on public.tickets for select to authenticated
  using (user_id = auth.uid() or public.is_support());
create policy crear on public.tickets for insert to authenticated
  with check (user_id = auth.uid());
create policy gestionar on public.tickets for update to authenticated
  using (public.is_support());
create policy ver on public.ticket_messages for select to authenticated
  using (exists (select 1 from public.tickets t where t.id = ticket_id));
create policy responder on public.ticket_messages for insert to authenticated
  with check (exists (select 1 from public.tickets t where t.id = ticket_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('soporte', 'soporte', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']);
create policy soporte_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'soporte' and (storage.foldername(name))[1] = auth.uid()::text);
create policy soporte_ver on storage.objects for select to authenticated
  using (bucket_id = 'soporte' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_support()));

commit;
