-- =====================================================================
-- LIGUIFY ACADEMIAS — Dashboard Gerencial consolidado (multi-empresa)
-- El gerente (rol admin) ve en un solo panel TODAS las empresas donde
-- tiene perfil de admin, con sus sedes. El RLS normal limita cada
-- consulta a la empresa activa; esta función (security definer) agrega
-- los datos de todas y devuelve solo AGREGADOS por sede (sin datos
-- personales de alumnos ni tutores).
-- Las reglas replican el Dashboard Gerencial de la app:
--   · Ingresos  = aplicaciones (>0) de pagos APROBADOS del periodo
--   · Gastos    = egresos del periodo
--   · Pendiente = cargos con saldo, excluyendo alumnos de baja
--   · Cobranza del periodo = cargos facturados en el mes (CR por ciclo,
--     CNR por vencimiento): cobrado vs pendiente (sin bajas)
--   · Nuevos    = altas del periodo (sin prospectos, y sin prospectos
--     dados de baja que nunca tuvieron track)
--   · Bajas     = bajas del periodo que sí tuvieron track
-- Series por día y sede: cobros (S/) e inscritos nuevos (conteo).
-- Ejecutar completo en el SQL Editor (Run). Idempotente.
-- =====================================================================

create or replace function academias.dash_gerencial(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = academias, public
as $$
declare
  v_uid uuid := auth.uid();
  v_out jsonb;
begin
  if v_uid is null then
    raise exception 'No autenticado';
  end if;

  with mis_empresas as (
    select p.academia_id, a.nombre_academia
    from academias.perfiles p
    join academias.academias a on a.id = p.academia_id
    where p.user_id = v_uid and p.rol = 'admin'
  ),
  mis_sedes as (
    select s.id, s.nombre_sede, e.nombre_academia
    from academias.sedes s
    join mis_empresas e on e.academia_id = s.academia_id
    where s.activo is not false
  ),
  jug as (
    select j.id, j.sede_id, j.estado_alumno, j.fecha_registro, j.prueba_fecha,
           j.baja_fecha, j.fue_prospecto
    from academias.jugadores j
    join mis_sedes s on s.id = j.sede_id
  ),
  con_track as (
    select distinct i.jugador_id
    from academias.inscripciones i join jug j on j.id = i.jugador_id
  ),
  ingresos as (
    select j.sede_id, sum(pc.monto) m
    from academias.pagos pg
    join academias.pago_cargo pc on pc.pago_id = pg.id and pc.monto > 0
    join jug j on j.id = pg.jugador_id
    where pg.estado = 'aprobado' and pg.fecha between p_desde and p_hasta
    group by 1
  ),
  gastos as (
    select e.sede_id, sum(e.monto) m
    from academias.egresos e
    join mis_sedes s on s.id = e.sede_id
    where coalesce(e.fecha, e.created_at::date) between p_desde and p_hasta
    group by 1
  ),
  cxc as (
    select j.sede_id, sum(c.monto - coalesce(c.pagado_monto, 0)) m
    from academias.cargos c
    join jug j on j.id = c.jugador_id and j.estado_alumno <> 'baja'
    where (c.monto - coalesce(c.pagado_monto, 0)) > 0
    group by 1
  ),
  cargos_p as (
    select j.sede_id, j.estado_alumno, c.monto, coalesce(c.pagado_monto, 0) pagado
    from academias.cargos c
    join jug j on j.id = c.jugador_id
    where coalesce(c.ciclo_inicio,
                   case when c.periodo ~ '^\d{4}-\d{2}$'
                        then to_date(c.periodo || '-01', 'YYYY-MM-DD') end,
                   c.fecha_vencimiento) between p_desde and p_hasta
  ),
  cobranza as (
    select sede_id,
           sum(least(pagado, monto)) cobrado,
           coalesce(sum(greatest(0, monto - pagado)) filter (where estado_alumno <> 'baja'), 0) pend
    from cargos_p group by 1
  ),
  nuevos as (
    select j.sede_id, j.fecha_registro
    from jug j
    where j.fecha_registro between p_desde and p_hasta
      and j.estado_alumno <> 'prospecto'
      and not (j.estado_alumno = 'baja' and j.fue_prospecto
               and not exists (select 1 from con_track t where t.jugador_id = j.id))
  ),
  pruebas as (
    select j.sede_id, count(*) n from jug j
    where j.prueba_fecha between p_desde and p_hasta group by 1
  ),
  bajas as (
    select j.sede_id, count(*) n from jug j
    where j.estado_alumno = 'baja' and j.baja_fecha between p_desde and p_hasta
      and exists (select 1 from con_track t where t.jugador_id = j.id)
    group by 1
  ),
  cobros_dia as (
    select coalesce(pg.sede_id, j.sede_id) sede_id, pg.fecha dia, sum(pg.monto) monto
    from academias.pagos pg
    left join jug j on j.id = pg.jugador_id
    where pg.estado = 'aprobado' and pg.fecha between p_desde and p_hasta
      and coalesce(pg.sede_id, j.sede_id) in (select id from mis_sedes)
    group by 1, 2
  ),
  nuevos_dia as (
    select sede_id, fecha_registro dia, count(*) n from nuevos group by 1, 2
  ),
  -- Para los comparativos entre sedes (ex Dashboard Franquicias):
  -- alumnos activos hoy, capacidad total de sus tracks activos y
  -- pagos del periodo aun pendientes de aprobar
  activos as (
    select sede_id, count(*) n from jug where estado_alumno = 'activo' group by 1
  ),
  capacidad as (
    select t.sede_id, sum(coalesce(t.capacidad_maxima, 0)) cap
    from academias.tracks t
    join mis_sedes s on s.id = t.sede_id
    where t.activo is not false
    group by 1
  ),
  por_aprobar as (
    select coalesce(pg.sede_id, j.sede_id) sede_id, sum(pg.monto) m
    from academias.pagos pg
    left join jug j on j.id = pg.jugador_id
    where pg.estado = 'pendiente' and pg.fecha between p_desde and p_hasta
      and coalesce(pg.sede_id, j.sede_id) in (select id from mis_sedes)
    group by 1
  )
  select jsonb_build_object(
    'empresas', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', academia_id, 'nombre', nombre_academia) order by nombre_academia), '[]'::jsonb)
      from mis_empresas),
    'sedes', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'nombre', s.nombre_sede, 'empresa', s.nombre_academia,
        'ingresos', coalesce(i.m, 0), 'gastos', coalesce(g.m, 0),
        'por_cobrar', coalesce(x.m, 0),
        'cobrado_p', coalesce(cb.cobrado, 0), 'pend_p', coalesce(cb.pend, 0),
        'nuevos', coalesce(nv.n, 0), 'pruebas', coalesce(pr.n, 0), 'bajas', coalesce(bj.n, 0),
        'activos', coalesce(ac.n, 0), 'capacidad', coalesce(cp.cap, 0),
        'por_aprobar', coalesce(pa.m, 0)
      ) order by s.nombre_academia, s.nombre_sede), '[]'::jsonb)
      from mis_sedes s
      left join ingresos i on i.sede_id = s.id
      left join gastos g on g.sede_id = s.id
      left join cxc x on x.sede_id = s.id
      left join cobranza cb on cb.sede_id = s.id
      left join (select sede_id, count(*) n from nuevos group by 1) nv on nv.sede_id = s.id
      left join pruebas pr on pr.sede_id = s.id
      left join bajas bj on bj.sede_id = s.id
      left join activos ac on ac.sede_id = s.id
      left join capacidad cp on cp.sede_id = s.id
      left join por_aprobar pa on pa.sede_id = s.id),
    'cobros_dia', (select coalesce(jsonb_agg(jsonb_build_object(
        'dia', dia, 'sede_id', sede_id, 'monto', monto) order by dia), '[]'::jsonb) from cobros_dia),
    'nuevos_dia', (select coalesce(jsonb_agg(jsonb_build_object(
        'dia', dia, 'sede_id', sede_id, 'n', n) order by dia), '[]'::jsonb) from nuevos_dia)
  ) into v_out;

  return v_out;
end $$;

grant execute on function academias.dash_gerencial(date, date) to authenticated;
