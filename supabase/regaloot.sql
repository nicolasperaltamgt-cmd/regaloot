-- Regaloot, versión real. Reemplaza al borrador schema.sql mientras no haya compras.
-- Una fila por elemento, con número de versión: cada servidor pide solo lo que cambió y ningún cambio pisa a otro.
-- Nadie accede desde el navegador: solo el servidor de la app, con la clave secreta (service_role).
create table public.rg_estado (uno boolean primary key default true check (uno), version bigint not null default 0);
insert into public.rg_estado default values;
create table public.rg_filas (tipo text not null, id text not null, datos jsonb, version bigint not null, nacio bigint not null, primary key (tipo, id));
create index rg_filas_version on public.rg_filas (version);
create table public.rg_limites (clave text primary key, desde timestamptz not null, veces integer not null);
alter table public.rg_estado enable row level security;
alter table public.rg_filas enable row level security;
alter table public.rg_limites enable row level security;
revoke all on public.rg_estado, public.rg_filas, public.rg_limites from anon, authenticated;
grant select, insert, update, delete on public.rg_estado, public.rg_filas, public.rg_limites to service_role;

-- Cambios desde una versión. Las fotos viajan sin su contenido.
create function public.rg_leer(desde bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('version', e.version, 'filas', coalesce((select jsonb_agg(jsonb_build_object('t', f.tipo, 'i', f.id, 'n', f.nacio, 'd', case when f.tipo = 'media' then f.datos - 'data' else f.datos end) order by f.nacio, f.id)
    from public.rg_filas f where f.version > desde and (desde > 0 or f.datos is not null)), '[]'::jsonb)) from public.rg_estado e $$;

-- Guarda todo o nada. Si otro guardó antes, devuelve null y la app vuelve a intentar con los datos nuevos.
create function public.rg_guardar(base bigint, cambios jsonb) returns bigint language plpgsql set search_path = '' as $$
declare v bigint;
begin
  select version into v from public.rg_estado for update;
  if v <> base then return null; end if;
  v := v + 1;
  insert into public.rg_filas as f (tipo, id, datos, version, nacio)
    select c ->> 't', c ->> 'i', nullif(c -> 'd', 'null'::jsonb), v, v from jsonb_array_elements(cambios) c
    on conflict (tipo, id) do update set version = excluded.version, datos = case when f.tipo = 'media' and excluded.datos is not null then coalesce(f.datos, '{}'::jsonb) || excluded.datos else excluded.datos end;
  update public.rg_estado set version = v where uno;
  return v;
end $$;

create function public.rg_foto(foto text) returns text language sql stable set search_path = '' as $$ select datos ->> 'data' from public.rg_filas where tipo = 'media' and id = foto $$;

-- Límite de solicitudes compartido entre servidores. La clave llega cifrada: no se guarda la IP.
create function public.rg_limite(k text, maximo integer, ms integer) returns boolean language plpgsql set search_path = '' as $$
declare n integer;
begin
  if random() < 0.01 then delete from public.rg_limites where desde < now() - interval '1 day'; end if;
  insert into public.rg_limites as l (clave, desde, veces) values (k, now(), 1)
    on conflict (clave) do update set veces = case when l.desde < now() - make_interval(secs => ms / 1000.0) then 1 else l.veces + 1 end, desde = case when l.desde < now() - make_interval(secs => ms / 1000.0) then now() else l.desde end
    returning veces into n;
  return n > maximo;
end $$;
revoke execute on function public.rg_leer(bigint), public.rg_guardar(bigint, jsonb), public.rg_foto(text), public.rg_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rg_leer(bigint), public.rg_guardar(bigint, jsonb), public.rg_foto(text), public.rg_limite(text, integer, integer) to service_role;
