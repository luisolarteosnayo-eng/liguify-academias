-- =====================================================================
-- LIGUIFY ACADEMIAS — Landings públicos por academia (liguify.com/{slug})
-- Ejecutar completo en el SQL Editor (Run). Idempotente.
--
-- · landings: la configuración pública de la página de cada academia.
--   El PÚBLICO (rol anon, sin login) solo puede LEER landings publicados.
--   El staff de la academia (authenticated) la administra vía RLS.
-- · preinscripciones: lo que llega del formulario público. El público NO
--   escribe directo: inserta la edge function landing-preinscribir con
--   service role (valida y filtra spam). El staff las lee y gestiona.
-- =====================================================================

create table if not exists academias.landings (
  id              uuid primary key default gen_random_uuid(),
  academia_id     uuid references academias.academias(id),
  slug            text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}$'),
  estado          text not null default 'borrador' check (estado in ('borrador','publicado')),
  nombre          text not null,
  lema            text,
  descripcion     text,
  color_primario  text default '#d9232e',
  color_secundario text default '#18324f',
  logo_url        text,
  portada_url     text,
  whatsapp        text,
  instagram       text,
  facebook        text,
  tiktok          text,
  youtube         text,
  fotos           jsonb not null default '[]',      -- ["https://...jpg", ...]
  sedes_pub       jsonb not null default '[]',      -- [{nombre, direccion, horarios, maps_url}]
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
alter table academias.landings enable row level security;

-- El landing es DEL CLUB (1 club = 1 landing). El píxel de Facebook/Meta vive
-- aquí: nivel club. La página lo inyecta y dispara PageView + Lead.
alter table academias.landings add column if not exists fb_pixel text;

-- Beneficios ("Por qué elegirnos"): tarjetas {titulo, texto, img} con foto de
-- fondo en la página (los antiguos de texto simple siguen siendo compatibles)
alter table academias.landings add column if not exists beneficios jsonb not null default '[]';

-- IP de origen de cada preinscripción (límite anti-spam por IP en la función)
alter table academias.preinscripciones add column if not exists ip text;

-- Profesores ("Nuestros profesores"): tarjetas {nombre, cargo, texto, img}
alter table academias.landings add column if not exists profesores jsonb not null default '[]';

-- Texto del botón principal (CTA) de la portada; vacío = "⚽ Reserva una clase de prueba"
alter table academias.landings add column if not exists cta_texto text;

-- Directorio de academias (liguify.com/academias): toda landing publicada sale
-- listada salvo que la academia se oculte. El distrito va por sede dentro de
-- sedes_pub (campo "distrito" del editor); los deportes son etiquetas del club.
alter table academias.landings add column if not exists deportes jsonb not null default '[]';
alter table academias.landings add column if not exists en_directorio boolean not null default true;

-- Sembrar beneficios estándar en landings que aún no los editaron (editables en la app)
update academias.landings set beneficios = '[
  {"titulo": "Metodología formativa", "texto": "Entrena con una metodología profesional por edades, desde los 4 años.", "img": ""},
  {"titulo": "Profesores con experiencia", "texto": "Todas las clases son dirigidas por profesores especializados en menores.", "img": ""},
  {"titulo": "Torneos todo el año", "texto": "Participamos en torneos y campeonatos durante todo el año.", "img": ""}]'::jsonb
where beneficios = '[]'::jsonb;

create table if not exists academias.preinscripciones (
  id                    uuid primary key default gen_random_uuid(),
  landing_id            uuid not null references academias.landings(id),
  academia_id           uuid references academias.academias(id),
  slug                  text,
  nino_nombre           text not null,
  nino_fecha_nacimiento date,
  sede                  text,
  padre_nombre          text,
  padre_dni             text,
  telefono              text,
  email                 text,
  origen                text not null default 'web',
  estado                text not null default 'nueva'
                        check (estado in ('nueva','contactado','convertido','descartado')),
  jugador_id            uuid references academias.jugadores(id),
  created_at            timestamptz not null default now()
);
alter table academias.preinscripciones enable row level security;

