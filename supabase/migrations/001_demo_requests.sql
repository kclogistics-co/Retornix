create table public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 100),
  company text not null check (char_length(company) <= 120),
  email text not null check (char_length(email) <= 160),
  phone text not null check (char_length(phone) <= 30),
  sector text not null,
  monthly_orders text not null,
  message text check (char_length(message) <= 1000),
  consent_at timestamptz not null
);
-- Sin políticas: el navegador no puede leer ni escribir. Solo el servidor.
alter table public.demo_requests enable row level security;
revoke all on public.demo_requests from anon, authenticated;
grant select, insert on public.demo_requests to service_role;
