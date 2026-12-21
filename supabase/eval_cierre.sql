-- =====================================================================
-- LIGUIFY ACADEMIAS — Avance guardado de la Evaluación de cierre
-- Ejecutar en el SQL Editor (Run). Idempotente.
--
-- La hoja "📐 Evaluación cierre 2026" (pantalla Alumnos) guarda aquí su
-- avance por sede: parámetros, tracks marcados, clases editadas por
-- alumno y la decisión "¿Continúa 2027?". Un registro por sede y clave
-- (clave = 'cierre-2026'; sirve para futuros cierres).
-- =====================================================================

create table if not exists academias.eval_cierre (
  id          uuid primary key default gen_random_uuid(),
  academia_id uuid not null references academias.academias(id),
  sede_id     uuid not null references academias.sedes(id),
  clave       text not null default 'cierre-2026',
  datos       jsonb not null default '{}',
  updated_at  timestamptz not null default now(),
  unique (academia_id, sede_id, clave)
);
alter table academias.eval_cierre enable row level security;

drop policy if exists p_evalcierre_staff on academias.eval_cierre;
create policy p_evalcierre_staff on academias.eval_cierre for all to authenticated
  using (academia_id = (select academias.mi_academia()))
  with check (academia_id = (select academias.mi_academia()));
