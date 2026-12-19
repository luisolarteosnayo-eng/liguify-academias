-- =====================================================================
-- PANEL DE CONTROL LIGUIFY (superadmin) — Ejecutar completo. Idempotente.
--
-- · Superadmin = usuario en academias.superadmins (seed: Luis). Ve TODAS
--   las empresas del sistema con su plan, alumnos y sedes, y puede
--   activarlas/inactivarlas y editar el plan desde la pantalla
--   "🛡️ Panel Liguify" de la app.
-- · Una academia INACTIVA no puede entrar a la app (bloqueo al cargar);
--   el superadmin siempre entra, para poder reactivarla.
-- · Todo pasa por funciones SECURITY DEFINER que validan superadmin:
--   la tabla superadmins no tiene policies (nadie la lee por la API).
-- =====================================================================

-- 1) Columnas de control en academias (plan_suscripcion ya existe)
alter table academias.academias add column if not exists activa boolean not null default true;
alter table academias.academias add column if not exists plan_monto numeric(10,2);   -- S/ mensual acordado

-- 2) Superadmins
create table if not exists academias.superadmins (
  user_id    uuid primary key,
  email      text,
  created_at timestamptz not null default now()
);
alter table academias.superadmins enable row level security;
-- (sin policies a propósito: solo las funciones definer la consultan)

insert into academias.superadmins (user_id, email)
select id, email from auth.users where email = 'luisolarteosnayo@gmail.com'
on conflict (user_id) do nothing;

create or replace function academias.es_superadmin()
returns boolean
language sql stable security definer set search_path = academias, public as
$$ select exists (select 1 from academias.superadmins where user_id = auth.uid()) $$;
grant execute on function academias.es_superadmin() to authenticated;

-- 3) Listado del panel: todas las academias con sus números
create or replace function academias.panel_academias()
returns jsonb
language plpgsql security definer set search_path = academias, public as $$
begin
  if not academias.es_superadmin() then
    raise exception 'Solo el panel de control de Liguify';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',         a.id,
      'nombre',     a.nombre_academia,
      'activa',     coalesce(a.activa, true),
      'plan',       a.plan_suscripcion,
      'plan_monto', a.plan_monto,
      'creada',     a.created_at::date,
      'sedes',      (select count(*) from academias.sedes s
                      where s.academia_id = a.id and s.activo is not false),
      'alumnos',    (select count(*) from academias.jugadores j
                      join academias.sedes s on s.id = j.sede_id
                      where s.academia_id = a.id and j.estado_alumno = 'activo'),
      'usuarios',   (select count(*) from academias.perfiles p
                      where p.academia_id = a.id),
      'landing',    (select l.slug from academias.landings l
                      where l.academia_id = a.id and l.estado = 'publicado' limit 1)
    ) order by a.nombre_academia)
    from academias.academias a
  ), '[]'::jsonb);
end $$;
grant execute on function academias.panel_academias() to authenticated;

-- 4) Actualizar una academia desde el panel (estado y plan)
create or replace function academias.panel_actualizar(
  p_academia uuid, p_activa boolean, p_plan text, p_monto numeric)
returns void
language plpgsql security definer set search_path = academias, public as $$
begin
  if not academias.es_superadmin() then
    raise exception 'Solo el panel de control de Liguify';
  end if;
  update academias.academias set
    activa           = coalesce(p_activa, activa),
    plan_suscripcion = coalesce(p_plan, plan_suscripcion),
    plan_monto       = p_monto
  where id = p_academia;
end $$;
grant execute on function academias.panel_actualizar(uuid, boolean, text, numeric) to authenticated;
