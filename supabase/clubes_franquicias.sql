-- =====================================================================
-- LIGUIFY ACADEMIAS — Jerarquía CLUB → EMPRESA → SEDE + migración Vom Sport
-- Ejecutar COMPLETO una sola vez en el SQL Editor (Run). Atómico: si algo
-- falla, no cambia nada. Termina con un resumen y la lista de avisos.
--
-- Qué hace:
-- 1) Crea academias.clubes (la marca deportiva) y club_id en sedes/landings.
--    · Club "Tales Academy"  ← sedes cuyo nombre contiene "tales"
--    · Club "Sporting Cristal" ← sedes cuyo nombre contiene "cristal"
-- 2) Renombra la empresa VOM SPORT → TALES ACADEMY (conserva sus sedes Tales).
-- 3) Saca cada sede Cristal de Vom Sport y crea UNA EMPRESA NUEVA POR SEDE
--    (franquiciados independientes, como Cristal Arequipa), moviendo todo lo
--    de esa sede: staff, perfiles de usuario, tutores y alumnos, catálogos
--    (CNR/medios/ciclos/promos copiados y re-mapeados), almacén, egresos,
--    procesos de facturación, WhatsApp, evaluaciones y links de pago.
--
-- Casos especiales que resuelve:
-- · Tutor con hijos en 2 empresas (p. ej. uno en Tales y otro en Cristal):
--   se DUPLICA el tutor en la empresa nueva y cada hijo queda con el suyo.
--   Sale listado en los avisos.
-- · Los RUC/series SUNAT ya viven en la SEDE: viajan solos con ella.
-- · La facturación de Liguify no cambia: la suscripción es por empresa y
--   en franquicia paga el franquiciado (cada empresa nueva).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1) El CLUB como entidad (marca deportiva, transversal a empresas)
-- ---------------------------------------------------------------------
create table if not exists academias.clubes (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null unique,
  slug             text unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}$'),
  logo_url         text,
  color_primario   text,
  color_secundario text,
  torneos_club_id  bigint,   -- puente al maestro public.clubes de Torneos (sin FK dura: otro ciclo de vida)
  created_at       timestamptz not null default now()
);
alter table academias.clubes enable row level security;
grant select on academias.clubes to authenticated;
grant all on academias.clubes to service_role;
drop policy if exists p_clubes_sel on academias.clubes;
create policy p_clubes_sel on academias.clubes for select to authenticated using (true);

alter table academias.sedes    add column if not exists club_id uuid references academias.clubes(id);
alter table academias.landings add column if not exists club_id uuid references academias.clubes(id);

-- Avisos de la migración (se listan en el resumen final)
drop table if exists mig_avisos;
create temp table mig_avisos (aviso text);

-- ---------------------------------------------------------------------
-- 2) y 3) Migración de empresas
-- ---------------------------------------------------------------------
do $$
declare
  vom uuid; club_tales uuid; club_cristal uuid;
  s record; t record;
  nueva uuid; dup uuid; n int;
