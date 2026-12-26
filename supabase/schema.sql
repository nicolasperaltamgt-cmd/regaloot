-- Regaloot: esquema para Supabase. BORRADOR: todavía no se aplicó en ningún proyecto.
-- Regla principal: lo logístico (punto y código) vive en tablas aparte que ni el comprador ni el comercio pueden leer.
-- Las compras, los cambios de estado y los códigos se escriben solo desde el servidor (service_role), después de validar.
create type rol as enum ('creador', 'comercio', 'sponsor', 'admin');
create type estado_pedido as enum ('iniciado', 'pagado', 'preparando', 'en_camino', 'disponible', 'retirado', 'incidencia', 'devolucion', 'reembolsado');
create type estado_reclamo as enum ('abierto', 'aprobado', 'resuelto', 'rechazado');

create table usuarios (id uuid primary key references auth.users on delete cascade, nombre text not null, rol rol not null, referencia text not null, bloqueado boolean not null default false);
create table creadores (handle text primary key check (handle ~ '^[a-z0-9_]{3,30}$'), nombre text not null, bio text not null default '', avatar text, portada text, color text not null, nicho text not null, redes jsonb not null default '{}', privacidad jsonb not null default '{}', suspendido boolean not null default false);
create table puntos (id text primary key, nombre text not null, tipo text not null, zona text not null, horario text not null, nocturno boolean not null, finde boolean not null, activo boolean not null default true);
create table comercios (id text primary key, nombre text not null, descripcion text, comision numeric(5,2) not null check (comision between 0 and 60));
create table productos (id text primary key, comercio_id text not null references comercios, nombre text not null, categoria text not null, precio integer not null check (precio > 0), descripcion text, foto text, variantes text[] not null default '{}', stock integer not null check (stock >= 0), activo boolean not null default true);
create table deseos (id uuid primary key default gen_random_uuid(), handle text not null references creadores on delete cascade, producto_id text not null references productos, maximo integer not null check (maximo > 0), recibidos integer not null default 0 check (recibidos >= 0 and recibidos <= maximo), destacado boolean not null default false, nota text not null default '', unique (handle, producto_id));
create table pedidos (id uuid primary key default gen_random_uuid(), codigo text unique not null, handle text not null references creadores, producto_id text not null references productos, comercio_id text not null references comercios, variante text, costos jsonb not null, comision integer not null, margen integer not null, mensaje text not null default '', oculto boolean not null default false, estado estado_pedido not null default 'iniciado', agradecimiento text, creado timestamptz not null default now());
create table pedido_eventos (id bigint generated always as identity primary key, pedido_id uuid not null references pedidos on delete cascade, estado estado_pedido not null, creado timestamptz not null default now());
create table reclamos (id uuid primary key default gen_random_uuid(), pedido_id uuid not null references pedidos, motivo text not null, detalle text not null, solucion text not null, estado estado_reclamo not null default 'abierto', creado timestamptz not null default now());
create table campanas (id uuid primary key default gen_random_uuid(), sponsor text not null, nombre text not null, estado text not null, presupuesto integer not null check (presupuesto >= 0), usado integer not null default 0 check (usado <= presupuesto), porcentaje integer not null check (porcentaje between 1 and 100), productos text[] not null, handles text[] not null);
-- Privadas
create table privado_creador (handle text primary key references creadores on delete cascade, punto_id text references puntos, clave_alerta text unique not null);
create table privado_pedido (pedido_id uuid primary key references pedidos on delete cascade, token_hash text unique not null, punto_id text not null references puntos, codigo_retiro_cifrado text, comprador_nombre text not null, comprador_email text not null, muestra_nombre boolean not null);
create table solicitudes (id uuid primary key default gen_random_uuid(), empresa text not null, nombre text not null, email text not null, tipo text not null, mensaje text, fundador boolean not null default false, estado text not null default 'nueva', creado timestamptz not null default now());
create table reportes (id uuid primary key default gen_random_uuid(), handle text not null references creadores, motivo text not null, estado text not null default 'abierto', creado timestamptz not null default now());
create table finanzas (id boolean primary key default true check (id), valores jsonb not null);
create table auditoria (id bigint generated always as identity primary key, actor text not null, accion text not null, sobre text not null, creado timestamptz not null default now());

create index on productos (comercio_id); create index on deseos (handle); create index on pedidos (handle, creado desc); create index on pedidos (comercio_id, creado desc); create index on pedido_eventos (pedido_id); create index on reclamos (pedido_id);

create schema if not exists interno; revoke all on schema interno from public; grant usage on schema interno to anon, authenticated;
create function interno.soy(r rol) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.usuarios u where u.id = (select auth.uid()) and u.rol = r and not u.bloqueado) $$;
create function interno.mio(r rol, x text) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.usuarios u where u.id = (select auth.uid()) and u.rol = r and u.referencia = x and not u.bloqueado) $$;

do $$ declare t text; begin foreach t in array array['usuarios','creadores','puntos','comercios','productos','deseos','pedidos','pedido_eventos','reclamos','campanas','privado_creador','privado_pedido','solicitudes','reportes','finanzas','auditoria'] loop execute format('alter table public.%I enable row level security', t); execute format('revoke insert, update, delete on public.%I from anon, authenticated', t); end loop; end $$;

create policy "propio" on usuarios for select to authenticated using (id = (select auth.uid()));
create policy "publico" on creadores for select to anon, authenticated using (not suspendido);
create policy "publico" on productos for select to anon, authenticated using (activo);
create policy "publico" on deseos for select to anon, authenticated using (true);
create policy "creadores" on puntos for select to authenticated using (activo and interno.soy('creador'));
create policy "propio" on privado_creador for select to authenticated using (interno.mio('creador', handle));
create policy "propio" on campanas for select to authenticated using (interno.mio('sponsor', sponsor));
create policy "propio" on comercios for select to authenticated using (interno.mio('comercio', id));
-- Sin política: pedidos, pedido_eventos, reclamos, privado_pedido, solicitudes, reportes, finanzas y auditoria.
-- Los entrega el servidor ya recortados según el rol (src/domain/views.ts), porque RLS filtra filas y no columnas.
