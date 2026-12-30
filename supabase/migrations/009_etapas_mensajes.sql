begin;

do $$
declare c record;
begin
  for c in select conname, conrelid::regclass as t from pg_constraint
    where contype = 'c' and conrelid in ('public.message_logs'::regclass, 'public.message_templates'::regclass)
      and pg_get_constraintdef(oid) like '%stage%'
  loop execute format('alter table %s drop constraint %I', c.t, c.conname); end loop;
end $$;

alter table public.message_logs add constraint message_logs_stage_check
  check (stage in ('confirmacion','guia','reparto','oficina','ultimo_aviso','novedad','guia_cancelada','gracias'));
alter table public.message_templates add constraint message_templates_stage_check
  check (stage in ('confirmacion','guia','reparto','oficina','ultimo_aviso','novedad','guia_cancelada','gracias'));

create or replace function public.queue_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare step text; state text := upper(coalesce(new.carrier_state, ''));
begin
  step := case
    when new.status = 'devuelto' then null
    when new.status = 'entregado' then 'gracias'
    when state like '%ANULAD%' or state like '%CANCELAD%' or (new.status = 'cancelado' and coalesce(new.guide, '') <> '') then 'guia_cancelada'
    when new.status = 'cancelado' then null
    when state like '%ULTIMO AVISO%' then 'ultimo_aviso'
    when state like '%OFICINA%' then
      case when exists (select 1 from public.message_logs where order_id = new.id and stage = 'oficina' and created_at < now() - interval '3 days')
        then 'ultimo_aviso' else 'oficina' end
    when state like '%NOVEDAD%' or new.status = 'no_entregado' then 'novedad'
    when state = 'EN REPARTO' then 'reparto'
    when new.status = 'pendiente' and coalesce(new.guide, '') = '' then 'confirmacion'
    when coalesce(new.guide, '') <> '' then 'guia'
  end;
  update public.message_logs set status = 'omitido'
  where order_id = new.id and status = 'pendiente' and stage is distinct from step;
  if step is not null and new.created_at > now() - interval '15 days' then
    insert into public.message_logs as m (company_id, order_id, stage) values (new.company_id, new.id, step)
    on conflict (order_id, stage) do update set status = 'pendiente' where m.status = 'omitido';
  end if;
  return new;
end $$;

commit;