-- ---------------------------------------------------------------------
-- Permisos y políticas
-- ---------------------------------------------------------------------
-- El rol anon (público, sin login) solo necesita leer landings publicados
grant usage on schema academias to anon;
grant select on academias.landings to anon;
grant select, insert, update, delete on academias.landings to authenticated;
grant all on academias.landings to service_role;
grant select, update on academias.preinscripciones to authenticated;
grant all on academias.preinscripciones to service_role;

drop policy if exists p_landings_publico on academias.landings;
create policy p_landings_publico on academias.landings for select to anon
  using (estado = 'publicado');

drop policy if exists p_landings_staff on academias.landings;
create policy p_landings_staff on academias.landings for all to authenticated
  using (academia_id = (select academias.mi_academia()))
  with check (academia_id = (select academias.mi_academia()));

-- Preinscripciones: NADA para anon (inserta la función con service role);
-- el staff de la academia las lee y actualiza su estado
drop policy if exists p_preins_staff_sel on academias.preinscripciones;
create policy p_preins_staff_sel on academias.preinscripciones for select to authenticated
  using (academia_id = (select academias.mi_academia()));

drop policy if exists p_preins_staff_upd on academias.preinscripciones;
create policy p_preins_staff_upd on academias.preinscripciones for update to authenticated
  using (academia_id = (select academias.mi_academia()))
  with check (academia_id = (select academias.mi_academia()));

-- ---------------------------------------------------------------------
-- SEED piloto: Tales Academy (landing en borrador; revisar textos/colores
-- en la tabla y cambiar estado a 'publicado')
-- La academia (empresa) es Vom Sport; la marca pública es Tales Academy y
-- sus sedes son "Tales Academy San Miguel" / "Tales Academy Surco": el
-- landing muestra solo "San Miguel" / "Surco" (sin el prefijo repetido).
-- ---------------------------------------------------------------------
-- La tabla academias no guarda redes sociales: quedan null y se editan en landings.
-- El WhatsApp arranca con el teléfono corporativo; logo y colores sí vienen de la academia.
insert into academias.landings (academia_id, slug, estado, nombre, lema, descripcion,
    logo_url, color_primario, color_secundario, whatsapp, sedes_pub)
select a.id, 'talesacademy', 'borrador', 'Tales Academy',
  'Formamos jugadores, formamos personas',
  'Academia de fútbol formativo con metodología profesional, categorías desde los 4 años y sedes en toda la ciudad. Ven a tu clase de prueba.',
  a.logo_url, coalesce(a.color_primario, '#d9232e'), coalesce(a.color_secundario, '#18324f'), a.telefono,
  coalesce((select jsonb_agg(jsonb_build_object(
      -- quita el prefijo de marca y los separadores sobrantes ("Tales Academy - Surco" → "Surco")
      'nombre', coalesce(nullif(btrim(regexp_replace(s.nombre_sede, 'tales\s*academy', '', 'gi'), ' -·–—'), ''), s.nombre_sede),
      'direccion', trim(coalesce(s.direccion_linea1, '') || ' ' || coalesce(s.ciudad, '')),
      -- sedes.dias_clase es un calendario (array de fechas), no un texto de horarios:
      -- el horario legible se edita despues en landings.sedes_pub
      'horarios', 'Consulta los horarios por WhatsApp',
      'maps_url', s.google_maps_url))
    from academias.sedes s
    where s.academia_id = a.id and s.activo and s.nombre_sede ilike '%tales%'), '[]'::jsonb)
from academias.academias a
where a.nombre_academia ilike '%tales%'   -- tras la migración clubes_franquicias.sql la empresa es TALES ACADEMY
on conflict (slug) do nothing;

-- Vincular cada landing con su CLUB (si la jerarquía de clubes ya está instalada):
-- el slug del landing y el del club coinciden (talesacademy, cristal, ...)
do $$ begin
  if to_regclass('academias.clubes') is not null then
    update academias.landings l set club_id = c.id
      from academias.clubes c
     where l.club_id is null and c.slug = l.slug;
  end if;
end $$;