begin
  select id into vom from academias.academias where nombre_academia ilike '%vo%sport%' limit 1;
  if vom is null then raise exception 'No se encontró la empresa VOM SPORT'; end if;

  select count(*) into n from academias.sedes where academia_id = vom and nombre_sede ilike '%cristal%';
  if n = 0 then raise exception 'Vom Sport no tiene sedes con "cristal" en el nombre: revisar nombres de sedes'; end if;

  -- Clubes (marca)
  insert into academias.clubes (nombre, slug) values ('Tales Academy', 'talesacademy') on conflict (nombre) do nothing;
  insert into academias.clubes (nombre, slug) values ('Sporting Cristal', 'cristal')   on conflict (nombre) do nothing;
  select id into club_tales   from academias.clubes where nombre = 'Tales Academy';
  select id into club_cristal from academias.clubes where nombre = 'Sporting Cristal';

  update academias.sedes set club_id = club_tales   where club_id is null and nombre_sede ilike '%tales%';
  update academias.sedes set club_id = club_cristal where club_id is null and nombre_sede ilike '%cristal%';
  update academias.landings set club_id = club_tales where slug = 'talesacademy';

  -- La empresa Vom Sport pasa a llamarse como su club propio
  update academias.academias set nombre_academia = 'TALES ACADEMY' where id = vom;

  -- Una empresa nueva por cada sede Cristal que hoy está dentro de Vom Sport
  for s in select * from academias.sedes where academia_id = vom and nombre_sede ilike '%cristal%'
  loop
    insert into academias.academias (nombre_academia, slug_url)
    values (upper(s.nombre_sede), btrim(regexp_replace(lower(s.nombre_sede), '[^a-z0-9]+', '-', 'g'), '-'))
    returning id into nueva;

    -- La sede y todo lo que cuelga de ella por sede_id
    -- (los módulos opcionales se migran solo si su tabla existe en esta base)
    update academias.sedes                 set academia_id = nueva where id = s.id;
    update academias.staff                 set academia_id = nueva where academia_id = vom and sede_id = s.id;
    update academias.perfiles              set academia_id = nueva where academia_id = vom and sede_id = s.id;
    update academias.procesos_facturacion  set academia_id = nueva where academia_id = vom and sede_id = s.id;
    update academias.egresos               set academia_id = nueva where academia_id = vom and sede_id = s.id;
    if to_regclass('academias.invitaciones') is not null then
      update academias.invitaciones        set academia_id = nueva where academia_id = vom and sede_id = s.id;
    end if;
    if to_regclass('academias.track_cierres') is not null then
      update academias.track_cierres       set academia_id = nueva where academia_id = vom and sede_id = s.id;
    end if;
    if to_regclass('academias.inv_pedidos') is not null then
      update academias.inv_pedidos         set academia_id = nueva where academia_id = vom and sede_id = s.id;
      update academias.inv_movimientos     set academia_id = nueva where academia_id = vom and sede_id = s.id;
    end if;
    if to_regclass('academias.wsp_conversaciones') is not null then
      update academias.wsp_conversaciones  set academia_id = nueva where academia_id = vom and sede_id = s.id;
    end if;

    -- Lo que cuelga del alumno (la sede del jugador manda)
    if to_regclass('academias.evaluaciones') is not null then
      update academias.evaluaciones e set academia_id = nueva
        where e.academia_id = vom
          and e.jugador_id in (select id from academias.jugadores where sede_id = s.id);
    end if;
    if to_regclass('academias.pago_intentos') is not null then
      update academias.pago_intentos p set academia_id = nueva
        where p.academia_id = vom
          and p.jugador_id in (select id from academias.jugadores where sede_id = s.id);
    end if;

    -- Tutores "puros": todos sus hijos están en esta sede → se mueven enteros
    update academias.tutores t2 set academia_id = nueva
      where t2.academia_id = vom
        and exists (select 1 from academias.jugadores j where j.tutor_id = t2.id and j.sede_id = s.id)
        and not exists (select 1 from academias.jugadores j where j.tutor_id = t2.id and j.sede_id is distinct from s.id);

    -- Sus conversaciones de WhatsApp sin sede asignada viajan con ellos
    if to_regclass('academias.wsp_conversaciones') is not null then
      update academias.wsp_conversaciones c set academia_id = nueva, sede_id = s.id
        where c.academia_id = vom
          and c.tutor_id in (select id from academias.tutores where academia_id = nueva);
    end if;

    -- Tutores "mixtos": hijos en esta sede Y en otra empresa → se duplica el
    -- tutor en la empresa nueva y los hijos de esta sede pasan al duplicado
    for t in select tu.* from academias.tutores tu
              where tu.academia_id = vom
                and exists (select 1 from academias.jugadores j where j.tutor_id = tu.id and j.sede_id = s.id)
    loop
      dup := gen_random_uuid();
      insert into academias.tutores
      select (jsonb_populate_record(null::academias.tutores,
              to_jsonb(t) || jsonb_build_object('id', dup, 'academia_id', nueva))).*;
      update academias.jugadores set tutor_id = dup where tutor_id = t.id and sede_id = s.id;
      update academias.cargos set tutor_id = dup
        where tutor_id = t.id and jugador_id in (select id from academias.jugadores where tutor_id = dup);
      update academias.pagos set tutor_id = dup
        where tutor_id = t.id and jugador_id in (select id from academias.jugadores where tutor_id = dup);
      insert into mig_avisos values ('Tutor con hijos en 2 empresas, duplicado en ' || upper(s.nombre_sede)
        || ': ' || coalesce(t.nombres, '(sin nombre)') || ' · DNI ' || t.dni_tutor
        || ' (sus pagos a cuenta sin alumno quedaron en TALES)');
    end loop;

    -- Catálogos: copia para la empresa nueva + re-mapeo de las referencias
    -- (CNR con alcance de sede quedan sin alcance: la empresa nueva es unisede)
    drop table if exists map_cnr; drop table if exists map_mp; drop table if exists map_promo;

    create temp table map_cnr as
      select id as old_id, gen_random_uuid() as new_id from academias.conceptos_cnr where academia_id = vom;
    insert into academias.conceptos_cnr
      select (jsonb_populate_record(null::academias.conceptos_cnr,
              to_jsonb(c) || jsonb_build_object('id', m.new_id, 'academia_id', nueva,
                                                'sede_id', null, 'sede_ids', null))).*
      from academias.conceptos_cnr c join map_cnr m on m.old_id = c.id;
    update academias.cargos c set concepto_cnr_id = m.new_id from map_cnr m
      where c.concepto_cnr_id = m.old_id
        and c.jugador_id in (select id from academias.jugadores where sede_id = s.id);
    if to_regclass('academias.inv_pedidos') is not null then
      update academias.inv_pedidos ip set concepto_cnr_id = m.new_id from map_cnr m
        where ip.concepto_cnr_id = m.old_id and ip.academia_id = nueva;
      update academias.inv_movimientos im set concepto_cnr_id = m.new_id from map_cnr m
        where im.concepto_cnr_id = m.old_id and im.academia_id = nueva;
    end if;

    create temp table map_mp as
      select id as old_id, gen_random_uuid() as new_id from academias.medios_pago where academia_id = vom;
    insert into academias.medios_pago
      select (jsonb_populate_record(null::academias.medios_pago,
              to_jsonb(c) || jsonb_build_object('id', m.new_id, 'academia_id', nueva))).*
      from academias.medios_pago c join map_mp m on m.old_id = c.id;
    update academias.pagos p set medio_pago_id = m.new_id from map_mp m
      where p.medio_pago_id = m.old_id
        and p.tutor_id in (select id from academias.tutores where academia_id = nueva);

    create temp table map_promo as
      select id as old_id, gen_random_uuid() as new_id from academias.promociones where academia_id = vom;
    insert into academias.promociones
      select (jsonb_populate_record(null::academias.promociones,
              to_jsonb(c) || jsonb_build_object('id', m.new_id, 'academia_id', nueva))).*
      from academias.promociones c join map_promo m on m.old_id = c.id;
    update academias.cargos c set promo_id = m.new_id from map_promo m
      where c.promo_id = m.old_id
        and c.jugador_id in (select id from academias.jugadores where sede_id = s.id);

    insert into academias.ciclos_pago
      select (jsonb_populate_record(null::academias.ciclos_pago,
              to_jsonb(c) || jsonb_build_object('id', gen_random_uuid(), 'academia_id', nueva))).*
      from academias.ciclos_pago c where c.academia_id = vom;

    -- Conceptos de gasto estándar para la empresa nueva (los egresos guardan texto)
    if to_regclass('academias.conceptos_gasto') is not null then
      insert into academias.conceptos_gasto (academia_id, nombre)
        select nueva, x.nombre
        from (values ('Cancha'), ('Materiales'), ('Uniformes'), ('Nómina'), ('Otro')) x(nombre);
    end if;

    drop table if exists map_cnr; drop table if exists map_mp; drop table if exists map_promo;
  end loop;

  -- Mensajes de WhatsApp siguen a su conversación
  if to_regclass('academias.wsp_mensajes') is not null then
    update academias.wsp_mensajes m set academia_id = c.academia_id
      from academias.wsp_conversaciones c
      where c.id = m.conversacion_id and m.academia_id is distinct from c.academia_id;
  end if;

  -- Avisos de referencias cruzadas que quedan (no bloquean, solo revisar)
  select count(*) into n from academias.track_staff ts
    join academias.tracks tr on tr.id = ts.track_id
    join academias.sedes sd on sd.id = tr.sede_id and sd.academia_id <> vom
    join academias.staff st on st.id = ts.staff_id and st.academia_id = vom;
  if n > 0 then insert into mig_avisos values
    (n || ' asignaciones de staff de TALES en tracks de franquicias: reasignar profesor en cada track'); end if;

  select count(*) into n from academias.tracks tr
    join academias.sedes sd on sd.id = tr.sede_id and sd.academia_id <> vom
    join academias.staff st on st.id = tr.coach_id and st.academia_id = vom;
  if n > 0 then insert into mig_avisos values
    (n || ' tracks de franquicias con coach de TALES: reasignar coach'); end if;

  if to_regclass('academias.torneo_jugadores') is not null then
    select count(*) into n from academias.torneo_jugadores tj
      join academias.torneos t3 on t3.id = tj.torneo_id and t3.academia_id = vom
      join academias.jugadores j on j.id = tj.jugador_id
      join academias.sedes sd on sd.id = j.sede_id and sd.academia_id <> vom;
    if n > 0 then insert into mig_avisos values
      (n || ' inscripciones en torneos de TALES de alumnos que ahora son de franquicias (el historial del torneo queda en TALES)'); end if;
  end if;
end $$;

commit;

-- ---------------------------------------------------------------------
-- RESUMEN (esto es lo que verás en pantalla)
-- ---------------------------------------------------------------------
select '1 EMPRESA' as seccion, a.nombre_academia as detalle,
       (select count(*) from academias.sedes s where s.academia_id = a.id) || ' sedes · ' ||
       (select count(*) from academias.jugadores j join academias.sedes s on s.id = j.sede_id
         where s.academia_id = a.id) || ' alumnos · ' ||
       (select count(*) from academias.tutores t where t.academia_id = a.id) || ' tutores' as datos
  from academias.academias a
union all
select '2 SEDE', s.nombre_sede,
       'club: ' || coalesce(c.nombre, '(sin club)') || ' · empresa: ' || a.nombre_academia
  from academias.sedes s
  join academias.academias a on a.id = s.academia_id
  left join academias.clubes c on c.id = s.club_id
union all
select '3 AVISO', aviso, '' from mig_avisos
order by 1, 2;
