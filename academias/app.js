// =====================================================================
// Gestión de Academias — shell navegable con datos MOCK
// Alineado a ESPECIFICACION_FUNCIONAL.md (multi-tenant, Sede/Track/Tutor/Jugador)
// Sin backend todavía; Supabase se cablea después.
// =====================================================================

// ---------- Utilidades ----------
const S = (n) => 'S/ ' + Number(n || 0).toFixed(2);
const S0 = (n) => 'S/ ' + Math.round(Number(n) || 0);   // montos sin decimales (dashboard)
const el = (id) => document.getElementById(id);
const nom = (p) => `${p.nombre} ${p.apellido}`;
const ceil = Math.ceil;
const PERIODO = '2026-07';
const anio = (fecha) => new Date(fecha).getFullYear();
let _seq = 100;
// Conectado a Supabase: ids UUID reales · demo: ids legibles (j101, c102...)
const uid = (p) => (window.AcademiasDB && window.AcademiasDB.on) ? crypto.randomUUID() : `${p}${_seq++}`;
// Años de categoría contenidos en el nombre del track (ej "2020 - 2019" -> [2020,2019])
const aniosTrack = (t) => (t.nombre_track.match(/\b(19|20)\d{2}\b/g) || []).map(Number);

// ---------- Datos mock (ejemplo San Miguel de la especificación) ----------
const DB = {
  academia: {
    id: 'ac1', nombre_academia: 'TALES', slug_url: 'tales',
    email: 'luisolarteosnayo@gmail.com', telefono: '989229154',
    direccion1: '', direccion2: '', ciudad: 'Lima', pais: 'Perú', codigo_postal: '',
    ruc: '', anio_fundacion: '', mision: '',
    whatsapp: '', instagram: '', facebook: '', tiktok: '', youtube: '', twitter: '',
    google_maps_url: '', logo_url: null,
    color_primario: '#4f46e5', color_secundario: '#f59e0b', plan_suscripcion: 'elite',
  },

  sedes: [
    { id: 's1', nombre_sede: 'San Miguel', direccion1: 'Araoz Pinto', ciudad: 'Lima', pais: 'Perú', telefono_coordinador: '987111222' },
    { id: 's2', nombre_sede: 'Surco',      direccion1: 'Futbol Plaza', ciudad: 'Lima', pais: 'Perú', telefono_coordinador: '987333444' },
  ],

  staff: [
    { id: 'st1', nombre: 'Carlos', apellido: 'Ramírez', rol: 'profesor', sede_id: 's1', modalidad_pago: 'sueldo_fijo', sueldo_fijo: 1800 },
    { id: 'st2', nombre: 'Lucía',  apellido: 'Fernández', rol: 'profesor', sede_id: 's1', modalidad_pago: 'por_horas', tarifa_hora: 40 },
    { id: 'st3', nombre: 'Diego',  apellido: 'Salas', rol: 'coordinador', sede_id: 's2' },
  ],

  tracks: [
    { id: 't1', sede_id: 's1', linea_negocio: 'academia', nombre_track: '2015 - 2016', capacidad_maxima: 20, mensualidad_sugerida: 220, clases_mensuales: 8, costo_mensual_cancha: 500, costo_mensual_profesores: 600, dias_horario: 'Lun/Mié 17:00' },
    { id: 't2', sede_id: 's1', linea_negocio: 'arqueros', nombre_track: 'ARQUEROS 5pm', capacidad_maxima: 20, mensualidad_sugerida: 250, clases_mensuales: 8, costo_mensual_cancha: 600, costo_mensual_profesores: 700, dias_horario: 'Mar/Jue 17:00' },
    { id: 't3', sede_id: 's2', linea_negocio: 'alto_rendimiento', nombre_track: '2016', capacidad_maxima: 18, mensualidad_sugerida: 200, clases_mensuales: 8, costo_mensual_cancha: 450, costo_mensual_profesores: 550, dias_horario: 'Sáb 10:00' },
  ],

  // cuerpo técnico M2M (legado, solo lectura)
  trackStaff: { t1: ['st1'], t2: ['st2'], t3: ['st1'] },
  // Entrenadores por track con costo individual: la suma = costo de profesores del track
  trackEntrenadores: [   // { id, track_id, staff_id, costo }
    { id: 'te1', track_id: 't1', staff_id: 'st1', costo: 600 },
    { id: 'te2', track_id: 't2', staff_id: 'st2', costo: 700 },
    { id: 'te3', track_id: 't3', staff_id: 'st1', costo: 550 },
  ],

  tutores: [
    { id: 'tu1', dni_tutor: '40111222', telefono_celular: '987654321', email_tutor: 'rosa@mail.com', perfil_reclamado: true },
    { id: 'tu2', dni_tutor: '40333444', telefono_celular: '912345678', email_tutor: null,             perfil_reclamado: false },
    { id: 'tu3', dni_tutor: '40555666', telefono_celular: '900111000', email_tutor: null,             perfil_reclamado: false },
    { id: 'tu4', dni_tutor: '40777888', telefono_celular: '955000111', email_tutor: null,             perfil_reclamado: false },
    { id: 'tu5', dni_tutor: '40999000', telefono_celular: '966222333', email_tutor: null,             perfil_reclamado: false },
  ],

  jugadores: [
    { id: 'j1', tutor_id: 'tu1', sede_id: 's1', nombre: 'Mateo',  apellido: 'Quispe',  fecha_nacimiento: '2015-03-10', fecha_registro: '2026-07-01', posicion_juego: 'Delantero', numero_camiseta: 9,  talla_camiseta: 'S', talla_short: 'S', estado_alumno: 'activo',
              atributos: { velocidad: 78, potencia: 65, agilidad: 82, tecnica: 74, pase: 70, defensa: 55 } },
    { id: 'j2', tutor_id: 'tu1', sede_id: 's1', nombre: 'Sofía',  apellido: 'Quispe',  fecha_nacimiento: '2016-07-22', fecha_registro: '2026-07-01', posicion_juego: 'Mediocampista', numero_camiseta: 8, talla_camiseta: 'S', talla_short: 'S', estado_alumno: 'activo', atributos: null },
    { id: 'j3', tutor_id: 'tu2', sede_id: 's1', nombre: 'Diego',  apellido: 'Mendoza', fecha_nacimiento: '2015-11-05', fecha_registro: '2026-07-02', posicion_juego: 'Arquero',   numero_camiseta: 1,  talla_camiseta: 'M', talla_short: 'M', estado_alumno: 'activo', atributos: null },
    { id: 'j4', tutor_id: 'tu2', sede_id: 's1', nombre: 'Valeria',apellido: 'Mendoza', fecha_nacimiento: '2016-01-18', fecha_registro: '2026-06-28', posicion_juego: 'Defensa',   numero_camiseta: 4,  talla_camiseta: 'S', talla_short: 'S', estado_alumno: 'activo', atributos: null },
    { id: 'j5', tutor_id: 'tu3', sede_id: 's2', nombre: 'Adriano',apellido: 'Rojas',   fecha_nacimiento: '2016-05-30', fecha_registro: '2026-06-15', posicion_juego: 'Delantero', numero_camiseta: 7,  talla_camiseta: 'M', talla_short: 'M', estado_alumno: 'activo', atributos: null },
    { id: 'j6', tutor_id: 'tu4', sede_id: 's2', nombre: 'Camila', apellido: 'Torres',  fecha_nacimiento: '2015-09-12', fecha_registro: '2026-06-10', estado_alumno: 'activo', atributos: null },
    { id: 'j7', tutor_id: 'tu4', sede_id: 's1', nombre: 'Bruno',  apellido: 'Torres',  fecha_nacimiento: '2016-02-03', fecha_registro: '2026-06-20', estado_alumno: 'activo', atributos: null },
    { id: 'j8', tutor_id: 'tu5', sede_id: 's2', nombre: 'Lucas',  apellido: 'Ríos',    fecha_nacimiento: '2015-04-25', fecha_registro: '2026-07-03', estado_alumno: 'activo', atributos: null },
    { id: 'j9', tutor_id: 'tu5', sede_id: 's1', nombre: 'Renata', apellido: 'Ríos',    fecha_nacimiento: '2016-06-01', fecha_registro: '2026-07-04', estado_alumno: 'activo', atributos: null },
    { id: 'j10', tutor_id: 'tu3', sede_id: 's2', nombre: 'Thiago', apellido: 'Rojas',  fecha_nacimiento: '2015-12-20', fecha_registro: '2026-06-25', estado_alumno: 'activo', atributos: null },
    { id: 'j11', tutor_id: 'tu1', sede_id: 's1', nombre: 'Fabián', apellido: 'Quispe', fecha_nacimiento: '2016-08-14', fecha_registro: '2026-06-08', estado_alumno: 'activo', atributos: null },
    { id: 'j12', tutor_id: 'tu5', sede_id: 's2', nombre: 'Antonella', apellido: 'Ríos', fecha_nacimiento: '2015-07-07', fecha_registro: '2026-07-02', estado_alumno: 'activo', atributos: null },
  ],

  // Inscripción jugador<->track (costo personalizado = beca; null usa el sugerido)
  // Mateo (j1) está en DOS tracks de San Miguel: "2015-2016" y "ARQUEROS 5pm".
  // Cada inscripción activa es la DEFINICIÓN de un CR. ultima_fecha_corte = fin del último ciclo generado.
  // ciclo_dia = ciclo de pago asignado (para la generación masiva por ciclo).
  inscripciones: [
    { id: 'i1', jugador_id: 'j1', track_id: 't1', costo_mensual_personalizado: null, activo: true, fecha_inscripcion: '2026-04-07', ultima_fecha_corte: '2026-07-31', ciclo_dia: 1 },
    { id: 'i1b', jugador_id: 'j1', track_id: 't2', costo_mensual_personalizado: null, activo: true, fecha_inscripcion: '2026-04-07', ultima_fecha_corte: '2026-07-31', ciclo_dia: 1 },
    { id: 'i2', jugador_id: 'j2', track_id: 't1', costo_mensual_personalizado: 80,   activo: true, fecha_inscripcion: '2026-04-07', ultima_fecha_corte: '2026-07-31', ciclo_dia: 1 }, // media beca
    { id: 'i3', jugador_id: 'j3', track_id: 't1', costo_mensual_personalizado: null, activo: true, fecha_inscripcion: '2026-04-08', ultima_fecha_corte: '2026-07-31', ciclo_dia: 1 },
    { id: 'i4', jugador_id: 'j4', track_id: 't2', costo_mensual_personalizado: null, activo: true, fecha_inscripcion: '2026-04-08', ultima_fecha_corte: null, ciclo_dia: null },
    { id: 'i5', jugador_id: 'j5', track_id: 't3', costo_mensual_personalizado: null, activo: true, fecha_inscripcion: '2026-05-02', ultima_fecha_corte: '2026-07-31', ciclo_dia: 1 },
  ],

  // tipo: 'CR' (recurrente, mensualidad de track) | 'CNR' (no recurrente, eventual)
  // concepto = nombre del cargo; descripcion = detalle (SIN el nombre del alumno)
  cargos: [
    { id: 'c1',  tutor_id: 'tu1', jugador_id: 'j1', inscripcion_id: 'i1',  tipo: 'CR', origen: 'proceso', concepto: '2015 - 2016', descripcion: 'Del 01/07/2026 al 31/07/2026', ciclo_inicio: '2026-07-01', ciclo_fin: '2026-07-31', fecha_vencimiento: '2026-07-05', periodo: PERIODO, monto: 220, pagado_monto: 0,  estado: 'por_pagar' },
    { id: 'c1b', tutor_id: 'tu1', jugador_id: 'j1', inscripcion_id: 'i1b', tipo: 'CR', origen: 'proceso', concepto: 'ARQUEROS 5pm', descripcion: 'Del 01/07/2026 al 31/07/2026', ciclo_inicio: '2026-07-01', ciclo_fin: '2026-07-31', fecha_vencimiento: '2026-07-05', periodo: PERIODO, monto: 250, pagado_monto: 0,  estado: 'por_pagar' },
    { id: 'c2',  tutor_id: 'tu1', jugador_id: 'j2', inscripcion_id: 'i2',  tipo: 'CR', origen: 'proceso', concepto: '2015 - 2016', descripcion: 'Del 01/07/2026 al 31/07/2026', ciclo_inicio: '2026-07-01', ciclo_fin: '2026-07-31', fecha_vencimiento: '2026-07-05', periodo: PERIODO, monto: 80,  pagado_monto: 80, estado: 'pagado' },
    { id: 'c3',  tutor_id: 'tu2', jugador_id: 'j3', inscripcion_id: 'i3',  tipo: 'CR', origen: 'proceso', concepto: '2015 - 2016', descripcion: 'Del 01/07/2026 al 31/07/2026', ciclo_inicio: '2026-07-01', ciclo_fin: '2026-07-31', fecha_vencimiento: '2026-07-05', periodo: PERIODO, monto: 220, pagado_monto: 220, estado: 'pagado' },
    { id: 'c4',  tutor_id: 'tu2', jugador_id: 'j4', tipo: 'CNR', concepto: 'Matrícula anual', descripcion: '', fecha_vencimiento: '2026-06-15', periodo: PERIODO, monto: 150, pagado_monto: 0,  estado: 'por_pagar' },
    { id: 'c5',  tutor_id: 'tu3', jugador_id: 'j5', inscripcion_id: 'i5',  tipo: 'CR', origen: 'proceso', concepto: '2016', descripcion: 'Del 01/07/2026 al 31/07/2026', ciclo_inicio: '2026-07-01', ciclo_fin: '2026-07-31', fecha_vencimiento: '2026-07-05', periodo: PERIODO, monto: 200, pagado_monto: 0,  estado: 'por_pagar' },
    { id: 'c6',  tutor_id: 'tu1', jugador_id: 'j1', tipo: 'CNR', concepto: 'Uniforme', descripcion: '', periodo: PERIODO, monto: 120, pagado_monto: 0,  estado: 'por_pagar' },
  ],

  // Documentos de pago: cada pago cubre uno o más cargos (CR/CNR) y los marca Pagados.
  // detalle.cat = categoría de ingreso (Mensualidades para CR; nombre del concepto para CNR)
  pagos: [
    { id: 'pg1', tutor_id: 'tu1', jugador_id: 'j2', sede_id: 's1', fecha: '2026-07-01', medio: 'Yape', num_operacion: '00012345', voucher_url: 'mock.jpg', total: 80, estado: 'aprobado',
      detalle: [{ cargo_id: 'c2', concepto: '2015 - 2016 Del 01/07/2026 al 31/07/2026', cat: 'Mensualidades', tipo: 'CR', monto: 80 }] },
    { id: 'pg2', tutor_id: 'tu2', jugador_id: 'j3', sede_id: 's1', fecha: '2026-07-02', medio: 'Efectivo', num_operacion: '', voucher_url: 'mock.jpg', total: 220, estado: 'pendiente',
      detalle: [{ cargo_id: 'c3', concepto: '2015 - 2016 Del 01/07/2026 al 31/07/2026', cat: 'Mensualidades', tipo: 'CR', monto: 220 }] },
    { id: 'pg3', tutor_id: 'tu3', jugador_id: 'j5', sede_id: 's2', fecha: '2026-07-03', medio: 'Transferencia', num_operacion: 'OP-778', voucher_url: 'mock.jpg', total: 300, estado: 'aprobado',
      detalle: [{ cargo_id: 'h2', concepto: 'Mensualidad', cat: 'Mensualidades', tipo: 'CR', monto: 200 }, { cargo_id: 'h3', concepto: 'Inscripción torneo', cat: 'Inscripción torneo', tipo: 'CNR', monto: 100 }] },
    { id: 'pg4', tutor_id: 'tu2', jugador_id: 'j3', sede_id: 's1', fecha: '2026-06-28', medio: 'Yape', num_operacion: 'OP-551', voucher_url: 'mock.jpg', total: 220, estado: 'aprobado',
      detalle: [{ cargo_id: 'h4', concepto: 'Mensualidad', cat: 'Mensualidades', tipo: 'CR', monto: 220 }] },
    { id: 'pg5', tutor_id: 'tu2', jugador_id: 'j3', sede_id: 's1', fecha: '2026-06-20', medio: 'Efectivo', num_operacion: '', voucher_url: null, total: 150, estado: 'aprobado',
      detalle: [{ cargo_id: 'h5', concepto: 'Matrícula anual', cat: 'Matrícula anual', tipo: 'CNR', monto: 150 }] },
  ],

  // Medios de pago habilitados (configurables)
  mediosPago: [
    { id: 'mp1', nombre: 'Efectivo', activo: true },
    { id: 'mp2', nombre: 'Yape', activo: true },
    { id: 'mp3', nombre: 'Plin', activo: true },
    { id: 'mp4', nombre: 'Transferencia', activo: true },
    { id: 'mp5', nombre: 'Tarjeta', activo: true },
  ],

  // Ciclos de pago: día del mes de corte para generar los CR
  // dia = día de corte · dia_venc = día de vencimiento (día del mes del ciclo)
  ciclosPago: [
    { id: 'ci1', dia: 1, dia_venc: 5, es_default: true, activo: true },
    { id: 'ci2', dia: 6, dia_venc: 10, es_default: false, activo: true },
    { id: 'ci3', dia: 16, dia_venc: 20, es_default: false, activo: true },
  ],

  // Promociones NxM: N meses total, M pagados; los últimos (N−M) van gratis
  promociones: [
    { id: 'pr1', nombre: '3x2', meses_total: 3, meses_pagados: 2, activo: true },
    { id: 'pr2', nombre: '2x1', meses_total: 2, meses_pagados: 1, activo: true },
  ],

  asistencias: [],   // { track_id, jugador_id, fecha, estado }

  // Cierres mensuales por track (snapshot para evaluar evolución mes a mes)
  trackCierres: [   // { id, sede_id, track_id, periodo 'YYYY-MM', nombre_track, entrenadores, alumnos, capacidad, ingresos, costo_cancha, costo_profesores, utilidad, cr_promedio }
    { id: 'tc1', sede_id: 's1', track_id: 't1', periodo: '2026-05', nombre_track: '2015 - 2016', entrenadores: 'Carlos Ramírez', alumnos: 2, capacidad: 20, ingresos: 440, costo_cancha: 500, costo_profesores: 600, utilidad: -660, cr_promedio: 220 },
    { id: 'tc2', sede_id: 's1', track_id: 't1', periodo: '2026-06', nombre_track: '2015 - 2016', entrenadores: 'Carlos Ramírez', alumnos: 3, capacidad: 20, ingresos: 520, costo_cancha: 500, costo_profesores: 600, utilidad: -580, cr_promedio: 173.33 },
  ],

  // Gastos (egresos) por sede: la utilidad real de la sede = ingresos − gastos
  egresos: [         // { id, sede_id, concepto: cancha|materiales|uniformes|nomina|otro, descripcion, monto, fecha, periodo }
    { id: 'e1', sede_id: 's1', concepto: 'cancha', descripcion: 'Alquiler de cancha julio', monto: 500, fecha: '2026-07-01', periodo: '2026-07' },
    { id: 'e2', sede_id: 's1', concepto: 'nomina', descripcion: 'Pago profesores', monto: 600, fecha: '2026-07-01', periodo: '2026-07' },
    { id: 'e3', sede_id: 's2', concepto: 'materiales', descripcion: 'Balones', monto: 150, fecha: '2026-07-02', periodo: '2026-07' },
  ],

  // Torneos en los que participan los alumnos
  torneos: [
    { id: 'to1', nombre: 'INTI CUP', fecha_inicio: '2026-07-15', descripcion: 'Torneo interacademias de menores', activo: true },
  ],
  torneoCategorias: [   // { id, torneo_id, nombre, costo_inscripcion (lo que paga la academia por categoría) }
    { id: 'tc1', torneo_id: 'to1', nombre: '2015', costo_inscripcion: 300 },
    { id: 'tc2', torneo_id: 'to1', nombre: '2016', costo_inscripcion: 250 },
  ],
  torneoJugadores: [    // { id, torneo_id, categoria_id, jugador_id, precio_inscripcion, cargo_id (CNR generado o null), fecha_agregado }
    { id: 'tj1', torneo_id: 'to1', categoria_id: 'tc1', jugador_id: 'j1', precio_inscripcion: 100, cargo_id: null, fecha_agregado: '2026-07-01' },
    { id: 'tj2', torneo_id: 'to1', categoria_id: 'tc2', jugador_id: 'j2', precio_inscripcion: 100, cargo_id: null, fecha_agregado: '2026-07-01' },
  ],

  // Almacén (CNRs inventariables): pedidos y kardex de movimientos por sede
  invPedidos: [],    // { id, sede_id, concepto_cnr_id, talla, cantidad, proveedor, estado: pendiente|recibido|anulado, fecha, recibido_fecha }
  invMovimientos: [  // { id, sede_id, concepto_cnr_id, talla, tipo: ingreso|salida, cantidad, motivo, jugador_id?, cargo_id?, pedido_id?, fecha }
    { id: 'im1', sede_id: 's1', concepto_cnr_id: 'cn1', talla: 'S', tipo: 'ingreso', cantidad: 10, motivo: 'Compra inicial', fecha: '2026-06-20' },
    { id: 'im2', sede_id: 's1', concepto_cnr_id: 'cn1', talla: 'M', tipo: 'ingreso', cantidad: 8,  motivo: 'Compra inicial', fecha: '2026-06-20' },
    { id: 'im3', sede_id: 's1', concepto_cnr_id: 'cn1', talla: 'L', tipo: 'ingreso', cantidad: 4,  motivo: 'Compra inicial', fecha: '2026-06-20' },
    { id: 'im4', sede_id: 's1', concepto_cnr_id: 'cn1', talla: 'S', tipo: 'salida',  cantidad: 1,  motivo: 'Asignación a alumno', jugador_id: 'j2', fecha: '2026-06-28' },
  ],

  // Procesos de generación masiva de CR por ciclo (log)
  procesosCR: [],    // { id, fecha, ciclo_dia, corte, vencimiento, sede_id, cargo_ids:[], total }

  // Catálogo configurable de Cargos No Recurrentes (CNR)
  // maneja_stock: asociado a inventario (uniforme, buzo). es_torneo: inscripción a torneo (seguimiento especial).
  conceptosCNR: [
    { id: 'cn1', nombre: 'Uniforme', precio: 120, maneja_stock: true, es_torneo: false, activo: true },
    { id: 'cn2', nombre: 'Inscripción torneo', precio: 100, maneja_stock: false, es_torneo: true, activo: true },
    { id: 'cn3', nombre: 'Exámen médico', precio: 100, maneja_stock: false, es_torneo: false, activo: true },
    { id: 'cn4', nombre: 'Carta Pase', precio: 100, maneja_stock: false, es_torneo: false, activo: true },
  ],

  // Catálogo configurable de conceptos de gasto (vacío = usa los legados de CONCEPTOS_EGRESO)
  conceptosGasto: [],

  // Evaluaciones mensuales del alumno: 6 atributos + peso/talla + observaciones del entrenador
  // { id, jugador_id, periodo 'YYYY-MM', velocidad, potencia, agilidad, tecnica, pase, defensa, peso, talla, observaciones }
  evaluaciones: [],
};

// ---------- Lookups ----------
const sede    = (id) => DB.sedes.find((s) => s.id === id);
// Solo las sedes ACTIVAS operan: selectores, dashboards y reportes las usan
const sedesActivas = () => DB.sedes.filter((s) => s.activo !== false);
// Catálogos financieros por sede: sede_id vacío = compartido con todas las sedes
// Alcance por sede de un ítem de catálogo: sede_ids (multi) con fallback al
// sede_id legado; lista vacía = compartido con todas las sedes.
const scopeSedes = (x) => (Array.isArray(x.sede_ids) && x.sede_ids.length) ? x.sede_ids : (x.sede_id ? [x.sede_id] : []);
const esDeSede = (x) => { const ids = scopeSedes(x); return !ids.length || ids.includes(SEDE_ACTUAL); };
const sedesScopeNom = (x) => {
  const noms = scopeSedes(x).map((id) => { const s = sede(id); return s ? s.nombre_sede : '?'; });
  return noms.length ? noms.join(', ') : '🌐 Todas';
};
// Bloque de checkboxes de sedes para formularios de catálogo (multi-sede)
const sedesChecksHTML = (cls, marcadas) => `
  <div class="mb-3">
    <div class="text-xs font-medium text-slate-500 mb-1.5">Sedes</div>
    <div class="grid grid-cols-2 gap-x-4 gap-y-1.5">
      ${sedesActivas().map((s) => `
        <label class="flex items-center gap-2 text-sm">
          <input type="checkbox" class="${cls} h-4 w-4 rounded accent-indigo-600" value="${s.id}" ${marcadas.includes(s.id) ? 'checked' : ''}>
          <span class="truncate">${s.nombre_sede}</span>
        </label>`).join('')}
    </div>
    <p class="text-[11px] text-slate-400 mt-1.5">Sin marcar ninguna = disponible en <b>🌐 todas las sedes</b>.</p>
  </div>`;
const sedesChecksVal = (cls) => [...document.querySelectorAll('.' + cls + ':checked')].map((c) => c.value);
const conceptosCNRSede = () => DB.conceptosCNR.filter((c) => c.activo && esDeSede(c));
const mediosPagoSede   = () => DB.mediosPago.filter((m) => m.activo && esDeSede(m));
const ciclosPagoSede   = () => DB.ciclosPago.filter((c) => c.activo && esDeSede(c));
const promocionesSede  = () => DB.promociones.filter((p) => p.activo && esDeSede(p));
const sedeScopeNom = (id) => (id ? (sede(id) ? sede(id).nombre_sede : '?') : '🌐 Todas');
const track   = (id) => DB.tracks.find((t) => t.id === id);
const tutor   = (id) => DB.tutores.find((t) => t.id === id);
const jugador = (id) => DB.jugadores.find((j) => j.id === id);
const staffDe = (id) => DB.staff.find((s) => s.id === id);
// Sedes de un profesor: sede_ids (multi) con fallback al sede_id legado; vacío = todas
const staffSedes = (s) => (Array.isArray(s.sede_ids) && s.sede_ids.length) ? s.sede_ids : (s.sede_id ? [s.sede_id] : []);
const staffEnSede = (s, sedeId) => { const ids = staffSedes(s); return !ids.length || ids.includes(sedeId); };
// Fechas: ISO <-> dd/mm/yyyy, y cálculo del ciclo mensual siguiente
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmtDMY = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const isoAddDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
// Próxima ocurrencia de 'dia' (día del mes) estrictamente posterior a 'desde'
function proximoDia(desdeIso, dia) {
  const d = new Date(desdeIso + 'T00:00:00');
  let b = new Date(d.getFullYear(), d.getMonth(), dia);
  if (b <= d) b = new Date(d.getFullYear(), d.getMonth() + 1, dia);
  return isoDate(b);
}
// Fecha de corte = (próxima ocurrencia del día del ciclo, estrictamente > inicio) − 1 día
const proximoCorte = (inicioIso, dia) => isoAddDays(proximoDia(inicioIso, dia), -1);
// Fecha de vencimiento = día de vencimiento en el mes del ciclo (mes de inicio);
// si cayera antes del inicio, pasa al mes siguiente.
function fechaVencimiento(inicioIso, diaVenc) {
  const d = new Date(inicioIso + 'T00:00:00');
  let v = new Date(d.getFullYear(), d.getMonth(), diaVenc);
  if (v < d) v = new Date(d.getFullYear(), d.getMonth() + 1, diaVenc);
  return isoDate(v);
}
// Inicio del CR: día siguiente a la última fecha de corte, o hoy si no hay
// Inicio sugerido del próximo CR: continúa tras el último corte; si no hay
// CR previo, usa la fecha de inicio en el track (fecha_inscripcion).
const inicioCR = (i) => (i.ultima_fecha_corte ? isoAddDays(i.ultima_fecha_corte, 1) : (i.fecha_inscripcion || HOY));
// Fecha de corte del CR: mismo día + 1 mes (exclusivo) => inicio + 1 mes − 1 día
const finCR = (inicioIso) => isoAddDays(addMonths(inicioIso, 1), -1);
// Ventana del mes actual (1 al último día) que contiene 'hoy'
function mesActualWindow(hoyIso) {
  const h = new Date(hoyIso + 'T00:00:00');
  return { inicio: isoDate(new Date(h.getFullYear(), h.getMonth(), 1)),
           fin: isoDate(new Date(h.getFullYear(), h.getMonth() + 1, 0)) };
}
// Ventana del mes anterior completo (1 al último día)
function mesAnteriorWindow(hoyIso) {
  const h = new Date(hoyIso + 'T00:00:00');
  return { inicio: isoDate(new Date(h.getFullYear(), h.getMonth() - 1, 1)),
           fin: isoDate(new Date(h.getFullYear(), h.getMonth(), 0)) };
}
// Ventana del ciclo (día N al día N−1 del mes siguiente) que contiene 'hoy'
function cicloWindow(dia, hoyIso) {
  const h = new Date(hoyIso + 'T00:00:00');
  let ini = new Date(h.getFullYear(), h.getMonth(), dia);
  if (h < ini) ini = new Date(h.getFullYear(), h.getMonth() - 1, dia);
  const fin = new Date(ini.getFullYear(), ini.getMonth() + 1, dia);
  fin.setDate(fin.getDate() - 1);
  return { inicio: isoDate(ini), fin: isoDate(fin) };
}
// Suma n meses conservando el día (recorta al último día del mes si no existe)
function addMonths(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(y, m - 1 + n, 1);
  const ultimoDia = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(d, ultimoDia));
  return isoDate(t);
}
// Periodos de una promo anclada a 'ancla' (día de matrícula): [{inicio, fin, gratis}]
function periodosPromo(ancla, promo) {
  const gratisDesde = promo.meses_pagados; // los meses > pagados son gratis
  const out = [];
  for (let n = 1; n <= promo.meses_total; n++) {
    out.push({ inicio: addMonths(ancla, n - 1), fin: isoAddDays(addMonths(ancla, n), -1), gratis: n > gratisDesde });
  }
  return out;
}

// Descripción de un cargo (SIN el nombre del alumno)
// CR: "<track> Del <inicio> al <fin>"   ·   CNR: "<concepto> · <detalle>"
const descCargo = (c) => {
  const base = c.concepto || (c.tipo === 'CR' ? 'Mensualidad' : 'Cargo');
  if (!c.descripcion) return base;
  return c.tipo === 'CR' ? `${base} ${c.descripcion}` : `${base} · ${c.descripcion}`;
};
// Mes al que pertenece una deuda: CR por su ciclo; CNR por periodo o vencimiento
const mesDeCargo = (c) => String(c.ciclo_inicio || (c.periodo ? c.periodo + '-01' : (c.fecha_vencimiento || ''))).slice(0, 7);
// Drill-down del Dashboard: deudores de un MES (clic en la barra de antigüedad)
window.verDeudoresMes = (mes) => {
  const sedeOk = (sid) => { const s = sede(sid); return !!s && s.activo !== false && (!DASH_SEDE || sid === DASH_SEDE); };
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const cs = DB.cargos.filter((c) => c.jugador_id && saldoC(c) > 0 && mesDeCargo(c) === mes && (() => {
    const j = jugador(c.jugador_id); return j && j.estado_alumno !== 'baja' && sedeOk(j.sede_id);
  })());
  const nomMesL = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'][+mes.slice(5) - 1] + ' ' + mes.slice(0, 4);
  if (!cs.length) { toast(`Sin deudas de ${nomMesL}`); return; }
  const porJ = {};
  cs.forEach((c) => { (porJ[c.jugador_id] = porJ[c.jugador_id] || []).push(c); });
  const filasD = Object.entries(porJ).map(([jid, lista]) => {
    const j = jugador(jid); const t = tutor(j.tutor_id) || {};
    return { j, t, lista, total: lista.reduce((s, c) => s + saldoC(c), 0) };
  }).sort((a, b) => b.total - a.total);
  const total = filasD.reduce((s, x) => s + x.total, 0);
  openModal(`📅 Deudores de ${nomMesL} · ${S0(total)}`, `
    <p class="mb-2 text-xs text-slate-500">${filasD.length} alumno(s) con deuda del periodo <b>${nomMesL}</b>${DASH_SEDE ? ' · ' + sede(DASH_SEDE).nombre_sede : ' · todas las sedes'}. Clic en el nombre abre la ficha.</p>
    ${table(['Alumno', 'Cel. tutor', 'Detalle', 'Deuda del mes', ''], [
      ...filasD.map((x) => [
        `<button type="button" onclick="formEditarAlumno('${x.j.id}')" class="font-bold text-left hover:text-indigo-600 hover:underline">${nom(x.j)}</button>
         <div class="text-[10px] text-slate-400">${sede(x.j.sede_id) ? sede(x.j.sede_id).nombre_sede : ''}</div>`,
        x.t.telefono_celular || '—',
        x.lista.map((c) => { const v = c.fecha_vencimiento && c.fecha_vencimiento < HOY;
          return `<div class="text-[11px] ${v ? 'text-rose-600' : 'text-slate-500'}">${c.tipo} · ${descCargo(c)} · <b>${S(saldoC(c))}</b>${v ? ' (vencido)' : ''}</div>`; }).join(''),
        `<b>${S(x.total)}</b>`,
        `<div class="flex flex-col gap-1 text-xs">
          ${waNumero(x.t.telefono_celular || '') ? `<button onclick="waCobro('${x.j.id}')" class="rounded-lg bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700">💬 Cobro</button>` : ''}
          <button onclick="formLinkPago('${x.j.id}')" class="rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-700">💳 Link</button>
        </div>`,
      ]),
      [`<b class="text-slate-500">TOTAL</b>`, '', '', `<b>${S0(total)}</b>`, ''],
    ])}`, 'xl');
};
// Etiqueta de origen del CR: automático (proceso) o manual
const origenTag = (c) => {
  if (c.tipo !== 'CR' || c.origen === 'promo') return '';
  if (c.origen === 'proceso') return ' <span class="text-[10px] rounded bg-sky-100 text-sky-600 px-1 py-0.5 align-middle">⚙️ auto</span>';
  if (c.origen === 'manual') return ' <span class="text-[10px] rounded bg-slate-100 text-slate-500 px-1 py-0.5 align-middle">✋ manual</span>';
  return '';
};

// Cálculos de negocio (Flujo C)
// Entrenadores del track (con costo individual); fallback al campo legado
const entrenadoresDe = (tid) => (DB.trackEntrenadores || []).filter((x) => x.track_id === tid);
const costoEntrenadores = (t) => {
  const es = entrenadoresDe(t.id);
  return es.length ? es.reduce((s, x) => s + (+x.costo || 0), 0) : (+t.costo_mensual_profesores || 0);
};
// Nombres de los entrenadores del track (fallback: coach_id / trackStaff legado)
function coachesNombres(t) {
  const es = entrenadoresDe(t.id).map((x) => staffDe(x.staff_id)).filter(Boolean);
  if (es.length) return es.map((s) => `${s.nombre} ${s.apellido}`);
  const cid = t.coach_id || (DB.trackStaff[t.id] && DB.trackStaff[t.id][0]) || null;
  const c = cid && staffDe(cid);
  return c ? [`${c.nombre} ${c.apellido}`] : [];
}

// Orden de tracks por horario: primero por hora de inicio, luego por día
function ordenarPorHorario(tracks) {
  const clave = (t) => {
    let ini = '99:99', dia = 99;
    if (t.horarios && t.horarios.length) {
      const h = t.horarios.slice().sort((a, b) => String(a.ini).localeCompare(String(b.ini)))[0];
      ini = h.ini || '99:99';
      dia = Math.min(...t.horarios.map((x) => { const i = DIAS.indexOf(x.dia); return i === -1 ? 99 : i; }));
    } else {
      const hm = (t.dias_horario || '').match(/(\d{1,2}:\d{2})/);
      if (hm) ini = hm[1].padStart(5, '0');
      const dm = (t.dias_horario || '').match(/(Lun|Mar|Mié|Jue|Vie|Sáb|Dom)/);
      if (dm) dia = DIAS.indexOf(dm[1]);
    }
    return `${ini} ${String(dia).padStart(2, '0')} ${t.nombre_track || ''}`;
  };
  return tracks.slice().sort((a, b) => (clave(a) < clave(b) ? -1 : 1));
}

function statsTrack(t) {
  const insc = DB.inscripciones.filter((i) => i.track_id === t.id && i.activo);
  const costoOperacion = (+t.costo_mensual_cancha || 0) + costoEntrenadores(t);
  const puntoEquilibrio = ceil(costoOperacion / t.mensualidad_sugerida);
  const ingresos = insc.reduce((s, i) =>
    s + (i.costo_mensual_personalizado ?? t.mensualidad_sugerida), 0);
  const utilidad = ingresos - costoOperacion;
  // Potencial de ganancia adicional: lo que falta vender = mensualidad × cupos libres
  const cuposLibres = Math.max(0, (+t.capacidad_maxima || 0) - insc.length);
  const potencial = cuposLibres * (+t.mensualidad_sugerida || 0);
  // Rentable = por utilidad REAL (ingresos efectivos, con becas/precios personalizados),
  // no por conteo de alumnos: con precios rebajados puede haber cupo lleno y pérdida.
  const rentable = utilidad >= 0;
  // color: verde rentable; ámbar si los ingresos cubren al menos la mitad del costo; rojo si menos
  const ratio = costoOperacion ? ingresos / costoOperacion : 1;
  const color = rentable ? 'emerald' : ratio >= 0.5 ? 'amber' : 'rose';
  const etiqueta = rentable ? 'Track Rentable' : ratio >= 0.5 ? 'Operando a pérdida' : 'Déficit crítico';
  // CR promedio: suma de precios efectivos por alumno ÷ alumnos del track
  const crPromedio = insc.length ? ingresos / insc.length : 0;
  // Movimiento del mes en curso: altas (inscripciones nuevas) y bajas del track
  const mesAct = HOY.slice(0, 7);
  const nuevosMes = insc.filter((i) => (i.fecha_inscripcion || '').slice(0, 7) === mesAct).length;
  const bajasMes = DB.inscripciones.filter((i) => i.track_id === t.id && !i.activo
    && (i.baja_fecha || '').slice(0, 7) === mesAct).length;
  return { insc, costoOperacion, puntoEquilibrio, ingresos, utilidad, rentable, color, etiqueta, cuposLibres, potencial, crPromedio, nuevosMes, bajasMes };
}

// ---------- Almacén: stock derivado del kardex (ingresos − salidas) ----------
const movsInvSede = (sedeId = SEDE_ACTUAL) => DB.invMovimientos.filter((m) => m.sede_id === sedeId);
const stockDe = (conceptoId, talla, sedeId = SEDE_ACTUAL) => movsInvSede(sedeId)
  .filter((m) => m.concepto_cnr_id === conceptoId && (m.talla || '') === (talla || ''))
  .reduce((s, m) => s + (m.tipo === 'salida' ? -m.cantidad : m.cantidad), 0);
// Mapa talla -> stock de un concepto en la sede
function stockTallas(conceptoId, sedeId = SEDE_ACTUAL) {
  const st = {};
  movsInvSede(sedeId).filter((m) => m.concepto_cnr_id === conceptoId).forEach((m) => {
    const t = m.talla || '—';
    st[t] = (st[t] || 0) + (m.tipo === 'salida' ? -m.cantidad : m.cantidad);
  });
  return st;
}
// Selector de talla para un CNR inventariable (solo tallas con stock > 0)
function tallaSelectHTML(conceptoId, selId, sedeId = SEDE_ACTUAL) {
  const cn = DB.conceptosCNR.find((c) => c.id === conceptoId);
  if (!cn || !cn.maneja_stock) return '';
  const st = stockTallas(conceptoId, sedeId);
  const tallas = Object.keys(st).filter((t) => st[t] > 0).sort();
  if (!tallas.length) return `<span class="text-xs text-rose-500">⚠ Sin stock de ${cn.nombre} en el almacén de esta sede</span>`;
  return `<label class="text-xs text-slate-500 shrink-0">Talla</label>
    <select id="${selId}" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
      ${tallas.map((t) => `<option value="${t}">${t} · stock ${st[t]}</option>`).join('')}
    </select>`;
}

// ---------- Torneos: KPIs y rentabilidad ----------
const MESES_UP = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
// Glosa del CNR: "Inscripción a torneo INTI CUP JULIO 2026"
const glosaTorneo = (t) => {
  const d = new Date((t.fecha_inicio || HOY) + 'T00:00:00');
  return `${t.nombre.toUpperCase()} ${MESES_UP[d.getMonth()]} ${d.getFullYear()}`;
};
// Un alumno cuenta solo si su sede existe y está ACTIVA (las sedes inactivas,
// p. ej. "Prueba", no deben aparecer en KPIs ni reportes)
const sedeOperativa = (sedeId) => { const s = sede(sedeId); return !!s && s.activo !== false; };
const jugadorOperativo = (jid) => { const j = jugador(jid); return !!j && sedeOperativa(j.sede_id); };
function statsTorneo(t) {
  const cats = DB.torneoCategorias.filter((c) => c.torneo_id === t.id);
  const jugs = DB.torneoJugadores.filter((x) => x.torneo_id === t.id && jugadorOperativo(x.jugador_id));
  // auto-sanea: si el CNR vinculado fue eliminado, el alumno vuelve a "pendiente"
  jugs.forEach((x) => { if (x.cargo_id && !DB.cargos.find((c) => c.id === x.cargo_id)) x.cargo_id = null; });
  const costoTotal = cats.reduce((s, c) => s + (+c.costo_inscripcion || 0), 0);
  const totalInsc = jugs.reduce((s, x) => s + (+x.precio_inscripcion || 0), 0);
  const conCNR = jugs.filter((x) => x.cargo_id);
  const montoCNR = conCNR.reduce((s, x) => s + (+x.precio_inscripcion || 0), 0);
  // Pagado a la fecha: suma de lo abonado en los CNRs generados del torneo
  const totalPagado = conCNR.reduce((s, x) => { const c = DB.cargos.find((cc) => cc.id === x.cargo_id); return s + (c ? Math.min(+c.pagado_monto || 0, +c.monto || 0) : 0); }, 0);
  return { cats, jugs, costoTotal, totalInsc, nConCNR: conCNR.length, montoCNR, totalPagado,
    pendientes: jugs.length - conCNR.length, rentabilidad: montoCNR - costoTotal,
    // 💰 lo que falta cobrar del torneo: inscripciones totales − pagado
    // (incluye CNRs impagos Y alumnos que aún no tienen CNR generado)
    porCobrar: totalInsc - totalPagado };
}

// ---------- Menú por rol ----------
const MENU = [
  { id: 'dashboard',   label: 'Dashboard',     icon: '📊', roles: ['admin','coordinador','tesorero','operador','cobranza'] },
  { id: 'gerencial',   label: 'Gerencial',     icon: '📈', roles: ['admin'] },
  { id: 'franquicias', label: 'Franquicias',   icon: '🏢', roles: ['admin'] },
  { id: 'tracks',      label: 'Tracks · Horarios', icon: '🎯', roles: ['admin','coordinador','operador'] },
  { id: 'prospectos',  label: 'Clases de prueba · Prospectos', icon: '🎈', roles: ['admin','coordinador','operador'] },
  { id: 'alumnos',     label: 'Alumnos',       icon: '🧒', roles: ['admin','coordinador','operador'] },
  { id: 'calendario',  label: 'Calendario de clases', icon: '🗓️', roles: ['admin','coordinador'] },
  { id: 'almacen',     label: 'Almacén',       icon: '📦', roles: ['admin','coordinador'] },
  // Profesor: SOLO Torneos — crea torneos, selecciona alumnos y les asigna su
  // precio; lo financiero (generar CNRs, reporte de deuda) queda fuera de su rol
  { id: 'torneos',     label: 'Torneos',       icon: '🏆', roles: ['admin','coordinador','profesor'] },
  { id: 'gastos',      label: 'Gastos',        icon: '💸', roles: ['admin','coordinador'] },
  { id: 'tesoreria',   label: 'Tesorería',     icon: '💵', roles: ['admin','coordinador','tesorero'] },
  { id: 'porcobrar',   label: 'Por cobrar',    icon: '📋', roles: ['admin','coordinador','tesorero','cobranza'] },
  { id: 'whatsapp',    label: 'WhatsApp · Bandeja', icon: '💬', roles: ['admin','coordinador','cobranza'] },
  { id: 'mipagina',    label: 'Mi página web', icon: '🌐', roles: ['admin'] },
  { id: 'aprobar',     label: 'Aprobar pagos', icon: '✔️', roles: ['admin','tesorero'] },
  { id: 'asistencia',  label: 'Asistencia',    icon: '✅', roles: ['admin'] },
  { id: 'usuarios',    label: 'Usuarios',      icon: '👥', roles: ['admin','coordinador'] },
  { id: 'config',      label: 'Configuración', icon: '⚙️', roles: ['admin'] },
  // Solo superadmin Liguify (academias.superadmins): control de TODAS las empresas
  { id: 'panel',       label: 'Panel Liguify', icon: '🛡️', roles: ['admin'], super: true },
];

let ROL = 'admin';
// Superadmin Liguify: en demo visible para explorar; conectado lo decide la BD
let ES_SUPER = !(window.AcademiasDB && window.AcademiasDB.on);
let SCREEN = 'dashboard';
let CONFIG_TAB = 'perfil';
let SEDE_EDIT = null;          // id de sede en edición (o null)
let SEDE_CABECERA = null;      // dataURL de la cabecera de la sede en edición
let SEDE_LOGO = null;          // dataURL del logo de la sede en edición
let SEDE_TPLIMG = null;        // dataURL/URL de la cabecera de la plantilla VIP de WhatsApp
let CNR_EDIT = null;           // id de concepto CNR en edición (o null)
let MP_EDIT = null;            // id de medio de pago en edición (o null)
let CICLO_EDIT = null;         // id de ciclo de pago en edición (o null)
let PROMO_EDIT = null;         // id de promoción en edición (o null)
let STAFF_EDIT = null;         // id de profesor/staff en edición (o null)
let CR_EDIT_ID = null;         // id del CR en edición en el estado de cuenta (o null)
let FICHA_CR_INSC = null;      // inscripción con el panel "Agregar CR" abierto en la pestaña Tracks
let FICHA_CORTE_INSC = null;   // inscripción con el panel "Fijar corte" abierto (migración: pagado fuera del sistema)
let FICHA_ADD_TRACK = false;   // panel "Agregar a un nuevo track" expandido en la ficha
let FICHA_ADD_CNR = false;     // panel "Agregar CNR" expandido en la ficha
let FICHA_ADD_EVAL = false;    // panel "Nueva evaluación" expandido en la ficha
let CAL_MES = null;            // mes visible del calendario de clases ('2026-07'); null = mes de HOY
let GASTO_MES = null;          // mes visible de la pantalla de Gastos; null = mes de HOY
let TES_MES = '';              // filtro de periodo en Documentos de pago ('' = todos, 'YYYY-MM')
let TES_MEDIOS = [];           // filtro de medios de pago (varios a la vez; [] = todos)
let TES_FECHA = '';            // filtro de fecha de pago exacta ('' = todas)
let TES_Q = '';                // búsqueda: alumno / N° operación / N° de recibo-boleta-factura
let TES_SORT = { col: 'fecha', dir: -1 };   // orden de Documentos de pago (clic en cabeceras)
window.tesOrdenar = (col) => {
  TES_SORT = { col, dir: TES_SORT.col === col ? -TES_SORT.dir : (col === 'total' || col === 'fecha' ? -1 : 1) };
  SCREENS.tesoreria();
};
// Un pago pasa los filtros de Documentos de pago de Tesorería
function tesPasaFiltros(p) {
  if (TES_MES && !(p.fecha || '').startsWith(TES_MES)) return false;
  if (TES_FECHA && p.fecha !== TES_FECHA) return false;
  if (TES_MEDIOS.length && !TES_MEDIOS.includes(p.medio)) return false;
  const q = TES_Q.trim().toLowerCase();
  if (q) {
    const j = p.jugador_id ? jugador(p.jugador_id) : null;
    const doc = p.doc_tipo ? `${p.doc_tipo} ${p.doc_serie || ''}-${p.doc_numero || ''}` : '';
    const blob = `${j ? nom(j) : ''} ${p.num_operacion || ''} ${doc}`.toLowerCase();
    if (!blob.includes(q)) return false;
  }
  return true;
}
window.tesToggleMedio = (m) => {
  TES_MEDIOS = TES_MEDIOS.includes(m) ? TES_MEDIOS.filter((x) => x !== m) : [...TES_MEDIOS, m];
  SCREENS.tesoreria();
};
const CONCEPTOS_EGRESO = [['cancha', 'Cancha'], ['materiales', 'Materiales'], ['uniformes', 'Uniformes'], ['nomina', 'Nómina'], ['otro', 'Otro']];
// Conceptos de gasto configurables (catálogo por sede); si el catálogo está
// vacío se usan los conceptos legados de CONCEPTOS_EGRESO como fallback.
const conceptosGastoSede = () => {
  const cat = (DB.conceptosGasto || []).filter((c) => c.activo !== false && esDeSede(c));
  return cat.length ? cat : CONCEPTOS_EGRESO.map(([v, t]) => ({ id: v, nombre: t }));
};
let GASTOCAT_EDIT = null;      // concepto de gasto en edición (o null)
const nombreCiclo = (c) => c ? `Ciclo al ${c.dia}` : '';
let SEDE_ACTUAL = 's1';        // sede activa: cada sede se opera de forma independiente
let TRACK_SEL = null;          // track abierto en el detalle (o null = lista)
let TORNEO_SEL = null;         // torneo abierto en el detalle (o null = lista)
let ASIS_TRACK = null;         // track activo en Asistencia
let ASIS_FECHA = null;         // fecha activa en Asistencia
let AL_FILTRO = 'activos';     // filtro de la lista de Alumnos: activos | prospectos | bajas | todos
let AL_SORT = { col: 'nombre', dir: 1 };    // orden de Alumnos (clic en cabeceras)
let TRK_SORT = { col: 'nombre', dir: 1 };   // orden de la lista de alumnos del track
window.alOrdenar = (col) => {
  AL_SORT = { col, dir: AL_SORT.col === col ? -AL_SORT.dir : (col === 'deuda' ? -1 : 1) };
  renderAlumnosList();
};
window.trkOrdenar = (col) => {
  TRK_SORT = { col, dir: TRK_SORT.col === col ? -TRK_SORT.dir : (col === 'deuda' || col === 'precio' ? -1 : 1) };
  renderTrackRows();
};
let DASH_SEDE = '';            // filtro de sede del Dashboard ('' = todas)
let DASH_PERIODO = 'mes';      // 'mes' (mes actual) | 'anterior' (mes anterior completo)
let GER_PERIODO = 'mes';       // periodo del Dashboard Gerencial
let FR_PERIODO = 'mes';        // periodo del Dashboard Franquicias
let PC_SORT = { col: 'deuda', dir: -1 };   // orden de Por cobrar (clic en cabeceras)
let PC_Q = '';                              // filtro de Por cobrar: nombre del alumno
let PC_CAT = '';                            // filtro de Por cobrar: categoría ('' = todas)
let AP_SORT = { col: 'fecha', dir: -1 };   // orden de Aprobar pagos
window.apOrdenar = (col) => {
  AP_SORT = { col, dir: AP_SORT.col === col ? -AP_SORT.dir : (col === 'monto' || col === 'fecha' ? -1 : 1) };
  SCREENS.aprobar();
};
let PC_LISTA = [];                          // lista vigente (para imprimir)
window.pcOrdenar = (col) => {
  PC_SORT = { col, dir: PC_SORT.col === col ? -PC_SORT.dir : (col === 'deuda' ? -1 : 1) };
  SCREENS.porcobrar();
};
// Imprimir / guardar PDF: abre una ventana limpia con la tabla (mismo orden) y
// lanza el diálogo de impresión (ahí se elige "Guardar como PDF")
window.pcImprimir = () => {
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const sd = sede(SEDE_ACTUAL);
  const filas = PC_LISTA.map((a) => `<tr>
    <td><b>${nom(a.j)}</b></td><td style="text-align:center">${anio(a.j.fecha_nacimiento)}</td>
    <td style="text-align:center">${a.tel || '—'}</td>
    <td style="text-align:center">${a.corte ? fmtDMY(a.corte) : '—'}</td>
    <td style="text-align:right"><b>${S(a.total)}</b>${a.tieneVencido ? `<div class="venc">${S(a.totalVenc)} vencido</div>` : ''}</td>
    <td>${a.cs.map((c) => `${c.tipo} · ${descCargo(c)} · ${S(saldoC(c))}${c.fecha_vencimiento && c.fecha_vencimiento < HOY ? ' (vencido)' : ''}`).join('<br>')}</td>
  </tr>`).join('');
  const total = PC_LISTA.reduce((s, a) => s + a.total, 0);
  const w = window.open('', '_blank');
  if (!w) { toast('El navegador bloqueó la ventana de impresión'); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Cuentas por cobrar · ${sd ? sd.nombre_sede : ''}</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; color: #171e2e; margin: 24px; }
      h1 { font-size: 18px; margin: 0 0 2px; } .sub { color: #64748b; font-size: 12px; margin-bottom: 14px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #f1f5f9; text-align: left; padding: 6px 8px; border-bottom: 2px solid #cbd5e1; }
      td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
      .venc { color: #c11d27; font-size: 10px; }
      tfoot td { font-weight: bold; border-top: 2px solid #94a3b8; }
      @media print { body { margin: 8mm; } }
    </style></head><body>
    <h1>Cuentas por cobrar — ${(DB.academia && DB.academia.nombre_academia) || ''} · ${sd ? sd.nombre_sede : ''}</h1>
    <div class="sub">Generado el ${fmtDMY(HOY)} · ${PC_LISTA.length} alumno(s) con deuda</div>
    <table>
      <thead><tr><th>Alumno</th><th style="text-align:center">Cat.</th><th style="text-align:center">Cel. tutor</th><th style="text-align:center">Matriculado hasta</th><th style="text-align:right">Deuda total</th><th>Detalle de deuda</th></tr></thead>
      <tbody>${filas}</tbody>
      <tfoot><tr><td colspan="4">TOTAL</td><td style="text-align:right">${S(total)}</td><td></td></tr></tfoot>
    </table></body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
};
// Conectado: fecha real del dispositivo · demo: fecha fija de los datos mock
const HOY = (window.AcademiasDB && window.AcademiasDB.on)
  ? isoDate(new Date())
  : '2026-07-02';
let PAGO_VOUCHER = null;   // dataURL del voucher del pago en registro
// Imagen de comprobante de ejemplo (para los pagos mock que no tienen imagen real)
const VOUCHER_DEMO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440"><rect width="320" height="440" fill="#f1f5f9"/><rect x="20" y="20" width="280" height="400" rx="8" fill="#fff" stroke="#cbd5e1"/><text x="160" y="200" font-family="sans-serif" font-size="22" fill="#64748b" text-anchor="middle">Comprobante</text><text x="160" y="228" font-family="sans-serif" font-size="13" fill="#94a3b8" text-anchor="middle">(imagen de ejemplo)</text></svg>');
const fmtFecha = (iso) => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// Filtros por sede activa (aislamiento operativo)
const tracksSede   = () => DB.tracks.filter((t) => t.sede_id === SEDE_ACTUAL && t.activo !== false);
const alumnosSede  = () => DB.jugadores.filter((j) => j.sede_id === SEDE_ACTUAL);
const cargosSede   = () => { const ids = new Set(alumnosSede().map((j) => j.id)); const ts = tutoresSede();
  return DB.cargos.filter((c) => (c.jugador_id ? ids.has(c.jugador_id) : ts.has(c.tutor_id))); };
const tutoresSede  = () => new Set(alumnosSede().map((j) => j.tutor_id));
// Pagos de la sede: por la sede donde se registró el pago (p.sede_id); los
// legados sin sede caen a la sede del alumno y, sin alumno, al tutor.
// Antes se filtraba solo por tutor y un tutor con hijos en 2 sedes contaminaba ambas.
const pagosSede    = () => {
  const ids = new Set(alumnosSede().map((j) => j.id));
  const ts = tutoresSede();
  return DB.pagos.filter((p) => p.sede_id ? p.sede_id === SEDE_ACTUAL
    : (p.jugador_id ? ids.has(p.jugador_id) : ts.has(p.tutor_id)));
};

function renderNav() {
  el('nav').innerHTML = MENU.filter((m) => m.roles.includes(ROL) && (!m.super || ES_SUPER)).map((m) => `
    <button data-screen="${m.id}"
      class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left
             ${SCREEN === m.id ? 'bg-brand-500 text-white font-bold' : 'text-white/70 hover:bg-white/10 hover:text-white'}">
      <span>${m.icon}</span><span class="flex-1">${m.label}</span>${m.id === 'whatsapp' ? '<span id="navWspBadge" class="hidden shrink-0 rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white"></span>' : ''}
    </button>`).join('');
  el('nav').querySelectorAll('button').forEach((b) =>
    b.addEventListener('click', () => { TRACK_SEL = null; TORNEO_SEL = null; go(b.dataset.screen); toggleNav(false); }));
  wspPintarBadge();
}

function go(screen) {
  EM_ABIERTA = false;   // navegar a cualquier pantalla cierra la cola de emisión
  const item = MENU.find((m) => m.id === screen);
  // Si la pantalla no está permitida para el rol, cae a su primera opción de menú
  const primera = (MENU.find((m) => m.roles.includes(ROL) && (!m.super || ES_SUPER)) || {}).id || 'dashboard';
  SCREEN = item && item.roles.includes(ROL) && (!item.super || ES_SUPER) ? screen : primera;
  el('pageTitle').textContent = (MENU.find((m) => m.id === SCREEN) || {}).label || '';
  renderNav();
  renderSedeSelect();   // el selector cambia de modo entre Dashboard y pantallas operativas
  SCREENS[SCREEN]();
}

// ---------- Componentes ----------
const card = (label, value, sub = '') => `
  <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
    <div class="text-xs uppercase tracking-wide text-slate-400">${label}</div>
    <div class="mt-1 text-2xl font-bold">${value}</div>
    ${sub ? `<div class="mt-1 text-xs text-slate-400">${sub}</div>` : ''}
  </div>`;

const table = (headers, rows) => `
  <div class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
    <table class="w-full text-sm">
      <thead class="bg-slate-50 text-slate-500 text-left">
        <tr>${headers.map((h) => `<th class="px-4 py-3 font-medium">${h}</th>`).join('')}</tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        ${rows.map((r) => `<tr>${r.map((c) => `<td class="px-4 py-3">${c}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  </div>`;

const badge = (txt, color) =>
  `<span class="inline-block rounded-full px-2 py-0.5 text-xs font-medium bg-${color}-100 text-${color}-700">${txt}</span>`;

const estadoColor = { pagado: 'emerald', por_pagar: 'amber', vencido: 'rose', parcial: 'sky',
                      aprobado: 'emerald', registrado: 'emerald', pendiente: 'amber', rechazado: 'rose' };

// Nuevos = altas reales del periodo. Los prospectos (clase de prueba) NO son
// nuevos: cuentan recién al convertirse en activos (la conversión re-fecha su
// registro). Un prospecto descartado (baja sin haber tenido track) tampoco.
// Clases de prueba = por fecha de la clase (vigentes, convertidos y descartados).
function altasYPruebasDash(win, inDash) {
  const tuvoTrack = (jid) => DB.inscripciones.some((i) => i.jugador_id === jid);
  const als = DB.jugadores.filter((j) => inDash(j.sede_id));
  return {
    nuevos: als.filter((j) => j.fecha_registro && j.fecha_registro >= win.inicio && j.fecha_registro <= win.fin
      && j.estado_alumno !== 'prospecto'
      && !(j.estado_alumno === 'baja' && j.fue_prospecto && !tuvoTrack(j.id))),
    clasesPrueba: als.filter((j) => j.prueba_fecha && j.prueba_fecha >= win.inicio && j.prueba_fecha <= win.fin),
  };
}

// ---------- Pantallas ----------
const SCREENS = {
  dashboard() {
    const win = DASH_PERIODO === 'anterior' ? mesAnteriorWindow(HOY) : mesActualWindow(HOY);
    // El dashboard solo considera información de sedes ACTIVAS
    if (DASH_SEDE && !(sede(DASH_SEDE) && sede(DASH_SEDE).activo !== false)) DASH_SEDE = '';
    const inDash = (sedeId) => { const s = sede(sedeId); return !!s && s.activo !== false && (!DASH_SEDE || sedeId === DASH_SEDE); };
    const sedesDash = sedesActivas().filter((s) => inDash(s.id));
    const alumnosDash = DB.jugadores.filter((j) => inDash(j.sede_id));
    const tracksDash = DB.tracks.filter((t) => t.activo !== false && inDash(t.sede_id));
    const { nuevos, clasesPrueba } = altasYPruebasDash(win, inDash);
    const pagosDash = DB.pagos.filter((p) => p.estado === 'aprobado' && p.jugador_id && inDash(jugador(p.jugador_id).sede_id) && p.fecha >= win.inicio && p.fecha <= win.fin);
    const ingresosItems = pagosDash.flatMap((p) => (p.detalle || []).map((d) => ({ cat: d.cat || (d.tipo === 'CR' ? 'Mensualidades' : d.concepto || 'Otros'), monto: d.monto })))
      .filter((d) => d.monto > 0);   // los documentos en $0 (beca/promo) no suman al recaudado
    // Cuentas por cobrar (snapshot): cargos pendientes por tipo, no depende del
    // periodo. Los alumnos dados de BAJA no cuentan (su deuda sigue en la ficha)
    const porCobrarCargos = DB.cargos
      .filter((c) => c.jugador_id && inDash(jugador(c.jugador_id).sede_id)
        && jugador(c.jugador_id).estado_alumno !== 'baja' && (c.monto - (c.pagado_monto || 0)) > 0);
    const porCobrarItems = porCobrarCargos
      .map((c) => ({ cat: c.tipo === 'CR' ? 'Mensualidades' : (c.concepto || 'Otros'), monto: c.monto - (c.pagado_monto || 0) }));


    el('content').innerHTML = `
      <div class="mb-3 flex justify-end">
        <div class="inline-flex rounded-lg ring-1 ring-slate-300 overflow-hidden text-sm">
          <button onclick="dashSet('periodo','mes')" class="px-3 py-2 ${DASH_PERIODO === 'mes' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes actual</button>
          <button onclick="dashSet('periodo','anterior')" class="px-3 py-2 ${DASH_PERIODO === 'anterior' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes anterior</button>
        </div>
      </div>
      <p class="text-xs text-slate-400 mb-4">Periodo: <b>${fmtDMY(win.inicio)} al ${fmtDMY(win.fin)}</b> · ${DASH_SEDE ? sede(DASH_SEDE).nombre_sede : 'todas las sedes'}</p>

      ${kpisFilaHTML(win, inDash)}

      <div class="grid gap-4 lg:grid-cols-2 mb-6">
        <div>
          <h3 class="mb-2 text-sm font-semibold text-slate-600">Ingresos del periodo por tipo</h3>
          ${donaPorCategoria(ingresosItems, 'Sin ingresos en el periodo.')}
        </div>
        <div>
          <h3 class="mb-2 text-sm font-semibold text-slate-600">Cuentas por cobrar por tipo</h3>
          ${donaPorCategoria(porCobrarItems, 'Sin cuentas por cobrar.')}
        </div>
      </div>
      ${(() => {   // 📅 ANTIGÜEDAD de la deuda: a qué MES pertenece cada cobranza
        // pendiente (CR por su ciclo; CNR por su periodo o vencimiento)
        if (!porCobrarCargos.length) return '';
        const porMes = {};
        porCobrarCargos.forEach((c) => {
          const m = mesDeCargo(c) || 'sin-fecha';
          if (!porMes[m]) porMes[m] = { cr: 0, cnr: 0, n: 0 };
          porMes[m][c.tipo === 'CNR' ? 'cnr' : 'cr'] += c.monto - (c.pagado_monto || 0); porMes[m].n++;
        });
        const totalM = (m) => porMes[m].cr + porMes[m].cnr;
        const meses = Object.keys(porMes).sort();
        const maxM = Math.max(...meses.map(totalM), 1);
        const mesAct = HOY.slice(0, 7);
        const nomMes = (m) => m === 'sin-fecha' ? 'Sin fecha'
          : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'][+m.slice(5) - 1] + ' ' + m.slice(0, 4);
        const colorM = (m) => m === 'sin-fecha' ? '#8b93a7' : m < mesAct ? '#d9232e' : m === mesAct ? '#f59e0b' : '#0ea5e9';
        const CNR_COLOR = '#475569';   // CNR en gris pizarra fijo; el CR lleva el color de antigüedad
        const tagM = (m) => m === 'sin-fecha' ? '' : m < mesAct ? ' <span class="text-[10px] font-bold text-rose-600">ATRASADO</span>' : m === mesAct ? ' <span class="text-[10px] font-bold text-amber-600">mes actual</span>' : ' <span class="text-[10px] font-bold text-sky-600">nuevo periodo</span>';
        return `
        <h3 class="mb-2 text-sm font-semibold text-slate-600">📅 Cuentas por cobrar por mes <span class="text-xs font-normal text-slate-400">· antigüedad de la deuda</span></h3>
        <div class="mb-6 rounded-xl bg-white p-4 ring-1 ring-slate-200">
          ${meses.map((m) => { const d = porMes[m]; const tot = totalM(m);
            const pct = (v) => (v * 100 / maxM).toFixed(2);
            return `
            <div class="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-xs hover:bg-slate-50"
              ${m === 'sin-fecha' ? '' : `onclick="verDeudoresMes('${m}')"`} title="Ver los deudores de ${nomMes(m)} · CR ${S0(d.cr)} · CNR ${S0(d.cnr)}">
              <span class="w-24 shrink-0 text-slate-600"><b>${nomMes(m)}</b>${tagM(m)}</span>
              <div class="flex h-4 flex-1 overflow-hidden rounded bg-slate-100">
                ${d.cr > 0 ? `<div class="h-4" style="width:${Math.max(1, +pct(d.cr))}%;background:${colorM(m)}"></div>` : ''}
                ${d.cnr > 0 ? `<div class="h-4" style="width:${Math.max(1, +pct(d.cnr))}%;background:${CNR_COLOR}"></div>` : ''}
              </div>
              <span class="w-44 shrink-0 text-right leading-tight">
                <b>${S0(tot)}</b> <span class="text-slate-400">· ${d.n} cargo(s) →</span>
                <div class="text-[10px] text-slate-400">CR ${S0(d.cr)} · CNR ${S0(d.cnr)}</div>
              </span>
            </div>`; }).join('')}
          <div class="mt-2 flex items-center gap-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
            <span class="flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded-sm" style="background:linear-gradient(90deg,#d9232e 33%,#f59e0b 33% 66%,#0ea5e9 66%)"></span> CR (mensualidades, color según antigüedad)</span>
            <span class="flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded-sm" style="background:${CNR_COLOR}"></span> CNR (otros cargos)</span>
          </div>
        </div>`;
      })()}

      <h3 class="mb-2 text-sm font-semibold text-slate-600">Alumnos nuevos por día
        <button onclick="reporteNuevosPruebas('nuevos')" class="ml-1 text-xs font-normal text-indigo-600 hover:underline">Ver detalle →</button></h3>
      <div class="mb-6 cursor-pointer" onclick="reporteNuevosPruebas('nuevos')">${chartNuevosPorDia(nuevos)}</div>

      <h3 class="mb-2 text-sm font-semibold text-slate-600">🎈 Clases de prueba por día
        ${clasesPrueba.length ? `<span class="font-normal text-xs text-slate-400">· ${clasesPrueba.length} clase(s) · ${clasesPrueba.filter((j) => j.estado_alumno === 'activo').length} convertido(s) en alumno</span>` : ''}
        <button onclick="reporteNuevosPruebas('prueba')" class="ml-1 text-xs font-normal text-indigo-600 hover:underline">Ver detalle →</button></h3>
      <div class="mb-6 cursor-pointer" onclick="reporteNuevosPruebas('prueba')">${chartNuevosPorDia(clasesPrueba, (j) => j.prueba_fecha)}</div>

      <h3 class="mb-2 text-sm font-semibold text-slate-600">Tracks por sede (break-even)</h3>
      ${(() => {
        // KPIs de todos los tracks agrupados por sede + sumatoria a nivel empresa
        const todosIds = new Set();   // alumnos únicos (uno con 2 tracks cuenta una vez)
        const filas = sedesDash.map((s) => {
          const tks = tracksDash.filter((t) => t.sede_id === s.id);
          const ids = new Set();
          const a = tks.reduce((acc, t) => {
            const x = statsTrack(t);
            x.insc.forEach((i) => { ids.add(i.jugador_id); todosIds.add(i.jugador_id); });
            acc.u += x.utilidad; acc.pot += x.potencial; acc.ing += x.ingresos;
            acc.cancha += (+t.costo_mensual_cancha || 0); acc.profes += costoEntrenadores(t);
            acc.cap += (+t.capacidad_maxima || 0);
            return acc;
          }, { u: 0, pot: 0, ing: 0, cancha: 0, profes: 0, cap: 0 });
          return { nombre: s.nombre_sede, n: tks.length, al: ids.size, ...a };
        }).filter((f) => f.n > 0);
        if (!filas.length) return '<p class="text-sm text-slate-400">Sin tracks.</p>';
        const fmtU = (u) => `<b class="${u > 0 ? 'text-emerald-600' : u < 0 ? 'text-rose-600' : 'text-slate-700'}">${u < 0 ? '−' : ''}${S0(Math.abs(u))}</b>`;
        const rows = filas.map((f) => [
          `<b>${f.nombre}</b>`, `${f.al}/${f.cap}`, S0(f.ing), S0(f.cancha), S0(f.profes),
          `<span class="text-indigo-600">+${S0(f.pot)}</span>`, fmtU(f.u), fmtU(f.u + f.pot)]);
        if (filas.length > 1) {
          const sum = (k) => filas.reduce((s, f) => s + f[k], 0);
          rows.push([
            '<b class="uppercase text-[11px] tracking-wide">Total empresa</b>',
            `<b>${todosIds.size}/${sum('cap')}</b>`, `<b>${S0(sum('ing'))}</b>`,
            `<b>${S0(sum('cancha'))}</b>`, `<b>${S0(sum('profes'))}</b>`,
            `<b class="text-indigo-600">+${S0(sum('pot'))}</b>`, fmtU(sum('u')), fmtU(sum('u') + sum('pot'))]);
        }
        return table(['Sede', 'Alumnos/Capacidad', 'Ingresos', 'Costo cancha', 'Costo profesores', 'Potencial', 'Utilidad', 'Utilidad Potencial'], rows);
      })()}`;
  },

  calendario() {
    const s = sede(SEDE_ACTUAL);
    if (!s) { el('content').innerHTML = '<p class="text-sm text-slate-400">No hay sede activa.</p>'; return; }
    if (!Array.isArray(s.dias_clase)) s.dias_clase = [];
    if (!CAL_MES) CAL_MES = HOY.slice(0, 7);
    const [y, m] = CAL_MES.split('-').map(Number);
    const primero = new Date(y, m - 1, 1);
    const nDias = new Date(y, m, 0).getDate();
    const offset = primero.getDay();                       // 0 = domingo
    const enMes = s.dias_clase.filter((d) => d.startsWith(CAL_MES)).sort();
    const mesLabel = primero.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
    const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const celdas = [];
    for (let i = 0; i < offset; i++) celdas.push('<div></div>');
    for (let d = 1; d <= nDias; d++) {
      const iso = `${CAL_MES}-${String(d).padStart(2, '0')}`;
      const clase = enMes.includes(iso);
      celdas.push(`
        <button onclick="calToggleDia('${iso}')"
          class="flex h-16 flex-col items-center justify-between rounded-lg p-1 ring-1 transition
                 ${clase ? 'bg-indigo-50 ring-indigo-300' : 'bg-white ring-slate-200 hover:ring-indigo-200'}">
          <span class="self-start text-xs ${clase ? 'font-medium text-indigo-500' : 'text-slate-400'}">${d}</span>
          ${clase
            ? `<span class="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">CLASE ${enMes.indexOf(iso) + 1}</span>`
            : '<span class="text-[10px] text-slate-300">—</span>'}
        </button>`);
    }
    el('content').innerHTML = `
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <button onclick="calMes(-1)" class="rounded-lg px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100">◀</button>
          <div class="w-44 text-center text-base font-semibold capitalize">${mesLabel}</div>
          <button onclick="calMes(1)" class="rounded-lg px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100">▶</button>
        </div>
        <div class="text-sm text-slate-500"><b class="text-indigo-600">${enMes.length}</b> clases en el mes · <b>${s.nombre_sede}</b></div>
      </div>
      <p class="mb-3 text-xs text-slate-400">Toca un día para marcar o quitar clase. Toca un día de la semana en la cabecera para marcar/quitar todo el mes (útil para Lun/Mié, Mar/Jue...). Feriados, vacaciones y fechas especiales: simplemente déjalos sin marcar. Este calendario se usará para prorratear los CR según las clases del mes.</p>
      <div class="mb-1 grid grid-cols-7 gap-1">
        ${DOW.map((dw, i) => `<button onclick="calToggleDOW(${i})" title="Marcar/quitar todos los ${dw} del mes"
            class="rounded py-1.5 text-center text-xs font-semibold text-slate-500 hover:bg-indigo-50 hover:text-indigo-600">${dw}</button>`).join('')}
      </div>
      <div class="grid grid-cols-7 gap-1">${celdas.join('')}</div>
      <div class="mt-3 flex justify-end">
        <button onclick="calLimpiarMes()" class="text-xs text-rose-500 hover:underline">Limpiar mes</button>
      </div>`;
  },

  torneos() {
    if (TORNEO_SEL) { renderTorneoDetalle(); return; }
    const lista = DB.torneos.filter((t) => t.activo !== false);
    el('content').innerHTML = `
      <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-slate-500">Torneos y competencias en los que participan los alumnos de la empresa</p>
        <button onclick="formTorneo()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Nuevo torneo</button>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        ${lista.length ? lista.map((t) => {
          const st = statsTorneo(t);
          return `<div onclick="abrirTorneo('${t.id}')" class="cursor-pointer rounded-xl bg-white ring-1 ring-slate-200 p-4 hover:ring-indigo-300 hover:shadow-sm transition">
            <div class="flex items-start justify-between gap-2">
              <div class="font-semibold text-slate-800">🏆 ${t.nombre}</div>
              ${st.pendientes ? badge(`${st.pendientes} CNR pend.`, 'amber') : (st.jugs.length ? badge('CNRs al día', 'emerald') : '')}
            </div>
            <div class="mt-0.5 text-xs text-slate-400">${fmtFecha(t.fecha_inicio)}${t.descripcion ? ' · ' + t.descripcion : ''}</div>
            <div class="mt-3 grid ${ROL === 'profesor' ? 'grid-cols-2' : 'grid-cols-4'} gap-2 text-center text-xs">
              <div><div class="text-slate-400">Categorías</div><b>${st.cats.length}</b></div>
              <div><div class="text-slate-400">Alumnos</div><b>${st.jugs.length}</b></div>
              ${ROL === 'profesor' ? '' : `
              <div><div class="text-slate-400">Por cobrar</div><b class="${st.porCobrar > 0 ? 'text-rose-600' : 'text-emerald-600'}" title="Inscripciones ${S(st.totalInsc)} − pagado ${S(st.totalPagado)}">${S(st.porCobrar)}</b></div>
              <div><div class="text-slate-400">Rentab.</div><b class="${st.rentabilidad >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${S(st.rentabilidad)}</b></div>`}
            </div>
          </div>`;
        }).join('') : '<p class="text-sm text-slate-400 col-span-full">Aún no hay torneos. Crea el primero.</p>'}
      </div>`;
  },

  gastos() {
    if (!GASTO_MES) GASTO_MES = HOY.slice(0, 7);
    const [y, m] = GASTO_MES.split('-').map(Number);
    const mesLabel = new Date(y, m - 1, 1).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
    const delMes = DB.egresos.filter((e) => e.sede_id === SEDE_ACTUAL && (e.fecha || '').startsWith(GASTO_MES))
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    const totGastos = delMes.reduce((s, e) => s + (+e.monto || 0), 0);
    // Nombre del concepto: los gastos nuevos guardan el nombre; los legados, el slug
    const nomCat = (k) => (CONCEPTOS_EGRESO.find((c) => c[0] === k) || ['', k])[1];
    const porCat = {};
    delMes.forEach((e) => { porCat[e.concepto] = (porCat[e.concepto] || 0) + (+e.monto || 0); });
    // Ingresos del mes: pagos aprobados de alumnos de esta sede
    const ingresos = DB.pagos.filter((p) => p.estado === 'aprobado' && p.jugador_id && jugador(p.jugador_id)
        && jugador(p.jugador_id).sede_id === SEDE_ACTUAL && (p.fecha || '').startsWith(GASTO_MES))
      .reduce((s, p) => s + (p.total ?? p.monto ?? 0), 0);
    const util = ingresos - totGastos;
    const utilCls = util > 0 ? 'text-emerald-600' : util < 0 ? 'text-rose-600' : 'text-slate-700';
    el('content').innerHTML = `
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <button onclick="gastoMes(-1)" class="rounded-lg px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100">◀</button>
          <div class="w-44 text-center text-base font-semibold capitalize">${mesLabel}</div>
          <button onclick="gastoMes(1)" class="rounded-lg px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100">▶</button>
        </div>
        <p class="text-sm text-slate-500">Gastos de <b>${sede(SEDE_ACTUAL).nombre_sede}</b></p>
      </div>
      <div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:max-w-3xl">
        ${card('Gastos del mes', `<span class="text-rose-600">${S(totGastos)}</span>`,
          Object.keys(porCat).map((k) => `${nomCat(k)} ${S(porCat[k])}`).join(' · ') || 'sin gastos')}
        ${card('Ingresos del mes', S(ingresos), 'pagos aprobados de la sede')}
        ${card('Utilidad del mes', `<span class="${utilCls}">${util < 0 ? '−' : ''}${S(Math.abs(util))}</span>`, 'ingresos − gastos')}
      </div>
      <div class="mb-5 rounded-xl bg-white ring-1 ring-slate-200 p-4">
        <div class="text-sm font-semibold text-slate-700 mb-3">Registrar gasto</div>
        <form onsubmit="guardarGasto(event)" class="grid gap-2 sm:grid-cols-[auto_1fr_auto_auto_auto] items-end">
          ${field('Concepto', select('g_concepto', conceptosGastoSede().map((c) => ({ v: c.nombre, t: c.nombre }))))}
          ${field('Descripción', input('g_desc', 'placeholder="Ej: Alquiler de cancha"'))}
          ${field('Monto S/ *', input('g_monto', 'type="number" step="0.01" required class-extra'))}
          ${field('Fecha', input('g_fecha', `type="date" value="${HOY}"`))}
          <button type="submit" class="mb-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Registrar</button>
        </form>
      </div>
      <h3 class="mb-2 text-sm font-semibold text-slate-600">Gastos de ${mesLabel} (${delMes.length})</h3>
      ${delMes.length ? table(['Fecha', 'Concepto', 'Descripción', 'Monto', ''],
        delMes.map((e) => [fmtDMY(e.fecha), nomCat(e.concepto), e.descripcion || '—', S(e.monto),
          `<button onclick="eliminarGasto('${e.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))
        : '<p class="text-sm text-slate-400">Sin gastos registrados este mes.</p>'}`;
  },

  almacen() {
    const conceptosInv = conceptosCNRSede().filter((c) => c.maneja_stock);
    const movs = movsInvSede();
    const cnNom = (id) => { const c = DB.conceptosCNR.find((x) => x.id === id); return c ? c.nombre : '?'; };
    // Stock actual por concepto y talla
    const stockRows = [];
    conceptosInv.forEach((cn) => {
      const ins = {}, outs = {};
      movs.filter((m) => m.concepto_cnr_id === cn.id).forEach((m) => {
        const t = m.talla || '—';
        if (m.tipo === 'salida') outs[t] = (outs[t] || 0) + m.cantidad;
        else ins[t] = (ins[t] || 0) + m.cantidad;
      });
      [...new Set([...Object.keys(ins), ...Object.keys(outs)])].sort().forEach((t) => {
        const st = (ins[t] || 0) - (outs[t] || 0);
        stockRows.push([`<b>${cn.nombre}</b>`, t, ins[t] || 0, outs[t] || 0,
          st <= 0 ? `<span class="font-bold text-rose-600">${st}</span>` : `<b class="text-emerald-700">${st}</b>`]);
      });
    });
    const pend = DB.invPedidos.filter((p) => p.sede_id === SEDE_ACTUAL && p.estado === 'pendiente');
    const kardex = movs.slice().sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0)).slice(0, 60);
    el('content').innerHTML = `
      <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-slate-500">Inventario de <b>${sede(SEDE_ACTUAL).nombre_sede}</b> · stock = ingresos − salidas</p>
        <div class="flex gap-2">
          ${sedesActivas().length > 1 ? `<button onclick="formTrasladoInv()" class="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50" title="Mueve stock de esta sede a otra (salida aquí + ingreso allá, trazable)">⇄ Traslado entre sedes</button>` : ''}
          <button onclick="formSalidaInv()" class="rounded-lg px-4 py-2.5 text-sm font-medium text-rose-600 ring-1 ring-rose-300 hover:bg-rose-50" title="Descuenta stock a mano: merma, regalo, corrección de inventario">− Salida / ajuste</button>
          <button onclick="formPedidoInv()" class="rounded-lg ring-1 ring-indigo-300 text-indigo-600 px-4 py-2.5 text-sm font-medium hover:bg-indigo-50">+ Pedido</button>
          <button onclick="formIngresoInv()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Ingreso directo</button>
        </div>
      </div>
      ${conceptosInv.length ? '' : '<p class="mb-4 text-sm text-amber-600">No hay conceptos CNR inventariables. Marca "maneja stock" en Configuración → Conceptos CNR (ej. Uniforme).</p>'}

      <h3 class="mb-2 text-sm font-semibold text-slate-600">Stock actual</h3>
      ${stockRows.length ? table(['Concepto', 'Talla', 'Ingresos', 'Salidas', 'Stock'], stockRows)
        : '<p class="text-sm text-slate-400 mb-2">Sin movimientos de inventario en esta sede.</p>'}

      <h3 class="mt-6 mb-2 text-sm font-semibold text-slate-600">Pedidos pendientes (${pend.length})</h3>
      ${pend.length ? table(['Fecha', 'Concepto', 'Talla', 'Cant.', 'Proveedor', ''],
        pend.map((p) => [fmtDMY(p.fecha), cnNom(p.concepto_cnr_id), p.talla || '—', p.cantidad, p.proveedor || '—',
          `<button onclick="recibirPedido('${p.id}')" class="text-emerald-600 hover:underline text-xs mr-3">Recibir</button>
           <button onclick="anularPedido('${p.id}')" class="text-rose-600 hover:underline text-xs">Anular</button>`]))
        : '<p class="text-sm text-slate-400">Sin pedidos pendientes.</p>'}

      <h3 class="mt-6 mb-2 text-sm font-semibold text-slate-600">Reporte de movimientos (últimos ${kardex.length})</h3>
      ${kardex.length ? table(['Fecha', 'Tipo', 'Concepto', 'Talla', 'Cant.', 'Detalle', ''],
        kardex.map((m) => [fmtDMY(m.fecha),
          m.tipo === 'salida' ? badge('Salida', 'rose') : badge('Ingreso', 'emerald'),
          cnNom(m.concepto_cnr_id), m.talla || '—', m.cantidad,
          `${m.motivo || ''}${m.jugador_id && jugador(m.jugador_id) ? ' · ' + nom(jugador(m.jugador_id)) : ''}`,
          // Anulable: solo movimientos manuales (no ventas con cargo, no pedidos,
          // no traslados — esos se corrigen con un traslado inverso) y solo admin
          (ROL === 'admin' && !m.cargo_id && !m.pedido_id && !String(m.motivo || '').startsWith('⇄') && !String(m.motivo || '').startsWith('Anulación'))
            ? `<button onclick="anularMovInv('${m.id}')" class="text-xs text-rose-500 hover:underline" title="Genera el movimiento contrario (no borra el historial)">Anular</button>` : '']))
        : '<p class="text-sm text-slate-400">Sin movimientos.</p>'}`;
  },

  config() {
    const a = DB.academia;
    const tabs = [
      { id: 'perfil', t: 'Empresa' }, { id: 'sedes', t: 'Sedes' }, { id: 'cnr', t: 'Conceptos CNR' },
      { id: 'gastocat', t: 'Conceptos de gasto' },
      { id: 'staff', t: 'Profesores' },
      { id: 'pagos', t: 'Medios de pago' }, { id: 'ciclos', t: 'Ciclos de pago' }, { id: 'promos', t: 'Promociones' }, { id: 'publica', t: 'Página pública' },
    ];
    el('content').innerHTML = `
      <div class="max-w-3xl">
        <div class="mb-4">
          <h2 class="text-xl font-bold">Configuración</h2>
          <p class="text-sm text-slate-400">Ajustes de la empresa (marca) y sus sedes</p>
          <span class="mt-2 inline-block rounded-lg bg-indigo-50 px-3 py-1 text-xs text-slate-600">
            Plan actual: <b class="text-indigo-600 capitalize">${a.plan_suscripcion}</b></span>
          ${(() => {
            if (!window.AcademiasDB || !AcademiasDB.on || ROL !== 'admin') return '';
            const n = DB.pagos.filter((p) => esDataURL(p.voucher_url)).length
              + DB.jugadores.filter((j) => esDataURL(j.foto_url)).length
              + DB.sedes.filter((s) => esDataURL(s.logo_url) || esDataURL(s.cabecera_url)).length
              + (esDataURL(DB.academia.logo_url) ? 1 : 0);
            return n ? `<button onclick="migrarImagenesStorage()" class="mt-2 ml-2 inline-block rounded-lg bg-amber-50 ring-1 ring-amber-300 px-3 py-1 text-xs text-amber-700 hover:bg-amber-100">🖼️ Optimizar imágenes (${n} por migrar a Storage)</button>` : '';
          })()}
          ${(() => {
            if (ROL !== 'admin') return '';
            const nComp = tutoresCompartidos().length;
            return nComp ? `<button onclick="desvincularTutores()" class="mt-2 ml-2 inline-block rounded-lg bg-rose-50 ring-1 ring-rose-300 px-3 py-1 text-xs text-rose-700 hover:bg-rose-100">🔗 Desvincular tutores compartidos (${nComp})</button>` : '';
          })()}
        </div>
        <div class="flex gap-1 border-b border-slate-200 mb-6 text-sm overflow-x-auto">
          ${tabs.map((t) => `
            <button onclick="setConfigTab('${t.id}')"
              class="px-4 py-2 -mb-px border-b-2 whitespace-nowrap
                     ${CONFIG_TAB === t.id ? 'border-indigo-600 text-indigo-600 font-medium' : 'border-transparent text-slate-500 hover:text-slate-700'}">
              ${t.t}</button>`).join('')}
        </div>
        <div id="configTab"></div>
      </div>`;
    CONFIG_TABS[CONFIG_TAB]();
  },

  // ---------- Dashboard Gerencial (solo Administrador General) ----------
  // Resultado del periodo, general y por sede: Ingresos − Gastos = Utilidad
  // operativa, Pendiente de cobro, y el movimiento de alumnos (clases de
  // prueba, nuevos, bajas).
  gerencial() {
    if (ROL !== 'admin') { el('content').innerHTML = '<p class="p-4 text-sm text-slate-400">Solo el Administrador General puede ver este panel.</p>'; return; }
    const win = GER_PERIODO === 'anterior' ? mesAnteriorWindow(HOY) : mesActualWindow(HOY);
    if (window.AcademiasDB && AcademiasDB.on) {
      // Conectado: consolidado de TODAS las empresas donde el usuario es admin
      // (RPC security definer; el RLS normal solo deja ver la empresa activa)
      el('content').innerHTML = '<p class="p-6 text-sm text-slate-400">Cargando el consolidado de tus empresas…</p>';
      AcademiasDB.sb.rpc('dash_gerencial', { p_desde: win.inicio, p_hasta: win.fin })
        .then(({ data, error }) => {
          if (SCREEN !== 'gerencial') return;
          if (error) throw error;
          renderGerencial(win, data || {});
        })
        .catch((e) => {
          if (SCREEN !== 'gerencial') return;
          el('content').innerHTML = `<div class="p-6"><p class="text-sm text-rose-600">No se pudo cargar el consolidado: ${(e && e.message) || e}</p>
            <p class="mt-1 text-xs text-slate-400">¿Está ejecutado supabase/dash_gerencial.sql en el SQL Editor?</p></div>`;
        });
      return;
    }
    renderGerencial(win, gerDataDemo(win));
  },

  // 🏢 Dashboard Franquicias: alumnos vs capacidad y recaudación por sede,
  // con el mismo detalle por sede del Gerencial
  franquicias() {
    if (ROL !== 'admin') { el('content').innerHTML = '<p class="p-4 text-sm text-slate-400">Solo el Administrador General puede ver este panel.</p>'; return; }
    const win = FR_PERIODO === 'anterior' ? mesAnteriorWindow(HOY) : mesActualWindow(HOY);
    const { porSede, tot } = gerPorSede(win);
    // Nombre de sede en hasta 2 líneas bajo cada barra
    const nom2 = (n) => { const w2 = String(n).split(' '); if (w2.length <= 2) return [n, '']; const mid = Math.ceil(w2.length / 2); return [w2.slice(0, mid).join(' '), w2.slice(mid).join(' ')]; };
    const lblSede = (nombre, cx, y) => { const [l1, l2] = nom2(nombre);
      return `<text x="${cx}" y="${y}" text-anchor="middle" font-size="9" font-weight="600" fill="#64748b">${l1}</text>
        ${l2 ? `<text x="${cx}" y="${y + 11}" text-anchor="middle" font-size="9" font-weight="600" fill="#64748b">${l2}</text>` : ''}`; };

    // 1) Alumnos por sede vs capacidad total (suma de capacidades de sus tracks)
    const data1 = porSede.map((x) => ({ s: x.s,
      n: DB.jugadores.filter((j) => j.sede_id === x.s.id && j.estado_alumno === 'activo').length,
      cap: DB.tracks.filter((t) => t.sede_id === x.s.id && t.activo !== false).reduce((sm, t) => sm + (+t.capacidad_maxima || 0), 0) }))
      .sort((a, b) => b.n - a.n);   // de más a menos alumnos activos
    const chartAlumnos = (() => {
      if (!data1.length) return '<p class="p-4 text-sm text-slate-400">Sin sedes activas.</p>';
      const max1 = Math.max(...data1.map((d) => Math.max(d.cap, d.n)), 1);
      const bw = 70, gap = 50, padL = 20, padT = 30, padB = 40, h = 250, chartH = h - padT - padB;
      const w = padL * 2 + data1.length * (bw + gap) - gap;
      const bars = data1.map((d, i) => {
        const x = padL + i * (bw + gap);
        const capH = Math.max(2, (d.cap / max1) * chartH), aH = Math.max(2, (d.n / max1) * chartH);
        const pct = d.cap ? Math.round(d.n * 100 / d.cap) : null;
        return `
          <rect x="${x}" y="${h - padB - capH}" width="${bw}" height="${capH}" rx="3" fill="#e2e8f0"><title>${d.s.nombre_sede}: capacidad ${d.cap}</title></rect>
          <rect x="${x}" y="${h - padB - aH}" width="${bw}" height="${aH}" rx="3" fill="#d9232e"><title>${d.s.nombre_sede}: ${d.n} alumno(s) activos</title></rect>
          <text x="${x + bw / 2}" y="${h - padB - capH - 16}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">${d.n}/${d.cap}</text>
          <text x="${x + bw / 2}" y="${h - padB - capH - 5}" text-anchor="middle" font-size="9" font-weight="700" fill="${pct === null ? '#94a3b8' : pct >= 85 ? '#059669' : pct >= 50 ? '#d97706' : '#dc2626'}">${pct === null ? 'sin tracks' : pct + '% ocupación'}</text>
          ${lblSede(d.s.nombre_sede, x + bw / 2, h - padB + 13)}`;
      }).join('');
      return `<div class="overflow-x-auto"><svg width="${w}" height="${h}" class="block mx-auto">${bars}</svg></div>
        <div class="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
          <span class="inline-flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-sm" style="background:#d9232e"></span>Alumnos activos</span>
          <span class="inline-flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-sm" style="background:#e2e8f0"></span>Capacidad total de la sede</span>
        </div>`;
    })();

    // 2) Recaudación por sede: proyectado del mes (facturado del periodo) vs cobrado
    const chartRecaudo = (() => {
      if (!porSede.length) return '<p class="p-4 text-sm text-slate-400">Sin sedes activas.</p>';
      const data2 = porSede.map((x) => ({ s: x.s, proy: x.cobradoP + x.pendP, cob: x.cobradoP }))
        .sort((a, b) => b.cob - a.cob);   // de mayor a menor recaudación (cobrado)
      const max2 = Math.max(...data2.map((d) => d.proy), 1);
      const bw = 38, gi = 6, gap = 44, padL = 20, padT = 30, padB = 40, h = 250, chartH = h - padT - padB;
      const grupo = bw * 2 + gi;
      const w = padL * 2 + data2.length * (grupo + gap) - gap;
      const bars = data2.map((d, i) => {
        const x = padL + i * (grupo + gap);
        const pH = Math.max(2, (d.proy / max2) * chartH), cH = Math.max(2, (d.cob / max2) * chartH);
        const pct = d.proy ? Math.round(d.cob * 100 / d.proy) : null;
        return `
          <rect x="${x}" y="${h - padB - pH}" width="${bw}" height="${pH}" rx="3" fill="#171e2e"><title>${d.s.nombre_sede}: proyectado ${S0(d.proy)}</title></rect>
          <rect x="${x + bw + gi}" y="${h - padB - cH}" width="${bw}" height="${cH}" rx="3" fill="#10b981"><title>${d.s.nombre_sede}: cobrado ${S0(d.cob)}</title></rect>
          <text x="${x + bw / 2}" y="${h - padB - pH - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">${S0(d.proy).replace('S/ ', '')}</text>
          <text x="${x + bw + gi + bw / 2}" y="${h - padB - cH - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="#059669">${S0(d.cob).replace('S/ ', '')}</text>
          <text x="${x + grupo / 2}" y="${padT - 18}" text-anchor="middle" font-size="10" font-weight="800" fill="${pct === null ? '#94a3b8' : pct >= 80 ? '#059669' : pct >= 50 ? '#d97706' : '#dc2626'}">${pct === null ? '—' : pct + '%'}</text>
          ${lblSede(d.s.nombre_sede, x + grupo / 2, h - padB + 13)}`;
      }).join('');
      return `<div class="overflow-x-auto"><svg width="${w}" height="${h}" class="block mx-auto">${bars}</svg></div>
        <div class="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
          <span class="inline-flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-sm" style="background:#171e2e"></span>Proyectado del mes (facturado del periodo)</span>
          <span class="inline-flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-sm" style="background:#10b981"></span>Cobrado</span>
        </div>`;
    })();

    el('content').innerHTML = `
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-bold">🏢 Dashboard Franquicias</h2>
        <div class="inline-flex rounded-lg ring-1 ring-slate-300 overflow-hidden text-sm">
          <button onclick="frSet('mes')" class="px-3 py-2 ${FR_PERIODO === 'mes' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes actual</button>
          <button onclick="frSet('anterior')" class="px-3 py-2 ${FR_PERIODO === 'anterior' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes anterior</button>
        </div>
      </div>
      <p class="text-xs text-slate-400 mb-4">Periodo: <b>${fmtDMY(win.inicio)} al ${fmtDMY(win.fin)}</b> · comparativo entre sedes</p>
      <h3 class="mb-2 text-sm font-semibold text-slate-600">🧒 Alumnos por sede <span class="font-normal text-xs text-slate-400">· activos hoy vs capacidad de sus tracks</span></h3>
      <div class="mb-6 rounded-xl bg-white p-4 ring-1 ring-slate-200">${chartAlumnos}</div>
      <h3 class="mb-2 text-sm font-semibold text-slate-600">💰 Recaudación por sede <span class="font-normal text-xs text-slate-400">· proyectado del mes vs cobrado</span></h3>
      <div class="mb-6 rounded-xl bg-white p-4 ring-1 ring-slate-200">${chartRecaudo}</div>
      ${porSede.map((x) => `
        <h3 class="mb-2 text-sm font-semibold text-slate-600">📍 ${x.s.nombre_sede}</h3>
        ${kpisFilaHTML(win, (sid) => sid === x.s.id)}`).join('')}
      <h3 class="mb-2 text-sm font-semibold text-slate-600">Detalle por sede</h3>
      ${tablaDetalleSedes(porSede, tot)}`;
  },

  prospectos() { reporteNuevosPruebas('prueba'); },

  whatsapp() {
    el('content').innerHTML = `
      <p class="mb-3 text-xs text-slate-400">Mensajes recibidos en el número de WhatsApp de la plataforma · las respuestas dentro de las 24h del último mensaje del tutor no tienen costo${wspOn() ? '' : ' · <b class="text-fuchsia-600">modo demo: conversaciones simuladas</b>'}</p>
      <div id="wspBox"><p class="text-sm text-slate-400">Cargando conversaciones…</p></div>`;
    renderWsp();
    clearInterval(WSP_TIMER);
    WSP_TIMER = setInterval(() => { if (SCREEN === 'whatsapp') renderWsp(true); else clearInterval(WSP_TIMER); }, 10000);
  },

  tracks() {
    if (TRACK_SEL) { renderTrackDetalle(); return; }
    // Dashboard de la sede: totales de todos sus tracks
    const unicos = new Set();   // un alumno con 2 tracks cuenta una sola vez
    const porProfesor = {};     // costo total por cada profesor (suma de sus tracks)
    const tot = tracksSede().reduce((a, t) => {
      const st = statsTrack(t);
      st.insc.forEach((i) => unicos.add(i.jugador_id));
      a.util += st.utilidad; a.ing += st.ingresos; a.cos += st.costoOperacion;
      a.al += st.insc.length; a.cap += (+t.capacidad_maxima || 0); a.n++;
      a.pot += st.potencial; a.cupos += st.cuposLibres;
      a.cancha += (+t.costo_mensual_cancha || 0);
      const es = entrenadoresDe(t.id);
      if (es.length) {
        es.forEach((x) => {
          const s = staffDe(x.staff_id);
          const nom2 = s ? `${s.nombre} ${s.apellido}` : 'Sin asignar';
          porProfesor[nom2] = (porProfesor[nom2] || 0) + (+x.costo || 0);
          a.profes += (+x.costo || 0);
        });
      } else if (+t.costo_mensual_profesores) {
        const nom2 = coachesNombres(t)[0] || 'Sin asignar';
        porProfesor[nom2] = (porProfesor[nom2] || 0) + (+t.costo_mensual_profesores);
        a.profes += (+t.costo_mensual_profesores);
      }
      return a;
    }, { util: 0, ing: 0, cos: 0, al: 0, cap: 0, n: 0, pot: 0, cupos: 0, cancha: 0, profes: 0 });
    const utilCls = tot.util > 0 ? 'text-emerald-600' : tot.util < 0 ? 'text-rose-600' : 'text-slate-700';
    const ocup = tot.cap ? Math.round(tot.al * 100 / tot.cap) : 0;
    // Bajas del mes en curso en la sede (con fecha de baja registrada); un
    // prospecto descartado (nunca tuvo track) no cuenta como baja de alumno
    const bajasMes = alumnosSede().filter((j) =>
      j.estado_alumno === 'baja' && (j.baja_fecha || '').slice(0, 7) === HOY.slice(0, 7)
      && DB.inscripciones.some((i) => i.jugador_id === j.id)).length;
    const desgloseProf = Object.entries(porProfesor).sort((a, b) => b[1] - a[1])
      .map(([n2, c2]) => `${n2} <b>${S(c2)}</b>`).join(' · ');
    el('content').innerHTML = `
      <div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        ${card('Utilidad total', `<span class="${utilCls}">${tot.util < 0 ? '−' : ''}${S(Math.abs(tot.util))}</span>`,
          `ingresos ${S(tot.ing)} − costos ${S(tot.cos)}`)}
        ${card('Alumnos', `${unicos.size}`,
          `${tot.al}/${tot.cap} cupos ocupados · ${ocup}% · ${tot.n} track(s)`
          + (bajasMes ? ` · <span class="text-rose-600 font-semibold">−${bajasMes} baja(s) este mes</span>` : ''))}
        ${card('Potencial adicional', `<span class="text-indigo-600">+${S(tot.pot)}</span>`,
          `${tot.cupos} cupo(s) por vender`)}
        ${card('Costo cancha', S(tot.cancha), 'mensual · suma de tracks')}
        ${card('Costo profesores', S(tot.profes), 'mensual · suma de tracks')}
      </div>
      ${desgloseProf ? `
      <div class="mb-4 rounded-xl bg-white ring-1 ring-slate-200 px-4 py-2.5 text-xs text-slate-600">
        <span class="font-semibold text-slate-500 uppercase tracking-wide text-[10px] mr-2">Por profesor</span>${desgloseProf}
      </div>` : ''}
      <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
        <p class="text-sm text-slate-500">Toca un track para ver sus alumnos · equilibrio = ⌈costo ÷ mensualidad⌉</p>
        <div class="flex gap-2">
          ${DB.trackCierres.length ? `<button onclick="pantallaCierres()" class="rounded-lg ring-1 ring-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">📈 Ver cierres</button>` : ''}
          ${puedeEliminarTrack() ? `<button onclick="formCierreMensual()" class="rounded-lg ring-1 ring-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">🔒 Cierre mensual</button>` : ''}
          <button onclick="formTrack()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Nuevo track</button>
        </div>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        ${ordenarPorHorario(tracksSede()).map(trackCard).join('') || '<p class="text-sm text-slate-400">Esta sede aún no tiene tracks.</p>'}
      </div>
      ${(() => {
        // Tracks inactivos: sin nuevas inscripciones ni CR masivos, pero sus
        // CR pendientes siguen visibles y cobrables en los estados de cuenta
        const inact = DB.tracks.filter((t) => t.sede_id === SEDE_ACTUAL && t.activo === false);
        if (!inact.length) return '';
        const trackDeInsc = new Map(DB.inscripciones.map((i) => [i.id, i.track_id]));
        return `<div class="mt-6">
          <h3 class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">⏸ Tracks inactivos (${inact.length}) — no aceptan nuevos alumnos ni generan CR masivos; sus CR pendientes se cobran normal</h3>
          <div class="flex flex-wrap gap-2">${inact.map((t) => {
            const n = DB.inscripciones.filter((i) => i.track_id === t.id && i.activo).length;
            const pend = DB.cargos.reduce((s, c) => s + (trackDeInsc.get(c.inscripcion_id) === t.id ? Math.max(0, c.monto - (c.pagado_monto || 0)) : 0), 0);
            return `<div class="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
              <span class="font-medium text-slate-500">${t.nombre_track}</span>
              <span class="text-xs text-slate-400">${n} alumno(s)${pend > 0 ? ` · <span class="text-rose-500 font-medium">${S(pend)} por cobrar</span>` : ''}</span>
              ${puedeEliminarTrack() ? `<button onclick="toggleTrackActivo('${t.id}')" class="rounded px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-300 hover:bg-emerald-50">▶ Reactivar</button>` : ''}
            </div>`;
          }).join('')}</div>
        </div>`;
      })()}`;
  },

  alumnos() {
    EV26_ABIERTA = false;   // volver a la lista cierra la evaluación de cierre
    el('content').innerHTML = `
      <div class="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-slate-500"><b id="alCount">${alumnosSede().length}</b> alumnos en <b>${sede(SEDE_ACTUAL).nombre_sede}</b></p>
        <div class="flex flex-wrap gap-2">
          ${(ROL === 'admin' || ROL === 'coordinador') ? '<button onclick="abrirEval26()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">📐 Evaluación cierre 2026</button>' : ''}
          <button onclick="formClasePrueba()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">🎈 Clase de prueba</button>
          <button onclick="formRegistroExpress()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Registro cero fricción</button>
        </div>
      </div>
      <div class="mb-3 flex flex-wrap items-center gap-1.5" id="alFiltros">
        ${[['activos', 'Activos'], ['prospectos', 'Prospectos'], ['bajas', 'Bajas'], ['todos', 'Todos']].map(([v, t]) =>
          `<button onclick="alFiltro('${v}')" class="rounded-full px-3 py-1.5 text-xs font-medium ${AL_FILTRO === v ? 'bg-indigo-600 text-white' : 'bg-white ring-1 ring-slate-300 text-slate-600 hover:bg-slate-50'}">${t}</button>`).join('')}
        <span class="mx-1 h-4 w-px bg-slate-300"></span>
        <span class="text-[11px] uppercase tracking-wide font-semibold text-amber-600">Por revisar</span>
        ${(() => { const pr = alumnosPorRevisar(); return [
          ['sintrack', 'Sin track', pr.sintrack.length],
          ['sincr', 'Sin CR', pr.sincr.length],
          ['sincorte', 'Sin fecha corte', pr.sincorte.length],
        ].map(([v, t, n]) => `<button onclick="alFiltro('${v}')"
          class="rounded-full px-3 py-1.5 text-xs font-medium ${AL_FILTRO === v ? 'bg-amber-500 text-white' : n > 0 ? 'bg-amber-50 ring-1 ring-amber-300 text-amber-700 hover:bg-amber-100' : 'bg-white ring-1 ring-slate-200 text-slate-400'}">${t} (${n})</button>`).join(''); })()}
      </div>
      <div id="alEmbudo"></div>
      <input id="al_q" oninput="renderAlumnosList()" placeholder="Buscar alumno por nombre..."
        class="w-full mb-3 rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
      <div id="alumnosList"></div>`;
    renderAlumnosList();
  },

  tesoreria() {
    const puedeAprobar = ROL === 'admin' || ROL === 'tesorero';
    const cargosS = cargosSede();
    const pagosS = pagosSede();
    const saldoC = (c) => c.monto - (c.pagado_monto || 0);
    // La tarjeta Por cobrar no cuenta a los alumnos dados de baja
    const porCobrar = cargosS.filter((c) => saldoC(c) > 0
      && (!c.jugador_id || (jugador(c.jugador_id) || {}).estado_alumno !== 'baja'));

    el('content').innerHTML = `
      <div class="mb-4 flex flex-wrap justify-end gap-2">
        <button onclick="reporteTutores()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">👪 Tutores · facturación</button>
        ${(ROL === 'admin' || ROL === 'tesorero') ? `<button onclick="colaEmision('')" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50" title="Boletas, facturas y recibos de los pagos aprobados">🧾 Emitir comprobantes</button>
        <button onclick="reporteDocsSunat()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50" title="Boletas, facturas y recibos emitidos: filtros por tipo, medio, mes y rango de fechas, con totales">📑 Reporte documentos SUNAT</button>` : ''}
        <button onclick="liquidarGratisSede()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50" title="Marca como pagados los CR de S/ 0: becas, y meses gratis de promociones ya pagadas">✓ Liquidar CR gratis/beca</button>
        <button onclick="formGenerarCR()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">⚙️ Generar CR por ciclo</button>
        <button onclick="formCargo()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">+ Cargo eventual</button>
        <button onclick="formPago()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Registrar pago</button>
      </div>
      ${(() => {
        const pagosFil = pagosS.filter(tesPasaFiltros);
        return `<div class="grid gap-4 md:grid-cols-3 mb-6">
        ${card('Por cobrar', S(porCobrar.reduce((s, c) => s + saldoC(c), 0)), `${porCobrar.length} cargos`)}
        ${card('Documentos de pago', pagosFil.length, `${S(pagosFil.filter((p) => p.estado === 'aprobado').reduce((s, p) => s + (p.total ?? p.monto ?? 0), 0))} recaudado`)}
        ${card('Periodo', TES_MES ? mesLabelDe(TES_MES) : 'Todos', TES_MEDIOS.length ? 'medios: ' + TES_MEDIOS.join(', ') : 'todos los medios')}
      </div>`;
      })()}

      <h3 class="mb-2 text-sm font-semibold text-slate-600">Documentos de pago</h3>
      ${(() => {
        const medios = [...new Set(pagosS.map((p) => p.medio).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
        // Orden por columna (clic en la cabecera alterna ↑/↓)
        const alumnoDe = (p) => p.jugador_id && jugador(p.jugador_id) ? nom(jugador(p.jugador_id)) : ((tutor(p.tutor_id) || {}).nombres || '');
        const cmp = {
          alumno: (a, b) => alumnoDe(a).localeCompare(alumnoDe(b), 'es'),
          total: (a, b) => (a.total ?? a.monto ?? 0) - (b.total ?? b.monto ?? 0),
          medio: (a, b) => String(a.medio || '').localeCompare(String(b.medio || ''), 'es'),
          op: (a, b) => String(a.num_operacion || 'zzz').localeCompare(String(b.num_operacion || 'zzz')),
          fecha: (a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')),
          estado: (a, b) => String(a.estado || '').localeCompare(String(b.estado || '')),
          sunat: (a, b) => `${a.doc_tipo || 'zzz'}${a.doc_serie || ''}${String(a.doc_numero || 0).padStart(8, '0')}`
            .localeCompare(`${b.doc_tipo || 'zzz'}${b.doc_serie || ''}${String(b.doc_numero || 0).padStart(8, '0')}`),
        }[TES_SORT.col] || ((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
        const pagosFil = pagosS.filter(tesPasaFiltros)
          .slice().sort((a, b) => cmp(a, b) * TES_SORT.dir);
        const th = (col, txt) => TES_SORT.col === col
          ? `<button onclick="tesOrdenar('${col}')" class="cursor-pointer font-semibold text-indigo-600">${txt} ${TES_SORT.dir > 0 ? '↑' : '↓'}</button>`
          : `<button onclick="tesOrdenar('${col}')" title="Ordenar por ${txt}" class="cursor-pointer font-medium underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-indigo-600">${txt} <span class="text-slate-300">↕</span></button>`;
        const hayFiltros = TES_MES || TES_FECHA || TES_MEDIOS.length || TES_Q;
        return `
      <div class="mb-2 flex flex-wrap items-center gap-2 text-xs">
        <input value="${TES_Q.replace(/"/g, '&quot;')}" placeholder="🔎 Alumno · N° operación · N° recibo/boleta/factura"
          onchange="TES_Q = this.value; SCREENS.tesoreria()"
          class="w-64 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
        <label class="flex items-center gap-1.5 text-slate-500">Periodo
          <input type="month" value="${TES_MES}" onchange="TES_MES = this.value; SCREENS.tesoreria()"
            class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
        <label class="flex items-center gap-1.5 text-slate-500">Día
          <input type="date" value="${TES_FECHA}" onchange="TES_FECHA = this.value; SCREENS.tesoreria()"
            class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
        ${hayFiltros ? `<button onclick="TES_MES=''; TES_FECHA=''; TES_MEDIOS=[]; TES_Q=''; SCREENS.tesoreria()" class="text-indigo-600 hover:underline">✕ Quitar filtros</button>` : ''}
        <span class="text-slate-400">· ${pagosFil.length} documento(s)</span>
        <span class="flex-1"></span>
        <button onclick="exportarSunat()" class="rounded-lg bg-white ring-1 ring-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">📄 Exportar para SUNAT (<span id="tesSelN">0</span>)</button>
      </div>
      <div class="mb-2 flex flex-wrap items-center gap-1.5 text-xs">
        <span class="text-slate-400">Medios:</span>
        ${medios.map((m) => `<button onclick="tesToggleMedio('${m.replace(/'/g, "\\'").replace(/"/g, '&quot;')}')"
          class="rounded-full px-2.5 py-1 ring-1 ${TES_MEDIOS.includes(m) ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'}">${m}</button>`).join('')}
        ${TES_MEDIOS.length ? '<span class="text-slate-400">· puedes marcar varios</span>' : ''}
      </div>
      <div class="mb-6">
      ${pagosFil.length ? table([`<input type="checkbox" onchange="document.querySelectorAll('.tesChk').forEach(c => { c.checked = this.checked; }); tesSelCount()" class="h-4 w-4 accent-indigo-600" title="Seleccionar todos">`,
        th('alumno', 'Alumno'), th('total', 'Total'), th('medio', 'Medio'), th('op', 'N° Op.'), th('fecha', 'Fecha'), th('estado', 'Estado'), th('sunat', 'SUNAT'), 'Voucher'],
        pagosFil.map((p) => [
          `<input type="checkbox" class="tesChk h-4 w-4 accent-indigo-600" value="${p.id}" onchange="tesSelCount()">`,
          p.jugador_id ? nom(jugador(p.jugador_id)) : ((tutor(p.tutor_id) || {}).nombres || 'Tutor ' + ((tutor(p.tutor_id) || {}).dni_tutor || 's/DNI')),
          S(p.total ?? p.monto ?? 0), p.medio || '—', p.num_operacion || '—', fmtDMY(p.fecha),
          badge(p.estado, estadoColor[p.estado] || 'emerald'),
          p.doc_tipo
            ? `<button type="button" onclick="verComprobantePago('${p.id}')" class="text-xs ${p.doc_tipo === 'recibo' ? 'text-slate-600' : 'text-emerald-600'} hover:underline" title="${p.doc_tipo}${p.emitido_at ? ' · ' + fmtDMY(String(p.emitido_at).slice(0, 10)) : ''} · clic para ver el comprobante">${p.doc_tipo === 'recibo' ? '🧾' : '📄'} ${p.doc_serie || ''}-${p.doc_numero || ''}</button>`
            : '<span class="text-slate-300">—</span>',
          p.voucher_url ? `<button onclick="verComprobante('${p.id}')" class="text-indigo-600 hover:underline text-xs">🖼️ Ver</button>` : '<span class="text-slate-300">—</span>']))
        : '<p class="text-sm text-slate-400">Sin documentos de pago con esos filtros.</p>'}
      </div>`;
      })()}

      <h3 class="mb-2 text-sm font-semibold text-slate-600">Procesos de facturación (CR por ciclo)</h3>
      ${DB.procesosCR.filter((p) => p.sede_id === SEDE_ACTUAL).length
        ? table(['Fecha', 'Ciclo', 'Corte', 'Vencimiento', 'CRs', 'Total', ''],
            DB.procesosCR.filter((p) => p.sede_id === SEDE_ACTUAL).slice().reverse().map((p) => [
              fmtDMY(p.fecha), `Ciclo al ${p.ciclo_dia}`, fmtDMY(p.corte), fmtDMY(p.vencimiento),
              p.cargo_ids.length, S(p.total),
              `<button onclick="verProcesoCR('${p.id}')" class="text-indigo-600 hover:underline text-xs">Ver detalle</button>`]))
        : '<p class="text-sm text-slate-400">Aún no se ha ejecutado ningún proceso de facturación en esta sede.</p>'}`;
  },

  porcobrar() {
    const saldoC = (c) => c.monto - (c.pagado_monto || 0);
    const telDe = (j) => (tutor(j.tutor_id) && tutor(j.tutor_id).telefono_celular) || j.telefono || '';
    // Un alumno por fila: deuda, vencidos, su corte más próximo y el detalle.
    // Los dados de BAJA no se gestionan en cobranza (su deuda sigue visible en
    // su ficha, en Alumnos → Bajas).
    let alumnos = alumnosSede().filter((j) => j.estado_alumno !== 'baja').map((j) => {
      const cs = cargosSede().filter((c) => c.jugador_id === j.id && saldoC(c) > 0)
        .sort((a, b) => ((a.periodo || '') < (b.periodo || '') ? -1 : 1));
      if (!cs.length) return null;
      const total = cs.reduce((s, c) => s + saldoC(c), 0);
      const venc = cs.filter((c) => c.fecha_vencimiento && c.fecha_vencimiento < HOY);
      const cortes = DB.inscripciones.filter((i) => i.jugador_id === j.id && i.activo && i.ultima_fecha_corte)
        .map((i) => i.ultima_fecha_corte).sort();
      return { j, cs, total, totalVenc: venc.reduce((s, c) => s + saldoC(c), 0),
        tieneVencido: venc.length > 0, corte: cortes[0] || null, tel: telDe(j) };
    }).filter(Boolean);
    // Filtros por nombre y categoría (los KPIs y la impresión los respetan)
    const cats = [...new Set(alumnos.map((a) => anio(a.j.fecha_nacimiento)))].sort();
    const q = PC_Q.trim().toLowerCase();
    if (q) alumnos = alumnos.filter((a) => nom(a.j).toLowerCase().includes(q));
    if (PC_CAT) alumnos = alumnos.filter((a) => String(anio(a.j.fecha_nacimiento)) === PC_CAT);
    const totVenc = alumnos.filter((a) => a.tieneVencido).reduce((s, a) => s + a.total, 0);
    const totPorVencer = alumnos.filter((a) => !a.tieneVencido).reduce((s, a) => s + a.total, 0);
    // Orden por columna (clic en la cabecera alterna ↑/↓)
    const cmp = {
      alumno: (a, b) => nom(a.j).localeCompare(nom(b.j), 'es'),
      cat: (a, b) => anio(a.j.fecha_nacimiento) - anio(b.j.fecha_nacimiento),
      corte: (a, b) => String(a.corte || '9999-99').localeCompare(String(b.corte || '9999-99')),
      tel: (a, b) => String(a.tel || 'zzz').localeCompare(String(b.tel || 'zzz')),
      deuda: (a, b) => a.total - b.total,
      detalle: (a, b) => a.cs.length - b.cs.length,
    }[PC_SORT.col] || ((a, b) => a.total - b.total);
    alumnos.sort((a, b) => cmp(a, b) * PC_SORT.dir);
    PC_LISTA = alumnos;   // para la impresión

    const th = (col, txt) => PC_SORT.col === col
      ? `<button onclick="pcOrdenar('${col}')" class="cursor-pointer font-semibold text-indigo-600">${txt} ${PC_SORT.dir > 0 ? '↑' : '↓'}</button>`
      : `<button onclick="pcOrdenar('${col}')" title="Ordenar por ${txt}" class="cursor-pointer font-medium underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-indigo-600">${txt} <span class="text-slate-300">↕</span></button>`;
    const detalleHTML = (a) => {
      const vis = a.cs.slice(0, 3);
      return `<div class="space-y-0.5">${vis.map((c) => { const v = c.fecha_vencimiento && c.fecha_vencimiento < HOY;
        return `<div class="text-[11px] ${v ? 'text-rose-600' : 'text-slate-500'}">${c.tipo} · ${descCargo(c)} · <b>${S(saldoC(c))}</b>${v ? ' (vencido)' : ''}</div>`; }).join('')}
        ${a.cs.length > 3 ? `<div class="text-[11px] text-slate-400" title="${a.cs.map((c) => `${descCargo(c)} ${S(saldoC(c))}`).join(' · ').replace(/"/g, '&quot;')}">+${a.cs.length - 3} cargo(s) más</div>` : ''}</div>`;
    };
    const kpi = (label, val, sub, color) => `
      <div class="rounded-xl bg-${color}-50 ring-1 ring-${color}-100 p-4">
        <div class="text-xs uppercase tracking-wide text-${color}-500">${label}</div>
        <div class="mt-1 text-2xl font-bold text-${color}-600">${val}</div>
        <div class="text-xs text-slate-400">${sub}</div>
      </div>`;

    el('content').innerHTML = `
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm text-slate-500">Cuentas por cobrar de <b>${sede(SEDE_ACTUAL).nombre_sede}</b> · ${alumnos.length} alumno(s)</p>
        <div class="flex gap-2">
          <button onclick="pcImprimir()" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">🖨️ Imprimir / PDF</button>
          <button onclick="formCobranzaMasiva()" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">📣 Recordatorios masivos</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 mb-4">
        ${kpi('Vencido', S(totVenc), `${alumnos.filter((a) => a.tieneVencido).length} alumno(s)`, 'rose')}
        ${kpi('Por vencer', S(totPorVencer), `${alumnos.filter((a) => !a.tieneVencido).length} alumno(s)`, 'amber')}
      </div>
      <div class="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <input value="${PC_Q.replace(/"/g, '&quot;')}" placeholder="🔎 Buscar alumno por nombre…"
          onchange="PC_Q = this.value; SCREENS.porcobrar()"
          class="w-60 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
        <label class="flex items-center gap-1.5 text-slate-500">Categoría
          <select onchange="PC_CAT = this.value; SCREENS.porcobrar()" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs">
            <option value="">Todas</option>
            ${cats.map((c2) => `<option value="${c2}" ${PC_CAT === String(c2) ? 'selected' : ''}>${c2}</option>`).join('')}
          </select></label>
        ${(PC_Q || PC_CAT) ? `<button onclick="PC_Q=''; PC_CAT=''; SCREENS.porcobrar()" class="text-indigo-600 hover:underline">✕ Quitar filtros</button>` : ''}
      </div>
      ${alumnos.length ? table([th('alumno', 'Alumno'), th('cat', 'Cat.'), th('tel', 'Cel. tutor'), th('corte', 'Matriculado hasta'), th('deuda', 'Deuda total'), th('detalle', 'Detalle de deuda'), ''],
        alumnos.map((a) => { const j = a.j; const tel = a.tel;
          const corteVencido = a.corte && a.corte < HOY;
          return [
            `<button onclick="formEditarAlumno('${j.id}')" class="font-semibold text-left hover:text-indigo-600 hover:underline">${nom(j)}</button>
             ${j.ultimo_recordatorio ? `<div class="text-[10px] text-slate-400" title="Último recordatorio enviado">🔔 ${fmtDMY(j.ultimo_recordatorio)}</div>` : ''}`,
            String(anio(j.fecha_nacimiento)),
            tel ? `<span class="whitespace-nowrap">${tel}</span>` : '<span class="text-amber-600 text-xs">sin teléfono</span>',
            a.corte ? `<span class="${corteVencido ? 'text-rose-600 font-medium' : 'text-slate-600'}">${fmtDMY(a.corte)}</span>` : '<span class="text-amber-600 text-xs">sin corte</span>',
            `<b class="${a.tieneVencido ? 'text-rose-600' : 'text-slate-800'}">${S(a.total)}</b>${a.tieneVencido ? `<div class="text-[10px] text-rose-500">${S(a.totalVenc)} vencido</div>` : ''}`,
            detalleHTML(a),
            `<div class="flex flex-col gap-1 text-xs">
              ${tel ? `<button onclick="waCobro('${j.id}')" class="rounded-lg bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700">💬 Cobro</button>` : '<span class="text-slate-400">sin tel.</span>'}
              <button onclick="formLinkPago('${j.id}')" class="rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-700" title="Link de pago online (tarjeta/Yape): el pago entra aprobado automáticamente">💳 Link</button>
              <button onclick="formDocumentoCuenta('${j.id}')" class="text-indigo-600 hover:underline">📄 Estado</button>
            </div>`,
          ];
        }))
      : '<p class="text-sm text-slate-400">Ningún alumno con deuda. 🎉</p>'}`;
  },

  aprobar() {
    const pagosDeSede = DB.pagos.filter((p) => p.sede_id === SEDE_ACTUAL);
    const pendientes = pagosDeSede.filter((p) => p.estado === 'pendiente');
    const aprobadosHoy = pagosDeSede.filter((p) => p.estado === 'aprobado' && (p.fecha_aprobacion || p.fecha) === HOY);
    const rechazadosHoy = pagosDeSede.filter((p) => p.estado === 'rechazado' && (p.fecha_rechazo === HOY || p.fecha === HOY));
    const sum = (arr) => arr.reduce((s, p) => s + (p.total ?? p.monto ?? 0), 0);
    const porMedio = {};
    aprobadosHoy.forEach((p) => { const m = p.medio || '—'; porMedio[m] = (porMedio[m] || 0) + (p.total ?? p.monto ?? 0); });
    const medios = Object.keys(porMedio).sort((a, b) => porMedio[b] - porMedio[a]);
    const kpi = (label, val, color) => `<div class="rounded-xl bg-${color}-50 ring-1 ring-${color}-100 p-4"><div class="text-xs uppercase tracking-wide text-${color}-500">${label}</div><div class="mt-1 text-2xl font-bold text-${color}-600">${val}</div></div>`;

    el('content').innerHTML = `
      <p class="text-sm text-slate-500 mb-3">Aprobación de pagos · <b>${sede(SEDE_ACTUAL).nombre_sede}</b></p>
      <h3 class="mb-2 text-sm font-semibold text-slate-600">Pagos del día por medio de pago</h3>
      <div class="grid gap-3 grid-cols-2 sm:grid-cols-4 mb-5">
        ${medios.length ? medios.map((m) => `<div class="rounded-xl bg-white ring-1 ring-slate-200 p-4"><div class="text-xs text-slate-400">${m}</div><div class="mt-1 text-xl font-bold text-slate-800">${S(porMedio[m])}</div></div>`).join('') : '<p class="text-sm text-slate-400 col-span-full">Sin pagos aprobados hoy.</p>'}
      </div>
      <div class="grid gap-3 grid-cols-3 mb-6">
        ${kpi('Pendientes', S(sum(pendientes)), 'amber')}
        ${kpi('Aprobados hoy', S(sum(aprobadosHoy)), 'emerald')}
        ${kpi('Rechazados hoy', S(sum(rechazadosHoy)), 'rose')}
      </div>
      <h3 class="mb-2 text-sm font-semibold text-slate-600">Pendientes de aprobación (${pendientes.length})</h3>
      ${(() => {
        // Tabla ordenable: un pago por fila
        const alumnoDe = (p) => p.jugador_id && jugador(p.jugador_id) ? nom(jugador(p.jugador_id)) : ((tutor(p.tutor_id) || {}).nombres || '—');
        const cmp = {
          fecha: (a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')),
          alumno: (a, b) => alumnoDe(a).localeCompare(alumnoDe(b), 'es'),
          medio: (a, b) => String(a.medio || '').localeCompare(String(b.medio || ''), 'es'),
          monto: (a, b) => (a.total ?? a.monto ?? 0) - (b.total ?? b.monto ?? 0),
          op: (a, b) => String(a.num_operacion || 'zzz').localeCompare(String(b.num_operacion || 'zzz')),
        }[AP_SORT.col] || ((a, b) => 0);
        const lista = pendientes.slice().sort((a, b) => cmp(a, b) * AP_SORT.dir);
        const th = (col, txt) => AP_SORT.col === col
          ? `<button onclick="apOrdenar('${col}')" class="cursor-pointer font-semibold text-indigo-600">${txt} ${AP_SORT.dir > 0 ? '↑' : '↓'}</button>`
          : `<button onclick="apOrdenar('${col}')" title="Ordenar por ${txt}" class="cursor-pointer font-medium underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-indigo-600">${txt} <span class="text-slate-300">↕</span></button>`;
        return lista.length ? table([th('fecha', 'Fecha'), th('alumno', 'Alumno'), th('medio', 'Medio de pago'), th('monto', 'Monto'), th('op', 'N° Op.'), ''],
          lista.map((p) => [
            `<span class="whitespace-nowrap">${fmtDMY(p.fecha)}</span>${regDMY(p) && regDMY(p) !== fmtDMY(p.fecha) ? `<div class="text-[10px] text-amber-600">reg. ${regDMY(p)}</div>` : ''}`,
            `<b>${alumnoDe(p)}</b><div class="text-[11px] text-slate-400">${(p.detalle || []).map((d) => d.concepto).join(' · ')}</div>`,
            p.medio || '—',
            `<b>${S(p.total ?? p.monto ?? 0)}</b>`,
            p.num_operacion || '—',
            `<div class="flex flex-col items-end gap-1 text-xs">
              <button onclick="gestionarPago('${p.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700">Aprobar / Rechazar</button>
              ${p.voucher_url ? `<button onclick="verComprobante('${p.id}')" class="text-indigo-600 hover:underline">🖼️ Ver comprobante</button>` : '<span class="text-amber-600">sin comprobante</span>'}
            </div>`,
          ]))
        : '<p class="text-sm text-slate-400">No hay pagos pendientes de aprobación. 🎉</p>';
      })()}`;
  },

  asistencia() {
    const trks = tracksSede();
    if (!trks.length) { el('content').innerHTML = '<p class="text-sm text-slate-400">Esta sede no tiene tracks.</p>'; return; }
    if (!trks.some((t) => t.id === ASIS_TRACK)) ASIS_TRACK = trks[0].id;
    if (!ASIS_FECHA) ASIS_FECHA = HOY;
    el('content').innerHTML = `
      <div class="mb-3 grid gap-2 sm:grid-cols-3">
        <label class="block">
          <span class="block text-xs text-slate-500 mb-1">Track</span>
          <select id="asis_track" onchange="asisChange()" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white">
            ${trks.map((t) => `<option value="${t.id}" ${t.id === ASIS_TRACK ? 'selected' : ''}>${t.nombre_track}</option>`).join('')}
          </select>
        </label>
        <label class="block">
          <span class="block text-xs text-slate-500 mb-1">Fecha</span>
          <input id="asis_fecha" type="date" value="${ASIS_FECHA}" onchange="asisChange()" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
        </label>
        <label class="block">
          <span class="block text-xs text-slate-500 mb-1">Buscar alumno</span>
          <input id="asis_q" oninput="renderAsisList()" placeholder="Nombre..." class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
        </label>
      </div>
      <div id="asisResumen" class="mb-3 text-sm"></div>
      <div id="asisList" class="grid gap-2 md:grid-cols-2"></div>`;
    renderAsisList();
  },

};

// ---------- Asistencia (mobile-first, funcional) ----------
const clrAsis = { presente: 'emerald', ausente: 'rose', tardanza: 'amber', justificado: 'sky' };
const ASIS_ESTADOS = [['presente', 'Presente'], ['ausente', 'Ausente'], ['tardanza', 'Tardanza'], ['justificado', 'Justif.']];
const getAsis = (tid, jid, fecha) => {
  const a = DB.asistencias.find((x) => x.track_id === tid && x.jugador_id === jid && x.fecha === fecha);
  return a ? a.estado : null;
};
window.asisChange = () => { ASIS_TRACK = el('asis_track').value; ASIS_FECHA = el('asis_fecha').value; renderAsisList(); };
window.marcarAsistencia = (jid, estado) => {
  const a = DB.asistencias.find((x) => x.track_id === ASIS_TRACK && x.jugador_id === jid && x.fecha === ASIS_FECHA);
  if (a) a.estado = (a.estado === estado ? null : estado);   // volver a tocar = desmarcar
  else DB.asistencias.push({ id: uid('a'), track_id: ASIS_TRACK, jugador_id: jid, fecha: ASIS_FECHA, estado });
  renderAsisList();
};
function renderAsisList() {
  const q = (el('asis_q') ? el('asis_q').value : '').toLowerCase();
  let alumnos = DB.inscripciones.filter((i) => i.track_id === ASIS_TRACK && i.activo).map((i) => jugador(i.jugador_id));
  // Prospectos con clase de prueba en este track y fecha (marcados PRUEBA)
  const enLista = new Set(alumnos.map((a) => a.id));
  DB.jugadores.filter((j) => esProspecto(j) && j.prueba_track_id === ASIS_TRACK && j.prueba_fecha === ASIS_FECHA && !enLista.has(j.id))
    .forEach((j) => alumnos.push(j));
  if (q) alumnos = alumnos.filter((a) => nom(a).toLowerCase().includes(q));
  const total = alumnos.length;
  const marcados = alumnos.filter((a) => getAsis(ASIS_TRACK, a.id, ASIS_FECHA)).length;
  const presentes = alumnos.filter((a) => getAsis(ASIS_TRACK, a.id, ASIS_FECHA) === 'presente').length;
  el('asisResumen').innerHTML = `<b class="text-emerald-600">${presentes} presente(s)</b> <span class="text-slate-400">· ${marcados}/${total} marcados</span>`;
  el('asisList').innerHTML = alumnos.length ? alumnos.map((a) => {
    const cur = getAsis(ASIS_TRACK, a.id, ASIS_FECHA);
    const ini = ((a.nombre[0] || '') + (a.apellido[0] || '')).toUpperCase();
    // Validación de deuda: todos los cargos del alumno con saldo pendiente
    const saldoC = (c) => c.monto - (c.pagado_monto || 0);
    const pendJ = DB.cargos.filter((c) => c.jugador_id === a.id && saldoC(c) > 0.001);
    const deuda = pendJ.reduce((s, c) => s + saldoC(c), 0);
    const vencida = pendJ.some((c) => c.fecha_vencimiento && c.fecha_vencimiento < HOY);
    const deudaHTML = deuda > 0
      ? `<details class="mb-2 rounded-lg ring-1 px-2.5 py-1.5 text-xs ${vencida ? 'bg-rose-50 ring-rose-200' : 'bg-amber-50 ring-amber-200'}">
          <summary class="cursor-pointer font-semibold ${vencida ? 'text-rose-700' : 'text-amber-700'}">⚠ Debe ${S(deuda)}${vencida ? ' · deuda vencida' : ''} <span class="font-normal opacity-70">(ver detalle)</span></summary>
          <div class="mt-1.5 space-y-1 border-t ${vencida ? 'border-rose-200' : 'border-amber-200'} pt-1.5">
            ${pendJ.map((c) => { const v = c.fecha_vencimiento && c.fecha_vencimiento < HOY; return `<div class="flex justify-between gap-2">
              <span class="min-w-0 truncate">${badge(c.tipo, c.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${descCargo(c)}${c.fecha_vencimiento ? ` <span class="${v ? 'text-rose-600 font-medium' : 'text-slate-400'}">· vence ${fmtDMY(c.fecha_vencimiento)}</span>` : ''}</span>
              <span class="shrink-0 font-semibold">${S(saldoC(c))}</span></div>`; }).join('')}
            <div class="pt-0.5 text-right"><button onclick="formEditarAlumno('${a.id}')" class="text-indigo-600 hover:underline">Abrir cuenta →</button></div>
          </div>
        </details>`
      : '<div class="mb-2 text-xs font-semibold text-emerald-600">✓ Alumno OK · sin deuda</div>';
    return `<div class="rounded-xl bg-white ring-1 ring-slate-200 p-3">
      <div class="flex items-center gap-2 mb-2">
        ${a.foto_url ? `<img src="${a.foto_url}" class="h-9 w-9 rounded-full object-cover">` : `<span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-medium">${ini}</span>`}
        <div class="font-medium text-slate-700">${nom(a)} <span class="ml-1 rounded bg-amber-100 text-amber-700 px-1.5 py-0.5 text-xs">${anio(a.fecha_nacimiento)}</span>${esProspecto(a) ? ' <span class="ml-1 rounded bg-fuchsia-100 text-fuchsia-700 px-1.5 py-0.5 text-xs font-semibold">🎈 PRUEBA</span>' : ''}</div>
      </div>
      ${deudaHTML}
      <div class="grid grid-cols-4 gap-1.5">
        ${ASIS_ESTADOS.map(([v, lbl]) => `<button onclick="marcarAsistencia('${a.id}','${v}')"
          class="py-2.5 rounded-lg text-xs font-semibold transition ${cur === v ? `bg-${clrAsis[v]}-500 text-white shadow` : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${lbl}</button>`).join('')}
      </div>
    </div>`;
  }).join('') : '<p class="text-sm text-slate-400 p-2 col-span-full">No hay alumnos que coincidan.</p>';
}

// ---------- Lista de alumnos (tarjetas, mobile-first) ----------
window.alFiltro = (v) => { AL_FILTRO = v; SCREENS.alumnos(); };
const esProspecto = (j) => j.estado_alumno === 'prospecto';
// "Por revisar": casos de error de configuración/cobranza entre los alumnos ACTIVOS de la sede
function alumnosPorRevisar() {
  const activos = alumnosSede().filter((j) => j.estado_alumno === 'activo');
  const inscDe = (jid) => DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo);
  return {
    sintrack: activos.filter((j) => inscDe(j.id).length === 0),
    sincr: activos.filter((j) => { const ins = inscDe(j.id);
      return ins.length > 0 && ins.some((i) => !DB.cargos.some((c) => c.inscripcion_id === i.id && c.tipo === 'CR')); }),
    sincorte: activos.filter((j) => inscDe(j.id).some((i) => !i.ultima_fecha_corte)),
  };
}
// Estado del embudo de un prospecto: Agendado o Asistió (según la asistencia de su clase de prueba)
function pruebaEstado(j) {
  const asis = j.prueba_track_id && j.prueba_fecha
    && DB.asistencias.find((a) => a.track_id === j.prueba_track_id && a.jugador_id === j.id && a.fecha === j.prueba_fecha);
  if (asis && (asis.estado === 'presente' || asis.estado === 'tardanza')) return 'asistio';
  return 'agendado';
}
// Datos de cobranza de un alumno: mismas métricas que la pantalla "Por cobrar".
// Deuda = TODOS sus cargos con saldo (mismo criterio que su ficha), sin filtrar
// por sede — j.sede_id podría diferir de la sede del track/lista.
function alDatosCobranza(j) {
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const cs = DB.cargos.filter((c) => c.jugador_id === j.id && saldoC(c) > 0)
    .sort((a, b) => ((a.periodo || '') < (b.periodo || '') ? -1 : 1));
  const venc = cs.filter((c) => c.fecha_vencimiento && c.fecha_vencimiento < HOY);
  const insc = DB.inscripciones.filter((i) => i.jugador_id === j.id && i.activo);
  // corte: '' = track SIN CR generado (lo más urgente); '9999-99-99' = sin tracks
  const corte = !insc.length ? '9999-99-99'
    : insc.some((i) => !i.ultima_fecha_corte) ? ''
    : insc.map((i) => i.ultima_fecha_corte).sort()[0];
  const t = tutor(j.tutor_id);
  return { j, cs, saldoC,
    total: cs.reduce((s, c) => s + saldoC(c), 0),
    totalVenc: venc.reduce((s, c) => s + saldoC(c), 0),
    tieneVencido: venc.length > 0, corte,
    // vencimiento más próximo entre sus cargos pendientes ('' = sin fecha)
    venceMin: cs.map((c) => c.fecha_vencimiento).filter(Boolean).sort()[0] || '',
    tel: (t && t.telefono_celular) || j.telefono || '' };
}
// Comparadores por columna (comparten Alumnos y el detalle de Track)
const alCmpDe = (col) => ({
  nombre: (a, b) => nom(a.j).localeCompare(nom(b.j), 'es'),
  cat: (a, b) => anio(a.j.fecha_nacimiento) - anio(b.j.fecha_nacimiento),
  vence: (a, b) => String(a.venceMin || '9999-99-99').localeCompare(String(b.venceMin || '9999-99-99')),
  tel: (a, b) => String(a.tel || 'zzz').localeCompare(String(b.tel || 'zzz')),
  corte: (a, b) => String(a.corte).localeCompare(String(b.corte)),
  deuda: (a, b) => a.total - b.total,
  detalle: (a, b) => a.cs.length - b.cs.length,
}[col] || ((a, b) => nom(a.j).localeCompare(nom(b.j), 'es')));
// Cabecera ordenable (mismo patrón visual que Por cobrar)
const thCobranza = (SORT, fn) => (col, txt) => SORT.col === col
  ? `<button onclick="${fn}('${col}')" class="cursor-pointer font-semibold text-indigo-600">${txt} ${SORT.dir > 0 ? '↑' : '↓'}</button>`
  : `<button onclick="${fn}('${col}')" title="Ordenar por ${txt}" class="cursor-pointer font-medium underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-indigo-600">${txt} <span class="text-slate-300">↕</span></button>`;
// Celdas de una fila estilo "Por cobrar": Alumno / Cat. / Cel. tutor /
// Matriculado hasta / Deuda total / Detalle de deuda / acciones
function celdasAlumnoCobranza(d, { sub = '', acciones = '' } = {}) {
  const j = d.j;
  const t = tutor(j.tutor_id) || {};
  const baja = j.estado_alumno === 'baja';
  const pros = esProspecto(j);
  const ini = ((j.nombre[0] || '') + (j.apellido[0] || '')).toUpperCase();
  const perfil = t.perfil_reclamado
    ? '<span class="text-emerald-500">✓ perfil</span>'
    : `<button onclick="formOnboarding('${t.id}')" class="text-amber-500 underline">reclamar perfil</button>`;
  const corteVencido = d.corte && d.corte !== '9999-99-99' && d.corte < HOY;
  // Detalle por track: inicio → fin (matriculado hasta) y el último CR generado
  const trksDet = DB.inscripciones.filter((i) => i.jugador_id === j.id && i.activo)
    .map((i) => {
      const tt = track(i.track_id) || {};
      const crs = DB.cargos.filter((c) => c.inscripcion_id === i.id && c.tipo === 'CR')
        .sort((a, b) => String(a.ciclo_fin || a.ciclo_inicio || '').localeCompare(String(b.ciclo_fin || b.ciclo_inicio || '')));
      const ult = crs[crs.length - 1];
      return `<div class="text-[10px] text-slate-400">🎯 ${tt.nombre_track || '(track eliminado)'} ·
        ${i.fecha_inscripcion ? fmtDMY(i.fecha_inscripcion) : '—'} → ${i.ultima_fecha_corte ? fmtDMY(i.ultima_fecha_corte) : '<span class="text-rose-500">sin corte</span>'}
        · últ. CR: ${ult ? (ult.ciclo_inicio || ult.ciclo_fin ? `${ult.ciclo_inicio ? fmtDMY(ult.ciclo_inicio) : '—'} → ${ult.ciclo_fin ? fmtDMY(ult.ciclo_fin) : '—'}` : (ult.periodo || '')) : '<span class="text-rose-500">sin CR</span>'}</div>`;
    }).join('');
  const detalle = d.cs.length
    ? `<div class="space-y-0.5">${d.cs.slice(0, 3).map((c) => { const v = c.fecha_vencimiento && c.fecha_vencimiento < HOY;
        return `<div class="text-[11px] ${v ? 'text-rose-600' : 'text-slate-500'}">${c.tipo} · ${descCargo(c)} · <b>${S(d.saldoC(c))}</b>${v ? ' (vencido)' : ''}</div>`; }).join('')}
        ${d.cs.length > 3 ? `<div class="text-[11px] text-slate-400" title="${d.cs.map((c) => `${descCargo(c)} ${S(d.saldoC(c))}`).join(' · ').replace(/"/g, '&quot;')}">+${d.cs.length - 3} cargo(s) más</div>` : ''}
        ${trksDet}</div>`
    : pros
      ? `<span class="text-[11px]">${pruebaEstado(j) === 'asistio' ? '<span class="text-emerald-600 font-medium">✓ Asistió a su clase de prueba</span>' : `<span class="text-fuchsia-600">🎈 Prueba: ${j.prueba_fecha ? fmtDMY(j.prueba_fecha) : 'sin fecha'}${j.prueba_track_id && track(j.prueba_track_id) ? ' · ' + track(j.prueba_track_id).nombre_track : ''}</span>`}</span>`
      : `<div class="space-y-0.5">${trksDet || '<span class="text-[11px] text-slate-400">🎯 sin track</span>'}</div>`;
  return [
    `<div class="flex items-start gap-2 ${baja ? 'opacity-60' : ''}">
      ${j.foto_url ? `<img src="${j.foto_url}" class="h-8 w-8 rounded-full object-cover shrink-0">` : `<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-medium">${ini}</span>`}
      <div class="min-w-0">
        <button onclick="formEditarAlumno('${j.id}')" class="font-semibold text-left hover:text-indigo-600 hover:underline">${nom(j)}</button>
        ${baja ? badge('Baja', 'slate') : ''}${pros ? badge('Prospecto', 'fuchsia') : ''}
        ${j.ultimo_recordatorio ? `<span class="text-[10px] text-slate-400" title="Último recordatorio enviado">🔔 ${fmtDMY(j.ultimo_recordatorio)}</span>` : ''}
        ${sub}
        <div class="text-[10px] text-slate-400">Tutor ${t.nombres ? t.nombres + ' · ' : ''}${t.dni_tutor ? 'DNI ' + t.dni_tutor : '<span class="text-amber-500">sin DNI</span>'}${t.ruc ? ' · ' + badge('RUC', 'sky') : ''} · ${perfil}</div>
      </div>
    </div>`,
    String(anio(j.fecha_nacimiento)),
    d.tel ? `<span class="whitespace-nowrap">${d.tel}</span>` : '<span class="text-amber-600 text-xs">sin teléfono</span>',
    d.corte === '9999-99-99' ? '<span class="text-amber-600 text-xs">sin tracks</span>'
      : d.corte === '' ? '<span class="text-rose-600 text-xs font-medium">⚠ sin CR</span>'
      : `<span class="${corteVencido ? 'text-rose-600 font-medium' : 'text-slate-600'}">${fmtDMY(d.corte)}</span>`,
    d.venceMin ? `<span class="whitespace-nowrap ${d.venceMin < HOY ? 'text-rose-600 font-medium' : 'text-slate-600'}">${fmtDMY(d.venceMin)}${d.venceMin < HOY ? '<div class="text-[10px] text-rose-500">vencido</div>' : ''}</span>` : '<span class="text-slate-300">—</span>',
    d.total > 0
      ? `<b class="${d.tieneVencido ? 'text-rose-600' : 'text-slate-800'}">${S(d.total)}</b>${d.tieneVencido ? `<div class="text-[10px] text-rose-500">${S(d.totalVenc)} vencido</div>` : ''}`
      : '<span class="text-emerald-600 text-xs">Sin deuda</span>',
    detalle,
    acciones,
  ];
}
function renderAlumnosList() {
  const q = (el('al_q') ? el('al_q').value : '').toLowerCase();
  let als = alumnosSede();
  if (AL_FILTRO === 'activos') als = als.filter((j) => j.estado_alumno === 'activo');
  else if (AL_FILTRO === 'prospectos') als = als.filter(esProspecto);
  else if (AL_FILTRO === 'bajas') als = als.filter((j) => j.estado_alumno === 'baja');
  else if (AL_FILTRO === 'sintrack' || AL_FILTRO === 'sincr' || AL_FILTRO === 'sincorte') {
    const ids = new Set(alumnosPorRevisar()[AL_FILTRO].map((j) => j.id));
    als = als.filter((j) => ids.has(j.id));
  }
  if (q) als = als.filter((j) => nom(j).toLowerCase().includes(q));
  const lista = als.map(alDatosCobranza);
  lista.sort((a, b) => alCmpDe(AL_SORT.col)(a, b) * AL_SORT.dir);
  if (el('alCount')) el('alCount').textContent = lista.length;
  // Embudo de clases de prueba (visible en la pestaña Prospectos)
  if (el('alEmbudo')) {
    if (AL_FILTRO === 'prospectos') {
      const todos = alumnosSede().filter((j) => j.fue_prospecto || esProspecto(j));
      const pend = todos.filter(esProspecto);
      const conv = todos.filter((j) => j.estado_alumno === 'activo');
      const desc = todos.filter((j) => j.estado_alumno === 'baja');
      const cerrados = conv.length + desc.length;
      const tasa = cerrados ? Math.round(conv.length * 100 / cerrados) : null;
      el('alEmbudo').innerHTML = `<div class="mb-3 flex flex-wrap gap-2 text-xs">
        <span class="rounded-lg bg-fuchsia-50 ring-1 ring-fuchsia-200 text-fuchsia-700 px-2.5 py-1.5">En prueba: <b>${pend.length}</b> (${pend.filter((j) => pruebaEstado(j) === 'asistio').length} asistieron)</span>
        <span class="rounded-lg bg-emerald-50 ring-1 ring-emerald-200 text-emerald-700 px-2.5 py-1.5">Convertidos: <b>${conv.length}</b></span>
        <span class="rounded-lg bg-slate-100 ring-1 ring-slate-200 text-slate-600 px-2.5 py-1.5">Descartados: <b>${desc.length}</b></span>
        ${tasa !== null ? `<span class="rounded-lg bg-indigo-50 ring-1 ring-indigo-200 text-indigo-700 px-2.5 py-1.5">Conversión: <b>${tasa}%</b></span>` : ''}
      </div>`;
    } else el('alEmbudo').innerHTML = '';
  }
  const th = thCobranza(AL_SORT, 'alOrdenar');
  const acciones = (d) => `<div class="flex flex-col gap-1 text-xs">
    ${d.total > 0 && d.tel ? `<button onclick="waCobro('${d.j.id}')" class="rounded-lg bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700">💬 Cobro</button>` : ''}
    ${d.total > 0 ? `<button onclick="formLinkPago('${d.j.id}')" class="rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-700" title="Link de pago online (tarjeta/Yape): el pago entra aprobado automáticamente">💳 Link</button>` : ''}
    <button onclick="formDocumentoCuenta('${d.j.id}')" class="text-indigo-600 hover:underline">📄 Estado</button>
  </div>`;
  const sub = (j) => (j.fecha_registro || j.posicion_juego || j.numero_camiseta != null)
    ? `<div class="text-[10px] text-slate-400">${[j.fecha_registro ? 'Inscrito ' + fmtDMY(j.fecha_registro) : '', j.posicion_juego || '', j.numero_camiseta != null ? '#' + j.numero_camiseta : ''].filter(Boolean).join(' · ')}</div>`
    : '';
  el('alumnosList').innerHTML = lista.length
    ? table([th('nombre', 'Alumno'), th('cat', 'Cat.'), th('tel', 'Cel. tutor'), th('corte', 'Matriculado hasta'), th('vence', 'F. Vencimiento'), th('deuda', 'Deuda total'), th('detalle', 'Detalle de deuda'), ''],
        lista.map((d) => celdasAlumnoCobranza(d, { sub: sub(d.j), acciones: acciones(d) })))
    : '<p class="text-sm text-slate-400 p-2">No hay alumnos que coincidan.</p>';
}

// ---------- Dashboard: control + gráfico de alumnos nuevos por día ----------
window.gerSet = (v) => { GER_PERIODO = v; SCREENS.gerencial(); };
window.frSet = (v) => { FR_PERIODO = v; SCREENS.franquicias(); };
// % de cobranza del periodo (null = nada facturado)
const pctCobranzaDe = (x) => { const base = x.cobradoP + x.pendP; return base ? Math.round(x.cobradoP * 100 / base) : null; };
// Resultado del periodo por sede (comparten Gerencial y Franquicias)
// Fila de 6 KPIs (% activos, recaudado, gastos, utilidad, por cobrar, nuevos)
// para un conjunto de sedes (fil = predicado sobre sede_id). El Dashboard la
// usa una vez (consolidado o sede seleccionada); Franquicias la repite por sede.
function kpisFilaHTML(win, fil) {
  const acts = DB.jugadores.filter((j) => fil(j.sede_id) && j.estado_alumno === 'activo').length;
  const capTotal = DB.tracks.filter((t) => t.activo !== false && fil(t.sede_id))
    .reduce((s, t) => s + (+t.capacidad_maxima || 0), 0);
  const pct = capTotal ? Math.round(acts * 100 / capTotal) : 0;
  const cls = pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-rose-600';
  const ing = DB.pagos.filter((p) => p.estado === 'aprobado' && p.jugador_id && fil(jugador(p.jugador_id).sede_id) && p.fecha >= win.inicio && p.fecha <= win.fin)
    .flatMap((p) => (p.detalle || [])).filter((d) => d.monto > 0).reduce((s, d) => s + d.monto, 0);
  const porApr = DB.pagos.filter((p) => p.estado === 'pendiente' && p.jugador_id && fil(jugador(p.jugador_id).sede_id) && p.fecha >= win.inicio && p.fecha <= win.fin)
    .reduce((s, p) => s + (p.total ?? p.monto ?? 0), 0);
  const gas = DB.egresos.filter((e) => fil(e.sede_id) && (e.fecha || '') >= win.inicio && (e.fecha || '') <= win.fin)
    .reduce((s, e) => s + (+e.monto || 0), 0);
  const pc = DB.cargos.filter((c) => c.jugador_id && fil(jugador(c.jugador_id).sede_id) && jugador(c.jugador_id).estado_alumno !== 'baja')
    .reduce((s, c) => s + Math.max(0, c.monto - (c.pagado_monto || 0)), 0);
  const nvs = altasYPruebasDash(win, fil).nuevos.length;
  const uti = ing - gas;
  return `
  <div class="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6">
    ${card('% Alumnos activos', `<span class="${cls}">${pct}%</span>`, `${acts} activos de ${capTotal} cupos`)}
    ${card('Recaudado', S0(ing), porApr > 0 ? `+ <b class="text-amber-600">${S0(porApr)}</b> por aprobar` : 'pagos del periodo')}
    ${card('Gastos', `<span class="text-rose-600">${S0(gas)}</span>`, 'del periodo')}
    ${card('Utilidad', `<span class="${uti > 0 ? 'text-emerald-600' : uti < 0 ? 'text-rose-600' : 'text-slate-700'}">${uti < 0 ? '−' : ''}${S0(Math.abs(uti))}</span>`, 'recaudado − gastos')}
    ${card('Por cobrar', S0(pc), 'pendiente total · sin bajas')}
    <div class="cursor-pointer hover:opacity-80" onclick="reporteNuevosPruebas('nuevos')" title="Ver el detalle de alumnos nuevos">${card('Alumnos nuevos', nvs, 'en el periodo · ver detalle →')}</div>
  </div>`;
}

function gerPorSede(win) {
  const tuvoTrack = (jid) => DB.inscripciones.some((i) => i.jugador_id === jid);
  const porSede = sedesActivas().map((s) => {
    const ids = new Set(DB.jugadores.filter((j) => j.sede_id === s.id).map((j) => j.id));
    const ingresos = DB.pagos.filter((p) => p.estado === 'aprobado' && ids.has(p.jugador_id) && p.fecha >= win.inicio && p.fecha <= win.fin)
      .reduce((sm, p) => sm + (p.detalle || []).reduce((s2, d) => s2 + (d.monto > 0 ? d.monto : 0), 0), 0);
    const gastos = DB.egresos.filter((e2) => e2.sede_id === s.id && (e2.fecha || '') >= win.inicio && (e2.fecha || '') <= win.fin)
      .reduce((sm, e2) => sm + (+e2.monto || 0), 0);
    // Pendiente de cobro sin alumnos de baja (los ingresos sí cuentan a todos:
    // el dinero ya recibido no depende del estado actual del alumno)
    const idsCobrables = new Set(DB.jugadores.filter((j) => j.sede_id === s.id && j.estado_alumno !== 'baja').map((j) => j.id));
    const porCobrar = DB.cargos.filter((c) => idsCobrables.has(c.jugador_id) && (c.monto - (c.pagado_monto || 0)) > 0)
      .reduce((sm, c) => sm + (c.monto - (c.pagado_monto || 0)), 0);
    const { nuevos, clasesPrueba } = altasYPruebasDash(win, (sid) => sid === s.id);
    const bajas = DB.jugadores.filter((j) => j.sede_id === s.id && j.estado_alumno === 'baja'
      && (j.baja_fecha || '') >= win.inicio && (j.baja_fecha || '') <= win.fin && tuvoTrack(j.id)).length;
    // Cobranza DEL PERIODO: de los cargos facturados este mes (CR por su ciclo,
    // CNR por su vencimiento), cuánto ya se cobró y cuánto sigue pendiente
    // (el pendiente excluye alumnos de baja, como el resto de KPIs)
    const enPeriodo = (c) => { const f = c.ciclo_inicio || (c.periodo ? c.periodo + '-01' : (c.fecha_vencimiento || '')); return f >= win.inicio && f <= win.fin; };
    const cargosP = DB.cargos.filter((c) => ids.has(c.jugador_id) && enPeriodo(c));
    const cobradoP = cargosP.reduce((sm, c) => sm + Math.min(+c.pagado_monto || 0, +c.monto || 0), 0);
    const pendP = cargosP.filter((c) => idsCobrables.has(c.jugador_id))
      .reduce((sm, c) => sm + Math.max(0, c.monto - (c.pagado_monto || 0)), 0);
    return { s, ingresos, gastos, utilidad: ingresos - gastos, porCobrar,
      cobradoP, pendP, nuevos: nuevos.length, pruebas: clasesPrueba.length, bajas };
  });
  const tot = porSede.reduce((a, x) => { ['ingresos', 'gastos', 'porCobrar', 'cobradoP', 'pendP', 'nuevos', 'pruebas', 'bajas'].forEach((k) => { a[k] += x[k]; }); return a; },
    { ingresos: 0, gastos: 0, porCobrar: 0, cobradoP: 0, pendP: 0, nuevos: 0, pruebas: 0, bajas: 0 });
  return { porSede, tot };
}
// Tabla "Detalle por sede" (comparten Gerencial y Franquicias)
function tablaDetalleSedes(porSede, tot) {
  const pctCob = pctCobranzaDe;
  const fmtU2 = (u) => `<span class="${u > 0 ? 'text-emerald-600' : u < 0 ? 'text-rose-600' : 'text-slate-700'}">${u < 0 ? '−' : ''}${S0(Math.abs(u))}</span>`;
  return table(['Sede', 'Ingresos', 'Gastos', 'Utilidad operativa', 'Cobrado (periodo)', 'Pendiente (periodo)', '% Cobranza', 'Pendiente total', '🎈 Pruebas', '🧒 Nuevos', 'Bajas'], [
    ...porSede.map((x) => [`<b>${x.s.nombre_sede}</b>`, S0(x.ingresos), S0(x.gastos), fmtU2(x.utilidad),
      `<span class="text-emerald-600 font-medium">${S0(x.cobradoP)}</span>`, x.pendP ? `<span class="text-rose-600 font-medium">${S0(x.pendP)}</span>` : S0(0),
      pctCob(x) === null ? '—' : `<b>${pctCob(x)}%</b>`, S0(x.porCobrar),
      String(x.pruebas), `<span class="text-emerald-600 font-medium">+${x.nuevos}</span>`, x.bajas ? `<span class="text-rose-600 font-medium">−${x.bajas}</span>` : '0']),
    [`<b class="text-slate-500">Total general</b>`, `<b>${S0(tot.ingresos)}</b>`, `<b>${S0(tot.gastos)}</b>`, fmtU2(tot.ingresos - tot.gastos),
      `<b class="text-emerald-600">${S0(tot.cobradoP)}</b>`, `<b class="text-rose-600">${S0(tot.pendP)}</b>`,
      pctCob(tot) === null ? '—' : `<b>${pctCob(tot)}%</b>`, `<b>${S0(tot.porCobrar)}</b>`,
      `<b>${tot.pruebas}</b>`, `<b class="text-emerald-600">+${tot.nuevos}</b>`, `<b class="${tot.bajas ? 'text-rose-600' : ''}">−${tot.bajas}</b>`],
  ]);
}
// ---------- Dashboard Gerencial consolidado (multi-empresa) ----------
// En conectado los datos vienen del RPC dash_gerencial (todas las empresas
// donde el usuario es admin); en demo, gerDataDemo arma la misma estructura
// con la empresa local. renderGerencial pinta ambos casos.
function gerDataDemo(win) {
  const { porSede } = gerPorSede(win);
  const emp = DB.academia.nombre_academia;
  const sedes = porSede.map((x) => ({ id: x.s.id, nombre: x.s.nombre_sede, empresa: emp,
    ingresos: x.ingresos, gastos: x.gastos, por_cobrar: x.porCobrar, cobrado_p: x.cobradoP,
    pend_p: x.pendP, nuevos: x.nuevos, pruebas: x.pruebas, bajas: x.bajas }));
  const sedeIds = new Set(sedes.map((s) => s.id));
  const cobros = {};
  DB.pagos.filter((p) => p.estado === 'aprobado' && (p.fecha || '') >= win.inicio && (p.fecha || '') <= win.fin && sedeIds.has(p.sede_id))
    .forEach((p) => { const k = p.fecha + '|' + p.sede_id; cobros[k] = (cobros[k] || 0) + (p.total ?? p.monto ?? 0); });
  const nuevosM = {};
  altasYPruebasDash(win, (sid) => sedeIds.has(sid)).nuevos
    .forEach((j) => { const k = j.fecha_registro + '|' + j.sede_id; nuevosM[k] = (nuevosM[k] || 0) + 1; });
  const desarma = (m, campo) => Object.entries(m).map(([k, v]) => { const [dia, sede_id] = k.split('|'); return { dia, sede_id, [campo]: v }; });
  return { empresas: [{ id: 'demo', nombre: emp }], sedes,
    cobros_dia: desarma(cobros, 'monto'), nuevos_dia: desarma(nuevosM, 'n') };
}

// Gráfico de barras apiladas por día y sede (SVG). serie = [{dia, sede_id, <campo>}]
function gerChartDias(titulo, vacio, serie, campo, sedes, colorDe, nombreDe, esMonto) {
  const fmtV = (v) => esMonto ? S0(v).replace('S/ ', '') : String(v);
  const rows = (serie || []).filter((r) => sedes.some((s) => s.id === r.sede_id));
  const head = (extra) => `<h3 class="mb-2 text-sm font-semibold text-slate-600">${titulo}${extra || ''}</h3>`;
  if (!rows.length) return `${head()}<div class="mb-6 rounded-xl bg-white p-6 text-center text-sm text-slate-400 ring-1 ring-slate-200">${vacio}</div>`;
  const dias = [...new Set(rows.map((r) => r.dia))].sort();
  const val = (dia, sid) => rows.filter((r) => r.dia === dia && r.sede_id === sid).reduce((s, r) => s + (+r[campo] || 0), 0);
  const totalDia = (dia) => rows.filter((r) => r.dia === dia).reduce((s, r) => s + (+r[campo] || 0), 0);
  const maxDia = Math.max(...dias.map(totalDia), 1);
  const barW = 40, gap = 14, padL = 10, padB = 34, padT = 18, h = 200;
  const w = padL * 2 + dias.length * (barW + gap);
  const chartH = h - padB - padT;
  const bars = dias.map((dia, di) => {
    const x = padL + di * (barW + gap);
    let y = h - padB;
    const segs = sedes.map((s) => {
      const m = val(dia, s.id);
      if (!m) return '';
      const segH = (m / maxDia) * chartH;
      y -= segH;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${segH}" rx="2" fill="${colorDe[s.id]}"><title>${nombreDe(s)}: ${esMonto ? S0(m) : m}</title></rect>`;
    }).join('');
    const topY = (h - padB) - (totalDia(dia) / maxDia) * chartH;
    const dow = new Date(dia + 'T12:00:00').getDay();
    const dowTxt = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'][dow];
    const finde = dow === 0 || dow === 6;
    return `${finde ? `<rect x="${x - gap / 2}" y="${padT - 14}" width="${barW + gap}" height="${h - padT + 10}" fill="#f1f5f9" rx="3"/>` : ''}${segs}
      <text x="${x + barW / 2}" y="${topY - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">${fmtV(totalDia(dia))}</text>
      <text x="${x + barW / 2}" y="${h - padB + 12}" text-anchor="middle" font-size="9" fill="#64748b">${fmtDMY(dia).slice(0, 5)}</text>
      <text x="${x + barW / 2}" y="${h - padB + 23}" text-anchor="middle" font-size="9" font-weight="${finde ? '800' : '600'}" fill="${finde ? '#d9232e' : '#94a3b8'}">${dowTxt}</text>`;
  }).join('');
  const leyenda = sedes.filter((s) => rows.some((r) => r.sede_id === s.id))
    .map((s) => `<span class="inline-flex items-center gap-1.5 text-xs text-slate-600"><span class="inline-block h-3 w-3 rounded-sm" style="background:${colorDe[s.id]}"></span>${nombreDe(s)}</span>`).join('');
  const totG = dias.reduce((s, d) => s + totalDia(d), 0);
  return `
    ${head(` <span class="font-normal text-xs text-slate-400">· ${dias.length} día(s) · total ${esMonto ? S0(totG) : totG}</span>`)}
    <div class="mb-6 rounded-xl bg-white p-4 ring-1 ring-slate-200">
      <div class="overflow-x-auto"><svg width="${w}" height="${h}" class="block">${bars}</svg></div>
      <div class="mt-2 flex flex-wrap gap-3">${leyenda}</div>
    </div>`;
}

function renderGerencial(win, G) {
  const empresas = G.empresas || [];
  const multi = empresas.length > 1;
  const sedes = (G.sedes || []).map((x) => ({ id: x.id, nombre: x.nombre, empresa: x.empresa,
    ingresos: +x.ingresos || 0, gastos: +x.gastos || 0, porCobrar: +x.por_cobrar || 0,
    cobradoP: +x.cobrado_p || 0, pendP: +x.pend_p || 0, nuevos: +x.nuevos || 0,
    pruebas: +x.pruebas || 0, bajas: +x.bajas || 0 }));
  const tot = sedes.reduce((a, x) => { ['ingresos', 'gastos', 'porCobrar', 'cobradoP', 'pendP', 'nuevos', 'pruebas', 'bajas'].forEach((k) => { a[k] += x[k]; }); return a; },
    { ingresos: 0, gastos: 0, porCobrar: 0, cobradoP: 0, pendP: 0, nuevos: 0, pruebas: 0, bajas: 0 });
  const pctCob = pctCobranzaDe;
  const fmtU2 = (u) => `<span class="${u > 0 ? 'text-emerald-600' : u < 0 ? 'text-rose-600' : 'text-slate-700'}">${u < 0 ? '−' : ''}${S0(Math.abs(u))}</span>`;
  const nombreDe = (s) => multi ? `${s.nombre} <span class="text-slate-400">(${s.empresa})</span>` : s.nombre;
  const palette = ['#d9232e', '#171e2e', '#8b93a7', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6', '#ec4899'];
  const colorDe = {}; sedes.forEach((s, i) => { colorDe[s.id] = palette[i % palette.length]; });
  const maxBar = Math.max(...sedes.map((x) => Math.max(x.ingresos, x.gastos)), 1);
  const barra = (label, v, color) => `
    <div class="flex items-center gap-2 text-xs mt-1">
      <span class="w-16 shrink-0 text-slate-400">${label}</span>
      <div class="flex-1 bg-slate-100 rounded h-4 overflow-hidden"><div class="h-4 rounded" style="width:${Math.max(1, Math.round(v * 100 / maxBar))}%;background:${color}"></div></div>
      <span class="w-20 shrink-0 text-right font-medium">${S0(v)}</span>
    </div>`;
  const fila = (x) => [multi ? `<span class="text-xs text-slate-500">${x.empresa}</span>` : null, `<b>${x.nombre}</b>`, S0(x.ingresos), S0(x.gastos), fmtU2(x.ingresos - x.gastos),
    `<span class="text-emerald-600 font-medium">${S0(x.cobradoP)}</span>`, x.pendP ? `<span class="text-rose-600 font-medium">${S0(x.pendP)}</span>` : S0(0),
    pctCob(x) === null ? '—' : `<b>${pctCob(x)}%</b>`, S0(x.porCobrar),
    String(x.pruebas), `<span class="text-emerald-600 font-medium">+${x.nuevos}</span>`, x.bajas ? `<span class="text-rose-600 font-medium">−${x.bajas}</span>` : '0'].filter((c) => c !== null);
  const filaTot = [multi ? '' : null, `<b class="text-slate-500">Total general</b>`, `<b>${S0(tot.ingresos)}</b>`, `<b>${S0(tot.gastos)}</b>`, fmtU2(tot.ingresos - tot.gastos),
    `<b class="text-emerald-600">${S0(tot.cobradoP)}</b>`, `<b class="text-rose-600">${S0(tot.pendP)}</b>`,
    pctCob(tot) === null ? '—' : `<b>${pctCob(tot)}%</b>`, `<b>${S0(tot.porCobrar)}</b>`,
    `<b>${tot.pruebas}</b>`, `<b class="text-emerald-600">+${tot.nuevos}</b>`, `<b class="${tot.bajas ? 'text-rose-600' : ''}">−${tot.bajas}</b>`].filter((c) => c !== null);
  const cols = [multi ? 'Empresa' : null, 'Sede', 'Ingresos', 'Gastos', 'Utilidad operativa', 'Cobrado (periodo)', 'Pendiente (periodo)', '% Cobranza', 'Pendiente total', '🎈 Pruebas', '🧒 Nuevos', 'Bajas'].filter((c) => c !== null);
  el('content').innerHTML = `
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-bold">📈 Dashboard Gerencial</h2>
      <div class="inline-flex rounded-lg ring-1 ring-slate-300 overflow-hidden text-sm">
        <button onclick="gerSet('mes')" class="px-3 py-2 ${GER_PERIODO === 'mes' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes actual</button>
        <button onclick="gerSet('anterior')" class="px-3 py-2 ${GER_PERIODO === 'anterior' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Mes anterior</button>
      </div>
    </div>
    <p class="text-xs text-slate-400 mb-4">Periodo: <b>${fmtDMY(win.inicio)} al ${fmtDMY(win.fin)}</b> · consolidado de <b>${empresas.length} empresa(s)</b> y <b>${sedes.length} sede(s)</b>${multi ? ': ' + empresas.map((e2) => e2.nombre).join(' · ') : ''}</p>
    <div class="grid gap-3 grid-cols-2 md:grid-cols-4 mb-3">
      ${card('Ingresos', S0(tot.ingresos), 'pagos aprobados del periodo')}
      ${card('Gastos', `<span class="text-rose-600">${S0(tot.gastos)}</span>`, 'del periodo')}
      ${card('Utilidad operativa', fmtU2(tot.ingresos - tot.gastos), 'ingresos − gastos')}
      ${card('Pendiente de cobro', S0(tot.porCobrar), 'saldo total por cobrar')}
    </div>
    <div class="grid gap-3 grid-cols-2 md:grid-cols-4 mb-6">
      ${card('💰 Cobranza del periodo', pctCob(tot) === null ? '—' : `<span class="${pctCob(tot) >= 80 ? 'text-emerald-600' : pctCob(tot) >= 50 ? 'text-amber-600' : 'text-rose-600'}">${pctCob(tot)}%</span>`,
        `cobrado ${S0(tot.cobradoP)} · pendiente <b class="text-rose-600">${S0(tot.pendP)}</b>`)}
      ${card('🎈 Clases de prueba', tot.pruebas, 'en el periodo')}
      ${card('🧒 Alumnos nuevos', `<span class="text-emerald-600">+${tot.nuevos}</span>`, 'altas del periodo')}
      ${card('Bajas', `<span class="${tot.bajas ? 'text-rose-600' : ''}">−${tot.bajas}</span>`, 'del periodo')}
    </div>
    ${gerChartDias('💰 Cobros del mes por día', 'Sin pagos aprobados en el periodo.', G.cobros_dia, 'monto', sedes, colorDe, nombreDe, true)}
    ${gerChartDias('🧒 Inscritos nuevos por día', 'Sin altas en el periodo.', G.nuevos_dia, 'n', sedes, colorDe, nombreDe, false)}
    <h3 class="mb-2 text-sm font-semibold text-slate-600">Ingresos vs gastos por sede</h3>
    <div class="rounded-xl bg-white ring-1 ring-slate-200 px-4 py-2 mb-6">
      ${sedes.map((x) => `
        <div class="py-2.5 border-b border-slate-100 last:border-0">
          <div class="text-sm font-medium text-slate-700">${nombreDe(x)} <span class="text-xs font-normal text-slate-400">· Utilidad ${fmtU2(x.ingresos - x.gastos)} · Por cobrar ${S0(x.porCobrar)}</span></div>
          ${barra('Ingresos', x.ingresos, '#d9232e')}
          ${barra('Gastos', x.gastos, '#171e2e')}
          ${(() => { const p = pctCob(x); if (p === null) return '';
            return `<div class="mt-1.5 flex items-center gap-2 text-xs">
              <span class="w-16 shrink-0 text-slate-400">Cobranza</span>
              <div class="h-4 flex-1 overflow-hidden rounded bg-rose-100" title="Cobrado ${S0(x.cobradoP)} · Pendiente ${S0(x.pendP)} (facturado del periodo)">
                <div class="h-4 rounded-l bg-emerald-500" style="width:${Math.max(2, p)}%"></div></div>
              <span class="w-44 shrink-0 text-right"><b class="${p >= 80 ? 'text-emerald-600' : p >= 50 ? 'text-amber-600' : 'text-rose-600'}">${p}%</b>
                · ${S0(x.cobradoP)} <span class="text-slate-400">de</span> ${S0(x.cobradoP + x.pendP)}</span>
            </div>`; })()}
        </div>`).join('') || '<p class="py-3 text-sm text-slate-400">Sin sedes activas.</p>'}
    </div>
    <h3 class="mb-2 text-sm font-semibold text-slate-600">Detalle por sede</h3>
    ${table(cols, [...sedes.map(fila), filaTot])}`;
}

window.dashSet = (key, val) => {
  if (key === 'sede') DASH_SEDE = val;
  else if (key === 'periodo') DASH_PERIODO = val;
  SCREENS.dashboard();
};
// Reporte en pantalla completa: detalle de alumnos nuevos (matriculados) y de
// clases de prueba del periodo del dashboard, agrupado por sede, para que el
// encargado de cada sede sepa quién llega y a qué track/hora/profesor va.
window.reporteNuevosPruebas = (tab = 'nuevos') => {
  const win = DASH_PERIODO === 'anterior' ? mesAnteriorWindow(HOY) : mesActualWindow(HOY);
  const inDash = (sedeId) => { const s = sede(sedeId); return !!s && s.activo !== false && (!DASH_SEDE || sedeId === DASH_SEDE); };
  const { nuevos, clasesPrueba } = altasYPruebasDash(win, inDash);
  const coachDe = (t) => t ? (coachesNombres(t).join(', ') || '—') : '—';
  const porSede = (lista, fechaDe, filaDe, cols) => {
    const sids = [...new Set(lista.map((j) => j.sede_id))];
    if (!lista.length) return '<p class="text-sm text-slate-400">Sin registros en el periodo.</p>';
    return sids.map((sid) => {
      const ls = lista.filter((j) => j.sede_id === sid).sort((a, b) => (fechaDe(a) < fechaDe(b) ? 1 : -1));
      return `<h3 class="mt-5 mb-2 text-sm font-semibold text-slate-600">📍 ${sede(sid) ? sede(sid).nombre_sede : 'Sede'} (${ls.length})</h3>
        ${table(cols, ls.map(filaDe))}`;
    }).join('');
  };
  // El nombre abre la ficha del alumno (ahí está la bitácora completa de seguimiento)
  const nomBtn = (j, extra = '') => `<button type="button" onclick="formEditarAlumno('${j.id}')" class="font-bold text-left hover:text-indigo-600 hover:underline">${nom(j)}</button>${extra}`;
  // KPIs mensuales de clases de prueba: total por mes y efectividad (cuántas
  // terminaron en alumno). Serie de 6 meses, independiente del periodo del reporte.
  const kpisPruebaHTML = () => {
    const todas = DB.jugadores.filter((j) => j.prueba_fecha && inDash(j.sede_id));
    // Convertido = llegó a tener track (aunque hoy esté de baja); el badge de la
    // tabla usa el estado ACTUAL, aquí medimos si la prueba funcionó
    const seConvirtio = (j) => j.estado_alumno === 'activo' || DB.inscripciones.some((i) => i.jugador_id === j.id);
    const meses = [];
    for (let k = 5; k >= 0; k--) {
      const t = +HOY.slice(0, 4) * 12 + (+HOY.slice(5, 7) - 1) - k;
      meses.push(`${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`);
    }
    const nomMes = (m) => ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'][+m.slice(5) - 1] + ' ' + m.slice(0, 4);
    const filas = meses.map((m) => {
      const del = todas.filter((j) => String(j.prueba_fecha).slice(0, 7) === m);
      const conv = del.filter(seConvirtio).length;
      return { m, total: del.length, conv, pct: del.length ? Math.round((conv * 100) / del.length) : 0 };
    });
    const act = filas[filas.length - 1];
    const barPct = (f) => f.total
      ? `<div class="flex items-center gap-2"><div class="h-1.5 w-24 rounded bg-slate-100"><div class="h-1.5 rounded bg-emerald-500" style="width:${f.pct}%"></div></div><b>${f.pct}%</b></div>`
      : '—';
    return `
      <div class="mb-4 grid gap-3 sm:grid-cols-3">
        ${card('Clases de prueba · ' + nomMes(act.m), act.total, 'registradas en el mes')}
        ${card('Convertidos en alumno', act.conv, 'de las pruebas de ' + nomMes(act.m))}
        ${card('Efectividad del mes', act.total ? act.pct + '%' : '—', 'pruebas que se volvieron alumnos')}
      </div>
      <div class="mb-6 rounded-xl bg-white ring-1 ring-slate-200 p-4">
        <h3 class="mb-2 text-sm font-semibold text-slate-600">📈 Clases de prueba y efectividad por mes</h3>
        ${table(['Mes', 'Clases de prueba', 'Convertidos', 'Efectividad'],
          filas.map((f) => [nomMes(f.m), f.total || '—', f.total ? f.conv : '—', barPct(f)]))}
        <p class="mt-1 text-[11px] text-slate-400">Convertido = la clase de prueba terminó en un alumno inscrito en un track (aunque hoy esté de baja). Los prospectos aún en seguimiento todavía no cuentan como convertidos.</p>
      </div>`;
  };
  const cuerpo = tab === 'prueba'
    ? porSede(clasesPrueba, (j) => j.prueba_fecha, (j) => {
        const t = j.prueba_track_id ? track(j.prueba_track_id) : null;
        const tut = DB.tutores.find((x) => x.id === j.tutor_id);
        const estado = j.estado_alumno === 'activo' ? badge('Convertido ✓', 'emerald')
          : j.estado_alumno === 'prospecto' ? badge('Prospecto', 'fuchsia') : badge('Descartado', 'slate');
        // Último seguimiento: solo la observación más reciente; el detalle, en la ficha
        const seg = (j.seguimiento || []).slice(-1)[0];
        const segTxt = seg
          ? `<div class="max-w-[220px]"><span class="text-slate-600" title="${String(seg.texto || '').replace(/"/g, '&quot;')}">${String(seg.texto || '').slice(0, 60)}${String(seg.texto || '').length > 60 ? '…' : ''}</span>
             <div class="text-[10px] text-slate-400">${fmtDMY(String(seg.fecha).slice(0, 10))} · ${String(seg.usuario || '').replace(/</g, '&lt;')}${(j.seguimiento || []).length > 1 ? ` · <button type="button" onclick="formEditarAlumno('${j.id}')" class="text-indigo-600 hover:underline">+${j.seguimiento.length - 1} más</button>` : ''}</div></div>`
          : `<button type="button" onclick="formEditarAlumno('${j.id}')" class="text-xs text-indigo-600 hover:underline">+ anotar</button>`;
        return [fmtDMY(j.prueba_fecha),
          nomBtn(j, j.registrado_por ? `<div class="text-[10px] font-normal text-slate-400">registró: ${String(j.registrado_por).replace(/</g, '&lt;')}</div>` : ''),
          anio(j.fecha_nacimiento),
          t ? `${t.nombre_track}<div class="text-[11px] text-slate-400">${t.dias_horario || ''}</div>` : '—',
          coachDe(t), estado, (tut && tut.telefono_celular) || '—', segTxt];
      }, ['Fecha clase', 'Alumno', 'Categoría', 'Track · hora', 'Profesor', 'Estado', 'Cel. tutor', 'Último seguimiento'])
    : porSede(nuevos, (j) => j.fecha_registro, (j) => {
        const insc = DB.inscripciones.filter((i) => i.jugador_id === j.id && i.activo);
        const tr = insc.map((i) => { const t = track(i.track_id);
          return t ? `${t.nombre_track}<div class="text-[11px] text-slate-400">${t.dias_horario || ''}</div>` : ''; }).join('') || '<span class="text-rose-500 text-xs">sin track</span>';
        const profes = [...new Set(insc.map((i) => coachDe(track(i.track_id))))].filter((x) => x !== '—').join(', ') || '—';
        const obs = insc.map((i) => i.observaciones).filter(Boolean).join(' · ');
        return [fmtDMY(j.fecha_registro), nomBtn(j, j.fue_prospecto ? ' <span class="text-[10px] text-fuchsia-600">· vino de clase de prueba</span>' : ''),
          anio(j.fecha_nacimiento), tr, profes, obs || '—'];
      }, ['Alta', 'Alumno', 'Categoría', 'Track · hora', 'Profesor', 'Observaciones']);
  el('content').innerHTML = `
    <div id="repNP" data-tab="${tab}"></div>
    ${SCREEN === 'prospectos' ? '' : '<button onclick="go(\'dashboard\')" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver al dashboard</button>'}
    <div class="mb-1 flex flex-wrap items-center gap-3">
      <h2 class="text-xl font-bold">${tab === 'prueba' ? '🎈 Clases de prueba' : '🧒 Alumnos nuevos'}</h2>
      <div class="inline-flex rounded-lg ring-1 ring-slate-300 overflow-hidden text-sm">
        <button onclick="reporteNuevosPruebas('nuevos')" class="px-3 py-1.5 ${tab === 'nuevos' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Nuevos (${nuevos.length})</button>
        <button onclick="reporteNuevosPruebas('prueba')" class="px-3 py-1.5 ${tab === 'prueba' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}">Clases de prueba (${clasesPrueba.length})</button>
      </div>
      <span class="flex-1"></span>
      <button onclick="verPreinscripciones()" class="rounded-lg px-4 py-2 text-sm font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">🌐 Preinscripciones web</button>
      <button onclick="formClasePrueba()" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">🎈 + Registrar clase de prueba</button>
    </div>
    <p class="text-xs text-slate-400 mb-3">Periodo: <b>${fmtDMY(win.inicio)} al ${fmtDMY(win.fin)}</b> · ${DASH_SEDE ? sede(DASH_SEDE).nombre_sede : 'todas las sedes'} · más recientes primero</p>
    ${tab === 'prueba' ? kpisPruebaHTML() : ''}
    ${cuerpo}`;
};

function chartNuevosPorDia(nuevos, fechaDe = (j) => j.fecha_registro) {
  if (!nuevos.length) return '<div class="rounded-xl bg-white ring-1 ring-slate-200 p-6 text-center text-sm text-slate-400">Sin registros en el periodo.</div>';
  const palette = ['#d9232e', '#171e2e', '#8b93a7', '#10b981', '#f59e0b', '#0ea5e9'];
  const sedeIds = DB.sedes.map((s) => s.id).filter((sid) => nuevos.some((j) => j.sede_id === sid));
  const colorDe = {}; sedeIds.forEach((sid, i) => { colorDe[sid] = palette[i % palette.length]; });
  const dias = [...new Set(nuevos.map(fechaDe))].sort();
  const conteo = (dia, sid) => nuevos.filter((j) => fechaDe(j) === dia && j.sede_id === sid).length;
  const totalDia = (dia) => nuevos.filter((j) => fechaDe(j) === dia).length;
  const maxDia = Math.max(...dias.map(totalDia), 1);
  const barW = 34, gap = 12, padL = 10, padB = 22, padT = 16, h = 170;
  const w = padL * 2 + dias.length * (barW + gap);
  const chartH = h - padB - padT;
  const bars = dias.map((dia, di) => {
    const x = padL + di * (barW + gap);
    let y = h - padB;
    const segs = sedeIds.map((sid) => {
      const c = conteo(dia, sid);
      if (!c) return '';
      const segH = (c / maxDia) * chartH;
      y -= segH;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${segH}" rx="2" fill="${colorDe[sid]}"><title>${sede(sid).nombre_sede}: ${c}</title></rect>`;
    }).join('');
    const topY = (h - padB) - (totalDia(dia) / maxDia) * chartH;
    return `${segs}
      <text x="${x + barW / 2}" y="${topY - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${totalDia(dia)}</text>
      <text x="${x + barW / 2}" y="${h - padB + 14}" text-anchor="middle" font-size="10" fill="#64748b">${fmtDMY(dia).slice(0, 5)}</text>`;
  }).join('');
  const leyenda = sedeIds.map((sid) => `<span class="inline-flex items-center gap-1.5 text-xs text-slate-600"><span class="inline-block h-3 w-3 rounded-sm" style="background:${colorDe[sid]}"></span>${sede(sid).nombre_sede}</span>`).join('');
  const filas = sedeIds.map((sid) => `<tr><td class="px-3 py-1.5"><span class="inline-block h-2.5 w-2.5 rounded-sm mr-1.5 align-middle" style="background:${colorDe[sid]}"></span>${sede(sid).nombre_sede}</td><td class="px-3 py-1.5 text-right font-medium">${nuevos.filter((j) => j.sede_id === sid).length}</td></tr>`).join('');
  return `
    <div class="rounded-xl bg-white ring-1 ring-slate-200 p-4">
      <div class="flex flex-wrap gap-3 mb-3">${leyenda}</div>
      <div class="overflow-x-auto"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="block">${bars}</svg></div>
    </div>
    <div class="mt-2 max-w-xs rounded-xl bg-white ring-1 ring-slate-200 overflow-hidden text-sm">
      <table class="w-full"><tbody class="divide-y divide-slate-100">
        ${filas}
        <tr class="bg-slate-50 font-semibold"><td class="px-3 py-1.5">Total general</td><td class="px-3 py-1.5 text-right">${nuevos.length}</td></tr>
      </tbody></table>
    </div>`;
}

// Gráfico circular (dona) por categoría. items = [{cat, monto}]
function donaPorCategoria(items, emptyMsg) {
  const totals = {};
  items.forEach((d) => { const cat = d.cat || 'Otros'; totals[cat] = (totals[cat] || 0) + d.monto; });
  const cats = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
  if (!cats.length) return `<div class="rounded-xl bg-white ring-1 ring-slate-200 p-6 text-center text-sm text-slate-400">${emptyMsg}</div>`;
  const total = cats.reduce((s, c) => s + totals[c], 0);
  // Color FIJO por rubro (el mismo en todas las donas: Ingresos y Por cobrar);
  // los rubros no catalogados toman un color estable derivado de su nombre
  const CAT_COLOR = { 'Mensualidades': '#d9232e', 'Inscripción a torneo': '#171e2e', 'Inscripción torneo': '#171e2e', 'Clase de prueba': '#f59e0b',
    'Clase individual': '#10b981', 'Uniforme': '#0ea5e9', 'Matrícula': '#8b5cf6', 'Otros': '#8b93a7' };
  const palette = ['#d9232e', '#171e2e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#8b93a7'];
  const colorDe = (c) => CAT_COLOR[c]
    || palette[[...String(c)].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 0) % palette.length];
  const cx = 90, cy = 90, r = 82, rInner = 50;
  const rad = (a) => ((a - 90) * Math.PI) / 180;
  let acc = 0;
  const slices = cats.map((c, i) => {
    const start = (acc / total) * 360; acc += totals[c];
    const end = (acc / total) * 360;
    const color = colorDe(c);
    if (cats.length === 1) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"><title>${c}: ${S0(totals[c])}</title></circle>`;
    const x1 = (cx + r * Math.cos(rad(start))).toFixed(2), y1 = (cy + r * Math.sin(rad(start))).toFixed(2);
    const x2 = (cx + r * Math.cos(rad(end))).toFixed(2), y2 = (cy + r * Math.sin(rad(end))).toFixed(2);
    const large = end - start > 180 ? 1 : 0;
    return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${color}"><title>${c}: ${S0(totals[c])}</title></path>`;
  }).join('');
  const donut = `<circle cx="${cx}" cy="${cy}" r="${rInner}" fill="white"/>
    <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="9" fill="#94a3b8">Total</text>
    <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="14" font-weight="700" fill="#334155">${S0(total)}</text>`;
  const legend = cats.map((c, i) => {
    const pctTot = Math.round((totals[c] / total) * 100);
    return `<div class="flex items-center justify-between gap-2 text-xs py-1">
      <span class="flex items-center gap-1.5 min-w-0"><span class="inline-block h-3 w-3 rounded-sm shrink-0" style="background:${colorDe(c)}"></span><span class="truncate text-slate-600">${c}</span></span>
      <span class="font-medium shrink-0">${S0(totals[c])} · ${pctTot}%</span>
    </div>`;
  }).join('');
  return `
    <div class="rounded-xl bg-white ring-1 ring-slate-200 p-4">
      <div class="flex flex-col sm:flex-row items-center gap-4">
        <svg viewBox="0 0 180 180" width="180" height="180" class="shrink-0">${slices}${donut}</svg>
        <div class="flex-1 w-full min-w-0">${legend}</div>
      </div>
    </div>`;
}

// ---------- Tarjetas compuestas ----------
function trackCard(t) {
  const x = statsTrack(t);
  const pct = Math.min(100, Math.round((x.insc.length / t.capacidad_maxima) * 100));
  const pctBE = Math.round((x.puntoEquilibrio / t.capacidad_maxima) * 100);
  const nombresCoach = coachesNombres(t);
  return `
    <div onclick="abrirTrack('${t.id}')" class="cursor-pointer rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300 hover:shadow-md transition">
      <div class="flex justify-between items-start">
        <div>
          <div class="font-semibold">${t.nombre_track}</div>
          <div class="text-xs text-slate-400">${sede(t.sede_id).nombre_sede} · ${t.linea_negocio}</div>
          <div class="text-xs ${nombresCoach.length ? 'text-slate-500' : 'text-slate-300'}">👤 ${nombresCoach.join(', ') || 'Sin profesor'}</div>
          <div class="text-xs ${t.dias_horario ? 'text-slate-500' : 'text-slate-300'}">🕐 ${t.dias_horario || 'Sin horario'}</div>
        </div>
        ${badge(x.etiqueta, x.color)}
      </div>
      <div class="mt-3 text-xs text-slate-500 flex justify-between">
        <span>${x.insc.length}/${t.capacidad_maxima} alumnos${
          x.nuevosMes ? ` · <span class="text-emerald-600 font-semibold">+${x.nuevosMes} nuevo(s)</span>` : ''}${
          x.bajasMes ? ` · <span class="text-rose-600 font-semibold">−${x.bajasMes} baja(s)</span>` : ''}</span>
        <span>equilibrio: ${x.puntoEquilibrio}</span>
      </div>
      <div class="relative mt-1 h-3 rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full bg-${x.color}-500" style="width:${pct}%"></div>
        <div class="absolute top-0 h-3 w-px bg-slate-700" style="left:${pctBE}%" title="Punto de equilibrio"></div>
      </div>
      <div class="mt-3 flex justify-between text-sm">
        <span class="text-slate-500">Utilidad</span>
        <span class="font-semibold text-${x.color}-600">${S(x.utilidad)}</span>
      </div>
      <div class="mt-1 flex justify-between text-xs">
        <span class="text-slate-400">CR promedio</span>
        <span class="font-medium text-slate-600">${x.insc.length ? S(x.crPromedio) : '—'}</span>
      </div>
      <div class="mt-1 flex justify-between text-xs">
        <span class="text-slate-400">Potencial adicional</span>
        <span class="font-medium ${x.potencial > 0 ? 'text-indigo-600' : 'text-slate-400'}">${x.potencial > 0 ? `+${S(x.potencial)} · ${x.cuposLibres} cupo(s)` : 'Aforo completo'}</span>
      </div>
    </div>`;
}

function cromoCard(j) {
  const a = j.atributos;
  // atributos actuales + 'defensa' legada si el alumno aún no tiene 'control'
  const barras = ATRIBUTOS.filter(([k]) => a[k] != null).map(([k, lbl]) => [lbl, a[k]]);
  if (a.control == null && a.defensa != null) barras.push(['Defensa', a.defensa]);
  if (!barras.length) barras.push(['Sin datos', 0]);
  const prom = Math.round(barras.reduce((s, b) => s + (+b[1] || 0), 0) / barras.length);
  return `
    <div class="rounded-2xl p-5 text-white shadow-lg" style="background:linear-gradient(135deg,${DB.academia.color_primario},#1e1b4b)">
      <div class="flex justify-between items-start">
        <div>
          <div class="text-3xl font-black leading-none">${prom}</div>
          <div class="text-xs opacity-80">${j.posicion_juego || ''}</div>
        </div>
        <div class="text-right">
          <div class="font-bold">${nom(j)}</div>
          <div class="text-xs opacity-80">#${j.numero_camiseta ?? '-'} · Cat. ${anio(j.fecha_nacimiento)}</div>
        </div>
      </div>
      <div class="mt-4 space-y-1.5">
        ${barras.map(([k, v]) => `
          <div class="flex items-center gap-2 text-xs">
            <span class="w-16 opacity-80">${k}</span>
            <div class="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div class="h-full bg-white" style="width:${v}%"></div>
            </div>
            <span class="w-6 text-right font-semibold">${v}</span>
          </div>`).join('')}
      </div>
    </div>`;
}

// ---------- Evaluación mensual del alumno (atributos + peso/talla + observaciones) ----------
// [clave, etiqueta, abreviatura] — 'defensa' quedó como dato legado (migrado a control)
const ATRIBUTOS = [['velocidad', 'Velocidad', 'VEL'], ['potencia', 'Potencia', 'POT'], ['agilidad', 'Agilidad', 'AGI'],
  ['tecnica', 'Técnica', 'TÉC'], ['pase', 'Pase', 'PAS'], ['control', 'Control', 'CON'], ['decisiones', 'Toma de decisiones', 'DEC']];
const evaluacionesDe = (jid) => (DB.evaluaciones || []).filter((e) => e.jugador_id === jid)
  .sort((a, b) => (a.periodo < b.periodo ? 1 : -1));   // más reciente primero
// Radar de 6 ejes: series = [{ attrs, color, fill, dash, label }]
function radarSVG(series, size = 260) {
  const N = ATRIBUTOS.length;
  const cx = size / 2, cy = size / 2, R = size / 2 - 34;
  const ang = (i) => (2 * Math.PI / N) * i - Math.PI / 2;
  const punto = (i, v) => { const a = ang(i); return `${(cx + (v / 100) * R * Math.cos(a)).toFixed(1)},${(cy + (v / 100) * R * Math.sin(a)).toFixed(1)}`; };
  const anillo = (f) => ATRIBUTOS.map((_, i) => punto(i, f * 100)).join(' ');
  const ejes = ATRIBUTOS.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${punto(i, 100).split(',')[0]}" y2="${punto(i, 100).split(',')[1]}" stroke="#e9e6e0" stroke-width="1"/>`).join('');
  const labels = ATRIBUTOS.map(([k, lbl, ab], i) => {
    const a = ang(i);
    const x = cx + (R + 20) * Math.cos(a), y = cy + (R + 20) * Math.sin(a);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="600" fill="#64748b">${ab}</text>`;
  }).join('');
  const polis = series.filter((s) => s && s.attrs).map((s) => {
    const pts = ATRIBUTOS.map(([k], i) => punto(i, Math.max(0, Math.min(100, +s.attrs[k] || 0)))).join(' ');
    return `<polygon points="${pts}" fill="${s.fill || 'none'}" stroke="${s.color}" stroke-width="2" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="w-full max-w-[300px] mx-auto">
    ${[0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${anillo(f)}" fill="none" stroke="#e9e6e0" stroke-width="1"/>`).join('')}
    ${ejes}${polis}${labels}</svg>`;
}
// Pestaña de la ficha: solo lanzadera (la evaluación se trabaja en pantalla completa)
function evaluacionHTML(jid) {
  const j = jugador(jid);
  const evs = evaluacionesDe(jid);
  return `
    ${j.atributos ? `<div class="mb-4">${cromoCard(j)}</div>` : ''}
    <button type="button" onclick="closeModal(); pantallaEvaluacion('${jid}')"
      class="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700">📊 Evaluar / ver progreso (pantalla completa)</button>
    <p class="mt-2 text-xs text-slate-400 text-center">${evs.length} evaluación(es) registradas${evs.length ? ' · última: ' + mesLabelDe(evs[0].periodo) : ''}</p>`;
}
window.renderFichaEvalua = (jid) => { if (el('nj_evalua')) el('nj_evalua').innerHTML = evaluacionHTML(jid); };
// Series del radar: la evaluación en edición (rojo) + hasta 3 meses anteriores
const RADAR_PREV_ESTILOS = [{ color: '#171e2e', dash: '5,4' }, { color: '#0ea5e9', dash: '2,3' }, { color: '#f59e0b', dash: '1,3' }];
function evRadarSeries(jid, periodo, attrsActuales) {
  const previas = evaluacionesDe(jid).filter((e) => e.periodo < periodo).slice(0, 3);
  const series = previas.map((e, i) => ({ attrs: e, ...RADAR_PREV_ESTILOS[i] })).reverse();   // la más antigua se dibuja primero
  series.push({ attrs: attrsActuales, color: '#d9232e', fill: 'rgba(217,35,46,0.18)' });
  return { series, previas };
}
const MES3 = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];
const mesCorto = (periodo) => MES3[(+periodo.slice(5, 7) || 1) - 1] + ' ' + periodo.slice(2, 4);
// Mini gráfica de línea para la evolución física (peso/talla)
function lineChartSVG(puntos, color, unidad) {
  if (!puntos.length) return '<p class="text-xs text-slate-400">Sin datos aún.</p>';
  const W = 300, H = 110, mL = 14, mR = 14, mT = 20, mB = 20;
  const vals = puntos.map((p) => p.v);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15; min -= pad; max += pad;
  const x = (i) => puntos.length === 1 ? W / 2 : mL + (W - mL - mR) * i / (puntos.length - 1);
  const y = (v) => mT + (H - mT - mB) * (1 - (v - min) / (max - min));
  const pts = puntos.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full">
    ${puntos.length > 1 ? `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2"/>` : ''}
    ${puntos.map((p, i) => `
      <circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.5" fill="${color}"/>
      <text x="${x(i).toFixed(1)}" y="${(y(p.v) - 8).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">${p.v}</text>
      <text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="8.5" fill="#94a3b8">${mesCorto(p.p)}</text>`).join('')}
  </svg>`;
}
// Pantalla completa de evaluación: sliders + radar en vivo.
// Cada mes es una evaluación independiente: al elegir un mes se cargan SUS
// valores (si existe) y se compara contra la evaluación ANTERIOR a ese mes.
let EVAL_SEL = null;   // { jid, periodo } del mes en edición (para el radar en vivo)
window.pantallaEvaluacion = (jid, periodoSel) => {
  const j = jugador(jid);
  if (!j) return;
  const evs = evaluacionesDe(jid);
  const periodo = periodoSel || HOY.slice(0, 7);
  EVAL_SEL = { jid, periodo };
  const actual = evs.find((e) => e.periodo === periodo) || null;   // evaluación de ESTE mes (si existe)
  const base = evs.find((e) => e.periodo < periodo) || null;       // la anterior a este mes = comparación
  const ini = (k) => (actual && actual[k] != null ? actual[k] : (base && base[k] != null ? base[k] : 50));
  const deltaTag = (v, prev) => {
    if (prev == null || v == null) return '';
    const d = v - prev;
    return d > 0 ? ` <span class="text-emerald-300">▲+${d}</span>` : d < 0 ? ` <span class="text-rose-300">▼${d}</span>` : '';
  };
  const dNum = (v, prev) => {
    if (prev == null || v == null) return '';
    const d = Math.round((v - prev) * 10) / 10;
    return d ? ` <span class="${d > 0 ? 'text-emerald-600' : 'text-rose-600'}">(${d > 0 ? '+' : ''}${d})</span>` : '';
  };
  const historial = evs.length ? evs.map((e, i) => {
    const prev = evs[i + 1] || null;
    return `<div class="rounded-lg bg-white ring-1 ring-slate-200 p-3">
      <div class="flex items-center justify-between">
        <b class="text-sm">${mesLabelDe(e.periodo)}</b>
        <span class="text-xs text-slate-400">${e.peso != null ? `⚖ ${e.peso} kg${dNum(e.peso, prev && prev.peso)}` : ''}${e.talla != null ? ` · 📏 ${e.talla} cm${dNum(e.talla, prev && prev.talla)}` : ''}</span>
      </div>
      <div class="mt-1.5 flex flex-wrap gap-1.5">
        ${ATRIBUTOS.map(([k, lbl, ab]) => e[k] == null ? '' : `<span class="rounded bg-ink-900 text-white px-1.5 py-0.5 text-[11px]" title="${lbl}">${ab} <b>${e[k]}</b>${deltaTag(e[k], prev && prev[k])}</span>`).join('')}
      </div>
      ${e.observaciones ? `<p class="mt-1.5 text-xs italic text-slate-500">📝 ${e.observaciones}</p>` : ''}
      ${e.objetivos ? `<p class="mt-1 text-xs text-indigo-700">🎯 <b>Objetivos:</b> ${e.objetivos}</p>` : ''}
    </div>`;
  }).join('') : '<p class="text-sm text-slate-400">Sin evaluaciones aún.</p>';
  el('content').innerHTML = `
    <button onclick="go('alumnos'); formEditarAlumno('${jid}'); njTab('evalua')" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver al alumno</button>
    <div class="mb-5 flex items-center gap-4">
      ${j.foto_url
        ? `<img src="${j.foto_url}" class="h-24 w-24 rounded-2xl object-cover ring-2 ring-slate-200 shadow-sm">`
        : `<span class="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-200 text-3xl font-bold text-slate-500">${((j.nombre[0] || '') + (j.apellido[0] || '')).toUpperCase()}</span>`}
      <div>
        <h2 class="font-display text-3xl md:text-4xl tracking-wide">${nom(j)}</h2>
        <p class="text-sm text-slate-400">📊 Evaluación · Categoría ${anio(j.fecha_nacimiento)} · ${sede(j.sede_id) ? sede(j.sede_id).nombre_sede : ''}</p>
      </div>
    </div>
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-4">
        ${(() => {
          const { series, previas } = evRadarSeries(jid, periodo, Object.fromEntries(ATRIBUTOS.map(([k]) => [k, ini(k)])));
          return `
        <div id="evLeyenda" class="mb-1 flex flex-wrap items-center justify-center gap-3 text-xs">
          <span class="flex items-center gap-1.5"><span class="inline-block h-2.5 w-4 rounded-sm" style="background:#d9232e"></span> ${mesLabelDe(periodo)}${actual ? ' (editando)' : ' (nueva)'}</span>
          ${previas.map((e, i) => `<span class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-4 border-t-2 border-dashed" style="border-color:${RADAR_PREV_ESTILOS[i].color}"></span> ${mesLabelDe(e.periodo)}</span>`).join('')}
        </div>
        <div id="evRadar">${radarSVG(series)}</div>`;
        })()}
        ${(() => {
          const asc = evs.slice().reverse();
          const pesos = asc.filter((e) => e.peso != null).slice(-6).map((e) => ({ p: e.periodo, v: e.peso }));
          const tallas = asc.filter((e) => e.talla != null).slice(-6).map((e) => ({ p: e.periodo, v: e.talla }));
          if (!pesos.length && !tallas.length) return '';
          return `
        <div class="mt-4 grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-3">
          <div><div class="mb-1 text-xs font-medium text-slate-500">⚖ Peso (kg)</div>${lineChartSVG(pesos, '#d9232e')}</div>
          <div><div class="mb-1 text-xs font-medium text-slate-500">📏 Talla (cm)</div>${lineChartSVG(tallas, '#171e2e')}</div>
        </div>`;
        })()}
      </div>
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-4 space-y-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <label class="text-xs text-slate-500 shrink-0">Mes de la evaluación</label>
          <input id="ev_mes" type="month" value="${periodo}" onchange="pantallaEvaluacion('${jid}', this.value)"
            class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
          ${actual ? '<span class="rounded bg-amber-50 ring-1 ring-amber-200 text-amber-700 px-2 py-1 text-[11px]">✏️ Editando la evaluación guardada de este mes</span>' : '<span class="rounded bg-emerald-50 ring-1 ring-emerald-200 text-emerald-700 px-2 py-1 text-[11px]">Nueva evaluación</span>'}
        </div>
        ${ATRIBUTOS.map(([k, lbl]) => `
          <label class="block">
            <div class="flex justify-between text-xs text-slate-500 mb-0.5">
              <span>${lbl}${base && base[k] != null ? ` <span class="text-slate-300">· antes ${base[k]}</span>` : ''}</span>
              <b id="evv_${k}" class="text-slate-700">${ini(k)}</b>
            </div>
            <input id="ev_${k}" type="range" min="0" max="100" value="${ini(k)}" class="w-full accent-indigo-600"
              oninput="document.getElementById('evv_${k}').textContent = this.value; evRadarLive('${jid}')">
          </label>`).join('')}
        <div class="grid grid-cols-2 gap-2">
          <label class="text-xs text-slate-500">Peso (kg)${base && base.peso != null ? ` <span class="text-slate-300">· antes ${base.peso}</span>` : ''}
            <input id="ev_peso" type="number" step="0.1" min="0" value="${actual && actual.peso != null ? actual.peso : (base && base.peso != null ? base.peso : '')}" class="w-full rounded border border-slate-300 px-2 py-1 text-sm text-right"></label>
          <label class="text-xs text-slate-500">Talla (cm)${base && base.talla != null ? ` <span class="text-slate-300">· antes ${base.talla}</span>` : ''}
            <input id="ev_talla" type="number" step="0.5" min="0" value="${actual && actual.talla != null ? actual.talla : (base && base.talla != null ? base.talla : '')}" class="w-full rounded border border-slate-300 px-2 py-1 text-sm text-right"></label>
        </div>
        <label class="block text-xs text-slate-500">Observaciones del entrenador
          <textarea id="ev_obs" rows="2" placeholder="Ej: mejoró el pase largo; trabajar pierna izquierda" class="w-full rounded border border-slate-300 px-2 py-1.5 text-sm">${actual && actual.observaciones ? String(actual.observaciones).replace(/</g, '&lt;') : ''}</textarea></label>
        <label class="block text-xs text-slate-500">🎯 Objetivos (para el siguiente periodo)
          <textarea id="ev_objetivos" rows="2" placeholder="Ej: subir velocidad a 60; dominar el perfil izquierdo" class="w-full rounded border border-slate-300 px-2 py-1.5 text-sm">${actual && actual.objetivos ? String(actual.objetivos).replace(/</g, '&lt;') : ''}</textarea></label>
        <div class="flex justify-end gap-2">
          ${actual ? `<button type="button" id="evEmailBtn" onclick="enviarEvaluacionEmail('${jid}', '${periodo}')" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">✉️ Enviar al tutor</button>` : ''}
          <button type="button" onclick="guardarEvaluacion('${jid}')" class="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700">Guardar evaluación</button>
        </div>
        <p class="text-[11px] text-slate-400">Una evaluación por mes; si el mes ya existe, se actualiza.${actual ? ' El envío al tutor manda lo GUARDADO: si cambiaste algo, guarda primero.' : ''}</p>
      </div>
    </div>
    <h3 class="mt-6 mb-2 text-sm font-semibold text-slate-600">Historial de evaluaciones (${evs.length}) <span class="font-normal text-xs text-slate-400">· el mes más reciente arriba</span></h3>
    <div class="max-w-3xl space-y-2">${historial}</div>`;
};
// Redibuja el radar con los sliders actuales (la evaluación en edición, en vivo)
window.evRadarLive = (jid) => {
  const periodo = (EVAL_SEL && EVAL_SEL.periodo) || val('ev_mes') || HOY.slice(0, 7);
  const attrs = Object.fromEntries(ATRIBUTOS.map(([k]) => [k, +val('ev_' + k) || 0]));
  if (el('evRadar')) el('evRadar').innerHTML = radarSVG(evRadarSeries(jid, periodo, attrs).series);
};
window.guardarEvaluacion = (jid) => {
  const periodo = val('ev_mes');
  if (!periodo) { toast('Elige el mes de la evaluación'); return; }
  const j = jugador(jid);
  const attrs = {};
  ATRIBUTOS.forEach(([k]) => { attrs[k] = Math.max(0, Math.min(100, parseInt(val('ev_' + k), 10) || 0)); });
  const peso = val('ev_peso') === '' ? null : num('ev_peso');
  const talla = val('ev_talla') === '' ? null : num('ev_talla');
  const obs = val('ev_obs').trim() || null;
  const objetivos = (el('ev_objetivos') && val('ev_objetivos').trim()) || null;
  let e = DB.evaluaciones.find((x) => x.jugador_id === jid && x.periodo === periodo);
  if (e) Object.assign(e, attrs, { peso, talla, observaciones: obs, objetivos });
  else DB.evaluaciones.push({ id: uid('ev'), jugador_id: jid, periodo, ...attrs, peso, talla, observaciones: obs, objetivos });
  // el cromo del alumno refleja SIEMPRE la evaluación más reciente (y se sincroniza a Competencias)
  const reciente = evaluacionesDe(jid)[0];
  if (reciente) {
    j.atributos = {};
    ATRIBUTOS.forEach(([k]) => { j.atributos[k] = reciente[k] ?? 0; });
  }
  toast(`📈 Evaluación de ${mesLabelDe(periodo)} guardada`);
  pantallaEvaluacion(jid, periodo);   // permanece en el mes guardado, ya como "editando"
};
// Convierte un SVG generado por la app a PNG (dataURL) vía canvas
async function svgAPng(svgStr, w, h, escala = 2) {
  const svg = svgStr.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const cv = document.createElement('canvas');
    cv.width = w * escala; cv.height = h * escala;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}
// Enviar el informe de la evaluación GUARDADA al email del tutor (edge function + Resend).
// Las gráficas (radar y evolución física) se rasterizan a PNG y se suben al bucket
// público para que el correo las muestre (Gmail no renderiza SVG).
window.enviarEvaluacionEmail = async (jid, periodo) => {
  if (!window.AcademiasDB || !AcademiasDB.on) { toast('El envío por email solo funciona en modo conectado'); return; }
  const j = jugador(jid);
  const t = tutor(j.tutor_id) || {};
  if (!t.email_tutor) { toast('⚠ El tutor no tiene email: regístralo en la ficha (sección Tutor) y vuelve a intentar'); return; }
  const ev = DB.evaluaciones.find((e) => e.jugador_id === jid && e.periodo === periodo);
  if (!ev) { toast('Guarda la evaluación antes de enviarla'); return; }
  if (!confirm(`¿Enviar el informe de ${mesLabelDe(periodo)} de ${nom(j)} a ${t.email_tutor}?`)) return;
  const btn = el('evEmailBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Preparando gráficas…'; }
  try {
    const aid = AcademiasDB.academiaId;
    const pref = `${aid}/informes/${jid}-${periodo}`;
    const extra = {};
    try {
      const { series, previas } = evRadarSeries(jid, periodo, ev);
      extra.radar_url = await subirMediaPublica(await svgAPng(radarSVG(series, 300), 300, 300), `${pref}-radar.png`);
      const colores = ['negro', 'celeste', 'ámbar'];
      extra.leyenda = `${mesLabelDe(periodo)} (rojo)` + previas.map((e, i) => ` · ${mesLabelDe(e.periodo)} (${colores[i]})`).join('');
      const asc = evaluacionesDe(jid).slice().reverse();
      const pesos = asc.filter((e) => e.peso != null).slice(-6).map((e) => ({ p: e.periodo, v: e.peso }));
      const tallas = asc.filter((e) => e.talla != null).slice(-6).map((e) => ({ p: e.periodo, v: e.talla }));
      if (pesos.length > 1) extra.peso_url = await subirMediaPublica(await svgAPng(lineChartSVG(pesos, '#d9232e'), 300, 110), `${pref}-peso.png`);
      if (tallas.length > 1) extra.talla_url = await subirMediaPublica(await svgAPng(lineChartSVG(tallas, '#171e2e'), 300, 110), `${pref}-talla.png`);
    } catch (gx) { console.warn('[informe] sin gráficas:', gx); }   // sin gráficas, el correo igual sale
    if (btn) btn.textContent = 'Enviando…';
    const { data, error } = await AcademiasDB.sb.functions.invoke('enviar-evaluacion', { body: { jugador_id: jid, periodo, ...extra } });
    if (error) throw new Error(error.message || 'La función enviar-evaluacion no está desplegada');
    if (data && data.error) throw new Error(data.error);
    toast(`✉️ Informe enviado a ${(data && data.enviado_a) || t.email_tutor}`);
  } catch (e) {
    toast('⚠ ' + (e.message || e));
  } finally {
    if (el('evEmailBtn')) { el('evEmailBtn').disabled = false; el('evEmailBtn').textContent = '✉️ Enviar al tutor'; }
  }
};

// =====================================================================
// DETALLE DE TRACK (alumnos del track)
// =====================================================================
window.abrirTrack = (id) => { TRACK_SEL = id; go('tracks'); };
window.cerrarTrack = () => { TRACK_SEL = null; go('tracks'); };

function renderTrackDetalle() {
  const t = track(TRACK_SEL);
  if (!t) { TRACK_SEL = null; SCREENS.tracks(); return; }
  const insc = DB.inscripciones.filter((i) => i.track_id === t.id && i.activo);
  const cats = [...new Set(DB.inscripciones.filter((i) => i.track_id === t.id)
    .map((i) => anio(jugador(i.jugador_id).fecha_nacimiento)))].sort();
  const st = statsTrack(t);
  const nombresCoach = coachesNombres(t);
  const costoProfes = costoEntrenadores(t);
  const utilCls = st.utilidad > 0 ? 'text-emerald-600' : st.utilidad < 0 ? 'text-rose-600' : 'text-slate-700';
  el('content').innerHTML = `
    <button onclick="cerrarTrack()" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver a tracks</button>
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-bold">${t.nombre_track}</h2>
          <span id="trkCount" class="text-sm text-emerald-600 font-medium">${insc.length}/${t.capacidad_maxima}</span>
          ${badge(st.etiqueta, st.color)}
          <button onclick="formEditarTrack('${t.id}')" class="text-xs text-indigo-600 hover:underline">✏️ Editar track</button>
        </div>
        <div class="text-xs text-slate-400">${t.dias_horario || ''} · ${sede(t.sede_id).nombre_sede}</div>
      </div>
      <button onclick="formAgregarAlumno('${t.id}')" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">+ Agregar alumno</button>
    </div>
    <div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      ${card(nombresCoach.length > 1 ? 'Entrenadores' : 'Profesor',
        nombresCoach.length ? `<span class="text-base leading-tight">${nombresCoach.join('<br>')}</span>` : '<span class="text-lg text-slate-400">Sin asignar</span>',
        nombresCoach.length ? `${nombresCoach.length} entrenador(es)` : 'asígnalo en Editar track')}
      ${card('Alumnos', `${insc.length} <span class="text-sm font-normal text-slate-400">/ ${t.capacidad_maxima}</span>`,
        `equilibrio: ${st.puntoEquilibrio} alumnos`
        + (st.nuevosMes ? ` · <span class="text-emerald-600 font-semibold">+${st.nuevosMes} nuevo(s)</span>` : '')
        + (st.bajasMes ? ` · <span class="text-rose-600 font-semibold">−${st.bajasMes} baja(s)</span>` : ''))}
      ${card('CR promedio', insc.length ? S(st.crPromedio) : '—', `mensualidad sugerida ${S(t.mensualidad_sugerida)}`)}
      ${card('Rentabilidad', `<span class="${utilCls}">${st.utilidad >= 0 ? '' : '−'}${S(Math.abs(st.utilidad))}</span>`, `ingresos ${S(st.ingresos)} − costos ${S(st.costoOperacion)}`)}
      ${card('Costo profesores', S(costoProfes), entrenadoresDe(t.id).length ? 'suma de entrenadores' : 'mensual')}
      ${card('Costo cancha', S(t.costo_mensual_cancha), 'mensual')}
    </div>
    ${(() => {
      // Evolución mensual del track: cierres guardados, con deltas vs mes anterior
      const cierres = DB.trackCierres.filter((c) => c.track_id === t.id)
        .sort((a, b) => (a.periodo < b.periodo ? 1 : -1));
      if (!cierres.length) return '';
      const delta = (v, prev, invertir) => {
        if (prev === undefined || prev === null) return '<span class="text-slate-300 text-xs">—</span>';
        const d = Math.round((v - prev) * 100) / 100;
        if (d === 0) return '<span class="text-slate-400 text-xs">=</span>';
        const bueno = invertir ? d < 0 : d > 0;
        return `<span class="text-xs font-medium ${bueno ? 'text-emerald-600' : 'text-rose-600'}">${d > 0 ? '▲ +' : '▼ '}${d}</span>`;
      };
      const rows = cierres.map((c, i) => {
        const prev = cierres[i + 1];   // mes anterior (orden desc)
        return [
          `<b>${mesLabelDe(c.periodo)}</b>`,
          `<span class="text-xs">${c.entrenadores || '—'}</span>`,
          `${c.alumnos}/${c.capacidad || '—'} ${delta(c.alumnos, prev && prev.alumnos)}`,
          `S/ ${Math.round(c.ingresos)}`,
          `<span class="${c.utilidad > 0 ? 'text-emerald-600' : c.utilidad < 0 ? 'text-rose-600' : ''}">S/ ${Math.round(c.utilidad)}</span> ${delta(Math.round(c.utilidad), prev && Math.round(prev.utilidad))}`,
          `S/ ${Math.round(c.cr_promedio)}`,
        ];
      });
      return `
      <h3 class="mb-2 text-sm font-semibold text-slate-600">📈 Evolución mensual (cierres)</h3>
      <div class="mb-4">${table(['Mes', 'Entrenadores', 'Alumnos · Δ', 'Ingresos', 'Utilidad · Δ', 'CR promedio'], rows)}</div>`;
    })()}
    <div class="mb-4 space-y-2">
      <input id="fltQ" oninput="renderTrackRows()" placeholder="Filtrar jugadores por nombre..."
        class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <select id="fltEstado" onchange="renderTrackRows()" class="rounded-lg border border-slate-300 px-2 py-2 bg-white text-sm text-slate-700">
          <option value="inscritos">Inscritos</option><option value="todos">Todos</option>
        </select>
        <select id="fltPago" onchange="renderTrackRows()" class="rounded-lg border border-slate-300 px-2 py-2 bg-white text-sm text-slate-700">
          <option value="">Pago: Todos</option><option value="pendiente">Pendiente</option><option value="aldia">Al día</option>
        </select>
        <select id="fltCat" onchange="renderTrackRows()" class="rounded-lg border border-slate-300 px-2 py-2 bg-white text-sm text-slate-700">
          <option value="">Categoría: Todas</option>${cats.map((c) => `<option value="${c}">Cat. ${c}</option>`).join('')}
        </select>
      </div>
    </div>
    <div id="trkDetalleRows"></div>`;
  renderTrackRows();
}

function renderTrackRows() {
  const t = track(TRACK_SEL);
  const estado = el('fltEstado') ? el('fltEstado').value : 'inscritos';
  const cat = el('fltCat') ? el('fltCat').value : '';
  const pago = el('fltPago') ? el('fltPago').value : '';
  const q = (el('fltQ') ? el('fltQ').value : '').toLowerCase();
  let insc = DB.inscripciones.filter((i) => i.track_id === t.id);
  if (estado === 'inscritos') insc = insc.filter((i) => i.activo);
  if (cat) insc = insc.filter((i) => String(anio(jugador(i.jugador_id).fecha_nacimiento)) === cat);
  if (q) insc = insc.filter((i) => nom(jugador(i.jugador_id)).toLowerCase().includes(q));
  // Mismas columnas y datos que "Por cobrar" (alDatosCobranza: deuda de TODOS
  // sus cargos, sin filtrar por sede)
  let rows = insc.map((i) => ({ i, d: alDatosCobranza(jugador(i.jugador_id)),
    precio: +(i.costo_mensual_personalizado ?? t.mensualidad_sugerida) || 0 }));
  if (pago === 'pendiente') rows = rows.filter((r) => r.d.total > 0);
  if (pago === 'aldia') rows = rows.filter((r) => r.d.total === 0);
  rows.sort((a, b) => (TRK_SORT.col === 'precio' ? a.precio - b.precio : alCmpDe(TRK_SORT.col)(a.d, b.d)) * TRK_SORT.dir);

  const th = thCobranza(TRK_SORT, 'trkOrdenar');
  el('trkDetalleRows').innerHTML = rows.length
    ? table([th('nombre', 'Alumno'), th('cat', 'Cat.'), th('tel', 'Cel. tutor'), th('precio', 'Mensualidad'), th('corte', 'Matriculado hasta'), th('vence', 'F. Vencimiento'), th('deuda', 'Deuda total'), th('detalle', 'Detalle de deuda'), ''],
        rows.map(({ i, d }) => {
          const j = d.j;
          const efect = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
          const beca = i.costo_mensual_personalizado != null && i.costo_mensual_personalizado !== t.mensualidad_sugerida;
          const asis = DB.asistencias.filter((a) => a.track_id === t.id && a.jugador_id === j.id && a.estado !== 'ausente').length;
          const sub = `<div class="text-[10px] text-slate-400">Inscrito ${fmtFecha(i.fecha_inscripcion)} · Asist. ${asis}/${t.clases_mensuales || 8} · Mens. ${beca ? `<span class="text-indigo-600 font-medium">${S(efect)}</span>` : S(efect)}${i.activo ? '' : ' · <span class="text-rose-500">removido</span>'}</div>`;
          const acciones = `<div class="flex flex-col gap-1 text-xs">
            ${d.total > 0 ? `<button onclick="formPagoAlumno('${j.id}')" class="rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-700">💳 Registrar pago</button>` : ''}
            ${i.activo ? `<button onclick="removerInscripcion('${i.id}')" class="text-rose-600 hover:underline">Remover</button>` : ''}
          </div>`;
          // "Matriculado hasta" de la fila = el corte de ESTA inscripción
          const celdas = celdasAlumnoCobranza({ ...d, corte: i.ultima_fecha_corte || '' }, { sub, acciones });
          // Columna Mensualidad (precio efectivo de ESTE track) tras Cel. tutor
          celdas.splice(3, 0, `<span class="whitespace-nowrap font-medium ${beca ? 'text-indigo-600' : ''}">${S(efect)}</span>${beca ? ` <span class="line-through text-slate-400 text-[10px]" title="Mensualidad sugerida del track">${S(t.mensualidad_sugerida)}</span>` : ''}`);
          return celdas;
        }))
    : '<p class="text-sm text-slate-400 p-4">No hay jugadores que coincidan con el filtro.</p>';
  if (el('trkCount')) {
    const activos = DB.inscripciones.filter((i) => i.track_id === t.id && i.activo).length;
    el('trkCount').textContent = `${activos}/${t.capacidad_maxima}`;
  }
}

window.removerInscripcion = (id) => {
  const i = DB.inscripciones.find((x) => x.id === id);
  if (i) { i.activo = false; i.baja_fecha = HOY; toast('Alumno removido del track'); renderTrackRows(); }
};
// ---------- Media en Supabase Storage ----------
// Fotos de alumnos y logos → bucket público 'academias-media' (URL pública en la fila).
// Vouchers de pago → bucket privado 'academias-vouchers': la fila guarda 'vstore:<ruta>'
// y al visualizar se resuelve una URL firmada. En modo demo todo queda como dataURL.
const esDataURL = (x) => typeof x === 'string' && x.startsWith('data:');
async function subirMediaPublica(dataUrl, ruta) {
  if (!window.AcademiasDB || !AcademiasDB.on) return dataUrl;
  const blob = await (await fetch(dataUrl)).blob();
  const { error } = await AcademiasDB.sb.storage.from('academias-media').upload(ruta, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
  if (error) throw error;
  return AcademiasDB.sb.storage.from('academias-media').getPublicUrl(ruta).data.publicUrl;
}
async function subirVoucher(dataUrl, ruta) {
  if (!window.AcademiasDB || !AcademiasDB.on) return dataUrl;
  const blob = await (await fetch(dataUrl)).blob();
  const { error } = await AcademiasDB.sb.storage.from('academias-vouchers').upload(ruta, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
  if (error) throw error;
  return 'vstore:' + ruta;
}
async function urlVoucher(v) {
  if (!v) return null;
  if (v.startsWith('vstore:')) {
    const { data, error } = await AcademiasDB.sb.storage.from('academias-vouchers').createSignedUrl(v.slice(7), 300);
    if (error) throw error;
    return data.signedUrl;
  }
  return esDataURL(v) ? v : VOUCHER_DEMO;
}
let NJ_FOTO = null;   // dataURL de la foto del nuevo jugador
const PAISES_TEL = [{ v: '+51', t: 'Perú (+51)' }, { v: '+56', t: 'Chile (+56)' }, { v: '+57', t: 'Colombia (+57)' },
  { v: '+593', t: 'Ecuador (+593)' }, { v: '+54', t: 'Argentina (+54)' }];

window.formAgregarAlumno = (tid) => {
  NJ_FOTO = null;
  const t = track(tid);
  openModal('Nuevo jugador', `
    <form onsubmit="guardarNuevoJugador(event,'${tid}')">
      <p class="mb-3 text-xs text-slate-500">Se inscribirá en el track <b>${t.nombre_track}</b>.
        <button type="button" onclick="formAgregarExistente('${tid}')" class="text-indigo-600 hover:underline">¿Alumno existente?</button></p>

      ${njFormBody(null)}
      ${submitBar('Crear jugador')}
    </form>`, 'xl');   // modal ancho para ver todo el formulario con comodidad
};

// Cuerpo reutilizable del formulario de jugador (nuevo o edición). j=null => nuevo.
// tracksJid: si se pasa, agrega como primera pestaña "Tracks" (mantenimiento).
function njFormBody(j, tracksJid) {
  const g = j || {};
  const showTracks = !!tracksJid;
  const act = showTracks ? 'cuenta' : 'personal';
  const hide = (id) => (id === act ? '' : 'hidden');
  const esc = (x) => (x == null ? '' : String(x)).replace(/"/g, '&quot;');
  const opts = (list, cur) => list.map((o) => `<option value="${o.v}" ${String(o.v) === String(cur ?? '') ? 'selected' : ''}>${o.t}</option>`).join('');
  const sel = (id, list, cur, attrs = '') => `<select id="${id}" ${attrs} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">${opts(list, cur)}</select>`;
  const ta = (id, v) => `<textarea id="${id}" rows="2" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">${esc(v)}</textarea>`;
  let pais = '+51', tel = g.telefono || '';
  const m = (g.telefono || '').match(/^(\+\d+)\s*(.*)$/);
  if (m) { pais = m[1]; tel = m[2]; }
  const fotoInner = NJ_FOTO ? `<img src="${NJ_FOTO}" class="h-16 w-16 rounded-lg object-cover">` : '⚽';
  return `
    <div class="mb-4 flex items-center gap-4">
      <div id="nj_fotoBox" class="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 text-2xl text-slate-300">${fotoInner}</div>
      <label class="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
        Agregar foto
        <input type="file" accept="image/png,image/jpeg" class="hidden" onchange="njFoto(this)">
        <div class="text-xs font-normal text-slate-400">Opcional · JPG, PNG</div>
      </label>
    </div>
    <div class="flex flex-wrap gap-1 border-b border-slate-200 mb-4 text-xs">
      ${['cuenta', 'addcargo', 'tracks', 'cnr', 'pagos', 'torneos', 'evalua'].filter(() => showTracks).map((id) => {
        const lbl = { cuenta: '💳 Cuenta', addcargo: '➕ Agregar cargo', tracks: '🎯 Tracks', cnr: '🏷️ CNR', pagos: '🧾 Historial de Pagos', torneos: '🏆 Torneos', evalua: '📈 Evaluación' }[id];
        return `<button type="button" id="njt_${id}" onclick="njTab('${id}')" class="px-2.5 py-2 -mb-px border-b-2 ${id === act ? 'border-indigo-600 text-indigo-600 font-medium' : 'border-transparent text-slate-500'}">${lbl}</button>`;
      }).join('')}
      <button type="button" id="njt_personal" onclick="njTab('personal')" class="px-2.5 py-2 -mb-px border-b-2 ${act === 'personal' ? 'border-indigo-600 text-indigo-600 font-medium' : 'border-transparent text-slate-500'}">👤 Personal</button>
      <button type="button" id="njt_deportiva" onclick="njTab('deportiva')" class="px-2.5 py-2 -mb-px border-b-2 border-transparent text-slate-500">📕 Deportiva</button>
      <button type="button" id="njt_academia" onclick="njTab('academia')" class="px-2.5 py-2 -mb-px border-b-2 border-transparent text-slate-500">🏫 Por academia</button>
    </div>
    ${showTracks ? `<div id="nj_cuenta" class="${hide('cuenta')}">${estadoCuentaHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_addcargo" class="${hide('addcargo')}">${addCargoHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_tracks" class="${hide('tracks')}">${fichaTracksHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_cnr" class="${hide('cnr')}">${cnrFormHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_pagos" class="${hide('pagos')}">${pagosDocsHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_torneos" class="${hide('torneos')}">${torneosAlumnoHTML(tracksJid)}</div>` : ''}
    ${showTracks ? `<div id="nj_evalua" class="${hide('evalua')}">${evaluacionHTML(tracksJid)}</div>` : ''}
    <div id="nj_personal" class="${hide('personal')}">
      <div class="grid grid-cols-2 gap-3">
        ${field('Nombre *', input('nj_nombre', `value="${esc(g.nombre)}"`))}
        ${field('Apellido *', input('nj_apellido', `value="${esc(g.apellido)}"`))}
      </div>
      ${field('Fecha de nacimiento *', input('nj_fnac', `type="date" value="${esc(g.fecha_nacimiento)}"`))}
      ${field('Sexo', sel('nj_sexo', [{ v: 'M', t: 'Masculino' }, { v: 'F', t: 'Femenino' }], g.sexo || 'M'))}
      <div class="grid grid-cols-3 gap-3">
        ${field('Tipo documento', sel('nj_tipodoc', [{ v: '', t: 'Sin especificar' }, { v: 'DNI', t: 'DNI' }, { v: 'CE', t: 'Carné de extranjería' }, { v: 'PAS', t: 'Pasaporte' }], g.tipo_documento))}
        ${field('N° documento', input('nj_numdoc', `value="${esc(g.num_documento)}" placeholder="Número"`))}
        ${field('País doc.', sel('nj_paisdoc', ['PE', 'AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'UY', 'VE'].map((x) => ({ v: x, t: x })), g.pais_documento || 'PE'))}
      </div>
      <p class="-mt-2 mb-3 text-xs text-slate-400">El documento del alumno es opcional aquí, pero <b>obligatorio para inscribirlo en torneos</b> (Liguify Competencias).</p>
      <div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
        <div class="mb-2 text-xs font-medium text-slate-500">Fotos del documento (almacenamiento privado)</div>
        ${g.id ? ['frente', 'reverso'].map((cara) => {
          const ruta = cara === 'frente' ? g.doc_scan_frente_url : g.doc_scan_reverso_url;
          return `<div class="mb-1.5 flex items-center gap-2 text-sm last:mb-0">
            <span class="w-14 text-xs capitalize text-slate-500">${cara}</span>
            <label class="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50">📷 Subir
              <input type="file" accept="image/*" class="hidden" onchange="njDocAlumno('${g.id}','${cara}',this)"></label>
            <span id="njdoc_${cara}" class="text-xs ${ruta ? 'text-emerald-600' : 'text-slate-400'}">${ruta ? '✔ cargado' : '— sin foto'}</span>
            ${ruta ? `<button type="button" onclick="njVerDoc('${esc(ruta)}')" class="text-xs text-slate-400 underline">Ver</button>` : ''}
          </div>`;
        }).join('') : '<p class="text-xs text-slate-400">💡 Guarda al alumno primero; luego sube las fotos desde su ficha.</p>'}
      </div>
      ${g.id ? `<div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
        <div class="mb-1.5 text-xs font-medium text-slate-500">🏆 Liguify Competencias</div>
        ${g.jugador_maestro_id
          ? `<div class="flex flex-wrap items-center gap-3 text-xs">
              <span class="font-medium text-emerald-600">✓ Vinculado al jugador de Competencias</span>
              <button type="button" onclick="verPerfilCompetencias('${g.id}')" class="text-indigo-600 hover:underline">Ver perfil del jugador ↗</button>
              <button type="button" onclick="sincronizarCompetencias('${g.id}')" class="text-slate-500 hover:underline">🔄 Sincronizar fotos</button>
              <button type="button" onclick="desvincularCompetencias('${g.id}')" class="text-rose-500 hover:underline">Desvincular</button>
            </div>`
          : `<div class="flex flex-wrap items-center gap-2 text-xs">
              <button type="button" onclick="vincularCompetencias('${g.id}')" class="rounded-lg bg-ink-900 px-2.5 py-1.5 font-medium text-white hover:opacity-90">🔗 Buscar y vincular por documento</button>
              <span class="text-slate-400">usa el N° de documento del alumno contra el padrón global (INTI CUP, etc.)</span>
            </div>`}
      </div>` : ''}
      <label class="mb-3 flex items-start justify-between gap-3 rounded-lg p-3 text-sm ring-1 ring-slate-200">
        <span><b>Consentimiento de imagen</b><br>
          <span class="text-xs text-slate-400">Autorizado por el tutor. En torneos la foto del alumno sale a color; sin consentimiento, en blanco y negro.</span></span>
        <input type="checkbox" id="nj_consent" ${g.consentimiento_imagen ? 'checked' : ''} class="mt-1 h-4 w-4 accent-indigo-600">
      </label>
      ${!g.tutor_id ? field('Celular del tutor', `<div class="flex gap-2">${sel('nj_paistel', PAISES_TEL, pais)}${input('nj_tel', `value="${esc(tel)}" placeholder="999 888 777"`)}</div>`) : ''}
      ${(() => {
        const t = g.tutor_id ? tutor(g.tutor_id) : null;
        if (!t) return '';
        return `<div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
          <div class="mb-2 text-xs font-medium text-slate-500">Tutor <span class="text-slate-400">(datos para boleta/factura — el documento del alumno, arriba, es otro dato)</span></div>
          <div class="grid grid-cols-2 gap-3">
            ${field('DNI del tutor', input('tut_dni', `value="${esc(t.dni_tutor)}" placeholder="DNI del padre/madre (8 dígitos)"`))}
            ${field('Nombre completo del tutor', input('tut_nombre', `value="${esc(t.nombres)}" placeholder="Como irá en la boleta"`))}
          </div>
          <div class="grid grid-cols-2 gap-3">
            ${field('Teléfono del tutor', input('tut_tel', `value="${esc(t.telefono_celular)}" placeholder="999 888 777"`))}
            ${field('Celular 2 (papá/mamá)', input('tut_tel2', `value="${esc(t.telefono_celular2)}" placeholder="opcional · los recordatorios van a ambos"`))}
          </div>
          ${field('Email del tutor', input('tut_email', `type="email" value="${esc(t.email_tutor)}" placeholder="correo@mail.com"`))}
          <div class="grid grid-cols-2 gap-3">
            ${field('RUC (solo si pide factura)', input('tut_ruc', `value="${esc(t.ruc)}" placeholder="20XXXXXXXXX"`))}
            ${field('Razón social', input('tut_razon', `value="${esc(t.razon_social)}" placeholder="Empresa S.A.C."`))}
          </div>
        </div>`;
      })()}
      ${showTracks ? field('Sede del alumno', `${sel('nj_sede', DB.sedes.filter((s) => s.activo !== false || s.id === g.sede_id).map((s) => ({ v: s.id, t: s.nombre_sede + (s.activo === false ? ' (inactiva)' : '') })), g.sede_id)}
        <p class="mt-1 text-xs text-slate-400">Cambiar la sede mueve al alumno (Alumnos y Por cobrar de esa sede); sus tracks actuales no se modifican.</p>`) : ''}
      ${!showTracks ? field('Fecha de inicio en el track', input('nj_iniciotrack', `type="date" value="${HOY}"`)) : ''}
    </div>
    <div id="nj_deportiva" class="hidden">
      ${field('Tipo de sangre', sel('nj_sangre', [{ v: '', t: '—' }, ...['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((x) => ({ v: x, t: x }))], g.tipo_sangre))}
      ${field('Notas médicas', ta('nj_notas', g.notas_medicas))}
      ${field('Lesiones', ta('nj_lesiones', g.historial_lesiones))}
      ${field('Alergias', ta('nj_alergias', g.alergias))}
      ${field('Otras actividades físicas', ta('nj_otras', g.otras_actividades))}
    </div>
    <div id="nj_academia" class="hidden">
      <p class="mb-3 text-xs text-slate-400">Estos valores pueden ser distintos en cada academia donde esté inscrito el jugador.</p>
      <div class="grid grid-cols-3 gap-3">
        ${field('N° camiseta', input('nj_num', `type="number" value="${esc(g.numero_camiseta)}" placeholder="10"`))}
        ${field('Nombre camiseta', input('nj_nomcam', `value="${esc(g.nombre_camiseta)}" placeholder="Nombre"`))}
        ${field('Posición', sel('nj_pos', [{ v: '', t: '—' }, ...['Arquero', 'Defensa', 'Mediocampista', 'Delantero'].map((x) => ({ v: x, t: x }))], g.posicion_juego))}
      </div>
    </div>`;
}

// Historial de torneos del alumno (pestaña 🏆 Torneos de la ficha)
function torneosAlumnoHTML(jid) {
  const parts = DB.torneoJugadores.filter((x) => x.jugador_id === jid)
    .map((x) => ({ x, t: DB.torneos.find((tt) => tt.id === x.torneo_id), c: DB.torneoCategorias.find((cc) => cc.id === x.categoria_id) }))
    .filter((p) => p.t)
    .sort((a, b) => ((a.t.fecha_inicio || '') < (b.t.fecha_inicio || '') ? 1 : -1));
  if (!parts.length) return '<p class="text-sm text-slate-400">Aún no participa en ningún torneo.</p>';
  return table(['Torneo', 'Categoría', 'Fecha', 'Inscripción', 'Estado'],
    parts.map(({ x, t, c }) => {
      const cargo = x.cargo_id ? DB.cargos.find((cc) => cc.id === x.cargo_id) : null;
      const estado = !x.cargo_id ? badge('CNR pendiente', 'amber')
        : cargo && cargo.estado === 'pagado' ? badge('Pagado', 'emerald')
        : cargo && cargo.estado === 'parcial' ? badge('Parcial', 'amber')
        : badge('Por pagar', 'indigo');
      return [`<b>${t.nombre}</b>`, c ? c.nombre : '—', fmtDMY(t.fecha_inicio), S(x.precio_inscripcion), estado];
    }));
}

// Contenido de la pestaña Tracks de la ficha (lista + agregar a nuevo track)
function fichaTracksHTML(jid) {
  const insc = DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo);
  const lista = insc.map((i) => {
    const t = track(i.track_id);
    const efect = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
    const beca = i.costo_mensual_personalizado != null && i.costo_mensual_personalizado !== t.mensualidad_sugerida;
    return `<div class="rounded-lg ring-1 ring-slate-200 px-3 py-2 text-sm">
      <div class="flex items-center justify-between">
        <div>
          <b>${t.nombre_track}</b>${t.activo === false ? ' <span class="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700" title="El track está inactivo: sin nuevas inscripciones ni CR masivos; sus CR pendientes se cobran normal">⏸ track inactivo</span>' : ''} <span class="text-xs text-slate-400">${t.dias_horario || ''} · ${sede(t.sede_id).nombre_sede}</span>
          <div class="text-xs text-slate-400">Inicio: ${i.fecha_inscripcion ? fmtDMY(i.fecha_inscripcion) : '—'} · Últ. corte: ${ROL === 'admin'
            ? `<input type="date" value="${i.ultima_fecha_corte || ''}" onblur="editarCorteAdmin('${i.id}','${jid}',this.value)"
                class="rounded border border-slate-300 px-1.5 py-0.5 text-xs bg-white" title="Solo Administrador: termina de digitar la fecha y sal del campo para aplicarla (el próximo CR se genera desde el día siguiente)">`
            : (i.ultima_fecha_corte ? fmtDMY(i.ultima_fecha_corte) : '— (sin CR generado)')}${
            ROL !== 'admin' && !DB.cargos.some((c) => c.inscripcion_id === i.id && c.tipo === 'CR') ? ` <button type="button" onclick="formFijarCorte('${i.id}','${jid}')" class="text-indigo-600 hover:underline" title="Migración: registra hasta qué fecha ya está pagado, sin generar CR">✏️ Fijar corte</button>` : ''}</div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-400">S/</span>
          <input type="number" step="0.01" value="${efect}" onchange="editarCostoTrack('${i.id}','${jid}',this.value)"
            class="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right ${beca ? 'text-indigo-600 font-medium' : ''}">
          ${beca ? `<span class="line-through text-slate-400 text-xs" title="Mensualidad sugerida">${S(t.mensualidad_sugerida)}</span>` : ''}
          <button type="button" onclick="mostrarFormCR('${i.id}','${jid}')" class="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700">+ CR</button>
          <button type="button" onclick="quitarInscripcion('${i.id}','${jid}')" class="text-rose-600 hover:underline text-xs">Quitar</button>
        </div>
      </div>
      <div class="mt-1.5 flex items-center gap-1.5">
        <span class="text-xs shrink-0" title="Observaciones">📝</span>
        <input value="${(i.observaciones || '').replace(/"/g, '&quot;')}" placeholder="Observaciones (ej. precio especial por…)"
          onchange="editarObsTrack('${i.id}','${jid}',this.value)"
          class="w-full rounded border border-slate-200 px-2 py-1 text-xs ${i.observaciones ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-slate-500'}">
      </div>
      ${FICHA_CR_INSC === i.id ? crFormPanelHTML(i, jid) : ''}
      ${FICHA_CORTE_INSC === i.id ? fijarCortePanelHTML(i, jid) : ''}
    </div>`;
  }).join('') || '<p class="text-xs text-slate-400">Sin tracks asignados. Agrégalo abajo.</p>';
  // Tracks anteriores (inscripciones inactivas): se conservan con su precio para
  // saber de dónde venía el alumno y poder restaurarlos al reactivarlo
  const j = jugador(jid);
  const inactivas = DB.inscripciones.filter((i) => i.jugador_id === jid && !i.activo);
  const inactivasHTML = inactivas.length ? `
    <div class="mt-3 rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3">
      <div class="text-xs font-medium text-slate-500 mb-1.5">Tracks anteriores (inactivos)</div>
      ${inactivas.map((i) => { const t = track(i.track_id);
        const precio = i.costo_mensual_personalizado ?? (t ? t.mensualidad_sugerida : null);
        return `<div class="flex items-center justify-between py-1 text-sm text-slate-500">
          <span>${t ? t.nombre_track : '(track eliminado)'} <span class="text-xs text-slate-400">· ${precio != null ? S(precio) : '—'}${i.baja_fecha ? ' · baja ' + fmtDMY(i.baja_fecha) : ''}</span></span>
          ${j && j.estado_alumno === 'activo' && t && t.activo !== false
            ? `<button type="button" onclick="restaurarInscripcion('${i.id}','${jid}')" class="text-xs text-indigo-600 hover:underline">↩ Restaurar</button>`
            : ''}
        </div>`; }).join('')}
      ${j && j.estado_alumno === 'baja' ? '<p class="text-[11px] text-slate-400 mt-1">Reactiva al alumno (botón al pie) para poder restaurar sus tracks.</p>' : ''}
    </div>` : '';
  const promoLink = insc.length && promocionesSede().length
    ? `<div class="mt-2"><button type="button" onclick="formPromo('${jid}')" class="text-xs text-indigo-600 hover:underline">🎁 Aplicar promoción (genera varios CR)</button></div>` : '';

  const yaIds = new Set(insc.map((i) => i.track_id));
  const disp = tracksSede().filter((t) => !yaIds.has(t.id));
  const addForm = !disp.length
    ? '<p class="mt-3 text-xs text-slate-400">El alumno ya está en todos los tracks de la sede.</p>'
    : !FICHA_ADD_TRACK
    ? `<div class="mt-3"><button type="button" onclick="FICHA_ADD_TRACK = true; renderFichaTracks('${jid}')" class="text-sm font-medium text-indigo-600 hover:underline">➕ Agregar a un nuevo track</button></div>`
    : `<div class="mt-3 rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3">
         <div class="mb-2 flex items-center justify-between">
           <span class="text-xs font-medium text-slate-500">Agregar a un nuevo track</span>
           <button type="button" onclick="FICHA_ADD_TRACK = false; renderFichaTracks('${jid}')" class="text-xs text-slate-400 hover:text-slate-600">✕ Cerrar</button>
         </div>
         <div class="flex gap-2 mb-2">
           <select id="nj_addtrack" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
             ${disp.map((t) => `<option value="${t.id}">${t.nombre_track} · ${S(t.mensualidad_sugerida)}</option>`).join('')}
           </select>
           <input id="nj_addcosto" type="number" step="0.01" placeholder="Costo (opc.)" class="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm">
         </div>
         <div class="flex items-center gap-2 mb-2">
           <label class="text-xs text-slate-500 shrink-0">Fecha de inicio</label>
           <input id="nj_addfecha" type="date" value="${HOY}" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
         </div>
         <div class="flex items-center gap-2">
           <input id="nj_addobs" placeholder="Observaciones (opcional, ej. precio especial por convenio)" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm">
           <button type="button" onclick="agregarInscripcion('${jid}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Agregar</button>
         </div>
       </div>`;
  return `<div class="space-y-2">${lista}</div>${inactivasHTML}${promoLink}${addForm}`;
}
window.renderFichaTracks = (jid) => { if (el('nj_tracks')) el('nj_tracks').innerHTML = fichaTracksHTML(jid); };
// Restaurar una inscripción inactiva: vuelve al track con su precio anterior,
// re-inscrito HOY y sin deuda retroactiva (corte en blanco: genera su CR desde
// la ficha o fíjale el corte).
window.restaurarInscripcion = (iid, jid) => {
  const i = DB.inscripciones.find((x) => x.id === iid); if (!i || i.activo) return;
  const t = track(i.track_id);
  if (DB.inscripciones.some((x) => x.jugador_id === jid && x.track_id === i.track_id && x.activo)) {
    toast('Ya tiene una inscripción activa en ese track'); return;
  }
  i.activo = true; i.baja_fecha = null;
  i.fecha_inscripcion = HOY;        // re-inscripción: cuenta como alta del mes
  i.ultima_fecha_corte = null;      // sin deuda retroactiva por los meses fuera
  toast(`↩ Restaurado en ${t ? t.nombre_track : 'el track'} · genera su CR o fija su corte`);
  renderFichaTracks(jid); renderCuenta(jid);
};
// Migración desde el sistema anterior: el alumno ya pagó fuera del sistema hasta una
// fecha. Se fija ultima_fecha_corte SIN generar CR ni deuda; el generador de CR por
// ciclo retoma desde el día siguiente. Solo disponible si la inscripción no tiene CR.
function fijarCortePanelHTML(i, jid) {
  const ciclos = ciclosPagoSede();
  const cicloDef = ciclos.find((c) => c.es_default) || ciclos[0];
  return `
    <div class="mt-2 rounded-lg bg-indigo-50 ring-1 ring-indigo-200 p-3 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-indigo-700">✏️ Fijar fecha de corte (migración)</span>
        <button type="button" onclick="FICHA_CORTE_INSC = null; renderFichaTracks('${jid}')" class="text-xs text-slate-400 hover:text-slate-600">✕ Cerrar</button>
      </div>
      <p class="text-[11px] text-slate-500">Registra hasta qué fecha el alumno ya está pagado (pagos del sistema anterior). <b>No genera CR ni deuda</b>; el siguiente CR del ciclo iniciará al día siguiente.</p>
      <div class="flex flex-wrap items-center gap-2">
        <label class="text-xs text-slate-500 shrink-0">Pagado hasta</label>
        <input id="fc_fecha" type="date" value="${i.ultima_fecha_corte || ''}" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
        ${ciclos.length ? `<label class="text-xs text-slate-500 shrink-0">Ciclo</label>
        <select id="fc_ciclo" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
          ${ciclos.map((c) => `<option value="${c.id}" ${(i.ciclo_dia === c.dia || (!i.ciclo_dia && cicloDef && c.id === cicloDef.id)) ? 'selected' : ''}>${nombreCiclo(c)}</option>`).join('')}
        </select>` : ''}
        <button type="button" onclick="fijarCorteInsc('${i.id}','${jid}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Fijar corte</button>
      </div>
    </div>`;
}
window.formFijarCorte = (iid, jid) => { FICHA_CORTE_INSC = iid; FICHA_CR_INSC = null; renderFichaTracks(jid); };
// Solo Administrador: corrige la última fecha de corte de un track aunque ya
// tenga CRs. No toca los CR existentes; solo mueve desde dónde arranca el próximo.
window.editarCorteAdmin = (iid, jid, f) => {
  const i = DB.inscripciones.find((x) => x.id === iid); if (!i) return;
  if (!f || f === i.ultima_fecha_corte) { renderFichaTracks(jid); return; }
  if (!confirm(`¿Cambiar la última fecha de corte a ${fmtDMY(f)}?\n\nEl próximo CR de este track se generará desde el ${fmtDMY(isoAddDays(f, 1))}. Los CR ya creados NO se modifican.`)) {
    renderFichaTracks(jid); return;
  }
  i.ultima_fecha_corte = f;
  toast('Fecha de corte actualizada · el próximo CR arranca el ' + fmtDMY(isoAddDays(f, 1)));
  renderFichaTracks(jid);
};
window.fijarCorteInsc = (iid, jid) => {
  const i = DB.inscripciones.find((x) => x.id === iid); if (!i) return;
  const f = val('fc_fecha');
  if (!f) { toast('Elige hasta qué fecha está pagado'); return; }
  i.ultima_fecha_corte = f;
  const ciclo = el('fc_ciclo') && DB.ciclosPago.find((c) => c.id === el('fc_ciclo').value);
  if (ciclo) i.ciclo_dia = ciclo.dia;   // sin ciclo, el proceso masivo no lo tomaría
  FICHA_CORTE_INSC = null;
  toast(`✓ Corte fijado al ${fmtDMY(f)} · el siguiente CR inicia el ${fmtDMY(isoAddDays(f, 1))}`);
  renderFichaTracks(jid);
};
window.quitarInscripcion = (iid, jid) => {
  const i = DB.inscripciones.find((x) => x.id === iid);
  if (i) { i.activo = false; i.baja_fecha = HOY; toast('Track quitado'); renderFichaTracks(jid); renderCuenta(jid); }
};
window.editarObsTrack = (iid, jid, valor) => {
  const i = DB.inscripciones.find((x) => x.id === iid);
  if (!i) return;
  i.observaciones = (valor || '').trim() || null;
  toast(i.observaciones ? 'Observación guardada' : 'Observación eliminada');
  renderFichaTracks(jid);
};
window.editarCostoTrack = (iid, jid, valor) => {
  const i = DB.inscripciones.find((x) => x.id === iid);
  if (!i) return;
  const t = track(i.track_id);
  const n = parseFloat(valor);
  // null => usa la mensualidad sugerida (sin beca)
  i.costo_mensual_personalizado = (isNaN(n) || n === t.mensualidad_sugerida) ? null : n;
  toast('Mensualidad del track actualizada'); renderFichaTracks(jid);
};
window.agregarInscripcion = (jid) => {
  const tid = val('nj_addtrack'); if (!tid) return;
  const t = track(tid); const j = jugador(jid);
  const costo = val('nj_addcosto') ? num('nj_addcosto') : null;
  const inicio = val('nj_addfecha') || HOY;   // fecha de inicio en el track (base del primer CR)
  const obs = ((el('nj_addobs') && val('nj_addobs')) || '').trim() || null;
  let insc = DB.inscripciones.find((x) => x.jugador_id === jid && x.track_id === tid);
  if (insc) {
    insc.activo = true; insc.costo_mensual_personalizado = costo;
    if (obs) insc.observaciones = obs;
    if (!insc.ultima_fecha_corte) insc.fecha_inscripcion = inicio;
  } else {
    insc = { id: uid('i'), jugador_id: jid, track_id: tid, costo_mensual_personalizado: costo, activo: true, fecha_inscripcion: inicio, ultima_fecha_corte: null, observaciones: obs };
    DB.inscripciones.push(insc);
  }
  FICHA_ADD_TRACK = false;   // al agregar, el panel se vuelve a plegar
  // Flujo guiado: el track recién agregado abre DE INMEDIATO su panel de CR
  // (con atajo a promociones) para que ningún alumno quede sin CR generado
  FICHA_CR_INSC = insc.id;
  toast(`Agregado a ${t.nombre_track} · ahora genera su CR o aplica una promoción`);
  renderFichaTracks(jid); renderCuenta(jid);
};

// Un cargo de S/ 0 no se cobra: el de beca queda Pagado de inmediato, y el mes
// gratis de una promoción se liquida recién cuando los meses CON monto de esa
// misma promoción ya están pagados (si un rechazo los revierte, el gratis
// vuelve a pendiente). Devuelve cuántos cargos cambiaron de estado.
function liquidarCargosGratis(jid) {
  let n = 0;
  DB.cargos.filter((c) => c.jugador_id === jid && !(c.monto > 0)).forEach((c) => {
    let liquidado;
    if (c.promo && c.gratis) {
      const conMonto = DB.cargos.filter((h) => h.jugador_id === jid && h.promo === c.promo
        && h.inscripcion_id === c.inscripcion_id && h.monto > 0);
      liquidado = conMonto.every((h) => h.estado === 'pagado');
    } else {
      liquidado = true;   // beca (monto 0 sin promo): nada que cobrar
    }
    const nuevo = liquidado ? 'pagado' : 'por_pagar';
    if (c.estado !== nuevo) { c.estado = nuevo; n++; }
  });
  return n;
}
window.liquidarGratisSede = () => {
  let n = 0;
  alumnosSede().forEach((j) => { n += liquidarCargosGratis(j.id); });
  toast(n ? `✓ ${n} CR de S/ 0 liquidados (beca / promo completada)` : 'No hay CR de S/ 0 por liquidar en esta sede');
  SCREENS.tesoreria();
};

// Estado de cuenta del alumno (CR = recurrentes, CNR = no recurrentes)
function estadoCuentaHTML(jid) {
  const j = jugador(jid);
  const cargos = DB.cargos.filter((c) => c.jugador_id === jid);
  const pagos = DB.pagos.filter((p) => p.jugador_id === jid);
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  // Cargos aún no pagados (incluye los de $0 por beca/promo, para que se paguen junto al resto)
  const mostrar = cargos.filter((c) => c.estado !== 'pagado').sort((a, b) => ((a.periodo || '') < (b.periodo || '') ? -1 : 1));
  const totCR = mostrar.filter((c) => c.tipo === 'CR').reduce((s, c) => s + saldoC(c), 0);
  const totCNR = mostrar.filter((c) => c.tipo === 'CNR').reduce((s, c) => s + saldoC(c), 0);
  const saldo = totCR + totCNR;
  const hayPagables = mostrar.length > 0;
  // Modificar CR (vencimiento y monto): solo coordinadores y administradores
  const puedeEditarCR = ROL === 'coordinador' || ROL === 'admin';
  const rows = mostrar.map((c) => {
    const vencido = c.fecha_vencimiento && c.fecha_vencimiento < HOY && saldoC(c) > 0;
    return [
      `${badge(c.tipo, c.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${descCargo(c)}${c.promo ? ` <span class="text-xs text-emerald-600">· Promo ${c.promo}</span>` : ''}${origenTag(c)}${puedeEditarCR ? ` <button type="button" onclick="editarCRForm('${c.id}','${jid}')" class="align-middle text-slate-300 hover:text-indigo-600" title="Modificar vencimiento y monto">✏️</button>` : ''}`,
      c.fecha_vencimiento
        ? `<span class="${vencido ? 'text-rose-600 font-medium' : 'text-slate-600'}">${fmtDMY(c.fecha_vencimiento)}</span>${vencido ? ' <span class="text-xs text-rose-500">(vencido)</span>' : ''}`
        : '—',
      saldoC(c) === 0
        ? `<span class="text-emerald-600 text-xs font-medium">${c.gratis ? 'Gratis' : 'Beca'}</span>`
        : `${S(saldoC(c))}${c.pagado_monto > 0 ? `<span class="block text-[11px] text-amber-600">parcial · pagado ${S(c.pagado_monto)} de ${S(c.monto)}</span>` : ''}`,
    ];
  });

  // Tracks del alumno con su fecha de corte: hasta cuándo está matriculado
  const inscAct = DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo);
  const tracksInfo = inscAct.map((i) => {
    const t = track(i.track_id); if (!t) return '';
    const corteVencido = i.ultima_fecha_corte && i.ultima_fecha_corte < HOY;
    return `<div class="flex items-center justify-between gap-2 py-1 text-xs">
      <span class="min-w-0 truncate text-slate-600">🎯 <b>${t.nombre_track}</b> <span class="text-slate-400">${t.dias_horario || ''}</span></span>
      <span class="shrink-0">${i.ultima_fecha_corte
        ? `matriculado hasta <b class="${corteVencido ? 'text-rose-600' : 'text-emerald-700'}">${fmtDMY(i.ultima_fecha_corte)}</b>`
        : '<span class="text-amber-600">sin CR generado</span>'}</span>
    </div>`;
  }).join('');
  return `
    <div class="mb-4 rounded-xl p-4 ${saldo > 0 ? 'bg-rose-50' : 'bg-emerald-50'}">
      <div class="text-xs text-slate-500">Saldo actual</div>
      <div class="text-2xl font-bold ${saldo > 0 ? 'text-rose-600' : 'text-emerald-600'}">
        ${saldo > 0 ? `Debe ${S(saldo)}` : saldo < 0 ? `ACTIVO · a favor ${S(-saldo)}` : 'ACTIVO'}</div>
      <div class="mt-1 text-xs text-slate-500">Pendiente CR: <b>${S(totCR)}</b> · Pendiente CNR: <b>${S(totCNR)}</b></div>
      ${tracksInfo ? `<div class="mt-2 border-t ${saldo > 0 ? 'border-rose-200' : 'border-emerald-200'} pt-1.5">${tracksInfo}</div>` : ''}
    </div>
    ${(() => {   // La tabla de deudas va INMEDIATAMENTE después del saldo, con
      // resumen de vencidos y fila de TOTAL (el botón Registrar pago vive en la
      // barra inferior de la ficha, junto a Cancelar/Guardar)
      if (!rows.length) return '<p class="text-sm text-slate-400 px-1">Sin cargos pendientes de pago. 🎉</p>';
      const venc = mostrar.filter((c) => c.fecha_vencimiento && c.fecha_vencimiento < HOY && saldoC(c) > 0);
      const sumVenc = venc.reduce((s, c) => s + saldoC(c), 0);
      const filas = [...rows, [`<b class="text-slate-600">TOTAL PENDIENTE</b>`, '', `<b class="text-rose-600">${S(saldo)}</b>`]];
      return `
      <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-sm font-semibold text-slate-600">Cargos pendientes (${mostrar.length})</h4>
        ${venc.length ? `<span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-600">⚠ ${venc.length} vencido(s) · ${S(sumVenc)}</span>` : '<span class="text-xs text-emerald-600">sin vencidos ✓</span>'}
      </div>
      ${table(['Concepto', 'Vence', 'Pendiente'], filas)}`;
    })()}
    ${(() => {
      const c = puedeEditarCR && CR_EDIT_ID ? mostrar.find((x) => x.id === CR_EDIT_ID) : null;
      if (!c) return '';
      return `
      <div class="mt-2 rounded-lg bg-amber-50 ring-1 ring-amber-200 p-3 space-y-2">
        <div class="text-xs font-medium text-amber-700">✏️ Modificar ${c.tipo} · ${descCargo(c)}</div>
        <div class="flex flex-wrap items-center gap-2">
          <label class="text-xs text-slate-500 shrink-0">Vence</label>
          <input id="crEd_venc" type="date" value="${c.fecha_vencimiento || ''}" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
          <label class="text-xs text-slate-500 shrink-0">Monto</label>
          <input id="crEd_monto" type="number" step="0.01" value="${c.monto}" class="w-24 rounded border border-slate-300 px-2 py-1.5 text-sm text-right bg-white">
        </div>
        <div class="flex items-center justify-end gap-2">
          ${c.tipo === 'CNR' ? `<button type="button" onclick="eliminarCargoCNR('${c.id}','${jid}')" class="mr-auto text-sm text-rose-600 hover:underline">Eliminar cargo</button>`
            : ROL === 'admin' ? `<button type="button" onclick="eliminarCargoCR('${c.id}','${jid}')" class="mr-auto text-sm text-rose-600 hover:underline">Eliminar cargo</button>` : ''}
          <button type="button" onclick="cancelarEdicionCR('${jid}')" class="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="button" onclick="guardarEdicionCR('${c.id}','${jid}')" class="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700">Guardar cambios</button>
        </div>
      </div>`;
    })()}
    <p class="mt-3 text-xs text-slate-400">Los cargos se agregan desde la pestaña <b>➕ Agregar cargo</b> (piloto), o desde <b>Tracks</b> (CR) y <b>CNR</b>.</p>`;
}

// Panel para agregar un CR de UNA inscripción (pestaña Tracks de la ficha)
function crFormPanelHTML(i, jid) {
  const ciclos = ciclosPagoSede();
  const cicloDef = ciclos.find((c) => c.es_default) || ciclos[0];
  if (!ciclos.length) return '<p class="mt-2 text-xs text-slate-400">No hay ciclos de pago. Créalos en Configuración → Ciclos de pago.</p>';
  const t = track(i.track_id);
  const monto = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
  const inicio = inicioCR(i);
  const fin = finCR(inicio);
  const venc = cicloDef && cicloDef.dia_venc ? fechaVencimiento(inicio, cicloDef.dia_venc) : '';
  return `
  <div class="mt-2 space-y-2 rounded-lg bg-indigo-50/70 ring-1 ring-indigo-200 p-3">
    <div class="text-xs font-medium text-indigo-700">Agregar CR · ${t.nombre_track} · ${S(monto)}</div>
    <input type="hidden" id="cr_track" value="${i.id}">
    <input type="hidden" id="cr_monto" value="${monto}">
    <div class="flex items-center gap-2">
      <select id="cr_ciclo" onchange="crAutoDatos()" title="Precalcula las fechas; luego puedes ajustarlas a mano" class="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
        ${ciclos.map((c) => `<option value="${c.id}" ${c === cicloDef ? 'selected' : ''}>${nombreCiclo(c)}${c.dia_venc ? ` · vence ${c.dia_venc}` : ''}</option>`).join('')}
      </select>
    </div>
    <div class="flex flex-wrap items-end gap-2">
      <label class="text-xs text-slate-500">Inicio<br><input id="cr_inicio" type="date" value="${inicio}" onchange="crAutoDatos()"
        class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white"></label>
      <label class="text-xs text-slate-500">Fin <span class="text-slate-400">(= corte del track)</span><br><input id="cr_fin" type="date" value="${fin}" onchange="crTexto()"
        class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white"></label>
      <label class="text-xs text-slate-500">Vence<br><input id="cr_venc" type="date" value="${venc || ''}" onchange="crTexto()"
        class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white"></label>
    </div>
    <div class="text-xs text-slate-500">→ <b id="cr_ciclotxt">Del ${fmtDMY(inicio)} al ${fmtDMY(fin)}${venc ? ` · vence ${fmtDMY(venc)}` : ''}</b> <span class="text-slate-400">· cambiar Inicio o ciclo recalcula Fin y Vence</span></div>
    <div class="flex gap-2">
      <input id="cr_desc" placeholder="Descripción (opc.)" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm">
      <button type="button" onclick="cancelarFormCR('${jid}')" class="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
      <button type="button" onclick="agregarCR('${jid}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Agregar</button>
    </div>
    ${promocionesSede().length ? `<div class="border-t border-indigo-100 pt-1.5 text-xs">
      <button type="button" onclick="formPromo('${jid}','${i.id}')" class="text-indigo-600 hover:underline">🎁 O aplicar una promoción activa (genera la secuencia de CRs: 3×2, 4×3…)</button>
    </div>` : ''}
  </div>`;
}
window.mostrarFormCR = (iid, jid) => { FICHA_CR_INSC = iid; renderFichaTracks(jid); };
window.cancelarFormCR = (jid) => { FICHA_CR_INSC = null; renderFichaTracks(jid); };

// Pestaña CNR de la ficha: agregar CNR + historial de CNRs del alumno
let CNR_FICHA_JID = null;   // alumno de la ficha abierta (su sede manda en el stock)
function cnrFormHTML(jid) {
  CNR_FICHA_JID = jid;
  const cnrCat = conceptosCNRSede();
  const cnrs = DB.cargos.filter((c) => c.jugador_id === jid && c.tipo === 'CNR');
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  // Colapsado por defecto: solo el enlace; al hacer clic aparece el formulario
  if (!FICHA_ADD_CNR) {
    return `
    <div class="mb-4"><button type="button" onclick="FICHA_ADD_CNR = true; renderFichaCNR('${jid}')" class="text-sm font-medium text-indigo-600 hover:underline">➕ Agregar cargo no recurrente (CNR)</button></div>
    <div class="text-xs font-medium text-slate-500 mb-2">CNRs del alumno (${cnrs.length})</div>
    ${cnrs.length ? table(['Concepto', 'Vence', 'Monto', 'Estado'],
      cnrs.map((c) => [descCargo(c), c.fecha_vencimiento ? fmtDMY(c.fecha_vencimiento) : '—', S(c.monto),
        c.estado === 'pagado' ? badge('Pagado', 'emerald') : saldoC(c) > 0 && c.fecha_vencimiento && c.fecha_vencimiento < HOY ? badge('Vencido', 'rose') : c.estado === 'parcial' ? badge('Parcial', 'amber') : badge('Por pagar', 'amber')]))
      : '<p class="text-sm text-slate-400">Sin CNRs registrados.</p>'}`;
  }
  return `
    <div class="space-y-2 rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 mb-4">
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-slate-500">Agregar cargo no recurrente (CNR)</span>
        <button type="button" onclick="FICHA_ADD_CNR = false; renderFichaCNR('${jid}')" class="text-xs text-slate-400 hover:text-slate-600">✕ Cerrar</button>
      </div>
      ${cnrCat.length ? `
        <div class="flex gap-2">
          <select id="cnr_concepto" onchange="cnrAutoPrecio('cnr_concepto','cnr_monto');cnrTallaBox()" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            ${cnrCat.map((c) => `<option value="${c.id}">${c.nombre}</option>`).join('')}
          </select>
          <input id="cnr_monto" type="number" step="0.01" value="${cnrCat[0].precio || ''}" placeholder="Monto" class="w-24 rounded border border-slate-300 px-2 py-1.5 text-sm text-right">
        </div>
        <div id="cnr_tallaBox" class="flex items-center gap-2 empty:hidden">${tallaSelectHTML(cnrCat[0].id, 'cnr_talla', (jugador(jid) && jugador(jid).sede_id) || SEDE_ACTUAL)}</div>
        <div class="flex items-center gap-2">
          <label class="text-xs text-slate-500 shrink-0">Vence</label>
          <input id="cnr_venc" type="date" value="${HOY}" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
        </div>
        <div class="flex gap-2">
          <input id="cnr_desc" placeholder="Descripción (opc.)" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm">
          <button type="button" onclick="agregarCNR('${jid}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Agregar</button>
        </div>` : '<p class="text-xs text-slate-400">No hay conceptos CNR. Créalos en Configuración → Conceptos CNR.</p>'}
    </div>
    <div class="text-xs font-medium text-slate-500 mb-2">CNRs del alumno (${cnrs.length})</div>
    ${cnrs.length ? table(['Concepto', 'Vence', 'Monto', 'Estado'],
      cnrs.map((c) => [descCargo(c), c.fecha_vencimiento ? fmtDMY(c.fecha_vencimiento) : '—', S(c.monto),
        c.estado === 'pagado' ? badge('Pagado', 'emerald') : saldoC(c) > 0 && c.fecha_vencimiento && c.fecha_vencimiento < HOY ? badge('Vencido', 'rose') : c.estado === 'parcial' ? badge('Parcial', 'amber') : badge('Por pagar', 'amber')]))
      : '<p class="text-sm text-slate-400">Sin CNRs registrados.</p>'}`;
}
window.renderFichaCNR = (jid) => { if (el('nj_cnr')) el('nj_cnr').innerHTML = cnrFormHTML(jid); };

// ---------- Pestaña piloto "Agregar cargo": estilo punto de venta ----------
// Botones grandes con todo precalculado (la carta) + comanda que no graba nada
// hasta Confirmar. La Mensualidad encadena periodos: cada toque agrega el
// siguiente ciclo, por lo que no se pueden crear CRs duplicados del mismo rango.
let ADDC_JID = null, ADDC_ITEMS = [];
// Inicio del próximo CR considerando también los que esperan en la comanda
function addcInicioDe(i) {
  const enCola = ADDC_ITEMS.filter((x) => x.kind === 'cr' && x.inscId === i.id).map((x) => x.fin).sort().pop();
  const base = enCola && (!i.ultima_fecha_corte || enCola > i.ultima_fecha_corte) ? enCola : i.ultima_fecha_corte;
  return base ? isoAddDays(base, 1) : (i.fecha_inscripcion || HOY);
}
function addCargoHTML(jid) {
  if (ADDC_JID !== jid) { ADDC_JID = jid; ADDC_ITEMS = []; }
  const j = jugador(jid); if (!j) return '';
  const sedeJ = j.sede_id || SEDE_ACTUAL;
  const ciclos = ciclosPagoSede();
  const cicloDef = ciclos.find((c) => c.es_default) || ciclos[0];
  const inscAct = DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo);
  const cnrCat = conceptosCNRSede();
  const esUnif = (c) => /uniforme/i.test(c.nombre);
  const unifs = cnrCat.filter(esUnif), otros = cnrCat.filter((c) => !esUnif(c));

  const cardsCR = inscAct.map((i) => {
    const t = track(i.track_id); if (!t) return '';
    const monto = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
    const inicio = addcInicioDe(i), fin = finCR(inicio);
    const venc = cicloDef && cicloDef.dia_venc ? fechaVencimiento(inicio, cicloDef.dia_venc) : fin;
    const choque = crSolapado(i.id, inicio, fin);
    if (choque) return `
      <div class="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
        <div class="text-sm font-semibold text-slate-400">📅 Mensualidad · ${t.nombre_track}</div>
        <div class="mt-0.5 text-xs text-slate-400">⚠ El periodo del ${fmtDMY(inicio)} al ${fmtDMY(fin)} ya tiene un CR</div>
      </div>`;
    const alDia = i.ultima_fecha_corte && i.ultima_fecha_corte >= HOY;
    return `
    <button type="button" onclick="addcMensualidad('${jid}','${i.id}')"
      class="w-full rounded-xl bg-indigo-50 p-3 text-left ring-2 ring-indigo-300 hover:bg-indigo-100 active:scale-[.99]">
      <div class="flex items-center justify-between gap-2">
        <span class="min-w-0 truncate text-sm font-semibold text-indigo-700">📅 Mensualidad · ${t.nombre_track}</span>
        <span class="shrink-0 text-lg font-bold text-indigo-700">${S(monto)}</span>
      </div>
      <div class="mt-0.5 text-xs text-indigo-600">Del ${fmtDMY(inicio)} al ${fmtDMY(fin)} · vence ${fmtDMY(venc)}</div>
      <div class="text-[11px] ${alDia ? 'text-emerald-600' : 'text-slate-400'}">${i.ultima_fecha_corte ? `matriculado hasta ${fmtDMY(i.ultima_fecha_corte)}` : 'sin CR previo · inicia en su fecha de inscripción'}</div>
    </button>`;
  }).join('');

  // Chips de talla para un concepto inventariable: muestran el stock REAL menos
  // lo que ya espera en la comanda; sin stock = tachado
  const chips = (cn, tono) => {
    const st = stockTallas(cn.id, sedeJ);
    const enCola = (tl) => ADDC_ITEMS.filter((x) => x.kind === 'cnr' && x.cnId === cn.id && x.talla === tl).length;
    const tallas = Object.keys(st).sort();   // todas: las sin stock salen tachadas
    if (!tallas.some((tl) => st[tl] > 0)) return '<div class="mt-1 text-xs text-rose-500">⚠ Sin stock en el almacén de la sede del alumno</div>';
    return `<div class="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span class="text-xs font-semibold text-${tono}-700">Elige la talla:</span>
      ${tallas.map((tl) => {
      const disp = st[tl] - enCola(tl);
      return disp > 0
        ? `<button type="button" onclick="addcCNR('${jid}','${cn.id}','${String(tl).replace(/'/g, '&#39;')}')" class="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-${tono}-700 ring-1 ring-${tono}-300 hover:bg-${tono}-100">Talla ${tl} <span class="text-${tono}-500">· ${disp} disp.</span></button>`
        : `<span class="rounded-lg px-2.5 py-1.5 text-xs text-slate-300 line-through ring-1 ring-slate-200" title="Sin stock">Talla ${tl}</span>`;
    }).join('')}</div>`;
  };
  const cardsUnif = unifs.map((cn) => `
    <div class="rounded-xl bg-emerald-50 p-3 ring-2 ring-emerald-300">
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm font-semibold text-emerald-700">👕 ${cn.nombre}</span>
        <span class="text-lg font-bold text-emerald-700">${S(+cn.precio || 0)}</span>
      </div>
      <div class="mt-0.5 text-[11px] text-emerald-600">${cn.maneja_stock ? 'Toca la talla para agregar · descuenta stock' : ''}</div>
      ${cn.maneja_stock ? chips(cn, 'emerald')
        : `<button type="button" onclick="addcCNR('${jid}','${cn.id}','')" class="mt-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-300 hover:bg-emerald-100">Agregar</button>`}
    </div>`).join('');
  const cardsOtros = otros.map((cn) => `
    <div class="rounded-xl bg-white p-2.5 ring-1 ring-slate-300 ${cn.maneja_stock ? '' : 'cursor-pointer hover:bg-slate-50'}"
      ${cn.maneja_stock ? '' : `onclick="addcCNR('${jid}','${cn.id}','')"`}>
      <div class="flex items-center justify-between gap-2 text-sm">
        <span class="min-w-0 truncate font-medium text-slate-700">${cn.nombre}</span>
        <span class="shrink-0 font-semibold text-slate-700">${S(+cn.precio || 0)}</span>
      </div>
      ${cn.maneja_stock ? chips(cn, 'slate') : ''}
    </div>`).join('');

  const total = ADDC_ITEMS.reduce((s, x) => s + (+x.monto || 0), 0);
  const comanda = `
    <div class="flex flex-col rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <div class="mb-1 text-sm font-semibold text-slate-600">🧾 Comanda (${ADDC_ITEMS.length})</div>
      ${ADDC_ITEMS.length ? ADDC_ITEMS.map((x, idx) => `
        <div class="border-b border-slate-200 py-1.5 text-sm">
          <div class="flex items-center justify-between gap-2">
            <span class="min-w-0 truncate">${x.kind === 'cr' ? '📅' : '🏷️'} ${x.nombre}</span>
            ${x.kind === 'cnr'
              ? `<input type="number" step="0.01" min="0" value="${x.monto}" oninput="addcMonto(${idx}, this.value)" class="w-20 shrink-0 rounded border border-slate-300 px-1.5 py-0.5 text-right text-sm">`
              : `<b class="shrink-0">${S(x.monto)}</b>`}
          </div>
          <div class="flex items-center justify-between gap-2 text-[11px] text-slate-400">
            <span class="flex min-w-0 items-center gap-1">${x.kind === 'cr' ? `Del ${fmtDMY(x.inicio)} al ${fmtDMY(x.fin)} · vence ${fmtDMY(x.venc)}`
              : x.manejaStock ? (() => {   // la talla elegida se ve y se puede cambiar aquí mismo
                  const st2 = stockTallas(x.cnId, sedeJ);
                  const ops = Object.keys(st2).filter((tl) => st2[tl] > 0 || tl === x.talla).sort();
                  return `<b class="text-slate-500">Talla</b><select onchange="addcTalla(${idx}, this.value)" class="rounded border border-slate-300 bg-white px-1 py-0.5 text-[11px]">
                    ${ops.map((tl) => `<option value="${String(tl).replace(/"/g, '&quot;')}" ${tl === x.talla ? 'selected' : ''}>${tl}</option>`).join('')}
                  </select><span>· stock</span>`;
                })() : 'cargo no recurrente'}</span>
            <button type="button" onclick="addcQuitar(${idx})" class="shrink-0 text-rose-500 hover:underline">quitar</button>
          </div>
        </div>`).join('')
        : '<p class="py-5 text-center text-xs text-slate-400">Toca un cargo para agregarlo.<br>Nada se graba hasta confirmar.</p>'}
      <div class="mt-auto pt-2">
        <div class="flex justify-between pb-2 text-sm font-semibold text-slate-700"><span>Total</span><span id="addc_total">${S(total)}</span></div>
        <button type="button" onclick="addcConfirmar('${jid}', false)" ${ADDC_ITEMS.length ? '' : 'disabled'}
          class="w-full rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">Confirmar cargos · <span id="addc_btnTotal">${S(total)}</span></button>
        <button type="button" onclick="addcConfirmar('${jid}', true)" ${ADDC_ITEMS.length ? '' : 'disabled'}
          class="mt-1.5 w-full rounded-lg px-3 py-2 text-sm font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50 disabled:opacity-40">Confirmar y registrar pago</button>
      </div>
    </div>`;

  return `
    <p class="mb-3 text-xs text-slate-400">🧪 Pestaña piloto · toca los botones para armar la comanda; los cargos se crean recién al <b>Confirmar</b>. Las fechas y montos de la mensualidad se calculan solos.</p>
    <div class="grid gap-3 md:grid-cols-[minmax(0,1fr)_240px]">
      <div class="space-y-3">
        ${cardsCR || '<p class="text-xs text-slate-400">Sin tracks activos: inscríbelo en un track para generar mensualidades.</p>'}
        ${cardsUnif}
        ${otros.length ? `<div class="text-xs font-medium text-slate-500">Otros cargos del catálogo</div>
        <div class="grid grid-cols-2 gap-2">${cardsOtros}</div>` : ''}
      </div>
      ${comanda}
    </div>`;
}
window.renderAddCargo = (jid) => { if (el('nj_addcargo')) el('nj_addcargo').innerHTML = addCargoHTML(jid); };
window.addcMensualidad = (jid, inscId) => {
  const i = DB.inscripciones.find((x) => x.id === inscId); if (!i) return;
  const t = track(i.track_id); if (!t) return;
  const ciclos = ciclosPagoSede(), cicloDef = ciclos.find((c) => c.es_default) || ciclos[0];
  const inicio = addcInicioDe(i), fin = finCR(inicio);
  if (crSolapado(i.id, inicio, fin)) { toast('⚠ Ese periodo ya tiene un CR'); renderAddCargo(jid); return; }
  ADDC_ITEMS.push({ kind: 'cr', inscId: i.id, nombre: t.nombre_track, inicio, fin,
    venc: cicloDef && cicloDef.dia_venc ? fechaVencimiento(inicio, cicloDef.dia_venc) : fin,
    cicloDia: cicloDef ? cicloDef.dia : null,
    monto: i.costo_mensual_personalizado ?? t.mensualidad_sugerida });
  renderAddCargo(jid);
};
window.addcCNR = (jid, cnId, talla) => {
  const cn = DB.conceptosCNR.find((c) => c.id === cnId); if (!cn) return;
  const j = jugador(jid), sedeJ = (j && j.sede_id) || SEDE_ACTUAL;
  if (cn.maneja_stock) {
    const enCola = ADDC_ITEMS.filter((x) => x.kind === 'cnr' && x.cnId === cnId && x.talla === talla).length;
    if (stockDe(cnId, talla, sedeJ) - enCola < 1) { toast(`⚠ Sin stock de talla ${talla}`); renderAddCargo(jid); return; }
  }
  ADDC_ITEMS.push({ kind: 'cnr', cnId, nombre: cn.nombre, talla: cn.maneja_stock ? talla : null,
    manejaStock: !!cn.maneja_stock, monto: +cn.precio || 0 });
  renderAddCargo(jid);
};
window.addcQuitar = (idx) => { ADDC_ITEMS.splice(idx, 1); renderAddCargo(ADDC_JID); };
// Cambiar la talla de una línea de la comanda (valida el stock de la nueva talla)
window.addcTalla = (idx, v) => {
  const x = ADDC_ITEMS[idx]; if (!x) return;
  const j = jugador(ADDC_JID), sedeJ = (j && j.sede_id) || SEDE_ACTUAL;
  const enCola = ADDC_ITEMS.filter((y, k) => k !== idx && y.kind === 'cnr' && y.cnId === x.cnId && y.talla === v).length;
  if (stockDe(x.cnId, v, sedeJ) - enCola < 1) { toast(`⚠ Sin stock de talla ${v}`); renderAddCargo(ADDC_JID); return; }
  x.talla = v;
  renderAddCargo(ADDC_JID);
};
// El monto se edita sin repintar (se perdería el foco): solo datos + totales
window.addcMonto = (idx, v) => {
  if (!ADDC_ITEMS[idx]) return;
  ADDC_ITEMS[idx].monto = parseFloat(v) || 0;
  const total = ADDC_ITEMS.reduce((s, x) => s + (+x.monto || 0), 0);
  ['addc_total', 'addc_btnTotal'].forEach((id2) => { if (el(id2)) el(id2).textContent = S(total); });
};
window.addcConfirmar = (jid, conPago) => {
  if (!ADDC_ITEMS.length) return;
  const j = jugador(jid); if (!j) return;
  const sedeJ = j.sede_id || SEDE_ACTUAL;
  // Validación previa de TODA la comanda: si algo falla, no se graba nada
  const porTalla = {};
  for (const x of ADDC_ITEMS) {
    if (+x.monto < 0) { toast('⚠ Hay un monto negativo en la comanda'); return; }
    if (x.kind === 'cnr' && x.manejaStock) {
      const k = x.cnId + '|' + x.talla; porTalla[k] = (porTalla[k] || 0) + 1;
      if (stockDe(x.cnId, x.talla, sedeJ) < porTalla[k]) { toast(`⚠ Sin stock suficiente de ${x.nombre} talla ${x.talla}`); renderAddCargo(jid); return; }
    }
    if (x.kind === 'cr' && crSolapado(x.inscId, x.inicio, x.fin)) { toast(`⚠ ${x.nombre}: el periodo del ${fmtDMY(x.inicio)} ya tiene CR`); renderAddCargo(jid); return; }
  }
  let n = 0, total = 0;
  ADDC_ITEMS.forEach((x) => {
    const monto = +x.monto || 0;
    if (x.kind === 'cr') {
      const i = DB.inscripciones.find((z) => z.id === x.inscId); if (!i) return;
      DB.cargos.push({ id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, inscripcion_id: i.id, tipo: 'CR', origen: 'manual',
        concepto: x.nombre, descripcion: `Del ${fmtDMY(x.inicio)} al ${fmtDMY(x.fin)}`,
        ciclo_inicio: x.inicio, ciclo_fin: x.fin, ciclo_dia: x.cicloDia, fecha_vencimiento: x.venc || null,
        periodo: x.inicio.slice(0, 7), monto, pagado_monto: 0, estado: monto > 0 ? 'por_pagar' : 'pagado' });
      if (!i.ultima_fecha_corte || x.fin > i.ultima_fecha_corte) i.ultima_fecha_corte = x.fin;
    } else {
      const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, tipo: 'CNR', concepto: x.nombre,
        descripcion: [x.talla ? `Talla ${x.talla}` : null, monto === 0 ? 'GRATIS' : null].filter(Boolean).join(' · '),
        periodo: HOY.slice(0, 7), fecha_vencimiento: HOY, monto, pagado_monto: 0,
        estado: monto > 0 ? 'por_pagar' : 'pagado' };   // gratis: nace pagado
      DB.cargos.push(cargo);
      if (x.manejaStock) DB.invMovimientos.push({ id: uid('im'), sede_id: sedeJ, concepto_cnr_id: x.cnId, talla: x.talla,
        tipo: 'salida', cantidad: 1, motivo: monto === 0 ? 'Obsequio a alumno (gratis)' : 'Asignación a alumno',
        jugador_id: jid, cargo_id: cargo.id, fecha: HOY });
    }
    n++; total += monto;
  });
  ADDC_ITEMS = [];
  toast(`✅ ${n} cargo(s) creados · ${S(total)}`);
  renderAddCargo(jid); renderCuenta(jid); renderFichaCNR(jid);
  if (typeof renderFichaTracks === 'function') renderFichaTracks(jid);
  if (conPago) formPagoAlumno(jid);
};
window.renderCuenta = (jid) => { if (el('nj_cuenta')) el('nj_cuenta').innerHTML = estadoCuentaHTML(jid); };
// ---------- Modificar CR (solo coordinador/admin): vencimiento y monto ----------
window.editarCRForm = (cid, jid) => { CR_EDIT_ID = cid; renderCuenta(jid); };
// Eliminar un CNR asignado por error (solo si no tiene ningún pago asociado)
window.eliminarCargoCNR = (cid, jid) => {
  const c = DB.cargos.find((x) => x.id === cid);
  if (!c || c.tipo !== 'CNR') return;
  // Los pagos RECHAZADOS no cuentan: ya devolvieron su monto al cargo
  const tienePagos = (c.pagado_monto || 0) > 0 || DB.pagos.some((p) => p.estado !== 'rechazado' && (p.detalle || []).some((d) => d.cargo_id === cid));
  if (tienePagos) { toast('No se puede eliminar: tiene pagos asociados'); return; }
  if (!confirm(`¿Eliminar el cargo "${descCargo(c)}" de ${S(c.monto)}? Esta acción no se puede deshacer.`)) return;
  // Soltar las referencias ANTES de borrar (FKs en BD: torneo_jugadores e
  // inv_movimientos apuntan al cargo y bloquearían el delete). El jugador del
  // torneo vuelve a "Pendiente" y su CNR se puede regenerar.
  DB.torneoJugadores.filter((x) => x.cargo_id === cid).forEach((x) => { x.cargo_id = null; });
  // Si el cargo generó salida de almacén, devuelve el stock (ingreso por devolución)
  const salida = DB.invMovimientos.find((m) => m.cargo_id === cid && m.tipo === 'salida');
  if (salida) {
    DB.invMovimientos.push({ id: uid('im'), sede_id: salida.sede_id, concepto_cnr_id: salida.concepto_cnr_id,
      talla: salida.talla, tipo: 'ingreso', cantidad: salida.cantidad,
      motivo: 'Devolución (cargo eliminado)', jugador_id: salida.jugador_id, fecha: HOY });
  }
  DB.invMovimientos.filter((m) => m.cargo_id === cid).forEach((m) => { m.cargo_id = null; });
  // Pagos RECHAZADOS que lo referenciaban: su detalle suelta el renglón (FK pago_cargo)
  DB.pagos.filter((p) => p.estado === 'rechazado' && (p.detalle || []).some((d) => d.cargo_id === cid))
    .forEach((p) => { p.detalle = p.detalle.filter((d) => d.cargo_id !== cid); });
  DB.cargos = DB.cargos.filter((x) => x.id !== cid);
  CR_EDIT_ID = null;
  toast(salida ? 'Cargo eliminado · stock devuelto al almacén' : 'Cargo eliminado');
  renderFichaCNR(jid);
  renderCuenta(jid);
};
// Eliminar un CR pendiente (solo Administrador, sin pagos asociados). Si era el
// último CR generado de su inscripción, la fecha de corte retrocede al día
// anterior al inicio de su ciclo, para que el proceso regenere ese periodo.
window.eliminarCargoCR = (cid, jid) => {
  if (ROL !== 'admin') { toast('Solo el Administrador puede eliminar CRs'); return; }
  const c = DB.cargos.find((x) => x.id === cid);
  if (!c || c.tipo !== 'CR') return;
  // Los pagos RECHAZADOS no cuentan: ya devolvieron su monto al cargo
  const tienePagos = (c.pagado_monto || 0) > 0 || DB.pagos.some((p) => p.estado !== 'rechazado' && (p.detalle || []).some((d) => d.cargo_id === cid));
  if (tienePagos) { toast('No se puede eliminar: tiene pagos asociados'); return; }
  const i = c.inscripcion_id ? DB.inscripciones.find((x) => x.id === c.inscripcion_id) : null;
  // "Último" solo si ningún OTRO CR de la misma inscripción cubre hasta esa
  // fecha (un CR duplicado del mismo periodo sostiene el corte: no retrocede)
  const esUltimo = i && c.ciclo_fin && i.ultima_fecha_corte === c.ciclo_fin
    && !DB.cargos.some((x) => x.id !== cid && x.tipo === 'CR' && x.inscripcion_id === c.inscripcion_id && (x.ciclo_fin || '') >= c.ciclo_fin);
  const msg = `¿Eliminar el CR "${descCargo(c)}" de ${S(c.monto)}? Esta acción no se puede deshacer.`
    + (esUltimo ? `\n\nLa fecha de corte del track volverá al ${fmtDMY(isoAddDays(c.ciclo_inicio, -1))} (el proceso podrá regenerar este periodo).`
                : (i ? '\n\n⚠ No es el último CR del track: la fecha de corte no cambia y el periodo eliminado quedará sin CR.' : ''));
  if (!confirm(msg)) return;
  // Pagos RECHAZADOS que lo referenciaban: su detalle suelta el renglón (la FK de
  // pago_cargo en la BD bloquearía el borrado y el cargo "reviviría" al recargar)
  DB.pagos.filter((p) => p.estado === 'rechazado' && (p.detalle || []).some((d) => d.cargo_id === cid))
    .forEach((p) => { p.detalle = p.detalle.filter((d) => d.cargo_id !== cid); });
  DB.cargos = DB.cargos.filter((x) => x.id !== cid);
  if (esUltimo) i.ultima_fecha_corte = c.ciclo_inicio ? isoAddDays(c.ciclo_inicio, -1) : null;
  liquidarCargosGratis(jid);   // si era parte de una promo, reevalúa su mes gratis
  CR_EDIT_ID = null;
  toast('CR eliminado' + (esUltimo ? ` · corte del track al ${fmtDMY(i.ultima_fecha_corte)}` : ''));
  renderCuenta(jid);
  renderFichaTracks(jid);
};
window.cancelarEdicionCR = (jid) => { CR_EDIT_ID = null; renderCuenta(jid); };
window.guardarEdicionCR = (cid, jid) => {
  const c = DB.cargos.find((x) => x.id === cid); if (!c) return;
  const monto = parseFloat(el('crEd_monto').value);
  const venc = el('crEd_venc').value || null;
  if (isNaN(monto) || monto < 0) { toast('Monto inválido'); return; }
  if ((c.pagado_monto || 0) > monto) { toast('El monto no puede ser menor a lo ya abonado (' + S(c.pagado_monto) + ')'); return; }
  c.monto = monto;
  c.fecha_vencimiento = venc;
  if (monto > 0) c.gratis = false;   // dejó de ser mes gratis si ahora tiene monto
  c.estado = (c.pagado_monto || 0) <= 0 ? 'por_pagar' : (c.pagado_monto >= monto && monto > 0 ? 'pagado' : 'parcial');
  liquidarCargosGratis(jid);   // editado a S/ 0 → beca: queda pagado
  CR_EDIT_ID = null;
  toast('CR actualizado ✓');
  renderCuenta(jid);
};
// CR manual: al cambiar track resetea la fecha de inicio sugerida; al cambiar
// fecha o ciclo recalcula el periodo (corte = inicio + 1 mes − 1 día).
// Cambiar Inicio o ciclo RECALCULA Fin y Vence como sugerencia; editar Fin o
// Vence a mano solo refresca el resumen (el valor manual se respeta al Agregar)
window.crAutoDatos = (resetInicio) => {
  const i = DB.inscripciones.find((x) => x.id === el('cr_track').value);
  if (!i) return;
  const t = track(i.track_id);
  el('cr_monto').value = (i.costo_mensual_personalizado ?? t.mensualidad_sugerida);
  if (resetInicio || !el('cr_inicio').value) el('cr_inicio').value = inicioCR(i);
  const inicio = el('cr_inicio').value;
  const ciclo = DB.ciclosPago.find((c) => c.id === el('cr_ciclo').value);
  el('cr_fin').value = finCR(inicio);
  el('cr_venc').value = (ciclo && ciclo.dia_venc) ? fechaVencimiento(inicio, ciclo.dia_venc) : '';
  crTexto();
};
window.crTexto = () => {
  const inicio = el('cr_inicio').value, fin = el('cr_fin').value, venc = el('cr_venc').value;
  el('cr_ciclotxt').textContent = `Del ${fmtDMY(inicio)} al ${fmtDMY(fin)}${venc ? ` · vence ${fmtDMY(venc)}` : ''}`;
};
window.agregarCR = (jid) => {
  const i = DB.inscripciones.find((x) => x.id === el('cr_track').value);
  if (!i) return;
  const t = track(i.track_id);
  const ciclo = DB.ciclosPago.find((c) => c.id === el('cr_ciclo').value);
  const inicio = el('cr_inicio').value, fin = el('cr_fin').value;
  if (!inicio || !fin) { toast('Completa las fechas de inicio y fin'); return; }
  if (fin < inicio) { toast('La fecha fin no puede ser anterior al inicio'); return; }
  const choque = crSolapado(i.id, inicio, fin);
  if (choque && !confirm(`⚠ Ya existe un CR que se superpone con ese periodo:\n"${descCargo(choque)}"\n\n¿Crear igual el CR del ${fmtDMY(inicio)} al ${fmtDMY(fin)}? (cobrarías dos veces el mismo rango)`)) return;
  const monto = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;   // fijo, no editable
  const nota = el('cr_desc').value.trim();
  const j = jugador(jid);
  const venc = el('cr_venc').value || null;   // editable; vacío = sin vencimiento
  const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, inscripcion_id: i.id, tipo: 'CR', origen: 'manual',
    concepto: t.nombre_track, descripcion: `Del ${fmtDMY(inicio)} al ${fmtDMY(fin)}${nota ? ' · ' + nota : ''}`,
    ciclo_inicio: inicio, ciclo_fin: fin, ciclo_dia: ciclo ? ciclo.dia : null, fecha_vencimiento: venc,
    periodo: inicio.slice(0, 7), monto, pagado_monto: 0,
    estado: monto > 0 ? 'por_pagar' : 'pagado' };   // beca (S/ 0): nace pagado
  DB.cargos.push(cargo);
  i.ultima_fecha_corte = fin;             // actualiza la última fecha de corte del CR
  i.ciclo_dia = ciclo ? ciclo.dia : null; // recuerda el ciclo elegido en la inscripción
  toast(`CR generado · ${t.nombre_track} (corte ${fmtDMY(fin)})`);
  FICHA_CR_INSC = null;
  renderFichaTracks(jid);
  renderCuenta(jid);
};

// ---------- Aplicar promoción (genera la secuencia de CR) ----------
window.formPromo = (jid, inscSel) => {
  const insc = DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo);
  const promos = promocionesSede();
  if (!insc.length || !promos.length) { toast('Faltan tracks o promociones activas'); return; }
  const j = jugador(jid);
  openModal(`Aplicar promoción · ${nom(j)}`, `
    <form onsubmit="guardarPromoAlumno(event,'${jid}')">
      <div class="grid grid-cols-2 gap-3">
        ${field('Track', select('promo_track', insc.map((i) => ({ v: i.id, t: track(i.track_id).nombre_track })), 'onchange="promoPreview()"'))}
        ${field('Promoción', select('promo_id', promos.map((p) => ({ v: p.id, t: `${p.nombre} · ${p.meses_pagados} pagados + ${p.meses_total - p.meses_pagados} gratis` })), 'onchange="promoPreview()"'))}
      </div>
      ${field('Fecha de matrícula (anclaje)', input('promo_ancla', `type="date" value="${HOY}" onchange="promoPreview()"`))}
      <div class="text-xs font-medium text-slate-500 mb-1">Periodos que se generarán</div>
      <div id="promoPreview" class="rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100 mb-3"></div>
      ${submitBar('Generar promoción')}
    </form>`);
  if (inscSel && el('promo_track')) el('promo_track').value = inscSel;   // track recién agregado preseleccionado
  promoPreview();
};
window.promoPreview = () => {
  const i = DB.inscripciones.find((x) => x.id === el('promo_track').value);
  const promo = DB.promociones.find((p) => p.id === el('promo_id').value);
  const ancla = val('promo_ancla');
  if (!i || !promo || !ancla) { el('promoPreview').innerHTML = ''; return; }
  const t = track(i.track_id);
  const precio = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
  const periodos = periodosPromo(ancla, promo);
  const sig = isoAddDays(periodos[periodos.length - 1].fin, 1);
  el('promoPreview').innerHTML = periodos.map((p, idx) => {
    const choque = crSolapado(i.id, p.inicio, p.fin);
    return `
    <div class="flex items-center justify-between px-3 py-2 text-sm ${choque ? 'bg-rose-50' : ''}">
      <span>${idx + 1}. Del ${fmtDMY(p.inicio)} al ${fmtDMY(p.fin)}${choque ? ' <span class="text-[10px] font-bold text-rose-600">⚠ YA CUBIERTO POR UN CR</span>' : ''}</span>
      <span class="font-medium ${p.gratis ? 'text-emerald-600' : ''}">${p.gratis ? 'Gratis' : S(precio)}</span>
    </div>`; }).join('') +
    `<div class="px-3 py-2 text-xs text-slate-500 bg-slate-50">Tras la promo, el siguiente CR sigue el ciclo general desde ${fmtDMY(sig)}.</div>`;
};
// ¿Algún CR del track ya cubre (total o parcialmente) el rango dado?
const crSolapado = (inscId, inicio, fin) => DB.cargos.find((c) => c.tipo === 'CR' && c.inscripcion_id === inscId
  && c.ciclo_inicio && c.ciclo_fin && c.ciclo_inicio <= fin && c.ciclo_fin >= inicio);
window.guardarPromoAlumno = (e, jid) => {
  e.preventDefault();
  const i = DB.inscripciones.find((x) => x.id === el('promo_track').value);
  const promo = DB.promociones.find((p) => p.id === el('promo_id').value);
  const ancla = val('promo_ancla');
  if (!i || !promo || !ancla) return;
  // CANDADO: una promoción no puede pisar periodos que ya tienen CR (evita
  // aplicar dos veces la misma promo o superponerla a mensualidades existentes)
  const choque = periodosPromo(ancla, promo).map((p) => crSolapado(i.id, p.inicio, p.fin)).find(Boolean);
  if (choque) {
    toast(`⚠ Ya existe un CR que cubre ese periodo: "${descCargo(choque)}". Ancla la promoción después del ${fmtDMY(i.ultima_fecha_corte || choque.ciclo_fin)}, o elimina primero el CR duplicado.`);
    return;
  }
  const t = track(i.track_id);
  const precio = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
  const j = jugador(jid);
  const cicloDef = ciclosPagoSede().find((c) => c.es_default) || ciclosPagoSede()[0];
  const diaVenc = cicloDef ? cicloDef.dia_venc : null;
  periodosPromo(ancla, promo).forEach((p) => {
    const monto = p.gratis ? 0 : precio;
    const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, inscripcion_id: i.id, tipo: 'CR', origen: 'promo',
      concepto: t.nombre_track, descripcion: `Del ${fmtDMY(p.inicio)} al ${fmtDMY(p.fin)}`,
      ciclo_inicio: p.inicio, ciclo_fin: p.fin, periodo: p.inicio.slice(0, 7),
      fecha_vencimiento: diaVenc ? fechaVencimiento(p.inicio, diaVenc) : null,
      promo: promo.nombre, gratis: !!p.gratis,
      monto, pagado_monto: 0, estado: 'por_pagar' };
    DB.cargos.push(cargo);
  });
  const periodos = periodosPromo(ancla, promo);
  i.ultima_fecha_corte = periodos[periodos.length - 1].fin;
  liquidarCargosGratis(jid);   // promo 100% beca: sus meses gratis quedan pagados ya
  toast(`Promoción ${promo.nombre} aplicada · ${periodos.length} CR generados`);
  // Volver a la FICHA del alumno (el modal de promo la había reemplazado):
  // pestaña Cuenta, donde se ven los CR recién generados
  formEditarAlumno(jid);
  njTab('cuenta');
};
// ---------- Generar CR por ciclo (masivo) + log de procesos ----------
// Elegibles: inscripciones activas del ciclo cuyo último corte sea IGUAL O ANTERIOR
// a la fecha indicada (los que vencen ese día también se renuevan). Nunca alumnos
// dados de baja.
function inscElegiblesCiclo(dia, corteIso, sedeId) {
  return DB.inscripciones.filter((i) => {
    const j = jugador(i.jugador_id);
    const t = track(i.track_id);
    // Track inactivo = ya no hay clases: el masivo no le genera nuevos CR
    // (los CR manuales desde la ficha siguen disponibles, p. ej. prorrateos)
    return i.activo && i.ciclo_dia === dia && j && j.sede_id === sedeId
      && j.estado_alumno !== 'baja'
      && t && t.activo !== false
      && i.ultima_fecha_corte && i.ultima_fecha_corte <= corteIso;
  });
}
// Meses que el proceso generará para una inscripción: ciclos MENSUALES encadenados
// desde su propio corte (corte+1 → +1 mes −1 día), uno por mes atrasado, hasta
// dejarla cubierta más allá de la fecha indicada. Así un atrasado de 3 meses
// recibe 3 CR de una mensualidad cada uno, no un solo CR de 3 meses.
function ciclosPorGenerar(i, corteIso) {
  const out = [];
  let corte = i.ultima_fecha_corte;
  while (corte && corte <= corteIso && out.length < 24) {
    const inicio = isoAddDays(corte, 1);
    const fin = isoAddDays(addMonths(inicio, 1), -1);
    out.push({ inicio, fin });
    corte = fin;
  }
  return out;
}
window.formGenerarCR = () => {
  const ciclos = ciclosPagoSede();
  if (!ciclos.length) { toast('No hay ciclos de pago'); return; }
  const cicloDef = ciclos.find((c) => c.es_default) || ciclos[0];
  openModal('Generar CR por ciclo', `
    <form onsubmit="guardarGenerarCR(event)">
      <p class="text-xs text-slate-500 mb-3">Genera las mensualidades del ciclo para los alumnos de <b>${sede(SEDE_ACTUAL).nombre_sede}</b> cuyo último corte sea <b>igual o anterior</b> a la fecha indicada: un CR mensual por cada mes pendiente, según el corte de cada alumno. No incluye alumnos dados de baja; los becados (S/ 0) se generan ya pagados.</p>
      ${field('Ciclo', select('gen_ciclo', ciclos.map((c) => ({ v: c.id, t: nombreCiclo(c) })), 'onchange="genCRAuto()"'))}
      <div class="grid grid-cols-2 gap-3">
        ${field('Fecha de corte (período)', input('gen_corte', 'type="date" onchange="genCRPreview()"'))}
        ${field('Fecha de vencimiento', input('gen_venc', 'type="date"'))}
      </div>
      <div id="genPreview" class="rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 text-sm mb-3"></div>
      ${submitBar('Generar CR')}
    </form>`);
  el('gen_ciclo').value = cicloDef.id;
  genCRAuto();
};
window.genCRAuto = () => {
  const ciclo = DB.ciclosPago.find((c) => c.id === el('gen_ciclo').value);
  if (!ciclo) return;
  // Sugerencia: el próximo corte del ciclo desde hoy (renueva el mes en curso)
  const corte = proximoCorte(HOY, ciclo.dia);
  el('gen_corte').value = corte;
  el('gen_venc').value = ciclo.dia_venc ? fechaVencimiento(corte, ciclo.dia_venc) : corte;
  genCRPreview();
};
window.genCRPreview = () => {
  const ciclo = DB.ciclosPago.find((c) => c.id === el('gen_ciclo').value);
  const corte = val('gen_corte');
  if (!ciclo || !corte) { el('genPreview').innerHTML = ''; return; }
  const eleg = inscElegiblesCiclo(ciclo.dia, corte, SEDE_ACTUAL);
  let nCR = 0, total = 0, becas = 0;
  eleg.forEach((i) => {
    const n = ciclosPorGenerar(i, corte).length;
    const monto = i.costo_mensual_personalizado ?? track(i.track_id).mensualidad_sugerida;
    nCR += n; total += n * monto;
    if (!(monto > 0)) becas += n;
  });
  el('genPreview').innerHTML = eleg.length
    ? `<b>${nCR}</b> CR a generar para <b>${eleg.length}</b> alumno(s)/track · total <b>${S(total)}</b>
       ${becas ? `<div class="text-xs text-emerald-600 mt-0.5">${becas} CR de beca (S/ 0) se generarán ya pagados</div>` : ''}
       <div class="text-xs text-slate-400 mt-1">Un CR mensual por cada mes pendiente, según el corte de cada alumno · cubiertos hasta después del ${fmtDMY(corte)}</div>`
    : '<span class="text-slate-400">No hay inscripciones elegibles para este ciclo/corte.</span>';
};
window.guardarGenerarCR = (e) => {
  e.preventDefault();
  const ciclo = DB.ciclosPago.find((c) => c.id === el('gen_ciclo').value);
  const corte = val('gen_corte'), venc = val('gen_venc');
  if (!ciclo || !corte || !venc) { toast('Completa ciclo, corte y vencimiento'); return; }
  const eleg = inscElegiblesCiclo(ciclo.dia, corte, SEDE_ACTUAL);
  if (!eleg.length) { toast('No hay inscripciones elegibles'); return; }
  const procId = uid('proc');
  const cargoIds = []; let total = 0;
  eleg.forEach((i) => {
    const t = track(i.track_id), j = jugador(i.jugador_id);
    const monto = i.costo_mensual_personalizado ?? t.mensualidad_sugerida;
    ciclosPorGenerar(i, corte).forEach((p) => {
      const id = uid('c');
      DB.cargos.push({ id, tutor_id: j.tutor_id, jugador_id: j.id, inscripcion_id: i.id, tipo: 'CR', origen: 'proceso', proceso_id: procId,
        concepto: t.nombre_track, descripcion: `Del ${fmtDMY(p.inicio)} al ${fmtDMY(p.fin)}`,
        ciclo_inicio: p.inicio, ciclo_fin: p.fin, ciclo_dia: ciclo.dia,
        // Vencimiento por mes según el día del ciclo; el del formulario es el respaldo
        fecha_vencimiento: ciclo.dia_venc ? fechaVencimiento(p.inicio, ciclo.dia_venc) : venc,
        periodo: p.inicio.slice(0, 7), monto, pagado_monto: 0,
        estado: monto > 0 ? 'por_pagar' : 'pagado' });   // beca (S/ 0): nace pagado
      i.ultima_fecha_corte = p.fin;
      cargoIds.push(id); total += monto;
    });
  });
  DB.procesosCR.push({ id: procId, fecha: HOY, ciclo_dia: ciclo.dia, corte, vencimiento: venc, sede_id: SEDE_ACTUAL, cargo_ids: cargoIds, total });
  closeModal(); toast(`${cargoIds.length} CR generados · ${S(total)}`); go('tesoreria');
};
window.verProcesoCR = (id) => {
  const p = DB.procesosCR.find((x) => x.id === id); if (!p) return;
  openModal('Detalle del proceso de facturación', `
    <p class="text-xs text-slate-500 mb-3">Ciclo al ${p.ciclo_dia} · corte ${fmtDMY(p.corte)} · vence ${fmtDMY(p.vencimiento)} · generado ${fmtDMY(p.fecha)}</p>
    ${table(['Alumno', 'Track', 'Periodo', 'Monto'], p.cargo_ids.map((cid) => {
      const c = DB.cargos.find((x) => x.id === cid);
      if (!c) return ['—', '—', '—', '—'];
      const j = jugador(c.jugador_id);
      return [j ? nom(j) : '—', c.concepto, c.descripcion, S(c.monto)];
    }))}
    <div class="mt-2 text-right text-sm">Total: <b>${S(p.total)}</b> · ${p.cargo_ids.length} CR</div>`);
};

window.agregarCNR = (jid) => {
  const j = jugador(jid);
  const cn = DB.conceptosCNR.find((c) => c.id === el('cnr_concepto').value);
  const monto = parseFloat(el('cnr_monto').value) || 0;
  if (monto < 0) { toast('El monto no puede ser negativo'); return; }
  // Monto 0 = CNR GRATIS (obsequio/beca): nace pagado, descuenta stock y queda
  // visible en el historial — se pide confirmación para evitar ceros por error
  if (monto === 0 && !confirm(`¿Registrar "${cn ? cn.nombre : 'el cargo'}" como GRATIS (S/ 0)?\n\nNo genera deuda: nace pagado${cn && cn.maneja_stock ? ' y descuenta stock del almacén' : ''}. Quedará en el historial como obsequio.`)) return;
  // Inventariable: exige talla con stock disponible y registra la salida
  let talla = null;
  // Stock y salida SIEMPRE del almacén de la sede del ALUMNO (la ficha puede
  // abrirse desde la bandeja con el selector en otra sede)
  const sedeJ = (j && j.sede_id) || SEDE_ACTUAL;
  if (cn && cn.maneja_stock) {
    if (!el('cnr_talla')) { toast(`⚠ Sin stock de ${cn.nombre} en el almacén de la sede del alumno`); return; }
    talla = el('cnr_talla').value;
    if (stockDe(cn.id, talla, sedeJ) < 1) { toast(`⚠ Sin stock de talla ${talla}`); cnrTallaBox(); return; }
  }
  const desc = el('cnr_desc').value.trim();
  const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, tipo: 'CNR', concepto: cn ? cn.nombre : 'Cargo',
    descripcion: [talla ? `Talla ${talla}` : null, desc, monto === 0 ? 'GRATIS' : null].filter(Boolean).join(' · '),
    periodo: HOY.slice(0, 7), fecha_vencimiento: (el('cnr_venc') && el('cnr_venc').value) || HOY,
    monto, pagado_monto: 0, estado: monto > 0 ? 'por_pagar' : 'pagado' };   // gratis: nace pagado
  DB.cargos.push(cargo);
  if (talla !== null) {
    DB.invMovimientos.push({ id: uid('im'), sede_id: sedeJ, concepto_cnr_id: cn.id, talla,
      tipo: 'salida', cantidad: 1, motivo: monto === 0 ? 'Obsequio a alumno (gratis)' : 'Asignación a alumno', jugador_id: jid, cargo_id: cargo.id, fecha: HOY });
    toast(`${monto === 0 ? '🎁 Obsequio registrado' : 'Cargo agregado'} · salida de almacén: ${cn.nombre} talla ${talla} (quedan ${stockDe(cn.id, talla, sedeJ)})`);
  } else {
    toast(monto === 0 ? '🎁 CNR gratis registrado (sin deuda)' : 'Cargo CNR agregado');
  }
  FICHA_ADD_CNR = false;   // al agregar, el panel se vuelve a plegar
  renderFichaCNR(jid);
  renderCuenta(jid);
};
// Registrar pago: selecciona CR/CNR pendientes, medio, N° operación y voucher
window.formPagoAlumno = (jid, voucherPreset) => {
  PAGO_VOUCHER = voucherPreset || null;   // voucher llegado por WhatsApp, ya adjunto
  const j = jugador(jid);
  const pend = DB.cargos.filter((c) => c.jugador_id === jid && c.estado !== 'pagado')
    .sort((a, b) => ((a.periodo || '') < (b.periodo || '') ? -1 : 1));
  if (!pend.length) { toast('No hay cargos pendientes de pago'); return; }
  const medios = mediosPagoSede();
  const formHTML = `
    <form onsubmit="guardarPagoAlumno(event,'${jid}')">
      <p class="text-xs text-slate-500 mb-2">Marca los cargos a pagar. Puedes editar el monto para un <b>pago parcial</b>; el resto queda pendiente en el cargo.</p>
      <div class="rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100 mb-3 max-h-52 overflow-y-auto">
        ${pend.map((c) => { const pendM = c.monto - (c.pagado_monto || 0); return `<label class="flex items-center gap-2.5 px-3 py-3 text-sm cursor-pointer active:bg-slate-50">
          <input type="checkbox" class="pgChk h-5 w-5 accent-indigo-600 shrink-0" value="${c.id}" data-monto="${Math.max(0, pendM)}" checked onchange="pagoChk(this)">
          ${badge(c.tipo, c.tipo === 'CNR' ? 'fuchsia' : 'indigo')}
          <span class="flex-1 min-w-0">${descCargo(c)}${c.pagado_monto > 0 ? `<span class="block text-[11px] text-amber-600">parcial: pagado ${S(c.pagado_monto)} de ${S(c.monto)}</span>` : ''}</span>
          ${pendM > 0 ? `<span class="text-xs text-slate-400 shrink-0">S/</span>
          <input type="number" id="pgm_${c.id}" step="0.01" min="0.01" max="${pendM}" value="${pendM}"
            oninput="pagoTotal()" onclick="event.preventDefault()"
            class="w-24 shrink-0 rounded border border-slate-300 px-2 py-1 text-sm text-right font-medium">`
          : `<span class="shrink-0 text-xs font-medium text-emerald-600" title="No se cobra: queda Pagado al completarse la promoción">${c.gratis ? 'Gratis' : 'Beca'} · S/ 0</span>`}
        </label>`; }).join('')}
      </div>
      <div class="mb-3 flex items-center justify-between px-1">
        <span class="text-sm text-slate-500">Total a pagar</span>
        <span id="pgTotal" class="text-xl font-bold text-slate-800">S/ 0.00</span>
      </div>
      <div class="grid grid-cols-2 gap-3">
        ${field('Medio de pago', select('pg_medio', medios.map((m) => ({ v: m.id, t: m.nombre })), 'onchange="pgVoucher()"'))}
        ${field('N° de operación', input('pg_op', 'placeholder="Ej: 000123456"'))}
      </div>
      ${field('Fecha de pago', input('pg_fecha', `type="date" required value="${HOY}" max="${HOY}"`) +
        '<p class="-mt-2 mb-3 text-[11px] text-slate-400">Cámbiala solo para <b>regularizar</b> un pago de días anteriores; la fecha de registro en el sistema se guarda aparte.</p>')}
      ${field('Comentarios', `<textarea id="pg_coment" rows="2" placeholder="Observación opcional (ej. pagó mitad en efectivo y mitad por Yape, voucher impreso…)" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>`)}
      <div id="pgVoucherBox">${voucherPreset
        ? `<div class="mb-3 rounded-lg bg-emerald-50 ring-1 ring-emerald-200 px-3 py-2 text-xs text-emerald-700">✓ Voucher adjuntado desde WhatsApp · <button type="button" onclick="zoomImg(PAGO_VOUCHER,'Voucher de WhatsApp')" class="underline">ver</button></div>`
        : field('Voucher del pago', input('pg_voucher', 'type="file" accept="image/*" onchange="pgVoucherFile(this)"'))}</div>
      ${(() => {
        // Datos de facturación del tutor a la vista: se corrigen aquí mismo y se
        // guardan con el pago (boleta usa el DNI; factura exige RUC + razón social)
        const t = DB.tutores.find((x) => x.id === j.tutor_id) || {};
        const v = (x) => (x == null ? '' : String(x)).replace(/"/g, '&quot;');
        return `
        <div class="mb-3 rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3">
          <div class="text-xs font-semibold text-slate-600 mb-1.5">🧾 Datos de facturación (tutor) <span class="font-normal text-slate-400">· se actualizan al registrar el pago</span></div>
          <div class="grid grid-cols-2 gap-2">
            <input id="pgt_nombre" value="${v(t.nombres)}" placeholder="Nombre del papá/mamá" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            <input id="pgt_dni" value="${v(t.dni_tutor)}" placeholder="DNI (8 dígitos · boleta)" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            <input id="pgt_ruc" value="${v(t.ruc)}" placeholder="RUC (si pide factura)" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            <input id="pgt_razon" value="${v(t.razon_social)}" placeholder="Razón social" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            <input id="pgt_tel" value="${v(t.telefono_celular)}" placeholder="Celular del tutor" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
            <input id="pgt_email" type="email" value="${v(t.email_tutor)}" placeholder="Email del tutor" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
          </div>
          ${!t.dni_tutor ? '<p class="mt-1 text-[11px] text-amber-600">Sin DNI la boleta saldrá a "cliente varios".</p>' : ''}
        </div>`;
      })()}
      ${submitBar('Registrar pago')}
    </form>`;
  // Con voucher de WhatsApp: modal ancho con la imagen COMPLETA al lado del
  // formulario, para copiar el N° de operación y la fecha mirando el voucher
  openModal(`Registrar pago · ${nom(j)}`, voucherPreset ? `
    <div class="grid gap-4 md:grid-cols-2">
      <div class="self-start rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200">
        <div class="mb-1 px-1 text-xs font-medium text-emerald-700">✓ Voucher recibido por WhatsApp <span class="font-normal text-slate-400">· clic para ampliar</span></div>
        <img src="${voucherPreset}" onclick="zoomImg(PAGO_VOUCHER,'Voucher de WhatsApp')"
          class="max-h-[70vh] w-full cursor-zoom-in rounded-lg bg-white object-contain ring-1 ring-slate-200">
      </div>
      <div>${formHTML}</div>
    </div>` : formHTML, voucherPreset ? 'xl' : undefined);
  pagoTotal();
  pgVoucher();
};
window.pagoChk = (chk) => {
  const inp = el('pgm_' + chk.value);
  if (inp) { inp.disabled = !chk.checked; inp.classList.toggle('opacity-40', !chk.checked); }
  pagoTotal();
};
window.pagoTotal = () => {
  let t = 0;
  document.querySelectorAll('.pgChk:checked').forEach((c) => {
    const inp = el('pgm_' + c.value);
    t += Math.min(parseFloat(inp && inp.value) || 0, parseFloat(c.dataset.monto) || 0);
  });
  if (el('pgTotal')) el('pgTotal').textContent = S(t);
};
// Voucher obligatorio salvo efectivo
window.pgVoucher = () => {
  const m = DB.mediosPago.find((x) => x.id === val('pg_medio'));
  const efectivo = m && m.nombre.toLowerCase() === 'efectivo';
  // Con voucher ya adjunto (p. ej. llegado por WhatsApp) el bloque se muestra siempre
  if (el('pgVoucherBox')) el('pgVoucherBox').style.display = (efectivo && !PAGO_VOUCHER) ? 'none' : '';
};
window.pgVoucherFile = (inp) => {
  const f = inp.files && inp.files[0];
  if (!f) { PAGO_VOUCHER = null; return; }
  const r = new FileReader();
  r.onload = () => { PAGO_VOUCHER = r.result; };
  r.readAsDataURL(f);
};
// Confirmación final del registro de pago: éxito claro o error con reintento
function pgModalExito(jid, total) {
  el('modalTitle').textContent = 'Pago registrado';
  el('modalBody').innerHTML = `
    <div class="text-center py-6">
      <div class="mb-2 text-4xl">✅</div>
      <p class="text-lg font-semibold">Pago registrado y guardado</p>
      <p class="mt-1 text-3xl font-black text-emerald-600">${S(total)}</p>
      <p class="mt-1 text-xs text-slate-400">Queda pendiente de aprobación en Tesorería.</p>
      <button onclick="closeModal(); formEditarAlumno('${jid}'); njTab('pagos');"
        class="mt-4 rounded-lg bg-emerald-600 px-8 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">Aceptar</button>
    </div>`;
}
function pgModalError(jid, total) {
  el('modalTitle').textContent = '⚠ Atención';
  el('modalBody').innerHTML = `
    <div class="text-center py-6">
      <div class="mb-2 text-4xl">⚠️</div>
      <p class="text-lg font-semibold text-rose-600">El pago AÚN NO se guardó en el servidor</p>
      <p class="mx-auto mt-2 max-w-sm text-sm text-slate-600">El pago de <b>${S(total)}</b> quedó registrado en esta sesión.
        <b>No cierres la aplicación</b>: se reintenta automáticamente cada pocos segundos, o presiona Reintentar.</p>
      <button onclick="pgReintentar('${jid}', ${+total})"
        class="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">🔄 Reintentar ahora</button>
    </div>`;
}
window.pgReintentar = async (jid, total) => {
  el('modalBody').innerHTML = `
    <div class="text-center py-10">
      <div class="inline-block h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
      <div class="mt-3 text-sm font-semibold text-slate-700">Reintentando guardado…</div>
    </div>`;
  const ok = await syncAhora();
  if (ok) pgModalExito(jid, total);
  else pgModalError(jid, total);
};

// Sincronización INMEDIATA y esperada: para operaciones de dinero no se deja
// el guardado al ciclo de 2.5s (si la pestaña se cierra a mitad del tick, los
// cargos pueden subir sin su pago — el origen de los descuadres históricos).
async function syncAhora() {
  if (!(window.AcademiasDB && AcademiasDB.on)) return true;
  for (let i = 0; i < 20 && AcademiasDB.sync.busy; i++) await new Promise((r) => setTimeout(r, 150));
  try { await AcademiasDB.sync.tick(); } catch (e) { console.error('[syncAhora]', e); }
  return AcademiasDB.sync.status !== 'error';
}
window.guardarPagoAlumno = async (e, jid) => {
  e.preventDefault();
  const sel = [...document.querySelectorAll('.pgChk:checked')].map((c) => c.value);
  if (!sel.length) { toast('Selecciona al menos un cargo'); return; }
  const medio = DB.mediosPago.find((m) => m.id === val('pg_medio'));
  const efectivo = medio && medio.nombre.toLowerCase() === 'efectivo';
  if (!efectivo && !PAGO_VOUCHER) { toast('Sube el voucher del pago'); return; }
  const j = jugador(jid);
  // Monto por cargo: editable (pago parcial); tope = lo pendiente del cargo.
  // Los cargos de S/ 0 (gratis de promo / beca) no se cobran: se omiten del
  // documento y se liquidan solos cuando la promoción queda cubierta.
  let invalido = null;
  const detalle = [];
  sel.forEach((cid) => {
    const c = DB.cargos.find((x) => x.id === cid);
    const pendM = c.monto - (c.pagado_monto || 0);
    if (!(pendM > 0)) return;
    const m = parseFloat(el('pgm_' + cid) && el('pgm_' + cid).value);
    if (!(m > 0)) invalido = `Ingresa un monto mayor a 0 en "${descCargo(c)}"`;
    else if (m > pendM + 0.001) invalido = `El monto de "${descCargo(c)}" supera lo pendiente (${S(pendM)})`;
    detalle.push({ cargo_id: cid, concepto: descCargo(c), cat: c.tipo === 'CR' ? 'Mensualidades' : (c.concepto || 'Otros'), tipo: c.tipo, monto: Math.round(m * 100) / 100 });
  });
  if (invalido) { toast('⚠ ' + invalido); return; }
  if (!detalle.length) {
    liquidarCargosGratis(jid);
    toast('Los cargos gratis/beca no se cobran: quedan Pagados al completarse la promoción');
    renderCuenta(jid); return;
  }
  // Datos de facturación del tutor corregidos en el mismo formulario
  const tut = DB.tutores.find((x) => x.id === j.tutor_id);
  if (tut && el('pgt_nombre')) {
    tut.nombres = val('pgt_nombre').trim() || null;
    tut.dni_tutor = val('pgt_dni').trim() || null;
    tut.ruc = val('pgt_ruc').trim() || null;
    tut.razon_social = val('pgt_razon').trim() || null;
    tut.telefono_celular = val('pgt_tel').trim() || tut.telefono_celular;
    tut.email_tutor = val('pgt_email').trim() || null;
  }
  const total = detalle.reduce((s, d) => s + d.monto, 0);
  // Aplicar el pago a cada cargo: completo → Pagado; parcial → queda el resto pendiente
  detalle.forEach((d) => {
    const c = DB.cargos.find((x) => x.id === d.cargo_id);
    c.pagado_monto = Math.min(c.monto, Math.round(((c.pagado_monto || 0) + d.monto) * 100) / 100);
    c.estado = c.pagado_monto >= c.monto ? 'pagado' : 'parcial';
  });
  liquidarCargosGratis(jid);   // si con esto la promo quedó pagada, su mes gratis también
  // Datos ya leídos del formulario: desde aquí el proceso es CRÍTICO y bloqueante
  const fechaPago = val('pg_fecha') || HOY;
  const numOp = val('pg_op');
  const comentario = (val('pg_coment') || '').trim() || null;
  openModal('Registrando pago', `
    <div class="text-center py-6">
      <div class="inline-block h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600"></div>
      <div class="mt-3 text-sm font-semibold tracking-wide text-slate-700">⏳ EN PROCESO…</div>
      <div id="pgProg" class="mt-1 text-xs text-slate-500">Preparando el pago…</div>
      <p class="mt-2 text-[11px] text-slate-400">No cierres esta ventana.</p>
    </div>`);
  const prog = (t) => { if (el('pgProg')) el('pgProg').textContent = t; };
  // Voucher al Storage privado (la fila guarda solo la ruta); si falla, queda embebido
  const pid = uid('pg');
  let voucherFinal = PAGO_VOUCHER;
  if (esDataURL(PAGO_VOUCHER) && window.AcademiasDB && AcademiasDB.on) {
    prog('Subiendo el voucher…');
    try { voucherFinal = await subirVoucher(PAGO_VOUCHER, `${AcademiasDB.academiaId}/vouchers/${pid}.jpg`); }
    catch (ex) { console.warn('[voucher] fallback dataURL:', ex); }
  }
  // La sede del pago es SIEMPRE la del alumno (no la del selector: desde la
  // bandeja de WhatsApp se registran pagos de alumnos de cualquier sede)
  DB.pagos.push({ id: pid, jugador_id: jid, tutor_id: j.tutor_id, sede_id: (j && j.sede_id) || SEDE_ACTUAL,
    fecha: fechaPago,                              // fecha de PAGO (editable para regularizaciones)
    created_at: new Date().toISOString(),          // fecha de REGISTRO en el sistema (la BD guarda la suya al insertar)
    registrado_por: usuarioActual(),               // quién registró el pago (visible al aprobar)
    comentario,                                    // observación libre (visible al aprobar y en el historial)
    medio: medio ? medio.nombre : '', num_operacion: numOp, voucher_url: voucherFinal,
    total, detalle, estado: 'pendiente' });   // Pendiente Aprobación (Tesorería la aprueba)
  // Guardar YA en el servidor (pago + cargos juntos) y confirmar recién después
  prog('Guardando en el servidor…');
  const okSync = await syncAhora();
  if (okSync) pgModalExito(jid, total);
  else pgModalError(jid, total);
};

// ---------- Cobranza por WhatsApp (wa.me con mensaje personalizado) ----------
// Normaliza a formato internacional sin '+': 9 dígitos peruanos → 51XXXXXXXXX
function waNumero(tel) {
  let d = String(tel || '').replace(/\D/g, '');
  if (d.length === 9 && d.startsWith('9')) d = '51' + d;
  return d.length >= 10 ? d : '';
}
window.waCobro = (jid) => {
  const j = jugador(jid); if (!j) return;
  const t = tutor(j.tutor_id) || {};
  const tel = t.telefono_celular || j.telefono || '';
  const num = waNumero(tel);
  if (!num) { toast('El tutor no tiene un teléfono válido'); return; }
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const pend = DB.cargos.filter((c) => c.jugador_id === jid && saldoC(c) > 0)
    .sort((a, b) => ((a.fecha_vencimiento || '') < (b.fecha_vencimiento || '') ? -1 : 1));
  if (!pend.length) { toast('El alumno no tiene deuda pendiente'); return; }
  const total = pend.reduce((s, c) => s + saldoC(c), 0);
  const lineas = pend.map((c) => `• ${descCargo(c)}${c.fecha_vencimiento ? ` (vence ${fmtDMY(c.fecha_vencimiento)})` : ''}: S/ ${saldoC(c).toFixed(2)}${c.fecha_vencimiento && c.fecha_vencimiento < HOY ? ' ⚠️ VENCIDO' : ''}`).join('\n');
  // Medios de cobro CONFIGURADOS por sede (con números de cuenta); si la sede
  // no los llenó, se listan los nombres del catálogo como respaldo
  const sdJ = sede(j.sede_id);
  const medios = (sdJ && sdJ.medios_cobro)
    || mediosPagoSede().map((m) => m.nombre).filter((n) => n.toLowerCase() !== 'efectivo').join(', ');
  const msj = `Hola${t.nombres ? ' ' + t.nombres.split(' ')[0] : ''} 👋\n`
    + `Le saludamos de *${sede(j.sede_id) ? sede(j.sede_id).nombre_sede : DB.academia.nombre_academia}*.\n`
    + `Le recordamos los pagos pendientes de *${nom(j)}*:\n\n${lineas}\n\n*Total pendiente: S/ ${total.toFixed(2)}*\n\n`
    + (medios ? `Puede pagar por ${medios} y enviarnos el voucher por este medio. ` : '')
    + `¡Gracias! 🙌`;
  openModal(`💬 Cobro por WhatsApp · ${nom(j)}`, `
    <p class="mb-2 text-xs text-slate-500">Se abrirá WhatsApp al número <b>${tel}</b> con este mensaje (puedes editarlo antes):</p>
    <textarea id="wa_msj" rows="11" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">${msj.replace(/</g, '&lt;')}</textarea>
    <div class="mt-3 flex justify-end gap-2">
      <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
      <button type="button" onclick="waCobroEnviar('${jid}', '${num}')" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">📲 Abrir WhatsApp</button>
    </div>`);
};
window.waCobroEnviar = (jid, num) => {
  const j = jugador(jid); if (!j) return;
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(val('wa_msj'))}`, '_blank');
  j.ultimo_recordatorio = HOY;   // marca de control (visible en Por cobrar)
  closeModal(); toast('🔔 Recordatorio registrado · WhatsApp abierto');
  go('porcobrar');
};

// ---------- 💬 WhatsApp · Bandeja (Cloud API de Meta, número de plataforma) ----------
// Las conversaciones las escribe el webhook 'whatsapp-entrante'; aquí se leen
// con la sesión del usuario (RLS = su academia), se responde dentro de la
// ventana de 24h vía 'whatsapp-enviar', y un voucher recibido se convierte en
// pago con un clic. En DEMO funciona con datos simulados para probar el flujo.
let WSP_SEL = null;
let WSP_TIMER = null;
let WSP_CONVS = [];
let WSP_PEND_N = 0;   // conversaciones por responder (alimenta el badge del menú)
const wspOn = () => !!(window.AcademiasDB && AcademiasDB.on);
// Estados de cobranza de una conversación (c.marcada, v43):
//   sin_respuesta  → el cliente escribió y nadie lo atiende (webhook lo pone SIEMPRE que entra mensaje)
//   pago           → PAGÓ · pagara_cancha → PAGARÁ EN CANCHA · pendiente_pago → PENDIENTE DE PAGO
// Sin marca: se infiere sin_respuesta si el último movimiento fue del tutor.
const WSP_ESTADOS = {
  sin_respuesta: { t: 'SIN RESPUESTA', c: 'rose' },
  pago: { t: 'PAGÓ', c: 'emerald' },
  pagara_cancha: { t: 'PAGARÁ EN CANCHA', c: 'sky' },
  pendiente_pago: { t: 'PENDIENTE DE PAGO', c: 'amber' },
  baja: { t: 'DADO DE BAJA', c: 'slate' },
};
const wspEstado = (c) => c.marcada
  || ((c.ultimo_entrante_at && (!c.ultimo_mensaje_at || c.ultimo_entrante_at >= c.ultimo_mensaje_at)) ? 'sin_respuesta' : null);
const wspPendiente = (c) => wspEstado(c) === 'sin_respuesta';
let WSP_FILTRO = '';   // '' = todas | clave de WSP_ESTADOS
let WSP_Q = '';        // búsqueda: alumno, contacto o teléfono
let WSP_SEDE = '';     // '' = todas las sedes
// Hermanos de la conversación: la conversación es del PADRE y cada alumno tiene
// su propio registro de tutor (1:1), así que los hermanos se agrupan por el
// TELÉFONO del tutor (mismo celular = misma familia), no por tutor_id
const wspHermanos = (c) => {
  const last9 = String(c.telefono || '').replace(/\D/g, '').slice(-9);
  const ids = new Set();
  const hs = [];
  const agregar = (j) => { if (j && !ids.has(j.id)) { ids.add(j.id); hs.push(j); } };
  if (last9.length === 9) {
    DB.jugadores.forEach((j) => {
      const t = tutor(j.tutor_id);
      const tels = [t && t.telefono_celular, t && t.telefono_celular2]
        .map((x) => String(x || '').replace(/\D/g, ''));
      if (tels.some((tel) => tel.length >= 9 && tel.slice(-9) === last9)) agregar(j);
    });
  }
  if (c.tutor_id) DB.jugadores.forEach((j) => { if (j.tutor_id === c.tutor_id) agregar(j); });
  agregar(c.jugador_id ? jugador(c.jugador_id) : null);
  return hs.sort((a, b) => (a.estado_alumno === 'baja') - (b.estado_alumno === 'baja'));
};
const wspDeudaDe = (jj) => DB.cargos.filter((c) => c.jugador_id === jj.id)
  .reduce((s, c) => s + Math.max(0, c.monto - (c.pagado_monto || 0)), 0);
const wspMatch = (c) => {
  const jj = c.jugador_id ? jugador(c.jugador_id) : null;
  // Sede: la de la conversación o, si es antigua y no la grabó, la del alumno
  if (WSP_SEDE && (c.sede_id || (jj && jj.sede_id)) !== WSP_SEDE) return false;
  if (!WSP_Q) return true;
  const q = WSP_Q.toLowerCase();
  return (c.nombre || '').toLowerCase().includes(q)
    || String(c.telefono || '').includes(q.replace(/\D/g, '') || '§')
    || (jj && nom(jj).toLowerCase().includes(q));
};
function wspPintarBadge() {
  const b = el('navWspBadge'); if (!b) return;
  if (WSP_PEND_N > 0) { b.textContent = WSP_PEND_N; b.classList.remove('hidden'); }
  else b.classList.add('hidden');
}
// Poll ligero desde cualquier pantalla: mantiene el badge y avisa si entra algo nuevo
async function wspPollPendientes(avisar) {
  if (!MENU.some((m) => m.id === 'whatsapp' && m.roles.includes(ROL))) return;
  let convs = [];
  if (!wspOn()) { wspDemoSeed(); convs = DB.wspDemo.convs; }
  else {
    const { data, error } = await AcademiasDB.sb.from('wsp_conversaciones')
      .select('id,ultimo_entrante_at,ultimo_mensaje_at,marcada').limit(200);
    if (error) return;
    convs = data || [];
  }
  const n = convs.filter(wspPendiente).length;
  if (avisar && n > WSP_PEND_N && SCREEN !== 'whatsapp') toast(`💬 WhatsApp: ${n} conversación(es) sin respuesta`);
  WSP_PEND_N = n;
  wspPintarBadge();
}
function wspDemoSeed() {
  if (DB.wspDemo) return;
  const j = alumnosSede()[0] || DB.jugadores[0];
  const t = tutor(j.tutor_id) || {};
  const hace = (min) => new Date(Date.now() - min * 60000).toISOString();
  DB.wspDemo = {
    convs: [
      { id: 'wc1', jugador_id: j.id, tutor_id: j.tutor_id, telefono: '51999888777', nombre: t.nombres || nom(j),
        ultimo_mensaje: '📷 Imagen', ultimo_mensaje_at: hace(30), ultimo_entrante_at: hace(30), no_leidos: 2 },
      { id: 'wc2', jugador_id: null, tutor_id: null, telefono: '51988777666', nombre: 'María Gonzales',
        ultimo_mensaje: '¿Hasta cuándo puedo pagar?', ultimo_mensaje_at: hace(240), ultimo_entrante_at: hace(240), no_leidos: 1, marcada: 'pagara_cancha' },
    ],
    msgs: [
      { id: 'wm1', conversacion_id: 'wc1', direccion: 'out', tipo: 'plantilla', cuerpo: '🔔 Recordatorio: saldo pendiente S/ 250 · ' + (sede(SEDE_ACTUAL) || {}).nombre_sede, created_at: hace(600), enviado_por: 'admin', estado: 'read' },
      { id: 'wm2', conversacion_id: 'wc1', direccion: 'in', tipo: 'texto', cuerpo: 'Buenas, ya hice el pago 🙌 le envío el voucher', created_at: hace(35) },
      { id: 'wm3', conversacion_id: 'wc1', direccion: 'in', tipo: 'imagen', cuerpo: null, media_path: 'demo', created_at: hace(30) },
      { id: 'wm4', conversacion_id: 'wc2', direccion: 'in', tipo: 'texto', cuerpo: '¿Hasta cuándo puedo pagar la mensualidad?', created_at: hace(240) },
    ],
  };
}
async function wspCargarConvs() {
  if (!wspOn()) { wspDemoSeed(); WSP_CONVS = DB.wspDemo.convs; }
  else {
    const { data, error } = await AcademiasDB.sb.from('wsp_conversaciones')
      .select('*').order('ultimo_mensaje_at', { ascending: false, nullsFirst: false }).limit(100);
    if (!error) WSP_CONVS = data || [];
  }
  WSP_PEND_N = WSP_CONVS.filter(wspPendiente).length;
  wspPintarBadge();
}
async function wspCargarMsgs(cid) {
  if (!wspOn()) { wspDemoSeed(); return DB.wspDemo.msgs.filter((m) => m.conversacion_id === cid); }
  const { data } = await AcademiasDB.sb.from('wsp_mensajes')
    .select('*').eq('conversacion_id', cid).order('created_at').limit(300);
  return data || [];
}
window.wspAbrir = async (cid) => {
  WSP_SEL = cid;
  const c = WSP_CONVS.find((x) => x.id === cid);
  if (c && c.no_leidos) {
    c.no_leidos = 0;
    if (wspOn()) AcademiasDB.sb.from('wsp_conversaciones').update({ no_leidos: 0 }).eq('id', cid).then(() => {});
  }
  renderWsp();
};
async function renderWsp(silencioso) {
  if (SCREEN !== 'whatsapp') { clearInterval(WSP_TIMER); return; }
  await wspCargarConvs();
  const box = el('wspBox'); if (!box) return;
  // El autorefresh redibuja todo: conservar scroll de lista e hilo y el borrador
  // (si el usuario está leyendo arriba o escribiendo, que no se le mueva nada)
  const pHilo = el('wspHilo'), pLista = el('wspLista'), pTxt = el('wspTxt');
  const keepHilo = pHilo ? { top: pHilo.scrollTop, abajo: pHilo.scrollHeight - pHilo.scrollTop - pHilo.clientHeight < 60 } : null;
  const keepLista = pLista ? pLista.scrollTop : null;
  const draft = pTxt ? { v: pTxt.value, focus: document.activeElement === pTxt } : null;
  const qFoco = (document.activeElement && document.activeElement.id === 'wspQ')
    ? (document.activeElement.selectionStart ?? WSP_Q.length) : null;
  const conv = WSP_CONVS.find((x) => x.id === WSP_SEL) || null;
  const msgs = conv ? await wspCargarMsgs(conv.id) : [];
  const hhmm = (iso) => iso ? new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : '';
  const ventanaAbierta = conv && conv.ultimo_entrante_at && (Date.now() - new Date(conv.ultimo_entrante_at).getTime()) < 24 * 3600 * 1000;
  box.innerHTML = `
    <div class="grid gap-3 md:grid-cols-3" style="height: calc(100vh - 220px); min-height: 420px">
      <div id="wspLista" class="rounded-xl bg-white ring-1 ring-slate-200 overflow-y-auto overscroll-contain">
        <div class="sticky top-0 z-10 border-b border-slate-200 bg-white">
          <div class="px-3 pt-2 text-xs font-semibold ${WSP_PEND_N ? 'text-rose-600' : 'text-emerald-600'}">
            ${WSP_PEND_N ? `🔔 ${WSP_PEND_N} sin respuesta` : '✅ Todo atendido'}</div>
          <div class="flex gap-1.5 px-2 pt-1.5">
            <input id="wspQ" value="${WSP_Q.replace(/"/g, '&quot;')}" placeholder="🔎 Alumno, contacto o teléfono…"
              oninput="WSP_Q = this.value; renderWsp(true)"
              class="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs">
            <select onchange="WSP_SEDE = this.value; renderWsp(true)" class="max-w-[45%] rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs">
              <option value="">🌐 Todas las sedes</option>
              ${sedesActivas().map((s) => `<option value="${s.id}" ${WSP_SEDE === s.id ? 'selected' : ''}>${s.nombre_sede}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-wrap gap-1 px-2 py-1.5">
            <button onclick="wspFiltrar('')" class="rounded-full px-2 py-0.5 text-[10px] font-medium ${!WSP_FILTRO ? 'bg-ink-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}">Todas</button>
            ${Object.entries(WSP_ESTADOS).map(([k, e]) => {
              const n = WSP_CONVS.filter((c) => wspMatch(c) && wspEstado(c) === k).length;
              return `<button onclick="wspFiltrar('${k}')" class="rounded-full px-2 py-0.5 text-[10px] font-medium ${WSP_FILTRO === k ? `bg-${e.c}-600 text-white` : `bg-${e.c}-50 text-${e.c}-600 hover:bg-${e.c}-100`}">${e.t}${n ? ` · ${n}` : ''}</button>`;
            }).join('')}
          </div>
        </div>
        ${WSP_CONVS.length ? [...WSP_CONVS].sort((a, b) => wspPendiente(b) - wspPendiente(a))
          .filter((c) => wspMatch(c) && (!WSP_FILTRO || wspEstado(c) === WSP_FILTRO)).map((c) => {
          const jj = c.jugador_id ? jugador(c.jugador_id) : null;
          const est = wspEstado(c), pend = est === 'sin_respuesta', E = est && WSP_ESTADOS[est];
          return `<button onclick="wspAbrir('${c.id}')" class="block w-full border-b border-slate-100 border-l-4 px-3 py-2.5 text-left hover:bg-slate-50 ${pend ? 'border-l-rose-400 bg-rose-50/40' : 'border-l-transparent'} ${WSP_SEL === c.id ? '!bg-indigo-50' : ''}">
            <div class="flex items-center justify-between gap-2">
              <span class="min-w-0 truncate text-sm ${pend ? 'font-bold' : 'font-medium'}">${c.nombre || '+' + c.telefono}</span>
              <span class="flex shrink-0 items-center gap-1">
                ${E ? `<span class="rounded-full bg-${E.c}-100 px-1.5 text-[10px] font-bold text-${E.c}-700">${E.t}</span>` : ''}
                ${+c.no_leidos ? `<span class="rounded-full bg-emerald-500 px-1.5 text-[11px] font-bold text-white">${c.no_leidos}</span>` : ''}
              </span>
            </div>
            ${jj ? `<div class="text-[11px] text-indigo-600 truncate">🧒 ${nom(jj)}</div>` : '<div class="text-[11px] text-amber-600">sin alumno vinculado</div>'}
            <div class="truncate text-xs text-slate-400">${c.ultimo_mensaje || ''}</div>
          </button>`; }).join('')
        : '<p class="p-4 text-sm text-slate-400">Sin conversaciones aún. Aparecerán cuando los tutores respondan a los recordatorios.</p>'}
      </div>
      <div class="md:col-span-2 flex flex-col rounded-xl bg-white ring-1 ring-slate-200 overflow-hidden">
        ${!conv ? '<div class="flex flex-1 items-center justify-center text-sm text-slate-400">Elige una conversación</div>' : `
        <div class="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5">
          ${(() => {   // La conversación es del TUTOR: se listan TODOS sus hijos
            const hs = wspHermanos(conv);
            const links = hs.map((jj) => `<button onclick="formEditarAlumno('${jj.id}')" class="text-indigo-600 hover:underline">${nom(jj)}</button>`).join(', ');
            return `<div class="min-w-0">
              <div class="truncate text-sm font-semibold">${conv.nombre || '+' + conv.telefono} <span class="text-xs font-normal text-slate-400">· +${conv.telefono}</span></div>
              ${hs.length ? `<div class="truncate text-[11px] text-slate-500">Alumno${hs.length > 1 ? 's' : ''}: ${links}</div>` : ''}
            </div>`;
          })()}
          ${(() => {   // sede · saldo y estado de CADA hermano, a la vista al responder
            const hs = wspHermanos(conv);
            if (!hs.length) return '';
            const sd = sede(hs[0].sede_id);
            return `<div class="hidden min-w-0 text-center sm:block">
              ${sd ? `<div class="truncate text-xs text-slate-500">📍 ${sd.nombre_sede}</div>` : ''}
              <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
                ${hs.map((jj) => { const d = wspDeudaDe(jj);
                  const est = jj.estado_alumno === 'activo' ? badge('Activo', 'emerald')
                    : jj.estado_alumno === 'prospecto' ? badge('Prospecto', 'fuchsia') : badge('Baja', 'slate');
                  return `<span class="flex items-center gap-1 text-xs">
                    <b class="max-w-[110px] truncate">${jj.nombre}</b> ${est}
                    ${d > 0 ? `<b class="whitespace-nowrap text-rose-600">Debe ${S(d)}</b>` : '<span class="whitespace-nowrap text-emerald-600">Al día ✓</span>'}
                  </span>`; }).join('')}
              </div>
            </div>`;
          })()}
          ${(() => { const est = wspEstado(conv); const col = est ? WSP_ESTADOS[est].c : 'slate';
            return `<select onchange="wspEstadoSet('${conv.id}', this.value)" title="Estado de seguimiento de la cobranza"
              class="shrink-0 rounded-lg border px-2 py-1.5 text-xs font-bold border-${col}-300 bg-${col}-50 text-${col}-700">
              <option value="" ${!est ? 'selected' : ''}>— estado —</option>
              ${Object.entries(WSP_ESTADOS).map(([k, e]) => `<option value="${k}" ${est === k ? 'selected' : ''}>${e.t}</option>`).join('')}
            </select>`; })()}
        </div>
        <div id="wspHilo" class="flex-1 space-y-2 overflow-y-auto overscroll-contain bg-slate-50 p-4">
          ${msgs.map((m) => `
            <div class="flex ${m.direccion === 'out' ? 'justify-end' : 'justify-start'}">
              <div class="max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-sm ${m.direccion === 'out' ? 'bg-emerald-100' : 'bg-white ring-1 ring-slate-200'}">
                ${m.tipo === 'audio' ? (WSP_AUDS[m.id]
                  ? `<audio controls data-mid="${m.id}" src="${WSP_AUDS[m.id]}" class="max-w-[230px]"></audio>`
                  : `<button onclick="wspAudio('${m.id}','${(m.media_path || '').replace(/'/g, '')}')" class="rounded-lg bg-slate-100 px-3 py-2 text-sm hover:bg-slate-200">🎧 Reproducir audio</button>`)
                : m.tipo === 'imagen' || m.tipo === 'documento' ? `
                  <div class="flex flex-col gap-1.5">
                    <button onclick="wspVerMedia('${m.id}','${(m.media_path || '').replace(/'/g, '')}')" class="rounded-lg bg-slate-100 px-3 py-4 text-2xl hover:bg-slate-200">${m.tipo === 'imagen' ? '🖼️' : '📄'} <span class="block text-xs text-slate-500">Ver ${m.tipo}</span></button>
                    ${conv.jugador_id && m.direccion === 'in' ? `<button onclick="wspUsarVoucher('${conv.id}','${m.id}')" class="rounded-lg bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">💳 Registrar pago con este voucher</button>` : ''}
                  </div>${m.cuerpo ? `<div class="mt-1">${String(m.cuerpo).replace(/</g, '&lt;')}</div>` : ''}`
                : `<div>${String(m.cuerpo || '').replace(/</g, '&lt;')}</div>`}
                <div class="mt-0.5 text-right text-[10px] text-slate-400">${m.enviado_por && m.direccion === 'out' ? m.enviado_por + ' · ' : ''}${hhmm(m.created_at)}${m.direccion === 'out' && m.estado ? ' · ' + ({ sent: '✓', delivered: '✓✓', read: '✓✓', failed: '⚠' }[m.estado] || '') : ''}</div>
              </div>
            </div>`).join('')}
        </div>
        <div class="border-t border-slate-200 p-3">
          ${ventanaAbierta || !wspOn() ? `
          ${WSP_IMG ? `<div class="mb-2 flex items-center gap-3 rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200">
            <img src="${WSP_IMG}" class="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200">
            <span class="flex-1 text-xs text-slate-500">Imagen lista para enviar — el texto de abajo irá como pie de foto</span>
            <button onclick="wspImgQuitar()" class="rounded-lg px-2 py-1 text-xs text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">✕ Quitar</button>
          </div>` : ''}
          ${WSP_AUD ? `<div class="mb-2 flex items-center gap-3 rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200">
            <span class="text-2xl">🎵</span>
            <span class="flex-1 truncate text-xs text-slate-500">Audio listo para enviar: <b>${WSP_AUD.nombre}</b>${'' /* sin pie de foto: WhatsApp no lo admite en audios */}</span>
            <button onclick="wspImgQuitar()" class="rounded-lg px-2 py-1 text-xs text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">✕ Quitar</button>
          </div>` : ''}
          <div class="flex gap-2">
            <label title="Adjuntar imagen o audio (mp3, m4a, ogg)" class="flex cursor-pointer items-center rounded-lg px-3 text-lg ring-1 ring-slate-300 hover:bg-slate-50">📎
              <input type="file" accept="image/*,audio/*" class="hidden" onchange="wspImgArchivo(this)"></label>
            <input id="wspTxt" placeholder="Escribe una respuesta… (puedes pegar una imagen con Ctrl+V)"
              onpaste="wspPaste(event)"
              onkeydown="if(event.key==='Enter'){event.preventDefault(); if(!event.repeat) wspEnviar();}"
              class="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <button onclick="wspEnviar()" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Enviar</button>
          </div>`
          : '<p class="text-xs text-amber-600">⏳ La ventana de 24h está cerrada (el tutor no escribió en el último día). Para contactarlo usa el recordatorio de cobranza desde Por cobrar.</p>'}
        </div>`}
      </div>
    </div>`;
  const hilo = el('wspHilo');
  if (hilo) hilo.scrollTop = (keepHilo && !keepHilo.abajo) ? keepHilo.top : hilo.scrollHeight;
  const lst = el('wspLista'); if (lst && keepLista != null) lst.scrollTop = keepLista;
  const txt = el('wspTxt');
  if (txt && draft && draft.v && !txt.value) {
    txt.value = draft.v;
    if (draft.focus) { txt.focus(); try { txt.setSelectionRange(txt.value.length, txt.value.length); } catch (e) { /* ok */ } }
  } else if (txt && draft && draft.focus) txt.focus();
  const qi = el('wspQ');
  if (qi && qFoco !== null) { qi.focus(); try { qi.setSelectionRange(qFoco, qFoco); } catch (e) { /* ok */ } }
}
// Estado manual de seguimiento (PAGÓ / PAGARÁ EN CANCHA / PENDIENTE DE PAGO /
// SIN RESPUESTA). El webhook lo regresa a SIN RESPUESTA cada vez que el
// cliente escribe; el recordatorio de cobranza lo pone en PENDIENTE DE PAGO.
window.wspEstadoSet = async (cid, estado) => {
  const c = WSP_CONVS.find((x) => x.id === cid); if (!c) return;
  c.marcada = estado || null;
  if (wspOn()) {
    const { error } = await AcademiasDB.sb.from('wsp_conversaciones').update({ marcada: estado || null }).eq('id', cid);
    if (error) { toast('⚠ No se pudo guardar el estado: ' + error.message); return; }
  }
  renderWsp(true);
  // Puente con el sistema: la etiqueta DADO DE BAJA es solo seguimiento de la
  // conversación; la BAJA FORMAL (la que lo saca de Por cobrar, masivos y
  // dashboards) se procesa en la ficha — se ofrece hacerla de inmediato
  if (estado === 'baja' && c.jugador_id) {
    const jj = jugador(c.jugador_id);
    if (jj && jj.estado_alumno === 'activo'
      && confirm(`${nom(jj)} sigue ACTIVO en el sistema.\n\n¿Procesar también su baja formal ahora? (motivo + libera cupos; lo saca de Por cobrar, recordatorios y dashboards)\n\nSi eliges Cancelar, seguirá figurando como activo y recibiendo cobranzas.`)) {
      toggleBajaAlumno(jj.id);   // abre el formulario de baja con motivo
    }
  }
};
window.wspFiltrar = (f) => { WSP_FILTRO = f; renderWsp(true); };
let WSP_ENVIANDO = false;   // candado anti doble envío (Enter repetido / doble clic)
let WSP_IMG = null;         // dataURL de la imagen pegada/adjuntada, lista para enviar
let WSP_AUD = null;         // { data: dataURL, nombre } del audio adjuntado
const WSP_AUDS = {};        // cache de URLs firmadas de audios ya cargados (sobrevive al autorefresh)
// Reproducir un audio recibido: pide la URL firmada una sola vez y pinta el player
window.wspAudio = async (mid, mediaPath) => {
  if (!mediaPath) { toast('Este mensaje no tiene archivo'); return; }
  if (mediaPath === 'demo') { toast('Audio de demostración (sin archivo real)'); return; }
  try {
    WSP_AUDS[mid] = await urlVoucher(mediaPath);
    await renderWsp(true);
    setTimeout(() => { const a = document.querySelector(`audio[data-mid="${mid}"]`); if (a) a.play().catch(() => { /* autoplay bloqueado */ }); }, 150);
  } catch (e) { toast('⚠ No se pudo cargar el audio: ' + (e.message || e)); }
};
// Redimensiona a máx 1600px (JPEG 85%) para no pasar el límite de WhatsApp
function wspImgData(f) {
  return new Promise((res, rej) => {
    if (!f || !/^image\//.test(f.type)) { rej(new Error('El archivo no es una imagen')); return; }
    const img = new Image();
    img.onload = () => {
      const esc2 = Math.min(1, 1600 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round(img.naturalWidth * esc2)), h = Math.max(1, Math.round(img.naturalHeight * esc2));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      res(cv.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(img.src); rej(new Error('No se pudo leer la imagen')); };
    img.src = URL.createObjectURL(f);
  });
}
async function wspSetImg(f) {
  try { WSP_IMG = await wspImgData(f); WSP_AUD = null; renderWsp(true); }
  catch (e) { toast('⚠ ' + (e.message || e)); }
}
window.wspPaste = (ev) => {
  const it = [...((ev.clipboardData && ev.clipboardData.items) || [])].find((i) => i.type && i.type.startsWith('image/'));
  if (!it) return;   // texto pegado: comportamiento normal
  ev.preventDefault();
  wspSetImg(it.getAsFile());
};
window.wspImgArchivo = (inp) => {
  const f = inp.files && inp.files[0]; inp.value = '';
  if (!f) return;
  if (/^audio\//.test(f.type)) { wspSetAud(f); return; }   // el clip acepta imagen O audio
  wspSetImg(f);
};
window.wspImgQuitar = () => { WSP_IMG = null; WSP_AUD = null; renderWsp(true); };
// Audio adjunto: WhatsApp acepta mp3/m4a/aac/ogg (el webm del grabador del navegador NO)
function wspSetAud(f) {
  if (f.size > 15 * 1024 * 1024) { toast('El audio supera el límite de WhatsApp (16 MB)'); return; }
  const permitidos = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/amr', 'audio/x-m4a'];
  if (!permitidos.includes(f.type)) { toast(`WhatsApp no acepta ${f.type || 'ese formato'}. Usa mp3, m4a, aac u ogg.`); return; }
  const r = new FileReader();
  r.onload = () => { WSP_AUD = { data: r.result, nombre: f.name }; WSP_IMG = null; renderWsp(true); };
  r.readAsDataURL(f);
}
window.wspEnviar = async () => {
  if (WSP_ENVIANDO) return;
  const inp = el('wspTxt');
  const txt = ((inp && inp.value) || '').trim();
  const img = WSP_IMG;
  const aud = WSP_AUD;
  const conv = WSP_CONVS.find((x) => x.id === WSP_SEL);
  if ((!txt && !img && !aud) || !conv) return;
  if (inp) inp.value = '';   // se limpia al instante: un segundo Enter ya no reenvía
  WSP_IMG = null; WSP_AUD = null;
  if (!wspOn()) {   // DEMO: simula el envío en local
    DB.wspDemo.msgs.push({ id: uid('wm'), conversacion_id: conv.id, direccion: 'out', tipo: aud ? 'audio' : img ? 'imagen' : 'texto',
      cuerpo: aud ? null : (txt || null), media_path: (img || aud) ? 'demo' : null, created_at: new Date().toISOString(), enviado_por: usuarioActual(), estado: 'sent' });
    if (aud && txt) DB.wspDemo.msgs.push({ id: uid('wm'), conversacion_id: conv.id, direccion: 'out', tipo: 'texto',
      cuerpo: txt, created_at: new Date().toISOString(), enviado_por: usuarioActual(), estado: 'sent' });
    conv.ultimo_mensaje = aud ? '🎵 Audio' : img ? '📷 Imagen' : txt.slice(0, 120); conv.ultimo_mensaje_at = new Date().toISOString();
    if (conv.marcada === 'sin_respuesta') conv.marcada = null;   // responder no borra la clasificación de cobranza
    renderWsp(); return;
  }
  WSP_ENVIANDO = true;
  try {
    const invocar = async (body) => {
      const { data, error } = await AcademiasDB.sb.functions.invoke('whatsapp-enviar', { body });
      let msg = null;
      if (error) { msg = error.message; try { const b = error.context && await error.context.json(); if (b && b.error) msg = b.error; } catch (e2) { /* genérico */ } }
      else if (data && data.error) msg = data.error;
      if (msg) throw new Error(msg);
    };
    if (aud) {
      await invocar({ accion: 'audio', conversacion_id: conv.id, audio: aud.data });
      // WhatsApp no admite pie de foto en audios: el texto va como mensaje aparte
      if (txt) await invocar({ accion: 'texto', conversacion_id: conv.id, texto: txt });
    } else if (img) {
      await invocar({ accion: 'imagen', conversacion_id: conv.id, imagen: img, texto: txt });
    } else {
      await invocar({ accion: 'texto', conversacion_id: conv.id, texto: txt });
    }
    await renderWsp();
  } catch (e) {
    toast('⚠ ' + (e.message || e));
    const inp2 = el('wspTxt'); if (inp2 && !inp2.value) inp2.value = txt;   // no se pierde lo escrito
    if (img && !WSP_IMG) { WSP_IMG = img; renderWsp(true); }                // ni la imagen
    if (aud && !WSP_AUD) { WSP_AUD = aud; renderWsp(true); }                // ni el audio
  } finally { WSP_ENVIANDO = false; }
};
window.wspVerMedia = async (mid, mediaPath) => {
  if (!mediaPath) { toast('Este mensaje no tiene archivo'); return; }
  if (mediaPath === 'demo') { zoomImg(VOUCHER_DEMO, 'Voucher recibido por WhatsApp (demo)'); return; }
  try { zoomImg(await urlVoucher(mediaPath), 'Recibido por WhatsApp'); }
  catch (e) { toast('⚠ No se pudo cargar: ' + (e.message || e)); }
};
window.wspUsarVoucher = async (cid, mid) => {
  const conv = WSP_CONVS.find((x) => x.id === cid);
  if (!conv || !conv.jugador_id) { toast('Vincula la conversación a un alumno primero'); return; }
  let dataURL = VOUCHER_DEMO;
  if (wspOn()) {
    const msgs = await wspCargarMsgs(cid);
    const m = msgs.find((x) => x.id === mid);
    if (!m || !m.media_path) { toast('No se encontró el archivo'); return; }
    try {
      const u = await urlVoucher(m.media_path);
      const blob = await (await fetch(u)).blob();
      dataURL = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    } catch (e) { toast('⚠ No se pudo descargar el voucher: ' + (e.message || e)); return; }
  }
  // El pago va al HERMANO con deuda (la conversación es del padre): si hay uno
  // solo, directo; si hay varios, se elige; si ninguno debe, al vinculado
  const deudores = wspHermanos(conv).filter((jj) => jj.estado_alumno !== 'baja' && wspDeudaDe(jj) > 0);
  if (deudores.length === 1) { formPagoAlumno(deudores[0].id, dataURL); return; }
  if (deudores.length > 1) {
    openModal('¿A qué alumno corresponde el pago?', `
      <p class="mb-2 text-xs text-slate-500">Este tutor tiene varios hijos con deuda. Elige a quién aplicar el voucher:</p>
      <div class="space-y-1">
        ${deudores.map((jj) => `<button type="button" onclick='formPagoAlumno("${jj.id}", WSP_VOUCHER_TMP)'
          class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ring-1 ring-slate-200 hover:bg-slate-50">
          <span>${nom(jj)} <span class="text-xs text-slate-400">· Cat. ${anio(jj.fecha_nacimiento)}</span></span>
          <b class="text-rose-600">${S(wspDeudaDe(jj))}</b></button>`).join('')}
      </div>`);
    window.WSP_VOUCHER_TMP = dataURL;
    return;
  }
  formPagoAlumno(conv.jugador_id, dataURL);
};

// ---------- Cobranza masiva por WhatsApp (Cloud API + plantilla aprobada) ----------
// Candidatos: alumnos de la sede con deuda, teléfono válido y sin recordatorio
// en los últimos 7 días. El envío real lo hace la edge function
// 'whatsapp-enviar' (secretos WHATSAPP_* en Supabase).
function candidatosCobranzaMasiva() {
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const hace7 = isoAddDays(HOY, -7);
  return alumnosSede().filter((j) => j.estado_alumno !== 'baja').map((j) => {
    const pend = DB.cargos.filter((c) => c.jugador_id === j.id && saldoC(c) > 0);
    if (!pend.length) return null;
    const t = tutor(j.tutor_id) || {};
    const num = waNumero(t.telefono_celular || j.telefono || '');
    // Papá Y mamá: el recordatorio va a AMBOS celulares del tutor (si hay dos)
    const nums = [...new Set([num, waNumero(t.telefono_celular2 || '')].filter(Boolean))];
    // Detalle compacto de los cargos para la plantilla ({{5}} de la v2):
    // máx 2 conceptos + "y N más", recortado a lo que WhatsApp acepta por variable
    const detalle = (() => {
      const ds = pend.map(descCargo);
      let txt = ds.slice(0, 2).join(' · ');
      if (ds.length > 2) txt += ` y ${ds.length - 2} más`;
      return txt.length > 110 ? txt.slice(0, 107) + '…' : txt;
    })();
    // Control de "no repetir en 7 días" POR NÚMERO: si al alumno se le agregó
    // un celular nuevo después del último envío, reaparece y el masivo sale
    // SOLO a los números pendientes (sin re-spamear al que ya recibió)
    // Retrocompatibilidad: un recordatorio reciente SIN registro de números
    // (enviado antes del v51) bloquea TODOS sus números, como la regla antigua
    const notificados = (j.ultimo_recordatorio && j.ultimo_recordatorio >= hace7)
      ? (Array.isArray(j.recordatorio_tels) ? j.recordatorio_tels : nums) : [];
    const numsPend = nums.filter((n) => !notificados.includes(n));
    return { j, t, num, nums: numsPend, numsTot: nums.length, detalle,
      total: pend.reduce((s, c) => s + saldoC(c), 0),
      vencido: pend.some((c) => c.fecha_vencimiento && c.fecha_vencimiento < HOY),
      // Política de cobranza anticipada: los CR se generan ~5 días antes del
      // periodo, y el blast también avisa lo que vence en los próximos 7 días
      porVencer: pend.some((c) => c.fecha_vencimiento && c.fecha_vencimiento >= HOY && c.fecha_vencimiento <= isoAddDays(HOY, 7)) };
  }).filter((x) => x && x.nums.length).sort((a, b) => b.total - a.total);
}
window.formCobranzaMasiva = () => {
  const cand = candidatosCobranzaMasiva();
  if (!cand.length) { toast('No hay candidatos: sin deuda, sin teléfono válido o ya recordados esta semana'); return; }
  openModal(`📣 Recordatorios masivos · ${sede(SEDE_ACTUAL).nombre_sede}`, `
    <p class="mb-2 text-xs text-slate-500">Se enviará la <b>plantilla aprobada de WhatsApp</b> a los tutores marcados. Quedan fuera los que recibieron un recordatorio en los últimos 7 días.</p>
    <label class="mb-1 flex cursor-pointer items-center gap-2 px-1 text-xs font-medium text-slate-600">
      <input type="checkbox" id="cmTodos" class="h-4 w-4 accent-emerald-600" onchange="cmMarcarTodos(this.checked)">
      <span id="cmTodosTxt">Seleccionar todo</span>
    </label>
    <div class="mb-2 max-h-72 overflow-y-auto rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100">
      ${cand.map((x, i) => `<label class="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer">
        <input type="checkbox" class="cmChk h-4 w-4 accent-emerald-600" value="${i}" ${(x.vencido || x.porVencer) ? 'checked' : ''} onchange="cmCount()">
        <span class="flex-1 min-w-0 truncate">${nom(x.j)} <span class="text-xs text-slate-400">· ${x.t.nombres || 'tutor s/nombre'} · ${x.nums.map((n) => '+' + n).join(' y ')}${x.nums.length > 1 ? ' <b class="text-indigo-600">(2 números)</b>' : ''}${x.numsTot > x.nums.length ? ' <b class="text-amber-600">(solo al número nuevo; el otro ya recibió esta semana)</b>' : ''}</span></span>
        <b class="shrink-0 ${x.vencido ? 'text-rose-600' : x.porVencer ? 'text-amber-600' : 'text-slate-700'}" title="${x.vencido ? 'Tiene deuda vencida' : x.porVencer ? 'Vence en los próximos 7 días' : 'Vence más adelante'}">${S0(x.total)}</b>
      </label>`).join('')}
    </div>
    <p class="mb-3 text-[11px] text-slate-400">Marcados por defecto: deuda <b>vencida</b> y la que <b>vence en los próximos 7 días</b> (cobranza anticipada del nuevo periodo). Costo aprox. USD 0.03 por mensaje.</p>
    <div class="flex justify-end gap-2">
      <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
      <button type="button" id="cmEnviar" onclick="enviarCobranzaMasiva()" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">📣 Enviar (<span id="cmN">0</span>)</button>
    </div>`);
  window.__cmCand = cand;
  cmCount();
};
window.cmCount = () => {
  const todos = document.querySelectorAll('.cmChk').length;
  const marcados = document.querySelectorAll('.cmChk:checked').length;
  if (el('cmN')) el('cmN').textContent = marcados;
  // El check maestro refleja el estado real de la lista
  const m = el('cmTodos');
  if (m) { m.checked = todos > 0 && marcados === todos; m.indeterminate = marcados > 0 && marcados < todos; }
  if (el('cmTodosTxt')) el('cmTodosTxt').textContent = marcados === todos && todos > 0 ? 'Deseleccionar todo' : 'Seleccionar todo';
};
window.cmMarcarTodos = (on) => {
  document.querySelectorAll('.cmChk').forEach((c) => { c.checked = on; });
  cmCount();
};
// Variable de plantilla de WhatsApp: una sola línea, sin espacios repetidos y
// nunca vacía (Meta rechaza el envío con el error #132018 en esos casos)
const limpiaVar = (v, def) => String(v ?? '').replace(/\s+/g, ' ').trim() || def;
window.enviarCobranzaMasiva = async () => {
  if (!window.AcademiasDB || !AcademiasDB.on) { toast('El envío masivo solo funciona en modo conectado'); return; }
  const sel = [...document.querySelectorAll('.cmChk:checked')].map((c) => window.__cmCand[+c.value]).filter(Boolean);
  if (!sel.length) { toast('Marca al menos un tutor'); return; }
  if (!confirm(`¿Enviar el recordatorio de WhatsApp a ${sel.length} tutor(es)?`)) return;
  el('cmEnviar').disabled = true;
  let ok = 0; const fallos = [];
  for (let i = 0; i < sel.length; i++) {
    const x = sel[i];
    if (el('cmEnviar')) el('cmEnviar').textContent = `Enviando ${i + 1} de ${sel.length}…`;
    const sd = sede(x.j.sede_id);
    // Papá Y mamá: un envío por cada celular PENDIENTE del tutor. Si el último
    // blast fue hace más de 7 días, el registro de números notificados se resetea
    if (!(x.j.ultimo_recordatorio && x.j.ultimo_recordatorio >= isoAddDays(HOY, -7))) x.j.recordatorio_tels = [];
    let algunoOk = false;
    for (const numDest of x.nums) {
      try {
        const { data, error } = await AcademiasDB.sb.functions.invoke('whatsapp-enviar', { body: {
          accion: 'cobranza', telefono: numDest,
          // Sede VIP: plantilla propia con cabecera de imagen (vacío = estándar)
          plantilla: (sd && sd.tpl_cobranza) || undefined,
          imagen_url: (sd && sd.tpl_cobranza && sd.tpl_imagen_url) || undefined,
          // 6 variables [tutor, alumno, monto, sede, detalle, medios]: la función
          // descarta el detalle si la plantilla activa es la de 5 variables.
          // Meta rechaza variables con saltos de línea, tabs o 4+ espacios
          // seguidos (error #132018): todo se aplana a una sola línea limpia
          variables: [limpiaVar((x.t.nombres || '').trim().split(/\s+/)[0], 'padre de familia'),
            limpiaVar(nom(x.j), 'su hijo(a)'), 'S/ ' + x.total.toFixed(2),
            limpiaVar(sd ? sd.nombre_sede : DB.academia.nombre_academia, 'la academia'),
            limpiaVar(x.detalle, 'mensualidad'),
            limpiaVar(sd && sd.medios_cobro, 'consulta los medios de pago con tu sede')],
        } });
        let msg = null;
        if (error) { msg = error.message; try { const b = error.context && await error.context.json(); if (b && b.error) msg = b.error; } catch (e2) { /* genérico */ } }
        else if (data && data.error) msg = data.error;
        if (msg) throw new Error(msg);
        algunoOk = true;
        // Registrar QUÉ número recibió (control anti-spam por número)
        x.j.recordatorio_tels = [...new Set([...(Array.isArray(x.j.recordatorio_tels) ? x.j.recordatorio_tels : []), numDest])];
      } catch (e) { fallos.push({ to: '+' + numDest, error: e.message || String(e) }); }
    }
    if (algunoOk) { x.j.ultimo_recordatorio = HOY; ok++; }
  }
  closeModal();
  toast(`📣 ${ok} recordatorio(s) enviados${fallos.length ? ` · ${fallos.length} fallaron` : ''}`);
  if (fallos.length) openModal('Envíos con error', `<div class="space-y-1 text-sm">${fallos.map((f) => `<div>• ${f.to}: <span class="text-rose-600">${f.error}</span></div>`).join('')}</div>`);
  go('porcobrar');
};

// ---------- Exportación de pagos para SUNAT (documentos fiscales) ----------
window.tesSelCount = () => {
  const n = document.querySelectorAll('.tesChk:checked').length;
  if (el('tesSelN')) el('tesSelN').textContent = n;
};
// ---------- Reporte de documentos SUNAT (boletas/facturas/recibos emitidos) ----------
let RS_TIPOS = ['boleta', 'factura'], RS_MEDIOS = [], RS_MES = '', RS_DESDE = '', RS_HASTA = '', RS_MODO = 'pago';
const rsFechaRef = (p) => RS_MODO === 'emision' ? (String(p.emitido_at || '').slice(0, 10) || p.fecha || '') : (p.fecha || '');
const rsDocsFiltrados = () => {
  let docs = pagosSede().filter((p) => p.doc_tipo && RS_TIPOS.includes(p.doc_tipo));
  if (RS_MEDIOS.length) docs = docs.filter((p) => RS_MEDIOS.includes(p.medio || ''));
  if (RS_MES) docs = docs.filter((p) => rsFechaRef(p).slice(0, 7) === RS_MES);
  if (RS_DESDE) docs = docs.filter((p) => rsFechaRef(p) >= RS_DESDE);
  if (RS_HASTA) docs = docs.filter((p) => rsFechaRef(p) <= RS_HASTA);
  return docs.slice().sort((a, b) => rsFechaRef(a).localeCompare(rsFechaRef(b))
    || String(a.doc_serie || '').localeCompare(String(b.doc_serie || ''))
    || (a.doc_numero || 0) - (b.doc_numero || 0));
};
// Documento y nombre del cliente según el tipo emitido (factura: RUC/razón
// social · boleta: DNI/tutor o CLIENTE VARIOS · recibo: alumno)
function rsDatosDoc(p) {
  const j = p.jugador_id ? jugador(p.jugador_id) : null;
  const t = tutor(p.tutor_id) || {};
  if (p.doc_tipo === 'factura') return { doc: t.ruc || '—', nombre: t.razon_social || t.nombres || '—' };
  if (p.doc_tipo === 'boleta') return dniTutorOk(t.dni_tutor)
    ? { doc: t.dni_tutor, nombre: t.nombres || (j ? nom(j) : '—') }
    : { doc: '—', nombre: 'CLIENTE VARIOS' };
  return { doc: dniTutorOk(t.dni_tutor) ? t.dni_tutor : '—', nombre: j ? nom(j) : (t.nombres || '—') };
}
window.rsSet = (campo, v) => {
  if (campo === 'mes') RS_MES = v; else if (campo === 'desde') RS_DESDE = v;
  else if (campo === 'hasta') RS_HASTA = v; else if (campo === 'modo') RS_MODO = v;
  reporteDocsSunat();
};
window.rsToggleTipo = (t) => { RS_TIPOS = RS_TIPOS.includes(t) ? RS_TIPOS.filter((x) => x !== t) : [...RS_TIPOS, t]; reporteDocsSunat(); };
window.rsToggleMedio = (m) => { RS_MEDIOS = RS_MEDIOS.includes(m) ? RS_MEDIOS.filter((x) => x !== m) : [...RS_MEDIOS, m]; reporteDocsSunat(); };
window.reporteDocsSunat = () => {
  if (!(ROL === 'admin' || ROL === 'tesorero')) { toast('Solo Tesorería o el Administrador'); return; }
  const docsTodos = pagosSede().filter((p) => p.doc_tipo);
  const medios = [...new Set(docsTodos.map((p) => p.medio).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const docs = rsDocsFiltrados();
  const monto = (p) => p.total ?? p.monto ?? 0;
  const lblTipo = { boleta: 'Boleta', factura: 'Factura', recibo: 'Recibo' };
  const chipT = (t) => `<button onclick="rsToggleTipo('${t}')"
    class="rounded-full px-2.5 py-1 ring-1 ${RS_TIPOS.includes(t) ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'}">${lblTipo[t]}</button>`;
  const filas = docs.map((p) => { const d = rsDatosDoc(p);
    return [fmtDMY(p.fecha), p.emitido_at ? fmtDMY(String(p.emitido_at).slice(0, 10)) : '—',
      badge(lblTipo[p.doc_tipo] || p.doc_tipo, p.doc_tipo === 'factura' ? 'sky' : p.doc_tipo === 'recibo' ? 'slate' : 'emerald'),
      d.doc, d.nombre, S(monto(p)),
      `${p.doc_serie || ''}-${String(p.doc_numero || '').padStart(6, '0')}`, p.medio || '—'];
  });
  // Totales al final: por tipo de documento presente y total general
  const totales = ['boleta', 'factura', 'recibo'].filter((t) => docs.some((p) => p.doc_tipo === t))
    .map((t) => { const ds = docs.filter((p) => p.doc_tipo === t);
      return [`<b class="text-slate-600">Total ${lblTipo[t]}s</b>`, '', '', '', `${ds.length} doc(s)`,
        `<b>${S(ds.reduce((s, p) => s + monto(p), 0))}</b>`, '', '']; });
  if (docs.length) totales.push(['<b class="text-slate-700">TOTAL GENERAL</b>', '', '', '', `<b>${docs.length} doc(s)</b>`,
    `<b class="text-indigo-700">${S(docs.reduce((s, p) => s + monto(p), 0))}</b>`, '', '']);
  const hayFiltros = RS_MES || RS_DESDE || RS_HASTA || RS_MEDIOS.length;
  el('content').innerHTML = `
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-bold">📑 Reporte documentos SUNAT <span class="text-sm font-normal text-slate-400">· ${sede(SEDE_ACTUAL) ? sede(SEDE_ACTUAL).nombre_sede : ''}</span></h2>
      <div class="flex gap-2">
        <button onclick="rsExportarCSV()" class="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">⬇ Exportar CSV</button>
        <button onclick="go('tesoreria')" class="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">← Volver a Tesorería</button>
      </div>
    </div>
    <div class="mb-2 flex flex-wrap items-center gap-2 text-xs">
      <span class="text-slate-400">Tipo:</span>${['boleta', 'factura', 'recibo'].map(chipT).join('')}
      <label class="ml-2 flex items-center gap-1.5 text-slate-500">Mes
        <input type="month" value="${RS_MES}" onchange="rsSet('mes', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
      <label class="flex items-center gap-1.5 text-slate-500">Desde
        <input type="date" value="${RS_DESDE}" onchange="rsSet('desde', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
      <label class="flex items-center gap-1.5 text-slate-500">Hasta
        <input type="date" value="${RS_HASTA}" onchange="rsSet('hasta', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
      <label class="flex items-center gap-1.5 text-slate-500">Filtrar por
        <select onchange="rsSet('modo', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs">
          <option value="pago" ${RS_MODO === 'pago' ? 'selected' : ''}>Fecha de pago</option>
          <option value="emision" ${RS_MODO === 'emision' ? 'selected' : ''}>Fecha de emisión</option>
        </select></label>
      ${hayFiltros ? `<button onclick="RS_MES=''; RS_DESDE=''; RS_HASTA=''; RS_MEDIOS=[]; reporteDocsSunat()" class="text-indigo-600 hover:underline">✕ Quitar filtros</button>` : ''}
      <span class="text-slate-400">· ${docs.length} documento(s)</span>
    </div>
    <div class="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
      <span class="text-slate-400">Medios:</span>
      ${medios.map((m) => `<button onclick="rsToggleMedio('${m.replace(/'/g, "\\'").replace(/"/g, '&quot;')}')"
        class="rounded-full px-2.5 py-1 ring-1 ${RS_MEDIOS.includes(m) ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'}">${m}</button>`).join('') || '<span class="text-slate-300">sin medios registrados</span>'}
      ${RS_MEDIOS.length ? '<span class="text-slate-400">· puedes marcar varios</span>' : ''}
    </div>
    ${docs.length
      ? table(['F. Pago', 'F. Emisión', 'Tipo', 'DNI / RUC', 'Nombre', 'Monto', 'N° Documento', 'Medio'], [...filas, ...totales])
      : '<p class="text-sm text-slate-400">No hay documentos emitidos con esos filtros.</p>'}`;
};
window.rsExportarCSV = () => {
  const docs = rsDocsFiltrados();
  if (!docs.length) { toast('No hay documentos con esos filtros'); return; }
  const esc = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
  const cab = ['fecha_pago', 'fecha_emision', 'tipo_documento', 'dni_ruc', 'nombre', 'monto', 'numero_documento', 'medio_pago'];
  const lineas = docs.map((p) => { const d = rsDatosDoc(p);
    return [p.fecha, String(p.emitido_at || '').slice(0, 10), p.doc_tipo, d.doc === '—' ? '' : d.doc, d.nombre,
      (p.total ?? p.monto ?? 0).toFixed(2), `${p.doc_serie || ''}-${String(p.doc_numero || '').padStart(6, '0')}`, p.medio || ''].map(esc).join(','); });
  const csv = '\ufeff' + cab.join(',') + '\n' + lineas.join('\n');   // BOM para Excel
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `documentos_sunat_${RS_MES || HOY}.csv`;
  a.click();
  toast(`${docs.length} documento(s) exportados`);
};

window.exportarSunat = () => {
  const ids = [...document.querySelectorAll('.tesChk:checked')].map((c) => c.value);
  if (!ids.length) { toast('Marca al menos un documento de pago'); return; }
  const filas = ids.map((id) => DB.pagos.find((p) => p.id === id)).filter(Boolean);
  const noAprob = filas.filter((p) => p.estado !== 'aprobado').length;
  if (noAprob && !confirm(`${noAprob} de los seleccionados NO están aprobados en Tesorería. ¿Exportarlos igual?`)) return;
  const yaExp = filas.filter((p) => p.sunat_exportado).length;
  if (yaExp && !confirm(`${yaExp} de los seleccionados ya fueron exportados antes (📄). ¿Volver a exportarlos?`)) return;
  const esc = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
  const cab = ['fecha_pago', 'tipo_sugerido', 'doc_cliente', 'cliente', 'alumno', 'descripcion', 'moneda', 'total', 'medio_pago', 'num_operacion', 'estado', 'sede', 'id_pago'];
  const lineas = filas.map((p) => {
    const j = p.jugador_id ? jugador(p.jugador_id) : null;
    const t = tutor(p.tutor_id) || {};
    const dni = dniTutorOk(t.dni_tutor) ? t.dni_tutor : '';   // solo DNIs reales van al comprobante
    // Tutor con RUC → FACTURA (RUC + razón social); si no → BOLETA (DNI + nombre del tutor)
    const esFactura = !!t.ruc;
    const tipo = esFactura ? 'FACTURA' : 'BOLETA';
    const docCliente = esFactura ? t.ruc : dni;
    const cliente = esFactura ? (t.razon_social || '') : (t.nombres || '');
    const desc = (p.detalle || []).map((d) => `${d.concepto} S/ ${(+d.monto).toFixed(2)}`).join(' | ') || 'Servicios deportivos';
    return [p.fecha, tipo, docCliente, cliente, j ? nom(j) : '', desc, 'PEN', (p.total ?? p.monto ?? 0).toFixed(2),
      p.medio || '', p.num_operacion || '', p.estado, sede(p.sede_id) ? sede(p.sede_id).nombre_sede : '', p.id].map(esc).join(',');
  });
  const csv = '﻿' + cab.join(',') + '\n' + lineas.join('\n');   // BOM para Excel
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `sunat_pagos_${((sede(SEDE_ACTUAL) || {}).nombre_sede || 'sede').replace(/\s+/g, '_')}_${HOY}.csv`;
  a.click(); URL.revokeObjectURL(a.href);
  filas.forEach((p) => { p.sunat_exportado = HOY; });   // marca de control anti doble emisión
  toast(`✓ ${filas.length} pago(s) exportados para SUNAT · quedan marcados 📄`);
  SCREENS.tesoreria();
};

// ---------- Reporte de tutores: datos listos para emitir boleta/factura ----------
const dniTutorOk = (d) => /^\d{8}$/.test(d || '');   // DNI peruano válido (8 dígitos; excluye 0000 y S/D-…)
// Una fila por ALUMNO (activos y prospectos; las bajas no facturan) con los datos de su tutor
function filasReporteTutores() {
  return alumnosSede().filter((j) => j.estado_alumno !== 'baja').map((j) => {
    const t = tutor(j.tutor_id) || {};
    const boletaOk = dniTutorOk(t.dni_tutor) && !!t.nombres;
    const facturaOk = !!t.ruc && !!t.razon_social;
    const facturaAMedias = (!!t.ruc) !== (!!t.razon_social);
    // Teléfono: el del tutor; si está vacío o es solo el prefijo, cae al contacto del alumno
    const telT = (t.telefono_celular || '').trim();
    const telTutorReal = telT && telT !== '+51';
    const telefono = telTutorReal ? telT : ((j.telefono || '').trim().replace(/^\+51$/, '') || '');
    return { j, t, boletaOk, facturaOk, facturaAMedias, telefono, telDelAlumno: !telTutorReal && !!telefono };
  }).sort((a, b) => (a.boletaOk === b.boletaOk ? nom(a.j).localeCompare(nom(b.j), 'es') : a.boletaOk ? 1 : -1));
}
window.reporteTutores = () => {
  const filas = filasReporteTutores();
  const listos = filas.filter((f) => f.boletaOk).length;
  const conRuc = filas.filter((f) => f.facturaOk).length;
  const incompletos = filas.length - listos;
  el('content').innerHTML = `
    <button onclick="go('tesoreria')" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver a Tesorería</button>
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <h2 class="text-xl font-bold mr-2">👪 Tutores · datos de facturación</h2>
      <span class="text-sm text-slate-400">${sede(SEDE_ACTUAL).nombre_sede}</span>
      <span class="flex-1"></span>
      <button onclick="exportarReporteTutores()" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">⬇ Exportar a Excel</button>
    </div>
    <div class="mb-4 flex flex-wrap gap-2 text-xs">
      <span class="rounded-lg bg-emerald-50 ring-1 ring-emerald-200 text-emerald-700 px-3 py-2">Alumnos con boleta lista: <b>${listos}/${filas.length}</b></span>
      <span class="rounded-lg ${incompletos ? 'bg-rose-50 ring-rose-200 text-rose-700' : 'bg-slate-100 ring-slate-200 text-slate-500'} ring-1 px-3 py-2">Incompletos: <b>${incompletos}</b></span>
      <span class="rounded-lg bg-sky-50 ring-1 ring-sky-200 text-sky-700 px-3 py-2">Con RUC (factura): <b>${conRuc}</b></span>
    </div>
    ${table(['Alumno', 'Categoría', 'Nombre tutor', 'DNI tutor', 'Teléfono tutor', 'Mail tutor', 'RUC', 'Razón social', 'Boleta', ''],
      filas.map((f) => [
        `<b>${nom(f.j)}</b>`,
        anio(f.j.fecha_nacimiento),
        f.t.nombres || '<span class="text-rose-600 font-medium">(sin nombre)</span>',
        dniTutorOk(f.t.dni_tutor) ? f.t.dni_tutor : `<span class="text-rose-600 font-medium">${f.t.dni_tutor || '—'} ⚠</span>`,
        f.telefono ? `${f.telefono}${f.telDelAlumno ? ' <span class="text-[10px] text-amber-600" title="Tomado del contacto del alumno; el tutor no tiene teléfono propio">(del alumno)</span>' : ''}` : '<span class="text-slate-300">—</span>',
        f.t.email_tutor || '<span class="text-slate-300">—</span>',
        f.t.ruc || '<span class="text-slate-300">—</span>',
        f.t.razon_social || (f.facturaAMedias ? '<span class="text-amber-600">⚠ falta</span>' : '<span class="text-slate-300">—</span>'),
        f.boletaOk ? '<span class="text-emerald-600 font-medium">✓</span>' : '<span class="text-rose-600 font-medium">✗</span>',
        `<button onclick="formEditarAlumno('${f.j.id}'); njTab('personal')" class="text-indigo-600 hover:underline text-xs">Completar →</button>`,
      ]))}
    ${filas.length ? '' : '<p class="text-sm text-slate-400">No hay alumnos en esta sede.</p>'}`;
};
// Exportación a Excel (.xls con tabla HTML: Excel lo abre con columnas y formato)
window.exportarReporteTutores = () => {
  const filas = filasReporteTutores();
  const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const th = (t) => `<th style="background:#171e2e;color:#fff;padding:6px 10px;text-align:left">${t}</th>`;
  const td = (t, color) => `<td style="padding:5px 10px;border:1px solid #ddd;${color ? 'color:' + color + ';font-weight:bold;' : ''}">${t}</td>`;
  const rows = filas.map((f) => `<tr>
    ${td(esc(nom(f.j)))}
    ${td(anio(f.j.fecha_nacimiento))}
    ${td(esc(f.t.nombres || ''), f.t.nombres ? '' : '#c11d27')}
    ${td(esc(f.t.dni_tutor || ''), dniTutorOk(f.t.dni_tutor) ? '' : '#c11d27')}
    ${td(esc(f.telefono || '') + (f.telDelAlumno ? ' (del alumno)' : ''))}
    ${td(esc(f.t.email_tutor || ''))}
    ${td(esc(f.t.ruc || ''))}
    ${td(esc(f.t.razon_social || ''))}
    ${td(f.boletaOk ? 'SI' : 'NO', f.boletaOk ? '#0a7d4f' : '#c11d27')}
    ${td(f.facturaOk ? 'SI' : (f.facturaAMedias ? 'A MEDIAS' : ''), f.facturaOk ? '#0369a1' : (f.facturaAMedias ? '#b45309' : ''))}
  </tr>`).join('');
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body>
    <table border="0" cellspacing="0"><tr><td colspan="10" style="font-size:14pt;font-weight:bold;padding:8px 10px">Tutores · datos de facturación — ${esc(sede(SEDE_ACTUAL).nombre_sede)} — ${fmtDMY(HOY)}</td></tr>
    <tr>${['Alumno', 'Categoría', 'Nombre tutor', 'DNI tutor', 'Teléfono tutor', 'Mail tutor', 'RUC', 'Razón social', 'Listo boleta', 'Listo factura'].map(th).join('')}</tr>
    ${rows}</table></body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' }));
  a.download = `tutores_facturacion_${((sede(SEDE_ACTUAL) || {}).nombre_sede || 'sede').replace(/\s+/g, '_')}_${HOY}.xls`;
  a.click(); URL.revokeObjectURL(a.href);
  toast('✓ Reporte exportado a Excel');
};

// ---------- Aprobación de pagos (Tesorería) ----------
function pagoAprobCard(p) {
  const j = p.jugador_id ? jugador(p.jugador_id) : null;
  return `<div class="rounded-xl bg-white ring-1 ring-slate-200 p-3">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="font-medium truncate">${j ? nom(j) : 'DNI ' + ((tutor(p.tutor_id) || {}).dni_tutor || '—')}</div>
        <div class="text-xs text-slate-400">${p.medio || '—'}${p.num_operacion ? ' · Op. ' + p.num_operacion : ''} · pagado ${fmtDMY(p.fecha)}${regDMY(p) && regDMY(p) !== fmtDMY(p.fecha) ? ` · <span class="text-amber-600">reg. ${regDMY(p)}</span>` : ''}${p.voucher_url ? ' · voucher ✔' : ''}</div>
      </div>
      <div class="text-lg font-bold text-slate-800">${S(p.total ?? p.monto ?? 0)}</div>
    </div>
    <div class="mt-2 border-t border-slate-100 pt-2 space-y-1">
      ${(p.detalle || []).map((d) => `<div class="flex justify-between text-xs"><span>${badge(d.tipo, d.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${d.concepto}</span><span>${S(d.monto)}</span></div>`).join('')}
    </div>
    <div class="mt-2 flex justify-end gap-3 items-center">
      ${p.voucher_url ? `<button onclick="verComprobante('${p.id}')" class="text-indigo-600 hover:underline text-sm">🖼️ Ver comprobante</button>` : '<span class="text-xs text-amber-600">sin comprobante</span>'}
      <button onclick="gestionarPago('${p.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Aprobar / Rechazar</button>
    </div>
  </div>`;
}
// Posible duplicado: otro pago vigente (no rechazado) con el mismo medio y
// N° de operación — el mismo voucher presentado dos veces.
function pagoDuplicadoDe(p) {
  const op = String(p.num_operacion || '').trim();
  if (!op) return null;
  return DB.pagos.find((x) => x.id !== p.id && x.estado !== 'rechazado'
    && x.medio === p.medio && String(x.num_operacion || '').trim() === op) || null;
}
// Revisión del pago estilo ERP: voucher en grande a la izquierda y, en la misma
// pantalla, corrección de medio, fecha de pago, N° de operación y montos por
// cargo (se aplican al Aprobar). En móvil las columnas se apilan.
window.gestionarPago = (id) => {
  const p = DB.pagos.find((x) => x.id === id); if (!p) return;
  const j = p.jugador_id ? jugador(p.jugador_id) : null;
  const medios = mediosPagoSede();
  const dup = pagoDuplicadoDe(p);
  const dupJ = dup && dup.jugador_id ? jugador(dup.jugador_id) : null;
  const imgVoucher = (u) => `<img src="${u}" onclick="verComprobante('${id}')" class="w-full max-h-[68vh] object-contain rounded-lg ring-1 ring-slate-200 cursor-zoom-in bg-slate-50" title="Clic para ampliar">`;
  openModal('Aprobar / Rechazar pago', `
    <div class="grid gap-5 md:grid-cols-2">
      <div>
        <div class="text-xs font-medium text-slate-500 mb-1">Comprobante</div>
        ${voucherSrc(p) ? imgVoucher(voucherSrc(p))
          : p.voucher_url && String(p.voucher_url).startsWith('vstore:')
            ? `<div id="apVoucherBox" class="rounded-lg ring-1 ring-slate-200 p-10 text-center text-xs text-slate-400">⏳ cargando comprobante…</div>`
            : '<p class="rounded-lg ring-1 ring-amber-200 bg-amber-50 p-4 text-xs text-amber-700">⚠️ Este pago no tiene comprobante adjunto.</p>'}
      </div>
      <div>
        ${dup ? `
        <div class="mb-3 rounded-lg bg-rose-50 ring-1 ring-rose-300 p-3">
          <div class="text-sm font-bold text-rose-700">⚠️ PAGO DUPLICADO</div>
          <p class="mt-0.5 text-xs text-rose-700">Ya existe un pago <b>${dup.estado === 'aprobado' ? 'aprobado' : 'pendiente'}</b> con el mismo medio y N° de operación
            (${dup.medio} · ${fmtDMY(dup.fecha)} · Op. ${dup.num_operacion}) por <b>${S(dup.total ?? dup.monto ?? 0)}</b>
            de <b>${dupJ ? nom(dupJ) : '—'}</b>. Podría ser un duplicado — verifica antes de aprobar.</p>
          ${dup.voucher_url ? `<button type="button" onclick="verComprobante('${dup.id}')" class="mt-1 text-xs font-medium text-rose-700 underline hover:text-rose-900">Revisar voucher del pago inicial →</button>` : ''}
        </div>` : ''}
        <p class="text-sm mb-1"><b>${j ? nom(j) : ''}</b> · Total <b id="apTotal">${S(p.total ?? p.monto ?? 0)}</b></p>
        <p class="text-xs text-slate-400 mb-3">Registrado por <b>${String(p.registrado_por || '—').replace(/</g, '&lt;')}</b> · ${regDMY(p) || fmtDMY(p.fecha)}</p>
        ${p.comentario ? `<div class="mb-3 rounded-lg bg-amber-50 ring-1 ring-amber-200 px-3 py-2 text-xs text-amber-800">💬 <b>Comentario del registro:</b> ${String(p.comentario).replace(/</g, '&lt;')}</div>` : ''}
        <div class="text-xs font-medium text-slate-500 mb-1">Cargos pagados <span class="font-normal text-slate-400">· corrige el monto si no coincide con el voucher</span></div>
        <div class="rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100 mb-3">
          ${(p.detalle || []).map((d, k) => `<div class="flex items-center justify-between gap-2 px-3 py-2 text-sm">
            <span class="min-w-0">${badge(d.tipo, d.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${d.concepto}</span>
            <span class="flex items-center gap-1 shrink-0 text-xs text-slate-400">S/
              <input id="apm_${k}" type="number" step="0.01" min="0.01" value="${d.monto}" oninput="apRecalc('${id}')"
                class="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right"></span>
          </div>`).join('') || '<div class="px-3 py-2 text-xs text-slate-400">Sin detalle de cargos</div>'}
        </div>
        <div class="grid grid-cols-3 gap-3">
          ${field('Medio de pago', select('ap_medio', medios.map((m) => ({ v: m.nombre, t: m.nombre })), ''))}
          ${field('Fecha de pago', input('ap_fecha', `type="date" value="${p.fecha || HOY}"`))}
          ${field('N° de operación', input('ap_op', `value="${String(p.num_operacion || '').replace(/"/g, '&quot;')}" placeholder="—"`))}
        </div>
        ${field('Observación de Tesorería', `<textarea id="ap_obs" rows="2" placeholder="Opcional al aprobar · OBLIGATORIA al rechazar (ej. voucher ilegible, monto no coincide, operación no encontrada)" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>`)}
        <p class="text-[11px] text-slate-400 mb-2">Las correcciones se guardan al aprobar. Al rechazar, los cargos vuelven a pendientes y el motivo queda visible en el historial del alumno.</p>
        <div class="mt-1 flex items-center justify-between gap-2">
          <button type="button" onclick="rechazarPagoDoc('${id}')" class="rounded-lg px-4 py-2.5 text-sm font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">Rechazar</button>
          <button type="button" onclick="aprobarPagoDoc('${id}')" class="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">Aprobar</button>
        </div>
      </div>
    </div>`, 'xl');
  if (el('ap_medio')) el('ap_medio').value = p.medio || (medios[0] && medios[0].nombre) || '';
  // Voucher en Storage: resolver la URL firmada después de abrir el modal
  if (!voucherSrc(p) && p.voucher_url && String(p.voucher_url).startsWith('vstore:')) {
    urlVoucher(p.voucher_url)
      .then((u) => { if (el('apVoucherBox')) el('apVoucherBox').outerHTML = imgVoucher(u); })
      .catch((e) => { if (el('apVoucherBox')) el('apVoucherBox').textContent = '⚠ No se pudo cargar: ' + (e.message || e); });
  }
};
window.apRecalc = (id) => {
  const p = DB.pagos.find((x) => x.id === id); if (!p) return;
  const total = (p.detalle || []).reduce((s, d, k) => s + ((el('apm_' + k) && parseFloat(el('apm_' + k).value)) || 0), 0);
  if (el('apTotal')) el('apTotal').textContent = S(Math.round(total * 100) / 100);
};
window.aprobarPagoDoc = (id) => {
  const p = DB.pagos.find((x) => x.id === id); if (!p || p.estado !== 'pendiente') return; // sin reversión: solo pendientes
  // 1) Validar las correcciones de monto (tope: lo pendiente del cargo + lo de este pago)
  const det = p.detalle || [];
  const nuevos = det.map((d, k) => el('apm_' + k) ? Math.round((parseFloat(el('apm_' + k).value) || 0) * 100) / 100 : d.monto);
  for (let k = 0; k < det.length; k++) {
    if (!(nuevos[k] > 0)) { toast(`⚠ Ingresa un monto mayor a 0 en "${det[k].concepto}"`); return; }
    const c = DB.cargos.find((x) => x.id === det[k].cargo_id);
    if (c) {
      const tope = Math.round(((c.monto - (c.pagado_monto || 0)) + det[k].monto) * 100) / 100;
      if (nuevos[k] > tope + 0.001) { toast(`⚠ El monto de "${det[k].concepto}" supera lo pendiente (${S(tope)})`); return; }
    }
  }
  // 2) Aplicar: ajustar lo abonado en cada cargo por la diferencia
  det.forEach((d, k) => {
    if (nuevos[k] === d.monto) return;
    const c = DB.cargos.find((x) => x.id === d.cargo_id);
    if (c) {
      c.pagado_monto = Math.round(((c.pagado_monto || 0) - d.monto + nuevos[k]) * 100) / 100;
      c.estado = c.pagado_monto >= c.monto ? 'pagado' : (c.pagado_monto > 0 ? 'parcial' : 'por_pagar');
    }
    d.monto = nuevos[k];
  });
  if (det.length) p.total = Math.round(nuevos.reduce((s, m) => s + m, 0) * 100) / 100;
  p.medio = val('ap_medio') || p.medio;
  const f = val('ap_fecha'); if (f) p.fecha = f;
  if (el('ap_op')) p.num_operacion = val('ap_op').trim();
  if (p.jugador_id) liquidarCargosGratis(p.jugador_id);
  // Observación del tesorero: se suma al comentario del pago (visible en historial)
  const obsA = (el('ap_obs') && val('ap_obs').trim()) || '';
  if (obsA) p.comentario = [p.comentario, `Tesorería: ${obsA}`].filter(Boolean).join(' · ');
  p.estado = 'aprobado'; p.fecha_aprobacion = HOY;
  closeModal(); toast('Pago aprobado'); go('aprobar');
  syncAhora();   // persistir de inmediato (operación de dinero)
};
window.rechazarPagoDoc = (id) => {
  const p = DB.pagos.find((x) => x.id === id); if (!p || p.estado !== 'pendiente') return; // sin reversión: solo pendientes
  // El motivo del rechazo es OBLIGATORIO: queda en el pago y en el historial
  const motivo = (el('ap_obs') && val('ap_obs').trim()) || '';
  if (!motivo) { toast('⚠ Escribe el motivo del rechazo en "Observación de Tesorería"'); el('ap_obs') && el('ap_obs').focus(); return; }
  p.motivo_rechazo = motivo;
  p.medio = val('ap_medio') || p.medio;
  p.estado = 'rechazado'; p.fecha_rechazo = HOY;
  revertirCargosPago(p);   // los CR/CNR vuelven a Pendiente de Pago
  closeModal(); toast('Pago rechazado · cargos vueltos a pendientes'); go('aprobar');
  syncAhora();   // persistir de inmediato (operación de dinero)
};
function revertirCargosPago(p) {
  (p.detalle || []).forEach((d) => {
    const c = DB.cargos.find((x) => x.id === d.cargo_id);
    if (!c) return;
    c.pagado_monto = Math.max(0, (c.pagado_monto || 0) - d.monto);
    c.estado = (c.monto > 0 && c.pagado_monto >= c.monto) ? 'pagado' : (c.pagado_monto > 0 ? 'parcial' : 'por_pagar');
  });
  if (p.jugador_id) liquidarCargosGratis(p.jugador_id);   // la promo dejó de estar pagada → su mes gratis vuelve a pendiente
}
// Eliminar un pago registrado por error (solo Administrador y SOLO si aún no
// tiene comprobante emitido — con boleta/factura SUNAT no se elimina): sus
// cargos vuelven a pendiente de pago y el documento desaparece del historial.
window.eliminarPagoAdmin = async (pid, jid) => {
  if (ROL !== 'admin') { toast('Solo el Administrador puede eliminar pagos'); return; }
  const p = DB.pagos.find((x) => x.id === pid);
  if (!p) return;
  if (p.doc_tipo) { toast('No se puede eliminar: ya tiene comprobante emitido'); return; }
  const tot = p.total ?? p.monto ?? 0;
  if (!confirm(`¿Eliminar el pago de ${S(tot)} del ${fmtDMY(p.fecha)}?\n\nSus cargos volverán a PENDIENTE DE PAGO y el documento desaparecerá del historial. Esta acción no se puede deshacer.`)) return;
  if (p.estado !== 'rechazado') revertirCargosPago(p);   // un rechazado ya devolvió sus montos
  // FK pago_cargo en la BD: primero se vacía el detalle (el sync borra los
  // renglones del servidor al upsertar el pago) y en un segundo pase se
  // elimina la fila del pago, ya sin renglones que la bloqueen
  p.detalle = [];
  await syncAhora();
  DB.pagos = DB.pagos.filter((x) => x.id !== pid);
  toast('Pago eliminado · sus cargos volvieron a pendientes');
  await syncAhora();
  if (jid) { renderCuenta(jid); if (el('nj_pagos')) el('nj_pagos').innerHTML = pagosDocsHTML(jid); }
};
// data:/demo se resuelve al instante; 'vstore:' requiere URL firmada (async)
const voucherSrc = (p) => {
  if (!p || !p.voucher_url) return null;
  const v = String(p.voucher_url);
  return v.startsWith('data:') ? v : v.startsWith('vstore:') ? null : VOUCHER_DEMO;
};
// Visor de imagen superpuesto (lightbox): se abre ENCIMA del modal activo y al
// cerrarse no lo toca — el zoom del voucher ya no pierde la ventana de pago.
window.zoomImg = (src, caption) => {
  const ov = document.createElement('div');
  ov.className = 'fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-900/85 p-4 cursor-zoom-out';
  ov.innerHTML = `
    <img src="${src}" class="max-h-[88vh] max-w-full rounded-lg shadow-2xl" onclick="event.stopPropagation()" style="cursor:default">
    ${caption ? `<div class="mt-2 text-xs text-white/70">${caption}</div>` : ''}
    <button class="absolute top-3 right-5 text-4xl leading-none text-white/80 hover:text-white">&times;</button>`;
  ov.onclick = () => ov.remove();
  document.body.appendChild(ov);
};
window.verComprobante = async (id) => {
  const p = DB.pagos.find((x) => x.id === id); if (!p) return;
  if (!p.voucher_url) { toast('Este pago no tiene comprobante'); return; }
  let src;
  try { src = await urlVoucher(p.voucher_url); }
  catch (e) { toast('⚠ No se pudo cargar el comprobante: ' + (e.message || e)); return; }
  zoomImg(src, `${p.medio || ''}${p.num_operacion ? ' · Op. ' + p.num_operacion : ''} · ${fmtDMY(p.fecha)}`);
};

// Documentos de pago del alumno
// Fecha de registro del sistema de un pago (created_at de la BD), en dd/mm/yyyy
function regDMY(p) {
  if (!p.created_at) return '';
  const d = new Date(p.created_at);
  return isNaN(d) ? '' : fmtDMY(isoDate(d));
}
// Los meses GRATIS de una promoción se muestran DENTRO del documento de pago
// que liquidó sus meses pagados (y en su comprobante), no como tarjeta aparte.
// Regla: el gratis se adjudica al ÚLTIMO pago no rechazado que tocó esa promo.
function gratisLiquidadosEnPago(p) {
  if (!p || p.estado === 'rechazado') return [];
  const keyDe = (cid) => { const c = DB.cargos.find((x) => x.id === cid); return c && c.promo && c.inscripcion_id ? c.inscripcion_id + '|' + c.promo : null; };
  const keys = new Set((p.detalle || []).map((d) => keyDe(d.cargo_id)).filter(Boolean));
  if (!keys.size) return [];
  return DB.cargos.filter((g) => g.jugador_id === p.jugador_id && g.gratis && g.promo && g.inscripcion_id
    && keys.has(g.inscripcion_id + '|' + g.promo)
    && (() => {
      const k = g.inscripcion_id + '|' + g.promo;
      const cand = DB.pagos.filter((q) => q.estado !== 'rechazado' && q.jugador_id === p.jugador_id
        && (q.detalle || []).some((d) => keyDe(d.cargo_id) === k))
        .sort((a, b) => ((a.fecha || '') + (a.created_at || '')).localeCompare((b.fecha || '') + (b.created_at || '')));
      return cand.length && cand[cand.length - 1].id === p.id;
    })());
}
function pagosDocsHTML(jid) {
  // Gratis ya adjudicados a un pago: no se repiten como tarjeta independiente
  const adjudicados = new Set();
  DB.pagos.filter((p) => p.jugador_id === jid).forEach((p) => gratisLiquidadosEnPago(p).forEach((g) => adjudicados.add(g.id)));
  const docs = DB.pagos.filter((p) => p.jugador_id === jid).map((p) => {
    const gratisDe = gratisLiquidadosEnPago(p);
    // Un pago rechazado no cuenta: sus cargos ya volvieron a pendientes y el
    // documento queda solo como constancia (atenuado, monto tachado).
    const rech = p.estado === 'rechazado';
    const pend = p.estado === 'pendiente';
    return { f: p.fecha || '', html: `
    <div class="rounded-xl ring-1 ${rech ? 'ring-rose-200 bg-rose-50/40 opacity-80' : 'ring-slate-200'} p-4 mb-3">
      <div class="flex items-start justify-between">
        <div>
          <div class="font-semibold">Documento de pago · ${fmtDMY(p.fecha)}
            ${rech ? badge('Rechazado', 'rose') : pend ? badge('Pendiente de aprobación', 'amber') : ''}</div>
          <div class="text-xs text-slate-500">${p.medio || ''}${p.num_operacion ? ` · Op. ${p.num_operacion}` : ''}</div>
          <div class="text-[11px] text-slate-400">Fecha de pago: ${fmtDMY(p.fecha)}${regDMY(p) ? ` · Registrado en sistema: ${regDMY(p)}${regDMY(p) !== fmtDMY(p.fecha) ? ' <span class="text-amber-600">(regularización)</span>' : ''}` : ''}</div>
          ${rech ? `<div class="text-[11px] text-rose-600 mt-0.5">✕ Rechazado${p.fecha_rechazo ? ' el ' + fmtDMY(p.fecha_rechazo) : ''} · los cargos volvieron a pendientes de pago</div>
            ${p.motivo_rechazo ? `<div class="mt-1 rounded-lg bg-rose-50 px-2 py-1 text-[11px] text-rose-700 ring-1 ring-rose-200">Motivo del rechazo: <b>${String(p.motivo_rechazo).replace(/</g, '&lt;')}</b></div>` : ''}` : ''}
          ${p.comentario ? `<div class="mt-0.5 text-[11px] text-amber-700">💬 ${String(p.comentario).replace(/</g, '&lt;')}</div>` : ''}
        </div>
        <div class="text-right shrink-0">
          <div class="text-lg font-bold ${rech ? 'text-slate-400 line-through' : 'text-emerald-600'}">${S(p.total ?? p.monto ?? 0)}</div>
          ${p.voucher_url ? `<button type="button" onclick="verComprobante('${p.id}')" class="mt-1 text-xs text-indigo-600 hover:underline">🖼️ Ver voucher</button>` : ''}
          ${p.doc_tipo ? `<button type="button" onclick="verComprobantePago('${p.id}')" class="mt-1 block w-full text-right text-xs text-indigo-600 hover:underline">${p.doc_tipo === 'recibo' ? '🧾 Recibo' : p.doc_tipo === 'factura' ? '📄 Factura' : '📄 Boleta'} ${p.doc_serie || ''}-${p.doc_numero || ''}</button>`
            : rech ? '' : `<button type="button" onclick="verComprobantePago('${p.id}')" title="Vista previa del recibo (aún sin emitir)" class="mt-1 block w-full text-right text-xs text-slate-500 hover:text-indigo-600 hover:underline">🧾 Comprobante</button>`}
          ${ROL === 'admin' && !p.doc_tipo && !rech ? `<button type="button" onclick="eliminarPagoAdmin('${p.id}','${jid}')" title="Pago registrado por error: lo elimina y sus cargos vuelven a pendiente de pago (solo pagos SIN comprobante emitido)" class="mt-1 block w-full text-right text-xs text-rose-500 hover:underline">🗑 Eliminar pago</button>` : ''}
        </div>
      </div>
      <div class="mt-2 border-t border-slate-100 pt-2 space-y-1 ${rech ? 'opacity-60' : ''}">
        ${(p.detalle || []).map((d) => `<div class="flex justify-between text-sm">
          <span>${badge(d.tipo, d.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${d.concepto}</span>
          <span class="${rech ? 'line-through text-slate-400' : ''}">${S(d.monto)}</span></div>`).join('') || '<div class="text-xs text-slate-400">Sin detalle de cargos</div>'}
        ${gratisDe.map((g) => `<div class="flex justify-between text-sm">
          <span>${badge('CR', 'indigo')} ${g.concepto} ${g.descripcion || ''} <span class="rounded bg-emerald-100 px-1 text-[10px] font-bold text-emerald-700">🎁 PROMO ${g.promo}</span></span>
          <span class="font-medium text-emerald-600">Gratis</span></div>`).join('')}
      </div>
    </div>` };
  });
  // CR de S/ 0 liquidados sin documento (beca / mes gratis de promo): figuran en el
  // historial para poder verificar la continuidad de las fechas de corte del alumno
  DB.cargos.filter((c) => c.jugador_id === jid && !(c.monto > 0) && c.estado === 'pagado' && !adjudicados.has(c.id))
    .forEach((c) => docs.push({ f: c.ciclo_inicio || (c.periodo ? c.periodo + '-01' : ''), html: `
    <div class="rounded-xl ring-1 ring-emerald-200 bg-emerald-50/50 p-4 mb-3">
      <div class="flex items-start justify-between">
        <div>
          <div class="font-semibold">${c.promo ? `Mes gratis · Promo ${c.promo}` : 'Beca'} <span class="text-xs font-normal text-slate-400">· liquidado sin pago</span></div>
          <div class="text-xs text-slate-500 mt-0.5">${badge(c.tipo, c.tipo === 'CNR' ? 'fuchsia' : 'indigo')} ${c.concepto} ${c.descripcion || ''}</div>
        </div>
        <div class="text-lg font-bold text-emerald-600 shrink-0">${S(0)}</div>
      </div>
    </div>` }));
  if (!docs.length) return '<p class="text-sm text-slate-400">Sin documentos de pago aún.</p>';
  return docs.sort((a, b) => (a.f < b.f ? 1 : -1)).map((d) => d.html).join('');
}

// Documento descargable del estado de cuenta (con cabecera de la sede)
window.formDocumentoCuenta = (jid) => {
  const j = jugador(jid);
  const sd = sede(j.sede_id);
  const a = DB.academia;
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const pend = DB.cargos.filter((c) => c.jugador_id === jid && saldoC(c) > 0)
    .sort((x, y) => ((x.periodo || '') < (y.periodo || '') ? -1 : 1));
  const total = pend.reduce((s, c) => s + saldoC(c), 0);
  const arch = nom(j).replace(/\s+/g, '_');
  openModal('Estado de cuenta', `
    <div id="docCuenta" class="bg-white">
      ${sd && sd.cabecera_url
        ? `<img src="${sd.cabecera_url}" class="w-full block object-cover">`
        : `<div class="bg-indigo-600 text-white px-4 py-5 text-center"><div class="text-lg font-bold">${a.nombre_academia}</div><div class="text-sm opacity-80">${sd ? sd.nombre_sede : ''}</div></div>`}
      <div class="px-4 py-4">
        <div class="flex items-start justify-between mb-3">
          <div>
            <div class="text-[11px] uppercase tracking-wide text-slate-400">Alumno</div>
            <div class="font-semibold text-slate-800">${nom(j)}</div>
            <div class="text-xs text-slate-400">Categoría ${anio(j.fecha_nacimiento)}${sd ? ' · ' + sd.nombre_sede : ''}</div>
          </div>
          <div class="text-right">
            <div class="text-[11px] uppercase tracking-wide text-slate-400">Fecha</div>
            <div class="text-sm text-slate-700">${fmtDMY(HOY)}</div>
          </div>
        </div>
        <div class="text-sm font-semibold text-slate-700 mb-1">Estado de cuenta — cargos pendientes</div>
        <table class="w-full text-sm border-t border-slate-200">
          <thead><tr class="text-left text-slate-500"><th class="py-1.5 font-medium">Concepto</th><th class="py-1.5 font-medium text-center">Vence</th><th class="py-1.5 font-medium text-right">Monto</th></tr></thead>
          <tbody>
            ${pend.length ? pend.map((c) => {
              const vencido = c.fecha_vencimiento && c.fecha_vencimiento < HOY;
              return `<tr class="border-t border-slate-100">
                <td class="py-1.5 pr-2">${c.tipo} · ${descCargo(c)}</td>
                <td class="py-1.5 text-center ${vencido ? 'text-rose-600 font-medium' : 'text-slate-500'}">${c.fecha_vencimiento ? fmtDMY(c.fecha_vencimiento) : '—'}</td>
                <td class="py-1.5 text-right">${S(saldoC(c))}</td></tr>`;
            }).join('') : '<tr><td colspan="3" class="py-3 text-center text-slate-400">Sin cargos pendientes.</td></tr>'}
          </tbody>
          <tfoot><tr class="border-t-2 border-slate-300 font-bold"><td class="py-2" colspan="2">Total a pagar</td><td class="py-2 text-right text-rose-600">${S(total)}</td></tr></tfoot>
        </table>
        ${sd && sd.telefono_coordinador ? `<div class="mt-3 text-xs text-slate-400">Consultas: ${sd.telefono_coordinador}</div>` : ''}
      </div>
    </div>
    <div class="flex flex-wrap justify-end gap-2 mt-3">
      <button onclick="descargarDocCuenta('${arch}')" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">📥 Descargar</button>
      <button onclick="compartirDocCuenta('${arch}')" class="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">📲 Compartir</button>
    </div>`);
};
function docCanvas() { return html2canvas(el('docCuenta'), { scale: 2, backgroundColor: '#ffffff', useCORS: true }); }
window.descargarDocCuenta = async (nombre) => {
  if (typeof html2canvas === 'undefined') { toast('No se pudo cargar el generador de imagen'); return; }
  const canvas = await docCanvas();
  const link = document.createElement('a');
  link.download = `estado_cuenta_${nombre}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};
window.compartirDocCuenta = async (nombre) => {
  if (typeof html2canvas === 'undefined') { toast('No se pudo cargar el generador de imagen'); return; }
  const canvas = await docCanvas();
  canvas.toBlob(async (blob) => {
    const file = new File([blob], `estado_cuenta_${nombre}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Estado de cuenta' }); } catch (e) { /* cancelado */ }
    } else {
      const link = document.createElement('a'); link.download = file.name; link.href = canvas.toDataURL('image/png'); link.click();
      toast('Imagen descargada · adjúntala en WhatsApp');
    }
  }, 'image/png');
};

// ---------- Seguimiento de clase de prueba (bitácora: fecha + usuario) ----------
// Varias observaciones por alumno: el profesor anota en campo y ventas hace el
// segundo seguimiento si el prospecto no se matricula.
function usuarioActual() {
  if (PERFIL) {
    const n = PERFIL.email ? PERFIL.email.split('@')[0] : '';
    return (n ? n + ' · ' : '') + (PERFIL.rol || '') || ROL;
  }
  return ROL;
}
function seguimientoHTML(j) {
  const items = [...(j.seguimiento || [])].reverse();   // más reciente arriba
  return `
    <div class="mb-4 rounded-lg bg-fuchsia-50/60 ring-1 ring-fuchsia-200 p-3">
      <div class="text-xs font-semibold text-fuchsia-700 mb-1.5">📝 Seguimiento de clase de prueba</div>
      <div class="flex gap-2 mb-2">
        <input id="seg_txt" placeholder="Observación (profesor en campo, seguimiento de ventas…)"
          onkeydown="if(event.key==='Enter'){event.preventDefault();agregarSeguimiento('${j.id}');}"
          class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
        <button type="button" onclick="agregarSeguimiento('${j.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Agregar</button>
      </div>
      ${items.length ? `<div class="space-y-1.5 max-h-36 overflow-y-auto">${items.map((s) => `
        <div class="text-xs">
          <span class="text-slate-400">${fmtDMY(String(s.fecha).slice(0, 10))} · <b class="text-slate-500">${String(s.usuario || '—').replace(/</g, '&lt;')}</b>:</span>
          <span class="text-slate-700">${String(s.texto || '').replace(/</g, '&lt;')}</span>
        </div>`).join('')}</div>` : '<p class="text-[11px] text-slate-400">Sin observaciones aún.</p>'}
    </div>`;
}
window.agregarSeguimiento = (jid) => {
  const txt = (val('seg_txt') || '').trim();
  if (!txt) { toast('Escribe la observación'); return; }
  const j = jugador(jid);
  j.seguimiento = [...(j.seguimiento || []), { fecha: new Date().toISOString(), usuario: usuarioActual(), texto: txt }];
  if (el('segBox')) el('segBox').innerHTML = seguimientoHTML(j);
  refrescarReporteNP();   // si el reporte de Clases de prueba está detrás, se actualiza al instante
  toast('Observación registrada ✓');
};
// Re-render del reporte Nuevos/Clases de prueba si está abierto de fondo (el
// modal de la ficha vive aparte, así que no se cierra)
function refrescarReporteNP() {
  const rep = el('repNP');
  if (rep) reporteNuevosPruebas(rep.dataset.tab);
}
// No asistió a la clase de prueba → reprogramar: cambia la fecha y deja
// constancia automática en la bitácora de seguimiento
window.reprogramarPrueba = (jid, f) => {
  const j = jugador(jid);
  if (!j || !f || f === j.prueba_fecha) return;
  const antes = j.prueba_fecha;
  j.prueba_fecha = f;
  j.seguimiento = [...(j.seguimiento || []), { fecha: new Date().toISOString(), usuario: usuarioActual(),
    texto: `🔁 Clase de prueba reprogramada del ${fmtDMY(antes)} al ${fmtDMY(f)}` }];
  if (el('segBox')) el('segBox').innerHTML = seguimientoHTML(j);
  refrescarReporteNP();
  toast(`🎈 Clase de prueba reprogramada al ${fmtDMY(f)}`);
};

// Ficha / mantenimiento de alumno (editar)
window.formEditarAlumno = (jid) => {
  const j = jugador(jid);
  if (!j) return;
  NJ_FOTO = j.foto_url || null;
  CR_EDIT_ID = null;
  FICHA_CR_INSC = null;
  FICHA_CORTE_INSC = null;
  FICHA_ADD_TRACK = false;
  FICHA_ADD_CNR = false;
  FICHA_ADD_EVAL = false;
  openModal(nom(j), `
    <form onsubmit="guardarEdicionAlumno(event,'${jid}')">
      <p class="mb-3 text-xs text-slate-500">Categoría <b>${anio(j.fecha_nacimiento)}</b> (inmutable)
        · Estado: ${badge(j.estado_alumno === 'activo' ? 'Activo' : j.estado_alumno === 'prospecto' ? 'Prospecto' : 'Baja', j.estado_alumno === 'activo' ? 'emerald' : j.estado_alumno === 'prospecto' ? 'fuchsia' : 'slate')}
        ${j.estado_alumno === 'baja' ? `· Fecha de baja: <input type="date" value="${j.baja_fecha || ''}" onchange="editarFechaBaja('${jid}', this.value)"
          class="rounded border border-slate-300 px-1.5 py-0.5 text-xs bg-white" title="Corrige el mes real de la baja (cuenta para el cierre mensual)">
          ${j.baja_motivo ? `· Motivo: <b class="text-rose-600">${j.baja_motivo}</b>` : ''}
          ${j.baja_comentario ? `<span class="cursor-help" title="${String(j.baja_comentario).replace(/"/g, '&quot;')}">💬</span>` : ''}` : ''}
        ${j.fecha_registro ? `· Inscrito: <b>${fmtDMY(j.fecha_registro)}</b>` : ''}
        ${j.registrado_por ? `· Registró: <b>${String(j.registrado_por).replace(/</g, '&lt;')}</b>` : ''}
        ${j.estado_alumno === 'prospecto' && j.prueba_fecha ? `· 🎈 Clase de prueba: <input type="date" value="${j.prueba_fecha}"
          onchange="reprogramarPrueba('${jid}', this.value)" title="¿No asistió? Cámbiala para reprogramarla (queda anotado en el seguimiento)"
          class="rounded border border-slate-300 px-1.5 py-0.5 text-xs bg-white">${j.prueba_track_id && track(j.prueba_track_id) ? ' · ' + track(j.prueba_track_id).nombre_track : ''}` : ''}</p>
      ${(j.estado_alumno === 'prospecto' || j.fue_prospecto || (j.seguimiento || []).length) ? `<div id="segBox">${seguimientoHTML(j)}</div>` : ''}
      ${njFormBody(j, jid)}
      <div class="sticky bottom-0 -mx-5 md:-mx-6 -mb-5 mt-4 flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 md:px-6 py-3">
        <div class="flex items-center gap-1">
        ${j.estado_alumno === 'prospecto'
          ? `<div class="flex gap-2">
              <button type="button" onclick="convertirProspecto('${jid}')" class="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">✓ Convertir en alumno</button>
              <button type="button" onclick="descartarProspecto('${jid}')" class="rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">Descartar</button>
            </div>`
          : `<button type="button" onclick="toggleBajaAlumno('${jid}')"
          class="rounded-lg px-3 py-2 text-sm ${j.estado_alumno === 'activo' ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'}">
          ${j.estado_alumno === 'activo' ? 'Dar de baja' : 'Reactivar'}</button>`}
        ${ROL === 'admin' ? `<button type="button" onclick="formFusionAlumno('${jid}')" title="Une este registro con un duplicado del mismo alumno conservando pagos y datos" class="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">🔀 Fusionar duplicado</button>` : ''}
        </div>
        <div class="flex gap-2">
          ${DB.cargos.some((c) => c.jugador_id === jid && c.estado !== 'pagado')
            ? `<button type="button" onclick="formPagoAlumno('${jid}')" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">💳 Registrar pago</button>` : ''}
          <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Guardar</button>
        </div>
      </div>
    </form>`, 'xl');   // modal ancho: la ficha concentra toda la información del alumno
  // Cabecera enriquecida de la ficha: nombre grande, sede debajo y logo de la
  // sede a la derecha (openModal la restaura al abrir cualquier otro modal)
  const sd = sede(j.sede_id);
  const mt = el('modalTitle');
  if (mt) {
    mt.classList.remove('truncate'); mt.classList.add('w-full');
    mt.innerHTML = `
      <div class="flex w-full items-center justify-between gap-3 pr-2">
        <div class="min-w-0">
          <div class="truncate text-xl font-bold leading-tight">${nom(j)}</div>
          ${sd ? `<div class="truncate text-xs font-normal text-slate-500">📍 ${sd.nombre_sede}</div>` : ''}
        </div>
        ${sd && sd.logo_url ? `<img src="${sd.logo_url}" alt="${sd.nombre_sede}" class="h-11 w-11 shrink-0 rounded-full bg-white object-contain ring-1 ring-slate-200">` : ''}
      </div>`;
  }
};
window.guardarEdicionAlumno = async (e, jid) => {
  e.preventDefault();
  if (!val('nj_nombre') || !val('nj_apellido') || !val('nj_fnac')) { toast('Completa nombre, apellido y fecha'); njTab('personal'); return; }
  const j = jugador(jid);
  // Foto nueva al Storage público (la fila guarda solo la URL); si falla, queda embebida
  if (esDataURL(NJ_FOTO) && window.AcademiasDB && AcademiasDB.on) {
    try { NJ_FOTO = await subirMediaPublica(NJ_FOTO, `${AcademiasDB.academiaId}/fotos/alumno-${jid}.jpg`); }
    catch (ex) { console.warn('[foto] fallback dataURL:', ex); }
  }
  const consEd = el('nj_consent') ? el('nj_consent').checked : !!j.consentimiento_imagen;
  // Datos del tutor: es un DATO DEL ALUMNO (1:1), nunca una entidad compartida.
  // Si este alumno todavía comparte el registro con otros (datos legados), al
  // guardar se separa SIEMPRE a un tutor propio; los demás no se tocan jamás.
  const tEd = tutor(j.tutor_id);
  if (tEd && el('tut_nombre')) {
    const datos = {
      dni_tutor: val('tut_dni').trim() || null,
      nombres: val('tut_nombre').trim() || null,
      email_tutor: val('tut_email').trim() || null,
      ruc: val('tut_ruc').trim() || null,
      razon_social: val('tut_razon').trim() || null,
    };
    const telNuevo = val('tut_tel').trim();
    const compartido = DB.jugadores.some((x) => x.tutor_id === tEd.id && x.id !== j.id);
    let destino = tEd;
    if (compartido) {
      destino = { id: uid('tu'), telefono_celular: '', perfil_reclamado: false };
      DB.tutores.push(destino);
      j.tutor_id = destino.id;
      DB.cargos.forEach((c) => { if (c.jugador_id === j.id) c.tutor_id = destino.id; });
      DB.pagos.forEach((p) => { if (p.jugador_id === j.id) p.tutor_id = destino.id; });
      toast(`👪 ${nom(j)} ahora tiene su tutor propio (independiente de los demás alumnos)`);
    }
    Object.assign(destino, datos);
    destino.telefono_celular = telNuevo || (compartido ? '' : destino.telefono_celular);
    destino.telefono_celular2 = (el('tut_tel2') && val('tut_tel2').trim()) || null;
  }
  Object.assign(j, {
    nombre: val('nj_nombre'), apellido: val('nj_apellido'), fecha_nacimiento: val('nj_fnac'),
    sede_id: (el('nj_sede') && val('nj_sede')) || j.sede_id,
    sexo: val('nj_sexo') || null, tipo_documento: val('nj_tipodoc') || null, num_documento: val('nj_numdoc') || null,
    pais_documento: (el('nj_paisdoc') && val('nj_paisdoc')) || 'PE',
    consentimiento_imagen: consEd,
    consentimiento_fecha: consEd ? (j.consentimiento_fecha || new Date().toISOString()) : null,
    foto_url: NJ_FOTO,   // el teléfono es único y es del tutor (los menores no tienen)
    tipo_sangre: val('nj_sangre') || null, notas_medicas: val('nj_notas') || null, historial_lesiones: val('nj_lesiones') || null,
    alergias: val('nj_alergias') || null, otras_actividades: val('nj_otras') || null,
    numero_camiseta: val('nj_num') ? num('nj_num') : null, nombre_camiseta: val('nj_nomcam') || null, posicion_juego: val('nj_pos') || null,
  });
  toast('Ficha guardada');
  njTab('cuenta');                    // tras guardar, muestra la pestaña Cuenta (no cierra)
  if (TRACK_SEL) renderTrackRows();   // refresca la pantalla detrás
  else if (SCREEN === 'alumnos') renderAlumnosList();
};
// Corrige la fecha de baja (migraciones: la normalización puso la fecha del día
// en que se cargó). Mueve también la baja de sus inscripciones de track que se
// desactivaron con esa misma fecha, para que el cierre del mes correcto la cuente.
window.editarFechaBaja = (jid, f) => {
  const j = jugador(jid);
  if (!j || j.estado_alumno !== 'baja' || !f) return;
  const antes = j.baja_fecha || null;
  j.baja_fecha = f;
  DB.inscripciones.filter((i) => i.jugador_id === jid && !i.activo
    && (i.baja_fecha || null) === antes).forEach((i) => { i.baja_fecha = f; });
  toast(`Fecha de baja: ${fmtDMY(f)} · recalcula el cierre de ese mes para verla`);
};
// ---------- Fusión de alumnos duplicados (solo admin) ----------
// Une dos registros del mismo alumno: todo lo transaccional (tracks, cargos,
// pagos, asistencias, evaluaciones, torneos, almacén) pasa al registro que se
// conserva, los datos personales/tutor vacíos se completan con los del
// duplicado y el duplicado se elimina. El motor de sync 2 fases hace los
// PATCH liberadores antes de los deletes, así el borrado no choca con FKs.
const telUlt9 = (t) => String(t || '').replace(/\D/g, '').slice(-9);
let FUSION_BASE = null;
window.formFusionAlumno = (jid) => {
  FUSION_BASE = jid;
  openModal(`🔀 Fusionar duplicado · ${nom(jugador(jid))}`, `
    <p class="mb-3 text-sm text-slate-500">Elige el <b>otro registro</b> de este mismo alumno. Los pagos, cargos, tracks y asistencias
      de ambos quedarán en un solo registro; los datos personales que falten se completan con los del otro y el duplicado se elimina.</p>
    <input id="fu_q" oninput="renderFusionCands()" placeholder="Buscar el registro duplicado por nombre…"
      class="w-full mb-3 rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
    <div id="fuCands"></div>
    <div class="mt-4 flex justify-end">
      <button type="button" onclick="formEditarAlumno('${jid}')" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">← Volver a la ficha</button>
    </div>`);
  renderFusionCands();
};
window.renderFusionCands = () => {
  const j = jugador(FUSION_BASE);
  if (!j) return;
  const q = (el('fu_q') ? el('fu_q').value : '').trim().toLowerCase();
  const tj = tutor(j.tutor_id) || {};
  const tels = [telUlt9(tj.telefono_celular), telUlt9(tj.telefono_celular2)].filter((t) => t.length === 9);
  const palabras = nom(j).toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  let cands = DB.jugadores.filter((x) => x.id !== j.id);
  if (q) cands = cands.filter((x) => nom(x).toLowerCase().includes(q));
  else cands = cands.filter((x) => {
    const tx = tutor(x.tutor_id) || {};
    const mismoTel = [telUlt9(tx.telefono_celular), telUlt9(tx.telefono_celular2)].some((n) => n.length === 9 && tels.includes(n));
    const mismoDoc = j.num_documento && x.num_documento === j.num_documento;
    const nombreParecido = palabras.filter((w) => nom(x).toLowerCase().includes(w)).length >= 2;
    return mismoTel || mismoDoc || nombreParecido;
  });
  cands = cands.slice(0, 20);
  el('fuCands').innerHTML = cands.length ? cands.map((x) => {
    const sd = sede(x.sede_id);
    const nP = DB.pagos.filter((p) => p.jugador_id === x.id).length;
    const nC = DB.cargos.filter((c) => c.jugador_id === x.id).length;
    return `<div class="flex items-center justify-between gap-2 rounded-lg ring-1 ring-slate-200 px-3 py-2 mb-1.5">
      <div class="min-w-0 text-sm">
        <div class="font-medium truncate">${nom(x)} ${badge(x.estado_alumno === 'activo' ? 'Activo' : x.estado_alumno === 'prospecto' ? 'Prospecto' : 'Baja', x.estado_alumno === 'activo' ? 'emerald' : x.estado_alumno === 'prospecto' ? 'fuchsia' : 'slate')}</div>
        <div class="text-xs text-slate-400">${sd ? sd.nombre_sede + ' · ' : ''}Cat. ${anio(x.fecha_nacimiento)} · ${nC} cargo(s) · ${nP} pago(s)</div>
      </div>
      <button type="button" onclick="formFusionConfirm('${j.id}','${x.id}')" class="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">Elegir →</button>
    </div>`;
  }).join('') : `<p class="text-sm text-slate-400">${q ? 'Ningún alumno coincide con la búsqueda.' : 'No se detectaron duplicados probables (mismo teléfono, documento o nombre parecido). Usa el buscador.'}</p>`;
};
// Propone conservar el registro con más actividad (pagos pesan más); se puede invertir
window.formFusionConfirm = (aId, bId) => {
  const peso = (id) => DB.pagos.filter((p) => p.jugador_id === id).length * 3
    + DB.cargos.filter((c) => c.jugador_id === id).length
    + DB.inscripciones.filter((i) => i.jugador_id === id && i.activo).length
    + (jugador(id).estado_alumno === 'activo' ? 1 : 0);
  if (peso(bId) > peso(aId)) renderFusionConfirm(bId, aId); else renderFusionConfirm(aId, bId);
};
window.renderFusionConfirm = (keepId, dupId) => {
  const card = (id, esKeep) => {
    const x = jugador(id); const tx = tutor(x.tutor_id) || {};
    const nP = DB.pagos.filter((p) => p.jugador_id === id).length;
    const nC = DB.cargos.filter((c) => c.jugador_id === id).length;
    const nI = DB.inscripciones.filter((i) => i.jugador_id === id && i.activo).length;
    const sd = sede(x.sede_id);
    return `<div class="rounded-xl p-3 ring-2 ${esKeep ? 'ring-emerald-400 bg-emerald-50' : 'ring-rose-300 bg-rose-50'}">
      <div class="text-[10px] uppercase tracking-wide font-semibold ${esKeep ? 'text-emerald-600' : 'text-rose-500'}">${esKeep ? '✓ Se conserva' : '✕ Se elimina (todo pasa al otro)'}</div>
      <div class="mt-1 text-sm font-semibold">${nom(x)}</div>
      <div class="text-xs text-slate-500">${x.estado_alumno === 'activo' ? 'Activo' : x.estado_alumno === 'prospecto' ? 'Prospecto' : 'Baja'}${sd ? ' · ' + sd.nombre_sede : ''} · Cat. ${anio(x.fecha_nacimiento)}${x.fecha_registro ? ' · Inscrito ' + fmtDMY(x.fecha_registro) : ''}</div>
      <div class="text-xs text-slate-500">Tutor ${tx.nombres || '—'}${tx.dni_tutor ? ' · DNI ' + tx.dni_tutor : ''} · ${tx.telefono_celular || 'sin cel.'}</div>
      <div class="mt-1 text-xs font-medium">${nI} track(s) · ${nC} cargo(s) · ${nP} pago(s)</div>
    </div>`;
  };
  openModal('🔀 Confirmar fusión', `
    <div class="mb-2 grid grid-cols-2 gap-3">${card(keepId, true)}${card(dupId, false)}</div>
    <button type="button" onclick="renderFusionConfirm('${dupId}','${keepId}')" class="mb-3 text-xs text-indigo-600 hover:underline">⇄ Invertir: conservar el otro registro</button>
    <div class="mb-4 rounded-lg bg-amber-50 ring-1 ring-amber-200 p-3 text-xs text-amber-800">
      Al duplicado se le moverán sus tracks, cargos, pagos, asistencias, evaluaciones, torneos y movimientos de almacén.
      Los datos personales y del tutor que falten en el registro conservado se completan con los del duplicado
      (un celular distinto del tutor pasa como 2° celular). Esta acción <b>no se puede deshacer</b>.</div>
    <div class="flex justify-end gap-2">
      <button type="button" onclick="formFusionAlumno('${keepId}')" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">← Volver</button>
      <button type="button" onclick="fusionarAlumnos('${keepId}','${dupId}')" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Fusionar registros</button>
    </div>`);
};
window.fusionarAlumnos = async (keepId, dupId) => {
  const keep = jugador(keepId), dup = jugador(dupId);
  if (!keep || !dup || keepId === dupId) return;
  if (!confirm(`¿Fusionar "${nom(dup)}" dentro de "${nom(keep)}"?\nEl duplicado se eliminará y no se puede deshacer.`)) return;
  const keepT = tutor(keep.tutor_id), dupT = tutor(dup.tutor_id);
  // 1) Tracks: mover inscripciones; si ambos están en el mismo track se funden
  //    (los cargos del duplicado pasan a la inscripción conservada)
  DB.inscripciones.filter((i) => i.jugador_id === dupId).slice().forEach((i) => {
    const ya = DB.inscripciones.find((x) => x.jugador_id === keepId && x.track_id === i.track_id);
    if (ya) {
      DB.cargos.forEach((c) => { if (c.inscripcion_id === i.id) c.inscripcion_id = ya.id; });
      if (i.ultima_fecha_corte && (!ya.ultima_fecha_corte || i.ultima_fecha_corte > ya.ultima_fecha_corte)) ya.ultima_fecha_corte = i.ultima_fecha_corte;
      if (i.fecha_inscripcion && (!ya.fecha_inscripcion || i.fecha_inscripcion < ya.fecha_inscripcion)) ya.fecha_inscripcion = i.fecha_inscripcion;
      if (i.activo && !ya.activo) { ya.activo = true; ya.baja_fecha = null; }
      DB.inscripciones.splice(DB.inscripciones.indexOf(i), 1);
    } else i.jugador_id = keepId;
  });
  // 2) Dinero y actividad
  DB.cargos.forEach((c) => { if (c.jugador_id === dupId) { c.jugador_id = keepId; if (keepT) c.tutor_id = keepT.id; } });
  DB.pagos.forEach((p) => { if (p.jugador_id === dupId) { p.jugador_id = keepId; if (keepT && p.tutor_id) p.tutor_id = keepT.id; } });
  // 3) Asistencias (clave única track+alumno+fecha: en choque gana la del conservado)
  DB.asistencias.slice().forEach((a) => { if (a.jugador_id !== dupId) return;
    const choca = DB.asistencias.some((x) => x.jugador_id === keepId && x.track_id === a.track_id && x.fecha === a.fecha);
    if (choca) DB.asistencias.splice(DB.asistencias.indexOf(a), 1); else a.jugador_id = keepId; });
  // 4) Evaluaciones (única por periodo) y torneos (único por categoría)
  (DB.evaluaciones || []).slice().forEach((e) => { if (e.jugador_id !== dupId) return;
    const choca = DB.evaluaciones.some((x) => x.jugador_id === keepId && x.periodo === e.periodo);
    if (choca) DB.evaluaciones.splice(DB.evaluaciones.indexOf(e), 1); else e.jugador_id = keepId; });
  DB.torneoJugadores.slice().forEach((x) => { if (x.jugador_id !== dupId) return;
    const choca = DB.torneoJugadores.some((y) => y.jugador_id === keepId && y.categoria_id === x.categoria_id);
    if (choca) DB.torneoJugadores.splice(DB.torneoJugadores.indexOf(x), 1); else x.jugador_id = keepId; });
  DB.invMovimientos.forEach((m) => { if (m.jugador_id === dupId) m.jugador_id = keepId; });
  // 5) Datos personales: lo vacío del conservado se completa con lo del duplicado
  ['sexo', 'foto_url', 'tipo_documento', 'num_documento', 'telefono', 'talla_camiseta', 'talla_short', 'nombre_camiseta',
    'posicion_juego', 'pierna_habil', 'tipo_sangre', 'notas_medicas', 'historial_lesiones', 'alergias', 'otras_actividades',
    'numero_camiseta', 'prueba_fecha', 'prueba_track_id', 'jugador_maestro_id', 'doc_scan_frente_url', 'doc_scan_reverso_url']
    .forEach((f) => { if ((keep[f] == null || keep[f] === '') && dup[f] != null && dup[f] !== '') keep[f] = dup[f]; });
  keep.fue_prospecto = !!(keep.fue_prospecto || dup.fue_prospecto || dup.estado_alumno === 'prospecto');
  if (dup.fecha_registro && (!keep.fecha_registro || dup.fecha_registro < keep.fecha_registro)) keep.fecha_registro = dup.fecha_registro;
  if (dup.ultimo_recordatorio && (!keep.ultimo_recordatorio || dup.ultimo_recordatorio > keep.ultimo_recordatorio)) keep.ultimo_recordatorio = dup.ultimo_recordatorio;
  if (Array.isArray(dup.recordatorio_tels)) keep.recordatorio_tels = [...new Set([...(Array.isArray(keep.recordatorio_tels) ? keep.recordatorio_tels : []), ...dup.recordatorio_tels])];
  if ((dup.seguimiento || []).length) keep.seguimiento = [...(keep.seguimiento || []), ...dup.seguimiento];
  if (keep.estado_alumno !== 'activo' && dup.estado_alumno === 'activo') {
    keep.estado_alumno = 'activo'; keep.baja_fecha = null; keep.baja_motivo = null; keep.baja_comentario = null;
  }
  // 6) Tutor: completar vacíos; un celular distinto pasa al 2° celular si hay espacio
  if (keepT && dupT && keepT.id !== dupT.id) {
    ['nombres', 'dni_tutor', 'email_tutor', 'ruc', 'razon_social'].forEach((f) => { if (!keepT[f] && dupT[f]) keepT[f] = dupT[f]; });
    keepT.perfil_reclamado = !!(keepT.perfil_reclamado || dupT.perfil_reclamado);
    [dupT.telefono_celular, dupT.telefono_celular2].filter(Boolean).forEach((tel) => {
      const yaLo = [telUlt9(keepT.telefono_celular), telUlt9(keepT.telefono_celular2)].includes(telUlt9(tel));
      if (!yaLo) { if (!keepT.telefono_celular) keepT.telefono_celular = tel; else if (!keepT.telefono_celular2) keepT.telefono_celular2 = tel; }
    });
    // el tutor del duplicado se elimina solo si ya nadie lo referencia
    const enUso = DB.jugadores.some((x) => x.id !== dupId && x.tutor_id === dupT.id)
      || DB.cargos.some((c) => c.tutor_id === dupT.id) || DB.pagos.some((p) => p.tutor_id === dupT.id);
    if (!enUso) DB.tutores.splice(DB.tutores.indexOf(dupT), 1);
  }
  // 7) Eliminar el duplicado y persistir de inmediato (operación de dinero)
  DB.jugadores.splice(DB.jugadores.indexOf(dup), 1);
  closeModal();
  toast(`🔀 Registros fusionados en ${nom(keep)}`);
  await syncAhora();
  // Bandeja WhatsApp: sus conversaciones pasan a apuntar al registro conservado
  if (window.AcademiasDB && AcademiasDB.on) {
    try {
      await AcademiasDB.sb.from('wsp_conversaciones').update({ jugador_id: keepId }).eq('jugador_id', dupId);
      if (dupT && keepT && dupT.id !== keepT.id) await AcademiasDB.sb.from('wsp_conversaciones').update({ tutor_id: keepT.id }).eq('tutor_id', dupT.id);
    } catch (e) { console.warn('[fusion] wsp_conversaciones:', e); }
  }
  if (SCREEN === 'alumnos') renderAlumnosList();
  else if (TRACK_SEL) renderTrackRows();
  formEditarAlumno(keepId);
};
const MOTIVOS_BAJA = ['DEJO DE ASISTIR', 'PROBLEMA CON ACADEMIA', 'PROBLEMA CON PROFESOR', 'OTRO'];
window.toggleBajaAlumno = (jid) => {
  const j = jugador(jid);
  if (j.estado_alumno === 'activo') {
    // La baja pide motivo + comentario antes de ejecutarse
    openModal(`Dar de baja · ${nom(j)}`, `
      <form onsubmit="confirmarBajaAlumno(event,'${jid}')">
        <p class="mb-3 text-sm text-slate-500">La baja libera sus cupos de track y deja de generar CR mensuales. Sus cargos y pagos se conservan para la trazabilidad.</p>
        ${field('Motivo de la baja *', select('bj_motivo', [{ v: '', t: '— Elige un motivo —' }, ...MOTIVOS_BAJA.map((m) => ({ v: m, t: m }))], 'required'))}
        ${field('Comentarios', `<textarea id="bj_coment" rows="3" placeholder="Detalle opcional: qué pasó, con quién se conversó…" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>`)}
        <div class="flex justify-end gap-2">
          <button type="button" onclick="formEditarAlumno('${jid}')" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">Dar de baja</button>
        </div>
      </form>`);
    return;
  } else {
    j.estado_alumno = 'activo';
    j.baja_fecha = null;
    // Reactivación: ofrecer restaurar sus tracks anteriores (quedaron inactivos
    // con su precio al darse de baja)
    const prev = DB.inscripciones.filter((i) => i.jugador_id === jid && !i.activo
      && track(i.track_id) && track(i.track_id).activo !== false
      && !DB.inscripciones.some((x) => x.jugador_id === jid && x.track_id === i.track_id && x.activo));
    let n = 0;
    if (prev.length) {
      const det = prev.map((i) => { const t = track(i.track_id);
        return `· ${t.nombre_track} (${S(i.costo_mensual_personalizado ?? t.mensualidad_sugerida)})`; }).join('\n');
      if (confirm(`¿Restaurar también sus tracks anteriores?\n\n${det}\n\nSe re-inscribe HOY con su precio anterior, sin deuda retroactiva (luego genera su CR o fija su corte).`)) {
        prev.forEach((i) => { i.activo = true; i.baja_fecha = null; i.fecha_inscripcion = HOY; i.ultima_fecha_corte = null; n++; });
      }
    }
    closeModal(); toast(n ? `Alumno reactivado · ${n} track(s) restaurados` : 'Alumno reactivado · asígnale su track');
    formEditarAlumno(jid); njTab('tracks');   // directo a revisar sus tracks
    return;
  }
};
window.confirmarBajaAlumno = (e, jid) => {
  e.preventDefault();
  const motivo = val('bj_motivo');
  if (!motivo) { toast('Elige el motivo de la baja'); return; }
  const j = jugador(jid);
  j.estado_alumno = 'baja';
  j.baja_fecha = HOY;
  j.baja_motivo = motivo;
  j.baja_comentario = (val('bj_coment') || '').trim() || null;
  // La baja libera sus cupos: desactiva sus inscripciones en tracks
  // (dejan de contar en la rentabilidad y de generar CR mensuales)
  DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo).forEach((i) => { i.activo = false; i.baja_fecha = HOY; });
  closeModal(); toast('Alumno dado de baja · sus cupos de track quedaron libres');
  if (TRACK_SEL) renderTrackRows(); else go(SCREEN);
};

window.njTab = (name) => {
  ['tracks', 'cuenta', 'addcargo', 'cnr', 'pagos', 'torneos', 'evalua', 'personal', 'deportiva', 'academia'].forEach((s) => {
    const sec = el('nj_' + s);
    if (sec) sec.classList.toggle('hidden', s !== name);
    const btn = el('njt_' + s);
    if (btn) btn.className = `px-2.5 py-2 -mb-px border-b-2 text-xs ${s === name ? 'border-indigo-600 text-indigo-600 font-medium' : 'border-transparent text-slate-500'}`;
  });
};

window.njFoto = (inp) => {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => { NJ_FOTO = r.result; el('nj_fotoBox').innerHTML = `<img src="${NJ_FOTO}" class="h-16 w-16 rounded-lg object-cover">`; };
  r.readAsDataURL(f);
};

// Fotos del documento del alumno → bucket PRIVADO 'documentos' (prefijo jugadores/,
// compartido con Liguify Competencias para la sincronización de jugadores).
// Redimensiona a máx 1600px para no saturar el almacenamiento.
function njResizeDoc(f) {
  return new Promise((res) => {
    if (!f || !/^image\//.test(f.type)) { res(f); return; }
    const img = new Image();
    img.onload = () => {
      const esc2 = Math.min(1, 1600 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round(img.naturalWidth * esc2)), h = Math.max(1, Math.round(img.naturalHeight * esc2));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      cv.toBlob((b) => {
        if (!b || b.size >= f.size) { res(f); return; }
        res(new File([b], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(img.src); res(f); };
    img.src = URL.createObjectURL(f);
  });
}
window.njDocAlumno = async (jid, cara, inp) => {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const j = jugador(jid); if (!j) return;
  const st = el('njdoc_' + cara);
  try {
    if (!window.AcademiasDB || !AcademiasDB.sb) throw new Error('Sin conexión a la base de datos');
    if (st) { st.textContent = '⏳ subiendo…'; st.className = 'text-xs text-slate-400'; }
    const chico = await njResizeDoc(f);
    const ext = (chico.name.split('.').pop() || 'jpg').toLowerCase();
    const ruta = `jugadores/alumno-${jid}-${cara}.${ext}`;
    const { error } = await AcademiasDB.sb.storage.from('documentos').upload(ruta, chico, { upsert: true, contentType: chico.type });
    if (error) throw error;
    j[cara === 'frente' ? 'doc_scan_frente_url' : 'doc_scan_reverso_url'] = ruta;
    if (st) { st.textContent = '✔ cargado'; st.className = 'text-xs text-emerald-600'; }
    toast('Foto del documento guardada (privada)');
  } catch (e) {
    if (st) { st.textContent = '⚠ error'; st.className = 'text-xs text-rose-500'; }
    toast('No se pudo subir la foto del documento: ' + (e.message || e));
  }
};
window.njVerDoc = async (ruta) => {
  try {
    const { data, error } = await AcademiasDB.sb.storage.from('documentos').createSignedUrl(ruta, 300);
    if (error) throw error;
    window.open(data.signedUrl, '_blank');
  } catch (e) { toast('⚠ ' + (e.message || e)); }
};

window.guardarNuevoJugador = async (e, tid) => {
  e.preventDefault();
  if (!val('nj_nombre') || !val('nj_apellido') || !val('nj_fnac')) {
    toast('Completa nombre, apellido y fecha de nacimiento'); njTab('personal'); return;
  }
  const t = track(tid);
  const jidNuevo = uid('j');
  if (esDataURL(NJ_FOTO) && window.AcademiasDB && AcademiasDB.on) {
    try { NJ_FOTO = await subirMediaPublica(NJ_FOTO, `${AcademiasDB.academiaId}/fotos/alumno-${jidNuevo}.jpg`); }
    catch (ex) { console.warn('[foto] fallback dataURL:', ex); }
  }
  // Tutor responsable: reusar por documento o crear uno nuevo
  const doc = val('nj_numdoc');
  const tel = `${val('nj_paistel')} ${val('nj_tel')}`.trim();
  // El documento del formulario es del ALUMNO, no del tutor: el tutor nace SIN DNI
  // (null, nunca placeholders) y sus datos reales se completan en la ficha.
  let tut = null;
  {
    tut = { id: uid('tu'), dni_tutor: null, telefono_celular: tel, email_tutor: null, perfil_reclamado: false };
    DB.tutores.push(tut);
  }
  const consNu = el('nj_consent') ? el('nj_consent').checked : false;
  const j = { id: jidNuevo, tutor_id: tut.id, sede_id: SEDE_ACTUAL,
    nombre: val('nj_nombre'), apellido: val('nj_apellido'), fecha_nacimiento: val('nj_fnac'),
    sexo: val('nj_sexo') || null, tipo_documento: val('nj_tipodoc') || null, num_documento: doc || null,
    pais_documento: (el('nj_paisdoc') && val('nj_paisdoc')) || 'PE',
    consentimiento_imagen: consNu,
    consentimiento_fecha: consNu ? new Date().toISOString() : null,
    foto_url: NJ_FOTO,   // el teléfono queda solo en el tutor
    tipo_sangre: val('nj_sangre') || null, notas_medicas: val('nj_notas') || null,
    historial_lesiones: val('nj_lesiones') || null, alergias: val('nj_alergias') || null,
    otras_actividades: val('nj_otras') || null,
    numero_camiseta: val('nj_num') ? num('nj_num') : null, nombre_camiseta: val('nj_nomcam') || null,
    posicion_juego: val('nj_pos') || null, estado_alumno: 'activo', fecha_registro: HOY, atributos: null };
  DB.jugadores.push(j);
  DB.inscripciones.push({ id: uid('i'), jugador_id: j.id, track_id: tid, costo_mensual_personalizado: null, activo: true,
    fecha_inscripcion: (el('nj_iniciotrack') && val('nj_iniciotrack')) || HOY, ultima_fecha_corte: null });
  renderTrackRows();                                   // refresca el detalle del track detrás
  toast(`${nom(j)} creado · agrégale sus cargos`);
  formEditarAlumno(j.id);                              // abre la ficha en la pestaña Cuenta
};

window.formAgregarExistente = (tid) => {
  const t = track(tid);
  const yaIds = new Set(DB.inscripciones.filter((i) => i.track_id === tid && i.activo).map((i) => i.jugador_id));
  const disp = alumnosSede().filter((j) => !yaIds.has(j.id));
  openModal('Agregar alumno existente', `
    <form onsubmit="guardarAgregarAlumno(event,'${tid}')">
      <p class="mb-3 text-xs text-slate-500">Track: <b>${t.nombre_track}</b> · mensualidad sugerida ${S(t.mensualidad_sugerida)}</p>
      ${disp.length
        ? field('Alumno', select('f_al', disp.map((j) => ({ v: j.id, t: `${nom(j)} · Cat. ${anio(j.fecha_nacimiento)}` }))))
        : '<p class="text-sm text-rose-500 mb-3">No hay alumnos disponibles en la sede. Usa “Registro cero fricción” en Alumnos.</p>'}
      ${field('Costo mensual personalizado (opcional)', input('f_costo', 'type="number" step="0.01" placeholder="vacío = usa la mensualidad sugerida"'))}
      ${field('Fecha de inicio en el track', input('f_inicio', `type="date" value="${HOY}"`))}
      ${disp.length ? submitBar('Agregar')
        : `<div class="flex justify-end"><button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cerrar</button></div>`}
    </form>`);
};
window.guardarAgregarAlumno = (e, tid) => {
  e.preventDefault();
  const jid = val('f_al'); if (!jid) return;
  const t = track(tid);
  const j = jugador(jid);
  const costo = val('f_costo') ? num('f_costo') : null;
  DB.inscripciones.push({ id: uid('i'), jugador_id: jid, track_id: tid, costo_mensual_personalizado: costo, activo: true, fecha_inscripcion: val('f_inicio') || HOY, ultima_fecha_corte: null });
  closeModal(); toast(`${nom(j)} agregado al track`); renderTrackRows();
};

// =====================================================================
// MODALES Y FORMULARIOS
// =====================================================================
function openModal(title, bodyHtml, ancho) {
  const mt = el('modalTitle');
  mt.classList.add('truncate'); mt.classList.remove('w-full');   // deshace la cabecera enriquecida de la ficha
  mt.textContent = title;
  el('modalBody').innerHTML = bodyHtml;
  const box = el('modalBox');   // 'xl' = modal ancho (p. ej. aprobación con voucher grande en laptop)
  if (box) { box.classList.remove('max-w-lg', 'max-w-5xl'); box.classList.add(ancho === 'xl' ? 'max-w-5xl' : 'max-w-lg'); }
  el('modalRoot').classList.remove('hidden');
}
window.closeModal = () => el('modalRoot').classList.add('hidden');

function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.add('hidden'), 2600);
}

// Helpers de campos
const field = (label, inner) => `
  <label class="block mb-3">
    <span class="block text-xs font-medium text-slate-500 mb-1">${label}</span>
    ${inner}
  </label>`;
const input = (id, attrs = '') =>
  `<input id="${id}" ${attrs} class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none">`;
const select = (id, opts, attrs = '') =>
  `<select id="${id}" ${attrs} class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white">
     ${opts.map((o) => `<option value="${o.v}">${o.t}</option>`).join('')}</select>`;
const submitBar = (txt = 'Guardar') => `
  <div class="sticky bottom-0 -mx-5 md:-mx-6 -mb-5 mt-4 flex justify-end gap-2 border-t border-slate-200 bg-white px-5 md:px-6 py-3">
    <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
    <button type="submit" class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">${txt}</button>
  </div>`;
const val = (id) => (el(id) ? el(id).value.trim() : '');
const num = (id) => parseFloat(val(id)) || 0;

// ---------- Nuevo track (con break-even en vivo) ----------
let TRACK_HORARIOS = {};                       // { 'Mar': {ini,fin}, ... }
let TRACK_EDIT_COACHES = [];                   // copia de trabajo del modal Editar track: [{id?, staff_id, costo}]
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

window.formTrack = () => {
  TRACK_HORARIOS = {};
  const coaches = DB.staff.filter((s) => (s.rol === 'profesor' || s.rol === 'coordinador')
    && s.activo !== false && staffEnSede(s, SEDE_ACTUAL));
  openModal('Nuevo track', `
    <form onsubmit="guardarTrack(event)">
      <p class="mb-4 text-xs text-slate-500">Sede: <b class="text-slate-700">${sede(SEDE_ACTUAL).nombre_sede}</b></p>
      ${field('Nombre del track', input('f_nombre', 'required placeholder="Ej: Sub-12 Mañana"'))}
      ${field('Coach', select('f_coach', [{ v: '', t: 'Seleccionar coach...' },
        ...coaches.map((c) => ({ v: c.id, t: `${c.nombre} ${c.apellido}` }))]))}
      <div class="-mt-2 mb-3 flex gap-2">
        <input id="f_coach_nuevo" placeholder="¿No está? Nombre y apellido del nuevo profesor" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-xs">
        <button type="button" onclick="coachRapido()" class="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-100">+ Agregar</button>
      </div>

      <div class="mb-3">
        <span class="block text-xs font-medium text-slate-500 mb-1">Días y horarios</span>
        <div id="trkDias" class="flex flex-wrap gap-2 mb-3"></div>
        <div id="trkHorarios" class="rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 space-y-2"></div>
      </div>

      ${field('Capacidad máxima', input('f_aforo', 'type="number" value="20" oninput="beCalc()"'))}
      <div class="grid grid-cols-2 gap-3">
        ${field('Mensualidad (S/.)', input('f_mens', 'type="number" step="0.01" placeholder="0.00" oninput="beCalc()"'))}
        ${field('Clases/mes', input('f_clases', 'type="number" placeholder="Ej: 8"'))}
      </div>
      <div class="grid grid-cols-2 gap-3">
        ${field('Costo aprox. cancha (S/.)', input('f_cancha', 'type="number" step="0.01" placeholder="0.00" oninput="beCalc()"'))}
        ${field('Costo aprox. profesores (S/.)', input('f_prof', 'type="number" step="0.01" placeholder="0.00" oninput="beCalc()"'))}
      </div>
      <div id="bePreview" class="rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 text-sm mb-3"></div>
      ${submitBar('Crear track')}
    </form>`);
  renderTrackDias();
  beCalc();
};

function renderTrackDias() {
  el('trkDias').innerHTML = DIAS.map((d) => {
    const on = TRACK_HORARIOS[d];
    return `<button type="button" onclick="toggleDia('${d}')"
      class="px-3 py-1.5 rounded-lg text-sm font-medium ${on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}">${d}</button>`;
  }).join('');
  const dias = DIAS.filter((d) => TRACK_HORARIOS[d]);
  el('trkHorarios').innerHTML = dias.length
    ? dias.map((d, idx) => `
        <div class="flex items-center gap-2 text-sm">
          <span class="w-9 font-medium text-indigo-600">${d}</span>
          <input type="time" value="${TRACK_HORARIOS[d].ini}" onchange="setHora('${d}','ini',this.value)"
            class="rounded border border-slate-300 px-2 py-1">
          <span class="text-slate-400">–</span>
          <input type="time" value="${TRACK_HORARIOS[d].fin}" onchange="setHora('${d}','fin',this.value)"
            class="rounded border border-slate-300 px-2 py-1">
          ${idx === 0 ? `<button type="button" onclick="aplicarTodos()" class="ml-2 text-xs text-indigo-600 hover:underline">Aplicar a todos</button>` : ''}
        </div>`).join('')
    : '<p class="text-xs text-slate-400">Selecciona uno o más días.</p>';
}
window.toggleDia = (d) => {
  if (TRACK_HORARIOS[d]) delete TRACK_HORARIOS[d];
  else TRACK_HORARIOS[d] = { ini: '09:00', fin: '10:30' };
  renderTrackDias();
};
window.setHora = (d, k, v) => { if (TRACK_HORARIOS[d]) TRACK_HORARIOS[d][k] = v; };
window.aplicarTodos = () => {
  const dias = DIAS.filter((d) => TRACK_HORARIOS[d]);
  if (!dias.length) return;
  const first = TRACK_HORARIOS[dias[0]];
  dias.forEach((d) => { TRACK_HORARIOS[d] = { ini: first.ini, fin: first.fin }; });
  renderTrackDias();
};

window.beCalc = () => {
  // en el modal de edición no hay f_prof: el costo viene de los entrenadores
  const profes = el('f_prof') ? num('f_prof') : TRACK_EDIT_COACHES.reduce((s, x) => s + (+x.costo || 0), 0);
  const costo = num('f_cancha') + profes;
  const mens = num('f_mens');
  const be = mens > 0 ? Math.ceil(costo / mens) : 0;
  const aforo = num('f_aforo');
  el('bePreview').innerHTML = `
    <div class="flex justify-between"><span class="text-slate-500">Costo total de operación</span><b>${S(costo)}</b></div>
    <div class="flex justify-between"><span class="text-slate-500">Punto de equilibrio</span>
      <b class="text-indigo-600">${be} alumno(s)</b></div>
    <div class="mt-1 text-xs text-slate-400">Se necesitan ${be} de ${aforo} cupos para no operar a pérdida.</div>`;
};

// Resumen legible de TRACK_HORARIOS ("Lun/Mié 18:00-19:00")
function resumenHorarios() {
  const dias = DIAS.filter((d) => TRACK_HORARIOS[d]);
  const horarios = dias.map((d) => ({ dia: d, ini: TRACK_HORARIOS[d].ini, fin: TRACK_HORARIOS[d].fin }));
  let resumen = '';
  if (horarios.length) {
    const t0 = horarios[0];
    const mismos = horarios.every((h) => h.ini === t0.ini && h.fin === t0.fin);
    resumen = mismos
      ? `${dias.join('/')} ${t0.ini}-${t0.fin}`
      : horarios.map((h) => `${h.dia} ${h.ini}-${h.fin}`).join(', ');
  }
  return { resumen, horarios };
}

window.guardarTrack = (e) => {
  e.preventDefault();
  const { resumen, horarios } = resumenHorarios();
  const id = uid('t');
  DB.tracks.push({ id, sede_id: SEDE_ACTUAL, linea_negocio: 'academia',
    nombre_track: val('f_nombre'), capacidad_maxima: num('f_aforo'), mensualidad_sugerida: num('f_mens'),
    clases_mensuales: num('f_clases') || 8, costo_mensual_cancha: num('f_cancha'),
    costo_mensual_profesores: num('f_prof'), dias_horario: resumen, horarios,
    coach_id: val('f_coach') || null, activo: true });
  if (val('f_coach')) {
    DB.trackEntrenadores.push({ id: uid('te'), track_id: id, staff_id: val('f_coach'), costo: num('f_prof') || 0 });
  }
  closeModal(); toast('Track creado'); go('tracks');
};

// ---------- Editar track: datos + entrenadores con costo individual ----------
window.formEditarTrack = (tid) => {
  const t = track(tid);
  if (!t) return;
  TRACK_HORARIOS = {};
  (t.horarios || []).forEach((h) => { TRACK_HORARIOS[h.dia] = { ini: h.ini, fin: h.fin }; });
  TRACK_EDIT_COACHES = entrenadoresDe(tid).map((x) => ({ ...x }));
  if (!TRACK_EDIT_COACHES.length) {
    // migra en caliente el coach legado con el costo actual del track
    const cid = t.coach_id || (DB.trackStaff[t.id] && DB.trackStaff[t.id][0]) || null;
    if (cid) TRACK_EDIT_COACHES = [{ staff_id: cid, costo: +t.costo_mensual_profesores || 0 }];
  }
  const esc = (x) => (x == null ? '' : String(x)).replace(/"/g, '&quot;');
  openModal(`Editar track · ${t.nombre_track}`, `
    <form onsubmit="guardarEdicionTrack(event,'${tid}')">
      ${field('Nombre del track', input('f_nombre', `required value="${esc(t.nombre_track)}"`))}
      <div class="mb-3">
        <span class="block text-xs font-medium text-slate-500 mb-1">Entrenadores <span class="text-slate-400">(la suma de sus costos = costo de profesores del track)</span></span>
        <div id="tecList" class="space-y-2 rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3"></div>
      </div>
      <div class="mb-3">
        <span class="block text-xs font-medium text-slate-500 mb-1">Días y horarios</span>
        <div id="trkDias" class="flex flex-wrap gap-2 mb-3"></div>
        <div id="trkHorarios" class="rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 space-y-2"></div>
      </div>
      ${field('Capacidad máxima', input('f_aforo', `type="number" value="${esc(t.capacidad_maxima)}" oninput="beCalc()"`))}
      <div class="grid grid-cols-2 gap-3">
        ${field('Mensualidad (S/.)', input('f_mens', `type="number" step="0.01" value="${esc(t.mensualidad_sugerida)}" oninput="beCalc()"`))}
        ${field('Clases/mes', input('f_clases', `type="number" value="${esc(t.clases_mensuales)}"`))}
      </div>
      ${field('Costo mensual cancha (S/.)', input('f_cancha', `type="number" step="0.01" value="${esc(t.costo_mensual_cancha)}" oninput="beCalc()"`))}
      <div id="bePreview" class="rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 text-sm mb-3"></div>
      <div class="sticky bottom-0 -mx-5 md:-mx-6 -mb-5 mt-4 flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 md:px-6 py-3">
        ${puedeEliminarTrack() ? `<div class="flex gap-1">
          <button type="button" onclick="toggleTrackActivo('${tid}')" class="rounded-lg px-3 py-2 text-sm text-amber-600 hover:bg-amber-50" title="Deja de aceptar inscripciones y de generar CR masivos; alumnos y CR pendientes se conservan. Reversible.">${(track(tid) || {}).activo === false ? '▶ Reactivar' : '⏸ Inactivar'}</button>
          <button type="button" onclick="eliminarTrack('${tid}')" class="rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50" title="Además quita a todos los alumnos del track">Eliminar track</button>
        </div>` : '<span></span>'}
        <div class="flex gap-2">
          <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Guardar cambios</button>
        </div>
      </div>
    </form>`);
  renderTrackDias(); renderTecList(); beCalc();
};

function renderTecList() {
  const box = el('tecList');
  if (!box) return;
  const usados = new Set(TRACK_EDIT_COACHES.map((x) => x.staff_id));
  const disponibles = DB.staff.filter((s) => (s.rol === 'profesor' || s.rol === 'coordinador')
    && s.activo !== false && staffEnSede(s, SEDE_ACTUAL) && !usados.has(s.id));
  const total = TRACK_EDIT_COACHES.reduce((s, x) => s + (+x.costo || 0), 0);
  box.innerHTML = (TRACK_EDIT_COACHES.map((x, i) => {
    const s = staffDe(x.staff_id);
    return `<div class="flex items-center gap-2 text-sm">
      <span class="flex-1 min-w-0 truncate">👤 ${s ? `${s.nombre} ${s.apellido}` : '?'}</span>
      <span class="text-xs text-slate-400">S/</span>
      <input type="number" step="0.01" value="${x.costo ?? 0}" onchange="tecCosto(${i}, this.value)"
        class="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right">
      <button type="button" onclick="tecQuitar(${i})" class="text-rose-500 hover:underline text-xs">Quitar</button>
    </div>`;
  }).join('') || '<p class="text-xs text-slate-400">Sin entrenadores asignados.</p>')
  + (disponibles.length ? `
    <div class="flex items-center gap-2 border-t border-slate-200 pt-2">
      <select id="tec_nuevo" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
        ${disponibles.map((s) => `<option value="${s.id}">${s.nombre} ${s.apellido}</option>`).join('')}
      </select>
      <input id="tec_costo" type="number" step="0.01" placeholder="Costo S/" class="w-24 rounded border border-slate-300 px-2 py-1.5 text-sm text-right">
      <button type="button" onclick="tecAgregar()" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">+ Agregar</button>
    </div>` : '<p class="text-xs text-slate-400 border-t border-slate-200 pt-2">No hay más profesores disponibles (créalos en Configuración → Profesores).</p>')
  + `<div class="flex justify-between border-t border-slate-200 pt-2 text-xs"><span class="text-slate-500">Costo total de entrenadores</span><b>${S(total)}</b></div>`;
}
window.tecCosto = (i, v) => { if (TRACK_EDIT_COACHES[i]) { TRACK_EDIT_COACHES[i].costo = parseFloat(v) || 0; renderTecList(); beCalc(); } };
window.tecQuitar = (i) => { TRACK_EDIT_COACHES.splice(i, 1); renderTecList(); beCalc(); };
window.tecAgregar = () => {
  const sid = val('tec_nuevo');
  if (!sid) return;
  TRACK_EDIT_COACHES.push({ staff_id: sid, costo: num('tec_costo') || 0 });
  renderTecList(); beCalc();
};

// Eliminar track: solo Coordinador General o Administrador (nivel marca).
// Es una eliminación lógica: el track y sus inscripciones se desactivan y
// dejan de contar en la rentabilidad de la sede; el historial financiero
// de los alumnos (cargos y pagos) se conserva intacto.
function puedeEliminarTrack() {
  return ROL === 'admin' || (ROL === 'coordinador' && (!PERFIL || !PERFIL.sede_id));
}
// Inactivar/Reactivar track (reversible): un track inactivo no acepta nuevas
// inscripciones ni entra al generador masivo de CR, pero conserva a sus
// alumnos inscritos y sus CR pendientes siguen cobrándose con normalidad.
window.toggleTrackActivo = (tid) => {
  const t = track(tid);
  if (!t) return;
  if (!puedeEliminarTrack()) { toast('Solo el Coordinador General o el Administrador pueden cambiar el estado'); return; }
  const inactivar = t.activo !== false;
  if (inactivar) {
    const n = DB.inscripciones.filter((i) => i.track_id === tid && i.activo).length;
    if (!confirm(`¿Inactivar el track "${t.nombre_track}"?\n\n· Ya no aparecerá para inscribir alumnos ni en el CR masivo por ciclo.\n· ${n ? `Sus ${n} alumno(s) siguen inscritos y sus CR pendientes se cobran con normalidad.` : 'No tiene alumnos inscritos.'}\n· Es reversible: podrás reactivarlo desde la pantalla Tracks.`)) return;
  }
  t.activo = !inactivar;
  closeModal();
  TRACK_SEL = null;
  toast(inactivar ? `⏸ Track "${t.nombre_track}" inactivado` : `▶ Track "${t.nombre_track}" reactivado`);
  go('tracks');
};
window.eliminarTrack = (tid) => {
  const t = track(tid);
  if (!t) return;
  if (!puedeEliminarTrack()) { toast('Solo el Coordinador General o el Administrador pueden eliminar tracks'); return; }
  const inscAct = DB.inscripciones.filter((i) => i.track_id === tid && i.activo);
  const msg = `¿Eliminar el track "${t.nombre_track}"?`
    + (inscAct.length ? `\n\nTiene ${inscAct.length} alumno(s) inscritos: se quitarán del track (su historial de cargos y pagos se conserva).` : '')
    + '\n\nEl track dejará de contar en la rentabilidad de la sede.';
  if (!confirm(msg)) return;
  t.activo = false;
  inscAct.forEach((i) => { i.activo = false; i.baja_fecha = HOY; });
  TRACK_SEL = null;
  closeModal();
  toast(`Track "${t.nombre_track}" eliminado`);
  go('tracks');
};

// ---------- Vista consolidada de cierres mensuales (toda la empresa) ----------
window.pantallaCierres = (periodoSel) => {
  const periodos = [...new Set(DB.trackCierres.map((c) => c.periodo))].sort().reverse();
  if (!periodos.length) { toast('Aún no hay cierres ejecutados'); return; }
  const periodo = periodoSel && periodos.includes(periodoSel) ? periodoSel : periodos[0];
  const idx = periodos.indexOf(periodo);
  const prevPeriodo = periodos[idx + 1] || null;
  const cierres = DB.trackCierres.filter((c) => c.periodo === periodo);
  const prevDe = (c) => prevPeriodo ? DB.trackCierres.find((x) => x.periodo === prevPeriodo && x.track_id === c.track_id) : null;
  const S0d = (n) => 'S/ ' + Math.round(+n || 0);
  const delta = (v, p, esMoneda) => {
    if (p == null || v == null) return '';
    const d = Math.round(((+v) - (+p)) * 10) / 10;
    if (!d) return ' <span class="text-slate-300 text-xs">=</span>';
    const txt = esMoneda ? S0d(Math.abs(d)) : Math.abs(d);
    return d > 0 ? ` <span class="text-emerald-600 text-xs font-medium">▲ +${txt}</span>` : ` <span class="text-rose-600 text-xs font-medium">▼ −${txt}</span>`;
  };
  const fmtU = (u) => `<b class="${u > 0 ? 'text-emerald-600' : u < 0 ? 'text-rose-600' : 'text-slate-700'}">${u < 0 ? '−' : ''}${S0d(Math.abs(+u || 0))}</b>`;
  // agrupar por sede (los cierres de sedes hoy inactivas también se muestran)
  const sedesIds = [...new Set(cierres.map((c) => c.sede_id))];
  const tot = { al: 0, cap: 0, ing: 0, cancha: 0, prof: 0, u: 0, nu: 0, ba: 0 };
  // Nuevos y bajas del periodo, grabados en el cierre (cierres antiguos no los tienen)
  const movTxt = (nu, ba) => (nu || ba)
    ? `<div class="text-[11px]">${nu ? `<span class="text-emerald-600 font-medium">+${nu} nuevo(s)</span>` : ''}${nu && ba ? ' · ' : ''}${ba ? `<span class="text-rose-600 font-medium">−${ba} baja(s)</span>` : ''}</div>` : '';
  const bloques = sedesIds.map((sid) => {
    const cs = cierres.filter((c) => c.sede_id === sid).sort((a, b) => (a.nombre_track || '').localeCompare(b.nombre_track || '', 'es'));
    const st = { al: 0, cap: 0, ing: 0, cancha: 0, prof: 0, u: 0, nu: 0, ba: 0 };
    const rows = cs.map((c) => {
      const p = prevDe(c);
      st.al += +c.alumnos || 0; st.cap += +c.capacidad || 0; st.ing += +c.ingresos || 0;
      st.cancha += +c.costo_cancha || 0; st.prof += +c.costo_profesores || 0; st.u += +c.utilidad || 0;
      st.nu += +c.nuevos || 0; st.ba += +c.bajas || 0;
      // Altas y bajas con nombre: requiere que ambos cierres tengan nómina (alumnos_ids)
      let movs = movTxt(+c.nuevos || 0, +c.bajas || 0);
      if (Array.isArray(c.alumnos_ids) && p && Array.isArray(p.alumnos_ids)) {
        const ahora = new Set(c.alumnos_ids), antes = new Set(p.alumnos_ids);
        const nombres = (ids) => ids.map((id) => { const jj = jugador(id); return jj ? nom(jj) : '?'; });
        const altas = nombres(c.alumnos_ids.filter((id) => !antes.has(id)));
        const bajas = nombres(p.alumnos_ids.filter((id) => !ahora.has(id)));
        const lista = (arr, max = 3) => arr.slice(0, max).join(', ') + (arr.length > max ? ` y ${arr.length - max} más` : '');
        if (altas.length) movs += `<div class="text-[11px] text-emerald-600" title="${altas.join(', ').replace(/"/g, '&quot;')}">+ ${lista(altas)}</div>`;
        if (bajas.length) movs += `<div class="text-[11px] text-rose-600" title="${bajas.join(', ').replace(/"/g, '&quot;')}">− ${lista(bajas)}</div>`;
      }
      return [
        `<b>${c.nombre_track || '(track eliminado)'}</b><div class="text-[11px] text-slate-400">${c.entrenadores || ''}</div>`,
        `${c.alumnos}/${c.capacidad || '—'}${delta(c.alumnos, p && p.alumnos)}${movs}`,
        S0d(c.ingresos) + delta(c.ingresos, p && p.ingresos, true),
        S0d(c.costo_cancha), S0d(c.costo_profesores),
        fmtU(c.utilidad) + delta(c.utilidad, p && p.utilidad, true),
        S0d(c.cr_promedio),
      ];
    });
    Object.keys(tot).forEach((k) => { tot[k] += st[k]; });
    rows.push([`<b class="text-slate-500">Total ${sede(sid) ? sede(sid).nombre_sede : 'Sede'}</b>`,
      `<b>${st.al}/${st.cap}</b>${movTxt(st.nu, st.ba)}`, `<b>${S0d(st.ing)}</b>`, `<b>${S0d(st.cancha)}</b>`, `<b>${S0d(st.prof)}</b>`, fmtU(st.u), '']);
    return `<h3 class="mt-5 mb-2 text-sm font-semibold text-slate-600">📍 ${sede(sid) ? sede(sid).nombre_sede : 'Sede'} (${cs.length} tracks)</h3>
      ${table(['Track', 'Alumnos · Δ', 'Ingresos · Δ', 'Costo cancha', 'Costo profesores', 'Utilidad · Δ', 'CR prom.'], rows)}`;
  }).join('');
  el('content').innerHTML = `
    <button onclick="go('tracks')" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver a tracks</button>
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h2 class="text-xl font-bold">📈 Cierre mensual · ${mesLabelDe(periodo)}</h2>
      <select onchange="pantallaCierres(this.value)" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
        ${periodos.map((p) => `<option value="${p}" ${p === periodo ? 'selected' : ''}>${mesLabelDe(p)}</option>`).join('')}
      </select>
      ${prevPeriodo ? `<span class="text-xs text-slate-400">Δ vs ${mesLabelDe(prevPeriodo)}</span>` : '<span class="text-xs text-slate-400">primer cierre (sin comparación)</span>'}
    </div>
    <div class="grid gap-3 grid-cols-2 md:grid-cols-5 mb-2">
      ${card('Tracks cerrados', cierres.length)}
      ${card('Alumnos', `${tot.al}<span class="text-base text-slate-400">/${tot.cap}</span>`,
        (tot.nu || tot.ba) ? `<span class="text-emerald-600 font-semibold">+${tot.nu} nuevo(s)</span> · <span class="text-rose-600 font-semibold">−${tot.ba} baja(s)</span> en el periodo` : '')}
      ${card('Ingresos', S0d(tot.ing))}
      ${card('Costos', S0d(tot.cancha + tot.prof), 'cancha + profesores')}
      ${card('Utilidad', fmtU(tot.u))}
    </div>
    ${bloques}
    ${(() => {
      // Consolidado POR PROFESOR del periodo (foco: evaluar las bajas de cada
      // uno). Un track con varios entrenadores cuenta completo para cada uno.
      const porProf = {};
      cierres.forEach((c) => {
        String(c.entrenadores || 'Sin asignar').split(',').map((x) => x.trim()).filter(Boolean).forEach((nomP) => {
          const o = porProf[nomP] || (porProf[nomP] = { tracks: 0, al: 0, nu: 0, ba: 0, ing: 0, u: 0 });
          o.tracks++; o.al += +c.alumnos || 0; o.nu += +c.nuevos || 0; o.ba += +c.bajas || 0;
          o.ing += +c.ingresos || 0; o.u += +c.utilidad || 0;
        });
      });
      const pct = (n, al) => al ? ` <span class="text-[11px] opacity-70">(${Math.round(n * 100 / al)}%)</span>` : '';
      const filas = Object.entries(porProf)
        .sort((a, b) => (b[1].ba - a[1].ba) || (b[1].al - a[1].al))
        .map(([nomP, o]) => [`<b>${nomP}</b>`, String(o.tracks), String(o.al),
          o.nu ? `<span class="text-emerald-600 font-medium">+${o.nu}${pct(o.nu, o.al)}</span>` : '0',
          o.ba ? `<span class="text-rose-600 font-bold">−${o.ba}${pct(o.ba, o.al)}</span>` : '<span class="text-slate-300">0</span>',
          S0d(o.ing), fmtU(o.u)]);
      return filas.length ? `
        <h3 class="mt-6 mb-1 text-sm font-semibold text-slate-600">👤 Por profesor</h3>
        <p class="text-[11px] text-slate-400 mb-2">Ordenado por bajas del periodo · un track con varios entrenadores cuenta completo para cada uno</p>
        ${table(['Profesor', 'Tracks', 'Alumnos', 'Nuevos', 'Bajas', 'Ingresos', 'Utilidad'], filas)}` : '';
    })()}`;
};

// ---------- Cierre mensual de tracks (snapshot para evaluar evolución) ----------
const mesLabelDe = (periodo) => {
  const [y, m] = periodo.split('-').map(Number);
  const s = new Date(y, m - 1, 1).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
window.formCierreMensual = () => {
  if (!puedeEliminarTrack()) { toast('Solo el Coordinador General o el Administrador pueden ejecutar el cierre'); return; }
  openModal('Cierre mensual de tracks', `
    <form onsubmit="ejecutarCierreMensual(event)">
      <p class="mb-3 text-xs text-slate-500">Guarda una <b>foto del mes</b> de TODOS los tracks activos de TODAS las sedes de la empresa:
        alumnos, ingresos, costos, utilidad, CR promedio y entrenadores a cargo. Con los cierres guardados podrás
        evaluar la evolución mes a mes de cada track y el rendimiento de sus profesores.</p>
      ${field('Mes a cerrar', input('cie_mes', `type="month" required value="${HOY.slice(0, 7)}"`))}
      <p class="text-xs text-slate-400 mb-3">Si el mes ya tiene un cierre, se recalcula con los datos actuales.</p>
      ${submitBar('Ejecutar cierre')}
    </form>`);
};
window.ejecutarCierreMensual = (e) => {
  e.preventDefault();
  const periodo = val('cie_mes');
  if (!periodo) return;
  const existentes = DB.trackCierres.filter((c) => c.periodo === periodo);
  if (existentes.length && !confirm(`${mesLabelDe(periodo)} ya tiene un cierre (${existentes.length} track(s)). ¿Recalcular con los datos actuales?`)) return;
  let n = 0;
  sedesActivas().forEach((s) => {
    DB.tracks.filter((t) => t.activo !== false && t.sede_id === s.id).forEach((t) => {
      const x = statsTrack(t);
      const fila = {
        sede_id: s.id, track_id: t.id, periodo,
        nombre_track: t.nombre_track,
        entrenadores: coachesNombres(t).join(', ') || 'Sin asignar',
        alumnos: x.insc.length, capacidad: +t.capacidad_maxima || 0,
        alumnos_ids: x.insc.map((i) => i.jugador_id),   // nómina del cierre: permite ver altas y bajas por periodo
        // Movimiento del periodo cerrado, grabado como dato del cierre
        nuevos: DB.inscripciones.filter((i) => i.track_id === t.id && i.activo
          && (i.fecha_inscripcion || '').slice(0, 7) === periodo).length,
        bajas: DB.inscripciones.filter((i) => i.track_id === t.id && !i.activo
          && (i.baja_fecha || '').slice(0, 7) === periodo).length,

        ingresos: x.ingresos, costo_cancha: +t.costo_mensual_cancha || 0,
        costo_profesores: costoEntrenadores(t), utilidad: x.utilidad,
        cr_promedio: x.crPromedio,
      };
      const prev = DB.trackCierres.find((c) => c.track_id === t.id && c.periodo === periodo);
      if (prev) Object.assign(prev, fila);
      else DB.trackCierres.push({ id: uid('tc'), ...fila });
      n++;
    });
  });
  closeModal();
  toast(`🔒 Cierre de ${mesLabelDe(periodo)} guardado · ${n} track(s)`);
  go('tracks');
};

window.guardarEdicionTrack = (e, tid) => {
  e.preventDefault();
  const t = track(tid);
  if (!t) return;
  const { resumen, horarios } = resumenHorarios();
  const totalProfes = TRACK_EDIT_COACHES.reduce((s, x) => s + (+x.costo || 0), 0);
  Object.assign(t, {
    nombre_track: val('f_nombre'), capacidad_maxima: num('f_aforo'), mensualidad_sugerida: num('f_mens'),
    clases_mensuales: num('f_clases') || 8, costo_mensual_cancha: num('f_cancha'),
    dias_horario: resumen, horarios,
    coach_id: TRACK_EDIT_COACHES[0] ? TRACK_EDIT_COACHES[0].staff_id : null,
    costo_mensual_profesores: totalProfes,   // derivado: suma de entrenadores
  });
  DB.trackEntrenadores = (DB.trackEntrenadores || []).filter((x) => x.track_id !== tid)
    .concat(TRACK_EDIT_COACHES.map((x) => ({ id: x.id || uid('te'), track_id: tid, staff_id: x.staff_id, costo: +x.costo || 0 })));
  DB.trackStaff[tid] = [];   // limpia el cuerpo técnico legado: sin esto, un profesor quitado reaparece por el fallback
  closeModal(); toast('Track actualizado ✓');
  if (TRACK_SEL === tid) renderTrackDetalle(); else go('tracks');
};

// ---------- Clase de prueba: registro de prospectos ----------
window.formClasePrueba = () => {
  const trks = tracksSede();
  if (!trks.length) { toast('Esta sede no tiene tracks para la clase de prueba'); return; }
  const cn = DB.conceptosCNR.find((c) => c.activo && /clase de prueba/i.test(c.nombre));
  openModal('🎈 Clase de prueba (prospecto)', `
    <form onsubmit="guardarClasePrueba(event)">
      <p class="text-xs text-slate-400 mb-3">Registra al interesado como <b>Prospecto</b>: no cuenta como alumno ni ocupa cupo. Si se queda, lo conviertes en alumno con un clic desde su ficha.</p>
      <div class="grid grid-cols-2 gap-3">
        ${field('Nombre', input('cp_nombre', `required oninput="chkSimilares('cp','cp_simBox')"`))}
        ${field('Apellido', input('cp_apellido', `required oninput="chkSimilares('cp','cp_simBox')"`))}
      </div>
      <div id="cp_simBox"></div>
      ${field('Fecha de nacimiento', input('cp_fnac', 'type="date" required'))}
      <div class="grid grid-cols-2 gap-3">
        ${field('DNI del tutor (opcional)', input('cp_dni', 'placeholder="8 dígitos; vacío si no lo tiene"'))}
        ${field('Celular del tutor', input('cp_tel', 'required'))}
      </div>
      ${field('Nombre del tutor (opcional)', input('cp_tutnom', 'placeholder="para la boleta; se puede completar luego"'))}
      ${field('Email del tutor (opcional)', input('cp_email', 'type="email" placeholder="se puede completar luego"'))}
      <div class="grid grid-cols-2 gap-3">
        ${field('Fecha de la clase', input('cp_fecha', `type="date" required value="${HOY}"`))}
        ${field('Track que visitará', select('cp_track', trks.map((t) => ({ v: t.id, t: `${t.nombre_track}${t.dias_horario ? ' · ' + t.dias_horario : ''}` }))))}
      </div>
      <div class="mb-3">
        <div class="text-xs font-medium text-slate-500 mb-1.5">Costo de la clase</div>
        <div class="flex items-center gap-4 text-sm">
          <label class="flex items-center gap-2"><input type="radio" name="cp_costo" value="gratis" checked class="accent-indigo-600" onchange="el('cp_montoBox').classList.add('hidden')"> Gratis</label>
          <label class="flex items-center gap-2"><input type="radio" name="cp_costo" value="pago" class="accent-indigo-600" onchange="el('cp_montoBox').classList.remove('hidden')"> Con costo</label>
          <span id="cp_montoBox" class="hidden flex items-center gap-1.5"><span class="text-xs text-slate-400">S/</span>
            <input id="cp_monto" type="number" step="0.01" value="${cn ? cn.precio : 20}" class="w-24 rounded border border-slate-300 px-2 py-1.5 text-sm text-right"></span>
        </div>
        <p class="text-[11px] text-slate-400 mt-1.5">Con costo genera un CNR "Clase de prueba" que se cobra con el flujo normal de pagos.</p>
      </div>
      ${submitBar('Registrar prospecto')}
    </form>`);
};
window.guardarClasePrueba = (e) => {
  e.preventDefault();
  // Tutor: reusar por DNI o crear (mismo criterio que el registro cero fricción)
  // El tutor es un dato del alumno (1:1): siempre se crea uno propio, sin reusar
  const t = { id: uid('tu'), dni_tutor: val('cp_dni').trim() || null, telefono_celular: val('cp_tel'),
    nombres: (el('cp_tutnom') && val('cp_tutnom').trim()) || null,
    email_tutor: val('cp_email') || null, perfil_reclamado: !!val('cp_email') };
  DB.tutores.push(t);
  const j = { id: uid('j'), tutor_id: t.id, sede_id: SEDE_ACTUAL, nombre: val('cp_nombre'), apellido: val('cp_apellido'),
    fecha_nacimiento: val('cp_fnac'), estado_alumno: 'prospecto', fue_prospecto: true, fecha_registro: HOY,
    registrado_por: usuarioActual(),   // quién captó la clase de prueba (comisiones)
    prueba_fecha: val('cp_fecha') || HOY, prueba_track_id: val('cp_track'), atributos: null };
  DB.jugadores.push(j);
  const conCosto = document.querySelector('input[name="cp_costo"]:checked').value === 'pago';
  if (conCosto) {
    const monto = num('cp_monto') || 20;
    // Concepto "Clase de prueba" del catálogo (se crea si no existe, compartido con todas las sedes)
    let cn = DB.conceptosCNR.find((c) => c.activo && /clase de prueba/i.test(c.nombre));
    if (!cn) { cn = { id: uid('cn'), nombre: 'Clase de prueba', precio: monto, sede_id: null, sede_ids: [], maneja_stock: false, es_torneo: false, activo: true }; DB.conceptosCNR.push(cn); }
    DB.cargos.push({ id: uid('c'), tutor_id: t.id, jugador_id: j.id, tipo: 'CNR', concepto_cnr_id: cn.id,
      concepto: 'Clase de prueba', descripcion: null, periodo: HOY.slice(0, 7),
      fecha_vencimiento: j.prueba_fecha, monto, pagado_monto: 0, estado: 'por_pagar' });
  }
  closeModal();
  toast(`🎈 ${nom(j)} registrado como prospecto${conCosto ? ' · CNR generado' : ' · clase gratis'}`);
  // Si se registró desde el reporte de Clases de prueba, quedarse ahí (refrescado)
  if (el('repNP')) { closeModal(); refrescarReporteNP(); return; }
  AL_FILTRO = 'prospectos';
  go('alumnos');
};
// Conversión del prospecto (desde su ficha)
window.convertirProspecto = (jid) => {
  const j = jugador(jid); if (!j) return;
  j.estado_alumno = 'activo';
  j.fecha_registro = HOY;   // la ALTA real es hoy: recién ahora cuenta como alumno nuevo
  toast(`✓ ${nom(j)} ahora es alumno · asígnale su track`);
  formEditarAlumno(jid);
  njTab('tracks');   // directo a asignarle track + CR
};
window.descartarProspecto = (jid) => {
  const j = jugador(jid); if (!j) return;
  if (!confirm(`¿Descartar a ${nom(j)}? Queda en Bajas con su historial y el contacto del tutor.`)) return;
  j.estado_alumno = 'baja';
  j.baja_fecha = HOY;
  DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo).forEach((i) => { i.activo = false; i.baja_fecha = HOY; });
  closeModal(); toast('Prospecto descartado'); go('alumnos');
};

// ---------- Preinscripciones web (formulario público liguify.com/{slug}) ----------
// La tabla academias.preinscripciones NO pasa por el motor de sync: se lee y
// actualiza directo en Supabase (mismo patrón que wsp_conversaciones).
let PREINS = [];
window.verPreinscripciones = async () => {
  if (!(window.AcademiasDB && AcademiasDB.on)) { toast('Las preinscripciones web solo están disponibles en modo conectado'); return; }
  openModal('🌐 Preinscripciones web', '<p class="text-sm text-slate-400 py-4 text-center">Cargando…</p>', 'xl');
  await preinsRefrescar();
};
async function preinsRefrescar() {
  try {
    const { data, error } = await AcademiasDB.sb.from('preinscripciones').select('*')
      .in('estado', ['nueva', 'contactado']).order('created_at', { ascending: false }).limit(200);
    if (error) throw error;
    PREINS = data || [];
    el('modalBody').innerHTML = preinsHTML(PREINS);
  } catch (e) {
    el('modalBody').innerHTML = `<p class="text-sm text-rose-600 py-4">No se pudieron cargar las preinscripciones: ${(e && e.message) || e}</p>`;
  }
}
function preinsHTML(rows) {
  if (!rows.length) return '<p class="text-sm text-slate-400 py-6 text-center">No hay preinscripciones web pendientes 🎉</p>';
  return `<p class="text-xs text-slate-400 mb-3">Llegadas desde la página pública de la academia.
      <b>Convertir</b> crea el prospecto con su tutor (luego regístrale su clase de prueba); <b>Descartar</b> la archiva.</p>` +
    rows.map((p) => {
      const num = waNumero(p.telefono);
      const saludo = encodeURIComponent(`Hola ${(p.padre_nombre || '').split(/\s+/)[0] || ''}, te escribimos de la academia por la preinscripción de ${p.nino_nombre} ⚽`);
      return `
      <div class="mb-2 rounded-xl ring-1 ring-slate-200 bg-white p-3 text-sm">
        <div class="flex flex-wrap items-center gap-2">
          <b>🧒 ${p.nino_nombre}</b>
          ${p.nino_fecha_nacimiento ? `<span class="text-xs text-slate-400">nac. ${fmtDMY(p.nino_fecha_nacimiento)}</span>` : ''}
          ${p.sede ? `<span class="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">📍 ${p.sede}</span>` : ''}
          <span class="ml-auto text-xs text-slate-400">${fmtDMY(String(p.created_at || '').slice(0, 10))}</span>
        </div>
        <div class="mt-1 text-xs text-slate-500">👤 ${p.padre_nombre || '—'} · DNI ${p.padre_dni || '—'} · 📱 ${p.telefono || '—'} · ✉️ ${p.email || '—'}</div>
        <div class="mt-2 flex flex-wrap gap-2">
          <button onclick="preinsConvertir('${p.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">✓ Convertir en prospecto</button>
          ${num ? `<a href="https://wa.me/${num}?text=${saludo}" target="_blank" class="rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-300 hover:bg-emerald-50">💬 WhatsApp</a>` : ''}
          <button onclick="preinsDescartar('${p.id}')" class="rounded-lg px-3 py-1.5 text-xs text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">Descartar</button>
        </div>
      </div>`;
    }).join('');
}
window.preinsConvertir = async (pid) => {
  const p = PREINS.find((x) => x.id === pid); if (!p) return;
  // Nombre del niño → nombre/apellido: con 4+ palabras, las 2 últimas son apellidos;
  // con menos, la primera es el nombre y el resto apellidos
  const partes = String(p.nino_nombre || '').trim().split(/\s+/);
  const corte = partes.length >= 4 ? partes.length - 2 : 1;
  // La sede del landing puede ser el nombre corto ("San Miguel") de una sede
  // larga ("Tales Academy San Miguel"): exacto primero, contención después
  const snorm = (x) => String(x || '').trim().toLowerCase();
  const sd = DB.sedes.find((s) => s.activo && snorm(s.nombre_sede) === snorm(p.sede))
    || (p.sede && DB.sedes.find((s) => s.activo && (snorm(s.nombre_sede).includes(snorm(p.sede)) || snorm(p.sede).includes(snorm(s.nombre_sede)))));
  const t = { id: uid('tu'), dni_tutor: p.padre_dni || null, telefono_celular: p.telefono || '',
    nombres: p.padre_nombre || null, email_tutor: p.email || null, perfil_reclamado: !!p.email };
  DB.tutores.push(t);
  const j = { id: uid('j'), tutor_id: t.id, sede_id: sd ? sd.id : SEDE_ACTUAL,
    nombre: partes.slice(0, corte).join(' ') || p.nino_nombre, apellido: partes.slice(corte).join(' '),
    fecha_nacimiento: p.nino_fecha_nacimiento || null, estado_alumno: 'prospecto', fue_prospecto: true,
    fecha_registro: HOY, registrado_por: usuarioActual(), prueba_fecha: null, prueba_track_id: null, atributos: null };
  DB.jugadores.push(j);
  // El jugador debe existir en el servidor antes de referenciarlo (FK): sync primero
  await syncAhora();
  const upd = await AcademiasDB.sb.from('preinscripciones').update({ estado: 'convertido', jugador_id: j.id }).eq('id', pid);
  if (upd.error) await AcademiasDB.sb.from('preinscripciones').update({ estado: 'convertido' }).eq('id', pid);
  toast(`✓ ${nom(j)} creado como prospecto${sd ? ' en ' + sd.nombre_sede : ''}`);
  if (el('repNP')) refrescarReporteNP();
  await preinsRefrescar();
};
window.preinsDescartar = async (pid) => {
  const upd = await AcademiasDB.sb.from('preinscripciones').update({ estado: 'descartado' }).eq('id', pid);
  if (upd.error) { toast('No se pudo descartar: ' + upd.error.message); return; }
  toast('Preinscripción descartada');
  await preinsRefrescar();
};

// Al registrar, avisa si ya existe un alumno con nombre parecido (sobre todo
// bajas y prospectos): evita duplicados y lleva directo a la ficha para reactivar.
const sinTildes = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
window.chkSimilares = (pref, boxId) => {
  const box = el(boxId); if (!box) return;
  const toks = sinTildes(`${val(pref + '_nombre')} ${val(pref + '_apellido')}`)
    .split(/\s+/).filter((t) => t.length >= 3);
  if (!toks.length) { box.innerHTML = ''; return; }
  // Ranking: primero los nombres cuyas palabras EMPIEZAN con lo escrito (no una
  // coincidencia en medio, como "Vera-ste-gui"), y entre iguales las bajas primero
  // (son el caso que evita duplicar); recién entonces se corta la lista.
  const rankEstado = { baja: 0, prospecto: 1 };
  const sim = DB.jugadores
    .map((j) => {
      const n = sinTildes(nom(j));
      if (!toks.every((t) => n.includes(t))) return null;
      const palabras = n.split(/\s+/);
      const empieza = toks.every((t) => palabras.some((p) => p.startsWith(t)));
      return { j, score: (empieza ? 0 : 10) + (rankEstado[j.estado_alumno] ?? 2) };
    })
    .filter(Boolean).sort((a, b) => a.score - b.score).slice(0, 4).map((x) => x.j);
  box.innerHTML = sim.length ? `
    <div class="mb-3 rounded-lg bg-amber-50 ring-1 ring-amber-200 p-2.5 text-xs">
      <div class="font-medium text-amber-700 mb-1">⚠ Ya existe un alumno con nombre parecido — ¿es el mismo?</div>
      ${sim.map((j) => `<div class="flex items-center justify-between py-0.5">
        <span>${nom(j)} <span class="text-slate-400">· Cat. ${anio(j.fecha_nacimiento)} · ${j.estado_alumno === 'baja' ? '<b class="text-rose-600">Baja</b>' : j.estado_alumno === 'prospecto' ? 'Prospecto' : 'Activo'}${j.sede_id !== SEDE_ACTUAL && sede(j.sede_id) ? ' · ' + sede(j.sede_id).nombre_sede : ''}</span></span>
        <button type="button" onclick="closeModal(); formEditarAlumno('${j.id}')" class="text-indigo-600 hover:underline shrink-0 ml-2">${j.estado_alumno === 'baja' ? 'Abrir y reactivar' : 'Abrir ficha'}</button>
      </div>`).join('')}
    </div>` : '';
};

// ---------- Registro cero fricción (Flujo A) ----------
window.formRegistroExpress = () => {
  openModal('Registro cero fricción (Flujo A)', `
    <form onsubmit="guardarRegistro(event)">
      <p class="text-xs text-slate-400 mb-3">Datos mínimos en cancha. El correo del tutor es opcional.</p>
      <div class="grid grid-cols-2 gap-3">
        ${field('Nombre del alumno', input('f_nombre', `required oninput="chkSimilares('f','f_simBox')"`))}
        ${field('Apellido', input('f_apellido', `required oninput="chkSimilares('f','f_simBox')"`))}
      </div>
      <div id="f_simBox"></div>
      ${field('Fecha de nacimiento', input('f_fnac', 'type="date" required oninput="onFnac()"'))}
      <div id="catBox" class="hidden mb-3 rounded-lg bg-indigo-50 text-indigo-700 text-sm px-3 py-2"></div>
      <div class="grid grid-cols-2 gap-3">
        ${field('DNI del tutor (opcional)', input('f_dni', 'placeholder="8 dígitos; vacío si no lo tiene"'))}
        ${field('Celular del tutor', input('f_tel', 'required'))}
      </div>
      ${field('Nombre del tutor (opcional)', input('f_tutnom', 'placeholder="para la boleta; se puede completar luego"'))}
      ${field('Email del tutor (opcional)', input('f_email', 'type="email" placeholder="se puede completar luego"'))}
      ${field('Sede', select('f_sede',
        [sede(SEDE_ACTUAL), ...sedesActivas().filter((s) => s.id !== SEDE_ACTUAL)]
          .map((s) => ({ v: s.id, t: s.nombre_sede })), 'onchange="onFnac()"'))}
      <div id="tracksBox" class="mb-3"></div>
      ${submitBar('Siguiente: generar cobros →')}
    </form>`);
};
window.onFnac = () => {
  const f = val('f_fnac');
  if (!f) return;
  const cat = anio(f);
  el('catBox').classList.remove('hidden');
  el('catBox').innerHTML = `Categoría inmutable: <b>${cat}</b> (año de nacimiento, no editable)`;
  // Tracks compatibles de la sede
  const sedeId = val('f_sede');
  const compat = DB.tracks.filter((t) => t.sede_id === sedeId && t.activo !== false)
    .filter((t) => { const ys = aniosTrack(t); return ys.length === 0 || ys.includes(cat); });
  el('tracksBox').innerHTML = `
    <span class="block text-xs font-medium text-slate-500 mb-1">Tracks compatibles (marca uno o más)</span>
    ${compat.length ? compat.map((t) => `
      <label class="flex items-center gap-2 text-sm py-1">
        <input type="checkbox" class="trkChk accent-indigo-600" value="${t.id}">
        ${t.nombre_track} · ${S(t.mensualidad_sugerida)} · <span class="text-slate-400">${t.dias_horario || ''}</span>
      </label>`).join('') : '<p class="text-xs text-rose-500">No hay tracks compatibles con esta categoría en la sede.</p>'}`;
};
window.guardarRegistro = (e) => {
  e.preventDefault();
  const tracksSel = [...document.querySelectorAll('.trkChk:checked')].map((c) => c.value);
  if (!tracksSel.length) { toast('Selecciona al menos un track'); return; }
  // Tutor: reusar por DNI o crear
  // El tutor es un dato del alumno (1:1): siempre se crea uno propio, sin reusar
  const t = { id: uid('tu'), dni_tutor: val('f_dni').trim() || null, telefono_celular: val('f_tel'),
    nombres: (el('f_tutnom') && val('f_tutnom').trim()) || null,
    email_tutor: val('f_email') || null, perfil_reclamado: !!val('f_email') };
  DB.tutores.push(t);
  const j = { id: uid('j'), tutor_id: t.id, sede_id: val('f_sede'), nombre: val('f_nombre'), apellido: val('f_apellido'),
    fecha_nacimiento: val('f_fnac'), estado_alumno: 'activo', fecha_registro: HOY,
    registrado_por: usuarioActual(), atributos: null };
  DB.jugadores.push(j);
  // Inscripciones = definición de los CR (los cargos se generan en el Paso 2)
  tracksSel.forEach((tid) => {
    DB.inscripciones.push({ id: uid('i'), jugador_id: j.id, track_id: tid, costo_mensual_personalizado: null, activo: true, fecha_inscripcion: HOY, ultima_fecha_corte: null });
  });
  toast(`${nom(j)} registrado · ahora genera sus cobros`);
  pasoCobros(j.id);   // Paso 2 del wizard: generar los CR (o promo) de inmediato
};

// ---------- Paso 2 del registro: generar los cobros del alumno ----------
// Cada track marcado sale con su primer CR precalculado (periodo, ciclo,
// vencimiento, monto editable) o con una promoción (secuencia de CRs). El
// operador ve el total y confirma: ningún alumno queda "sin CR generado".
let WIZ_CFG = {};   // config por inscripción: { promo, inicio, cicloId, monto, ancla }
const esDeSedeX = (x, sid) => { const ids = scopeSedes(x); return !ids.length || ids.includes(sid); };
window.pasoCobros = (jid) => {
  const j = jugador(jid);
  const insc = DB.inscripciones.filter((i) => i.jugador_id === jid && i.activo
    && !DB.cargos.some((c) => c.inscripcion_id === i.id && c.tipo === 'CR'));
  if (!insc.length) { closeModal(); go('alumnos'); return; }
  const ciclos = DB.ciclosPago.filter((c) => c.activo && esDeSedeX(c, j.sede_id));
  const cicloDef = ciclos.find((c) => c.es_default) || ciclos[0] || null;
  WIZ_CFG = {};
  insc.forEach((i) => {
    const t = track(i.track_id);
    WIZ_CFG[i.id] = { promo: '', inicio: i.fecha_inscripcion || HOY, cicloId: cicloDef ? cicloDef.id : '',
      monto: i.costo_mensual_personalizado ?? t.mensualidad_sugerida, ancla: HOY };
  });
  renderPasoCobros(jid);
};
window.wizSet = (iid, campo, valor) => {
  if (!WIZ_CFG[iid]) return;
  WIZ_CFG[iid][campo] = campo === 'monto' ? (parseFloat(valor) || 0) : valor;
  renderPasoCobros(WIZ_JID);
};
let WIZ_JID = null;
function wizPlan(jid) {
  // Materializa la configuración en la lista de CRs a crear (sin tocar la BD)
  const j = jugador(jid);
  const plan = [];
  Object.entries(WIZ_CFG).forEach(([iid, cfg]) => {
    const i = DB.inscripciones.find((x) => x.id === iid); if (!i) return;
    const t = track(i.track_id);
    const promo = cfg.promo ? DB.promociones.find((p) => p.id === cfg.promo) : null;
    const ciclo = DB.ciclosPago.find((c) => c.id === cfg.cicloId) || null;
    const diaVenc = ciclo && ciclo.dia_venc ? ciclo.dia_venc : null;
    if (promo) {
      periodosPromo(cfg.ancla, promo).forEach((p) => plan.push({ i, t, promo, inicio: p.inicio, fin: p.fin,
        gratis: !!p.gratis, monto: p.gratis ? 0 : cfg.monto, venc: diaVenc ? fechaVencimiento(p.inicio, diaVenc) : null, ciclo }));
    } else {
      const fin = finCR(cfg.inicio);
      plan.push({ i, t, promo: null, inicio: cfg.inicio, fin, gratis: false, monto: cfg.monto,
        venc: diaVenc ? fechaVencimiento(cfg.inicio, diaVenc) : null, ciclo });
    }
  });
  return plan;
}
function renderPasoCobros(jid) {
  WIZ_JID = jid;
  const j = jugador(jid);
  const promos = DB.promociones.filter((p) => p.activo && esDeSedeX(p, j.sede_id));
  const ciclos = DB.ciclosPago.filter((c) => c.activo && esDeSedeX(c, j.sede_id));
  const cards = Object.entries(WIZ_CFG).map(([iid, cfg]) => {
    const i = DB.inscripciones.find((x) => x.id === iid);
    const t = track(i.track_id);
    const promo = cfg.promo ? DB.promociones.find((p) => p.id === cfg.promo) : null;
    const detalle = promo
      ? `<div class="mt-2 flex items-center gap-2">
           <label class="text-xs text-slate-500 shrink-0">Fecha de matrícula (anclaje)</label>
           <input type="date" value="${cfg.ancla}" onchange="wizSet('${iid}','ancla',this.value)" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
         </div>
         <div class="mt-2 rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100 bg-white">
           ${periodosPromo(cfg.ancla, promo).map((p, k) => `<div class="flex justify-between px-3 py-1.5 text-xs">
             <span>${k + 1}. Del ${fmtDMY(p.inicio)} al ${fmtDMY(p.fin)}</span>
             <span class="font-medium ${p.gratis ? 'text-emerald-600' : ''}">${p.gratis ? 'Gratis' : S(cfg.monto)}</span></div>`).join('')}
         </div>`
      : `<div class="mt-2 flex flex-wrap items-center gap-2">
           <label class="text-xs text-slate-500">Inicio</label>
           <input type="date" value="${cfg.inicio}" onchange="wizSet('${iid}','inicio',this.value)" class="rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
           ${ciclos.length ? `<select onchange="wizSet('${iid}','cicloId',this.value)" class="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
             ${ciclos.map((c) => `<option value="${c.id}" ${c.id === cfg.cicloId ? 'selected' : ''}>${nombreCiclo(c)}${c.dia_venc ? ` · vence ${c.dia_venc}` : ''}</option>`).join('')}</select>` : ''}
         </div>
         <div class="mt-1 text-xs text-slate-500">→ Primer periodo: <b>Del ${fmtDMY(cfg.inicio)} al ${fmtDMY(finCR(cfg.inicio))}</b></div>`;
    return `
    <div class="rounded-xl ring-1 ring-slate-200 bg-slate-50 p-3 mb-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div><b>🎯 ${t.nombre_track}</b> <span class="text-xs text-slate-400">${t.dias_horario || ''}</span></div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-slate-400">S/</span>
          <input type="number" step="0.01" min="0" value="${cfg.monto}" onchange="wizSet('${iid}','monto',this.value)"
            class="w-24 rounded border border-slate-300 px-2 py-1.5 text-sm text-right font-medium bg-white">
        </div>
      </div>
      ${promos.length ? `<div class="mt-2 flex items-center gap-2">
        <label class="text-xs text-slate-500 shrink-0">🎁 Promoción</label>
        <select onchange="wizSet('${iid}','promo',this.value)" class="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white">
          <option value="">Sin promoción · solo el primer CR</option>
          ${promos.map((p) => `<option value="${p.id}" ${p.id === cfg.promo ? 'selected' : ''}>${p.nombre} · ${p.meses_pagados} pagados + ${p.meses_total - p.meses_pagados} gratis</option>`).join('')}
        </select>
      </div>` : ''}
      ${detalle}
    </div>`;
  }).join('');
  const total = wizPlan(jid).reduce((s, x) => s + (x.gratis ? 0 : x.monto), 0);
  openModal(`Generar cobros · ${nom(j)}`, `
    <p class="mb-3 text-xs text-slate-500"><b>Paso 2 de 2.</b> Revisa el primer cobro de cada track (o aplica una promoción). Puedes ajustar el monto si tiene precio especial; quedará como su mensualidad.</p>
    ${cards}
    <div class="flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
      <button type="button" onclick="wizOmitir('${jid}')" class="text-xs text-slate-400 hover:text-rose-600 hover:underline">Omitir por ahora (quedará SIN cobros)</button>
      <button type="button" onclick="wizGenerar('${jid}')" class="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Generar deuda: ${S(total)}</button>
    </div>`);
}
window.wizOmitir = (jid) => {
  if (!confirm('El alumno quedará registrado pero SIN ningún cobro generado (aparecerá en "Sin CR" para regularizar). ¿Omitir?')) return;
  closeModal(); go('alumnos');
  toast('⚠ Alumno sin cobros: genera sus CR desde su ficha → Tracks');
};
window.wizGenerar = (jid) => {
  const j = jugador(jid);
  const plan = wizPlan(jid);
  if (!plan.length) { closeModal(); go('alumnos'); return; }
  // Precio editado en el wizard → queda como mensualidad del track (beca/convenio)
  Object.entries(WIZ_CFG).forEach(([iid, cfg]) => {
    const i = DB.inscripciones.find((x) => x.id === iid); if (!i) return;
    const t = track(i.track_id);
    i.costo_mensual_personalizado = (cfg.monto === t.mensualidad_sugerida) ? null : cfg.monto;
  });
  const porInsc = {};
  plan.forEach((x) => {
    const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: jid, inscripcion_id: x.i.id, tipo: 'CR',
      origen: x.promo ? 'promo' : 'manual', concepto: x.t.nombre_track,
      descripcion: `Del ${fmtDMY(x.inicio)} al ${fmtDMY(x.fin)}`,
      ciclo_inicio: x.inicio, ciclo_fin: x.fin, ciclo_dia: x.ciclo ? x.ciclo.dia : null,
      periodo: x.inicio.slice(0, 7), fecha_vencimiento: x.venc,
      ...(x.promo ? { promo: x.promo.nombre, gratis: !!x.gratis } : {}),
      monto: x.monto, pagado_monto: 0, estado: x.monto > 0 ? 'por_pagar' : 'pagado' };
    DB.cargos.push(cargo);
    porInsc[x.i.id] = porInsc[x.i.id] && porInsc[x.i.id] > x.fin ? porInsc[x.i.id] : x.fin;
    x.i.ciclo_dia = x.ciclo ? x.ciclo.dia : x.i.ciclo_dia;
  });
  Object.entries(porInsc).forEach(([iid, fin]) => { const i = DB.inscripciones.find((x) => x.id === iid); if (i) i.ultima_fecha_corte = fin; });
  liquidarCargosGratis(jid);
  const total = plan.reduce((s, x) => s + (x.gratis ? 0 : x.monto), 0);
  closeModal(); go('alumnos');
  toast(`✓ ${plan.length} CR generado(s) · deuda ${S(total)} — listo para cobrar`);
};

// ---------- Pasarela de pagos (Fase 1 · Culqi): link de pago por alumno ----------
// El link cobra el monto EXACTO de los cargos marcados (sin pagos parciales).
// El padre paga con tarjeta/Yape en pagar.html y el pago nace APROBADO.
window.formLinkPago = (jid) => {
  const j = jugador(jid);
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const pend = DB.cargos.filter((c) => c.jugador_id === jid && saldoC(c) > 0);
  if (!pend.length) { toast('El alumno no tiene deuda pendiente'); return; }
  openModal(`💳 Link de pago · ${nom(j)}`, `
    <p class="mb-2 text-xs text-slate-500">Marca los cargos que cubrirá el link. El padre paga el <b>total exacto</b> (sin pagos parciales) con tarjeta o Yape, y el pago queda <b>aprobado automáticamente</b>. La comisión la asume la academia.</p>
    <div class="mb-3 max-h-60 overflow-y-auto rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100">
      ${pend.map((c) => `<label class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm">
        <input type="checkbox" class="lpChk h-4 w-4 accent-indigo-600" value="${c.id}" data-m="${saldoC(c)}" checked onchange="lpTotal()">
        ${badge(c.tipo, c.tipo === 'CNR' ? 'fuchsia' : 'indigo')}
        <span class="min-w-0 flex-1">${descCargo(c)}</span>
        <b class="shrink-0">${S(saldoC(c))}</b></label>`).join('')}
    </div>
    <div class="mb-3 flex items-center justify-between px-1">
      <span class="text-sm text-slate-500">Total del link</span><b id="lpTot" class="text-lg">—</b></div>
    <div id="lpOut"></div>
    <div class="flex justify-end gap-2">
      <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cerrar</button>
      <button type="button" id="lpBtn" onclick="generarLinkPago('${jid}')" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Generar link</button>
    </div>`);
  lpTotal();
};
window.lpTotal = () => {
  const t = [...document.querySelectorAll('.lpChk:checked')].reduce((s, c) => s + (+c.dataset.m || 0), 0);
  if (el('lpTot')) el('lpTot').textContent = S(t);
};
window.generarLinkPago = async (jid) => {
  const ids = [...document.querySelectorAll('.lpChk:checked')].map((c) => c.value);
  if (!ids.length) { toast('Marca al menos un cargo'); return; }
  if (!(window.AcademiasDB && AcademiasDB.on)) { toast('Disponible solo en modo conectado'); return; }
  el('lpBtn').disabled = true; el('lpBtn').textContent = 'Generando…';
  try {
    const { data, error } = await AcademiasDB.sb.functions.invoke('pasarela',
      { body: { accion: 'link', jugador_id: jid, cargo_ids: ids, origen: location.origin } });
    let msg = null;
    if (error) { msg = error.message; try { const b = error.context && await error.context.json(); if (b && b.error) msg = b.error; } catch (e2) { /* genérico */ } }
    else if (data && data.error) msg = data.error;
    if (msg) throw new Error(msg);
    const j = jugador(jid); const t = tutor(j.tutor_id) || {};
    const num = waNumero(t.telefono_celular || '');
    const texto = encodeURIComponent(`Hola 👋 Le enviamos el link para pagar ${S(data.monto)} de ${nom(j)} con tarjeta o Yape:\n${data.url}\nEl pago se confirma al instante. ¡Gracias! 🙌`);
    el('lpOut').innerHTML = `
      <div class="mb-3 rounded-lg bg-emerald-50 p-3 text-xs ring-1 ring-emerald-200">
        <div class="mb-1 font-medium text-emerald-700">✓ Link generado · ${S(data.monto)}</div>
        <input readonly value="${data.url}" onclick="this.select()" class="mb-2 w-full rounded border border-emerald-200 bg-white px-2 py-1.5 text-[11px]">
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="navigator.clipboard.writeText('${data.url}').then(() => toast('Link copiado'))" class="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-slate-300 hover:bg-slate-50">📋 Copiar</button>
          ${num ? `<a href="https://wa.me/${num}?text=${texto}" target="_blank" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700">💬 Enviar por WhatsApp</a>` : '<span class="self-center text-slate-400">tutor sin teléfono</span>'}
        </div>
      </div>`;
  } catch (e) { toast('⚠ ' + (e.message || e)); }
  el('lpBtn').disabled = false; el('lpBtn').textContent = 'Generar link';
};
// Configuración de la pasarela (Config → Empresa · solo admin)
window.cargarPasarelaEstado = async () => {
  if (!el('pasEstado')) return;
  if (!(window.AcademiasDB && AcademiasDB.on)) { el('pasEstado').textContent = '· disponible solo en modo conectado'; return; }
  try {
    const { data, error } = await AcademiasDB.sb.functions.invoke('pasarela', { body: { accion: 'estado' } });
    if (error || (data && data.error)) throw new Error((data && data.error) || (error && error.message));
    if (el('pas_pk')) el('pas_pk').value = data.pk || '';
    if (el('pas_activo')) el('pas_activo').checked = !!data.activo;
    el('pasEstado').innerHTML = data.configurada
      ? `· configurada ✓ (sk ····${data.sk_fin})${data.activo ? ' · <b class="text-emerald-600">ACTIVA</b>' : ' · inactiva'}`
      : '· sin configurar';
  } catch (e) { el('pasEstado').textContent = '· ⚠ ' + (e.message || e); }
};
window.guardarPasarela = async () => {
  if (!(window.AcademiasDB && AcademiasDB.on)) { toast('Disponible solo en modo conectado'); return; }
  try {
    const { data, error } = await AcademiasDB.sb.functions.invoke('pasarela',
      { body: { accion: 'config', pk: val('pas_pk'), sk: val('pas_sk'), activo: el('pas_activo').checked } });
    let msg = null;
    if (error) { msg = error.message; try { const b = error.context && await error.context.json(); if (b && b.error) msg = b.error; } catch (e2) { /* genérico */ } }
    else if (data && data.error) msg = data.error;
    if (msg) throw new Error(msg);
    if (el('pas_sk')) el('pas_sk').value = '';
    toast('Pasarela guardada'); cargarPasarelaEstado();
  } catch (e) { toast('⚠ ' + (e.message || e)); }
};

// ---------- Registrar pago desde Tesorería: elegir alumno y abrir el flujo ----------
window.formPago = () => {
  const als = alumnosSede().filter((j) => DB.cargos.some((c) => c.jugador_id === j.id && (c.monto - (c.pagado_monto || 0)) > 0));
  if (!als.length) { toast('No hay alumnos con cargos pendientes'); return; }
  openModal('Registrar pago', `
    <p class="text-xs text-slate-500 mb-2">Elige el alumno para registrar su pago:</p>
    <div class="space-y-1 max-h-72 overflow-y-auto">
      ${als.map((j) => {
        const debe = DB.cargos.filter((c) => c.jugador_id === j.id).reduce((s, c) => s + (c.monto - (c.pagado_monto || 0)), 0);
        return `<button type="button" onclick="formPagoAlumno('${j.id}')" class="w-full flex justify-between items-center rounded-lg px-3 py-2 text-sm ring-1 ring-slate-200 hover:bg-slate-50">
          <span>${nom(j)} · Cat. ${anio(j.fecha_nacimiento)}</span><span class="font-medium text-rose-600">${S(debe)}</span></button>`;
      }).join('')}
    </div>`);
};

// ---------- Cargo eventual (no recurrente) ----------
window.formCargo = () => {
  const cnrCat = conceptosCNRSede();
  openModal('Cargo no recurrente (CNR)', `
    <form onsubmit="guardarCargo(event)">
      ${field('Alumno', select('f_alumno', alumnosSede().map((j) => ({ v: j.id, t: `${nom(j)} · Cat. ${anio(j.fecha_nacimiento)}` }))))}
      ${cnrCat.length
        ? field('Concepto', select('f_concepto', cnrCat.map((c) => ({ v: c.id, t: c.nombre })), 'onchange="cnrAutoPrecio(\'f_concepto\',\'f_monto\');fTallaBox()"'))
        : '<p class="mb-3 text-sm text-rose-500">No hay conceptos CNR. Créalos en Configuración → Conceptos CNR.</p>'}
      ${cnrCat.length ? `<div id="f_tallaBox" class="mb-3 flex items-center gap-2 empty:hidden">${tallaSelectHTML(cnrCat[0].id, 'f_talla')}</div>` : ''}
      ${field('Descripción (opcional)', input('f_desc'))}
      ${field('Monto (S/)', input('f_monto', `type="number" step="0.01" required value="${cnrCat[0] ? cnrCat[0].precio : ''}"`))}
      ${field('Fecha de vencimiento', input('f_venc', `type="date" required value="${HOY}"`))}
      ${submitBar('Generar cargo')}
    </form>`);
};
window.guardarCargo = (e) => {
  e.preventDefault();
  const j = jugador(val('f_alumno'));
  const cn = DB.conceptosCNR.find((c) => c.id === val('f_concepto'));
  let talla = null;
  if (cn && cn.maneja_stock) {
    if (!el('f_talla')) { toast(`⚠ Sin stock de ${cn.nombre} en el almacén de esta sede`); return; }
    talla = el('f_talla').value;
    if (stockDe(cn.id, talla, j.sede_id || SEDE_ACTUAL) < 1) { toast(`⚠ Sin stock de talla ${talla}`); fTallaBox(); return; }
  }
  const montoF = num('f_monto') || 0;
  if (montoF < 0) { toast('El monto no puede ser negativo'); return; }
  if (montoF === 0 && !confirm(`¿Registrar "${cn ? cn.nombre : 'el cargo'}" como GRATIS (S/ 0)? No genera deuda: nace pagado.`)) return;
  const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: j.id, tipo: 'CNR', concepto: cn ? cn.nombre : 'Cargo',
    descripcion: [talla ? `Talla ${talla}` : null, val('f_desc'), montoF === 0 ? 'GRATIS' : null].filter(Boolean).join(' · '),
    periodo: HOY.slice(0, 7), fecha_vencimiento: val('f_venc') || HOY,
    monto: montoF, pagado_monto: 0, estado: montoF > 0 ? 'por_pagar' : 'pagado' };
  DB.cargos.push(cargo);
  if (talla !== null) {
    DB.invMovimientos.push({ id: uid('im'), sede_id: j.sede_id || SEDE_ACTUAL, concepto_cnr_id: cn.id, talla,
      tipo: 'salida', cantidad: 1, motivo: 'Asignación a alumno', jugador_id: j.id, cargo_id: cargo.id, fecha: HOY });
  }
  closeModal(); toast(talla ? `Cargo generado · salida de almacén talla ${talla}` : 'Cargo no recurrente generado'); go('tesoreria');
};

// (El cromo se actualiza desde la pestaña 📈 Evaluación de la ficha: refleja la evaluación mensual más reciente)

// ---------- Vínculo con Liguify Competencias (jugador_maestro por documento) ----------
const COMPETENCIAS_PERFIL_URL = 'https://www.liguify.com/jugador/';
async function buscarEnCompetencias(j) {
  const nro = (el('nj_numdoc') && val('nj_numdoc').trim()) || j.num_documento;
  const pais = (el('nj_paisdoc') && val('nj_paisdoc')) || j.pais_documento || 'PE';
  if (!nro || nro.length < 6) { toast('Registra primero el N° de documento del alumno (arriba)'); return null; }
  j.num_documento = nro; j.pais_documento = pais;   // asegura que el RPC valide contra el doc actual
  const { data, error } = await AcademiasDB.sb.rpc('buscar_jugador_competencias', { p_pais: pais, p_nro: nro });
  if (error) throw error;
  return (data && data[0]) || null;
}
window.vincularCompetencias = async (jid) => {
  if (!window.AcademiasDB || !AcademiasDB.on) { toast('Disponible solo en modo conectado'); return; }
  const j = jugador(jid);
  try {
    const m = await buscarEnCompetencias(j);
    if (m === null) return;
    if (!m) { toast('Ese documento no está registrado en Competencias (se registra desde el torneo / The Hub)'); return; }
    j.jugador_maestro_id = m.jugador_maestro_id;
    j._comp_token = m.perfil_token || null;
    const sync = [];
    if (!j.foto_url && m.foto_url) { j.foto_url = m.foto_url; NJ_FOTO = m.foto_url; sync.push('foto'); }
    if (!j.doc_scan_frente_url && m.doc_frente) { j.doc_scan_frente_url = m.doc_frente; sync.push('DNI frente'); }
    if (!j.doc_scan_reverso_url && m.doc_reverso) { j.doc_scan_reverso_url = m.doc_reverso; sync.push('DNI reverso'); }
    toast(`✓ Vinculado a ${m.nombres} ${m.apellidos}${m.verificado ? ' (verificado)' : ''}${sync.length ? ' · sincronizado: ' + sync.join(', ') : ''}`);
    formEditarAlumno(jid); njTab('personal');
  } catch (e) { toast('⚠ ' + (e.message || e)); }
};
window.sincronizarCompetencias = async (jid) => {
  if (!window.AcademiasDB || !AcademiasDB.on) { toast('Disponible solo en modo conectado'); return; }
  const j = jugador(jid);
  try {
    const m = await buscarEnCompetencias(j);
    if (!m) { toast('No se encontró el jugador en Competencias'); return; }
    const sync = [];
    if (m.foto_url && m.foto_url !== j.foto_url) { j.foto_url = m.foto_url; NJ_FOTO = m.foto_url; sync.push('foto'); }
    if (m.doc_frente && m.doc_frente !== j.doc_scan_frente_url) { j.doc_scan_frente_url = m.doc_frente; sync.push('DNI frente'); }
    if (m.doc_reverso && m.doc_reverso !== j.doc_scan_reverso_url) { j.doc_scan_reverso_url = m.doc_reverso; sync.push('DNI reverso'); }
    j._comp_token = m.perfil_token || j._comp_token;
    toast(sync.length ? `🔄 Sincronizado desde Competencias: ${sync.join(', ')}` : '✓ Ya estaba todo al día con Competencias');
    formEditarAlumno(jid); njTab('personal');
  } catch (e) { toast('⚠ ' + (e.message || e)); }
};
window.verPerfilCompetencias = async (jid) => {
  const j = jugador(jid);
  try {
    let token = j._comp_token;
    if (!token && window.AcademiasDB && AcademiasDB.on) {
      const m = await buscarEnCompetencias(j);
      token = (m && m.perfil_token) || null;
      if (m) j._comp_token = token;
    }
    if (!token) { toast('El jugador aún no tiene perfil público habilitado en Competencias'); return; }
    window.open(COMPETENCIAS_PERFIL_URL + token, '_blank');
  } catch (e) { toast('⚠ ' + (e.message || e)); }
};
window.desvincularCompetencias = (jid) => {
  const j = jugador(jid);
  j.jugador_maestro_id = null;
  delete j._comp_token;
  toast('Vínculo con Competencias eliminado');
  formEditarAlumno(jid); njTab('personal');
};

// ---------- Onboarding del padre (Flujo B) ----------
window.formOnboarding = (tid) => {
  const t = tutor(tid);
  openModal('Activación del padre (Flujo B)', `
    <div id="obStep1">
      <p class="text-xs text-slate-400 mb-3">Doble factor: valida el DNI y teléfono registrados en cancha.</p>
      ${field('DNI del tutor', input('f_dni', `placeholder="registrado: ${t.dni_tutor || 'sin DNI'}"`))}
      ${field('Celular', input('f_tel', `placeholder="registrado: ${t.telefono_celular}"`))}
      <div class="mt-2 flex justify-end">
        <button onclick="obValidar('${tid}')" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Validar identidad</button>
      </div>
    </div>`);
};
window.obValidar = (tid) => {
  const t = tutor(tid);
  if (val('f_dni') !== t.dni_tutor || val('f_tel') !== t.telefono_celular) {
    toast('DNI o teléfono no coinciden'); return;
  }
  el('modalBody').innerHTML = `
    <form onsubmit="obGuardar(event,'${tid}')">
      <div class="mb-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm px-3 py-2">¡Identidad confirmada! Define tu acceso.</div>
      ${field('Correo electrónico', input('f_email', 'type="email" required'))}
      ${field('Contraseña', input('f_pass', 'type="password" required'))}
      ${submitBar('Desbloquear panel')}
    </form>`;
};
window.obGuardar = (e, tid) => {
  e.preventDefault();
  const t = tutor(tid);
  t.email_tutor = val('f_email');
  t.perfil_reclamado = true;
  closeModal(); toast('Perfil del padre reclamado (email registrado)'); go('alumnos');
};

// =====================================================================
// CONFIGURACIÓN (Módulo I) — pestañas
// =====================================================================
window.setConfigTab = (tab) => { CONFIG_TAB = tab; SEDE_EDIT = null; SEDE_CABECERA = null; SEDE_LOGO = null; SEDE_TPLIMG = null; CNR_EDIT = null; MP_EDIT = null; CICLO_EDIT = null; PROMO_EDIT = null; STAFF_EDIT = null; GASTOCAT_EDIT = null; SCREENS.config(); };

const stub = (txt) => `<div class="rounded-xl border-2 border-dashed border-slate-200 p-10 text-center text-slate-400">${txt}<br><span class="text-xs">Próximamente</span></div>`;

const CONFIG_TABS = {
  perfil() {
    const a = DB.academia;
    const v = (x) => (x == null ? '' : String(x)).replace(/"/g, '&quot;');
    const logo = a.logo_url
      ? `<img src="${a.logo_url}" class="h-20 w-20 rounded-lg object-cover ring-1 ring-slate-200">`
      : `<div class="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-2xl text-slate-300">🎓</div>`;
    el('configTab').innerHTML = `
      <form onsubmit="guardarPerfil(event)" class="space-y-1">
        <div class="mb-5">
          <span class="block text-xs font-medium text-slate-500 mb-1">Logo de la empresa</span>
          <div class="flex items-center gap-4">
            ${logo}
            <div>
              <label class="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                Cambiar logo
                <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="cambiarLogo(this)">
              </label>
              <div class="text-xs text-slate-400">JPG, PNG o WebP</div>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          ${field('Nombre de la empresa (marca) *', input('p_nombre', `required value="${v(a.nombre_academia)}"`))}
          ${field('Slug (URL)', input('p_slug', `value="${v(a.slug_url)}"`))}
          ${field('Email', input('p_email', `type="email" value="${v(a.email)}"`))}
          ${field('Teléfono', input('p_tel', `value="${v(a.telefono)}"`))}
        </div>
        ${field('Dirección línea 1', input('p_dir1', `value="${v(a.direccion1)}" placeholder="Av. Ejemplo 123"`))}
        ${field('Dirección línea 2', input('p_dir2', `value="${v(a.direccion2)}" placeholder="Piso 2, Of. 201"`))}
        <div class="grid grid-cols-3 gap-3">
          ${field('Ciudad', input('p_ciudad', `value="${v(a.ciudad)}"`))}
          ${field('País', input('p_pais', `value="${v(a.pais)}"`))}
          ${field('Código postal', input('p_cp', `value="${v(a.codigo_postal)}" placeholder="15001"`))}
        </div>
        <div class="grid grid-cols-2 gap-3">
          ${field('RUC', input('p_ruc', `value="${v(a.ruc)}"`))}
          ${field('Año de fundación', input('p_anio', `value="${v(a.anio_fundacion)}"`))}
        </div>
        ${field('Misión / Descripción',
          `<textarea id="p_mision" rows="3" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">${v(a.mision)}</textarea>`)}

        <div class="pt-2 pb-1 text-sm font-semibold text-slate-600">Redes sociales y contacto</div>
        <div class="grid grid-cols-2 gap-3">
          ${field('WhatsApp (número)', input('p_whatsapp', `value="${v(a.whatsapp)}" placeholder="+51 999 999 999"`))}
          ${field('Instagram', input('p_instagram', `value="${v(a.instagram)}" placeholder="https://instagram.com/..."`))}
          ${field('Facebook', input('p_facebook', `value="${v(a.facebook)}" placeholder="https://facebook.com/..."`))}
          ${field('TikTok', input('p_tiktok', `value="${v(a.tiktok)}" placeholder="https://tiktok.com/@..."`))}
          ${field('YouTube', input('p_youtube', `value="${v(a.youtube)}" placeholder="https://youtube.com/@..."`))}
          ${field('Twitter / X', input('p_twitter', `value="${v(a.twitter)}" placeholder="https://x.com/..."`))}
        </div>
        ${field('Google Maps URL', input('p_maps', `value="${v(a.google_maps_url)}" placeholder="https://maps.google.com/..."`))}
        ${ROL === 'admin' ? `
        <div class="mt-2 rounded-lg ring-1 ring-slate-200 p-3">
          <div class="text-sm font-semibold text-slate-600">💳 Pasarela de pagos (Culqi) <span id="pasEstado" class="text-xs font-normal text-slate-400">· consultando…</span></div>
          <p class="mb-2 mt-1 text-xs text-slate-400">La cuenta Culqi es de TU empresa: el dinero va directo a tu banco y la academia asume la comisión. La llave secreta se guarda solo en el servidor (nunca vuelve al navegador). Los pagos por link entran <b>aprobados automáticamente</b>.</p>
          <div class="grid gap-2">
            <input id="pas_pk" placeholder="Llave pública (pk_test_… / pk_live_…)" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <input id="pas_sk" type="password" placeholder="Llave secreta (sk_…) — déjala vacía para conservar la guardada" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          </div>
          <div class="mt-2 flex items-center justify-between">
            <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="pas_activo" class="h-4 w-4 accent-emerald-600"> Pagos en línea <b>activos</b></label>
            <button type="button" onclick="guardarPasarela()" class="rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90">Guardar pasarela</button>
          </div>
        </div>` : ''}
        <div class="flex justify-end pt-2">
          <button type="submit" class="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700">Guardar cambios</button>
        </div>
      </form>`;
    cargarPasarelaEstado();
  },

  sedes() {
    const editing = SEDE_EDIT ? sede(SEDE_EDIT) : null;
    const g = (k, def = '') => (editing ? (editing[k] ?? '') : def);
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${editing ? 'Editar sede' : 'Nueva sede'}</div>
        <form onsubmit="guardarSedeInline(event)">
          ${field('Nombre de la sede *', input('sd_nombre', `required value="${g('nombre_sede')}" placeholder="Sede principal"`))}
          ${field('Dirección línea 1', input('sd_dir1', `value="${g('direccion1')}" placeholder="Av. Ejemplo 123"`))}
          ${field('Dirección línea 2', input('sd_dir2', `value="${g('direccion2')}" placeholder="Piso 2, Of. 201"`))}
          <div class="grid grid-cols-3 gap-3">
            ${field('Ciudad', input('sd_ciudad', `value="${g('ciudad', 'Lima')}"`))}
            ${field('País', input('sd_pais', `value="${g('pais', 'Perú')}"`))}
            ${field('Código postal', input('sd_cp', `value="${g('codigo_postal')}" placeholder="15001"`))}
          </div>
          <div class="grid grid-cols-2 gap-3">
            ${field('Teléfono', input('sd_tel', `value="${g('telefono_coordinador')}" placeholder="+51 999 999 999"`))}
            ${field('Google Maps URL', input('sd_maps', `value="${g('google_maps_url')}" placeholder="https://maps.google.com/..."`))}
          </div>
          ${field('WhatsApp de respuestas (cobranzas)', input('sd_wsp', `value="${g('whatsapp_respuestas')}" placeholder="+51 9XX XXX XXX · adonde se dirige a los tutores que responden los recordatorios"`))}
          ${field('Medios de cobro (van en el mensaje de WhatsApp)', input('sd_medios', `value="${g('medios_cobro')}" placeholder="Yape 999 888 777 · BCP 191-1234567-0-12 (VOM SPORT) — en una sola línea"`))}
          <div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
            <div class="mb-2 text-xs font-medium text-slate-500">💎 Plantilla VIP de cobranza (opcional · marketing)</div>
            ${field('Nombre de la plantilla aprobada en Meta', input('sd_tpl', `value="${g('tpl_cobranza')}" placeholder="vacío = estándar · ej: cobranza_vip (cabecera de imagen + mismas 6 variables)"`))}
            <div class="flex items-center gap-3">
              ${SEDE_TPLIMG ? `<img src="${SEDE_TPLIMG}" class="h-14 w-28 rounded ring-1 ring-slate-200 object-cover">` : '<div class="flex h-14 w-28 items-center justify-center rounded border-2 border-dashed border-slate-300 text-xs text-slate-400">sin imagen</div>'}
              <label class="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                ${SEDE_TPLIMG ? 'Cambiar imagen de cabecera' : 'Subir imagen de cabecera'}
                <input type="file" accept="image/*" class="hidden" onchange="sdTplImgFile(this)">
              </label>
              ${SEDE_TPLIMG ? '<button type="button" onclick="SEDE_TPLIMG = null; SCREENS.config()" class="text-xs text-rose-500 hover:underline">Quitar</button>' : ''}
            </div>
            <p class="mt-1.5 text-[11px] text-slate-400">La imagen viaja en la cabecera de CADA recordatorio (formato recomendado 1125×600, JPG). Requiere que la plantilla exista en Meta con cabecera de imagen; sin plantilla propia, esta sede usa la estándar sin imagen.</p>
          </div>
          <div class="pt-2 pb-1 text-sm font-semibold text-slate-600">🧾 Facturación electrónica (SUNAT)</div>
          <p class="text-xs text-slate-400 mb-2">El RUC emisor es por sede (sedes de la misma empresa pueden compartirlo), pero cada sede lleva su propia serie y correlativo.</p>
          <div class="grid grid-cols-2 gap-3">
            ${field('RUC emisor', input('sd_ruc', `value="${g('ruc_emisor')}" placeholder="20XXXXXXXXX"`))}
            ${field('Razón social emisora', input('sd_rz', `value="${g('razon_social_emisor')}" placeholder="como figura en SUNAT"`))}
          </div>
          ${field('Dirección fiscal', input('sd_dirf', `value="${g('direccion_fiscal')}" placeholder="domicilio fiscal del RUC"`))}
          <div class="grid grid-cols-4 gap-3">
            ${field('Serie boleta', input('sd_sb', `value="${g('serie_boleta')}" placeholder="B001"`))}
            ${field('Próx. N° boleta', input('sd_cb', `type="number" min="1" value="${g('correlativo_boleta', 1) || 1}"`))}
            ${field('Serie factura', input('sd_sf', `value="${g('serie_factura')}" placeholder="F001"`))}
            ${field('Próx. N° factura', input('sd_cf', `type="number" min="1" value="${g('correlativo_factura', 1) || 1}"`))}
          </div>
          <div class="mb-3">
            <span class="block text-xs font-medium text-slate-500 mb-1">Logo de la sede</span>
            <div class="flex items-center gap-3">
              ${SEDE_LOGO ? `<img src="${SEDE_LOGO}" class="h-14 w-14 rounded-lg ring-1 ring-slate-200 object-cover">` : '<div class="flex h-14 w-14 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-xs text-slate-400">📍</div>'}
              <label class="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                ${SEDE_LOGO ? 'Cambiar logo' : 'Subir logo'}
                <input type="file" accept="image/*" class="hidden" onchange="cambiarLogoSede(this)">
                <div class="text-xs font-normal text-slate-400">Se muestra junto al selector de sede en toda la app</div>
              </label>
            </div>
          </div>
          <div class="mb-3">
            <span class="block text-xs font-medium text-slate-500 mb-1">Cabecera del estado de cuenta</span>
            <div class="flex items-center gap-3">
              ${SEDE_CABECERA ? `<img src="${SEDE_CABECERA}" class="h-14 rounded ring-1 ring-slate-200 object-cover">` : '<div class="flex h-14 w-28 items-center justify-center rounded border-2 border-dashed border-slate-300 text-xs text-slate-400">sin imagen</div>'}
              <label class="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                Cambiar cabecera
                <input type="file" accept="image/*" class="hidden" onchange="cambiarCabeceraSede(this)">
                <div class="text-xs font-normal text-slate-400">Se muestra arriba del estado de cuenta descargable</div>
              </label>
            </div>
          </div>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${editing ? 'Guardar cambios' : 'Agregar'}</button>
            ${editing ? `<button type="button" onclick="cancelSedeEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      ${table(['Sede', 'Dirección', 'Ciudad', 'Estado', ''],
        DB.sedes.map((s) => [
          `<b>${s.nombre_sede}</b>`, s.direccion1 || '—', s.ciudad || '—',
          s.activo === false ? badge('Inactiva', 'slate') : badge('Activa', 'emerald'),
          `<button onclick="editarSede('${s.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleSedeActiva('${s.id}')" class="text-slate-500 hover:underline text-xs mr-3">${s.activo === false ? 'Activar' : 'Inactivar'}</button>
           <button onclick="eliminarSede('${s.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },

  staff() {
    const e = STAFF_EDIT ? staffDe(STAFF_EDIT) : null;
    const g = (k, def = '') => (e ? (e[k] ?? '') : def);
    const marcadas = e ? staffSedes(e) : [];
    const sedesNom = (s) => {
      const noms = staffSedes(s).map((id) => { const x = sede(id); return x ? x.nombre_sede : '?'; });
      return noms.length ? noms.join(', ') : 'Todas';
    };
    el('configTab').innerHTML = `
      <p class="text-xs text-slate-500 mb-4">Catálogo de profesores y coordinadores para asignarlos a los tracks. <b>No necesitan acceso al sistema</b>; si alguno lo requiere, invítalo aparte en la pestaña Invitaciones.</p>
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar profesor' : 'Nuevo profesor'}</div>
        <form onsubmit="guardarStaffInline(event)">
          <div class="grid grid-cols-2 gap-3">
            ${field('Nombre *', input('st_nombre', `required value="${g('nombre')}"`))}
            ${field('Apellido *', input('st_apellido', `required value="${g('apellido')}"`))}
          </div>
          ${field('Rol', select('st_rol', [{ v: 'profesor', t: 'Profesor' }, { v: 'coordinador', t: 'Coordinador' }], g('rol', 'profesor')))}
          <div class="mb-3">
            <div class="text-xs font-medium text-slate-500 mb-1.5">Sedes</div>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1.5">
              ${sedesActivas().map((s) => `
                <label class="flex items-center gap-2 text-sm">
                  <input type="checkbox" class="st-sede-chk h-4 w-4 rounded accent-indigo-600" value="${s.id}" ${marcadas.includes(s.id) ? 'checked' : ''}>
                  <span class="truncate">${s.nombre_sede}</span>
                </label>`).join('')}
            </div>
            <p class="text-[11px] text-slate-400 mt-1.5">Sin marcar ninguna = disponible en <b>todas las sedes</b>.</p>
          </div>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? '<button type="button" onclick="cancelStaffEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>' : ''}
          </div>
        </form>
      </div>
      ${table(['Nombre', 'Rol', 'Sedes', 'Estado', ''],
        DB.staff.slice().sort((a, b) => `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`, 'es')).map((s) => [
          `<b>${s.nombre} ${s.apellido}</b>`,
          s.rol === 'coordinador' ? 'Coordinador' : 'Profesor',
          sedesNom(s),
          s.activo === false ? '<span class="text-slate-400">Inactivo</span>' : '<span class="text-emerald-600">Activo</span>',
          `<button onclick="editarStaff('${s.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleStaff('${s.id}')" class="text-slate-500 hover:underline text-xs mr-3">${s.activo === false ? 'Activar' : 'Inactivar'}</button>
           <button onclick="eliminarStaff('${s.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },

  cnr() {
    const e = CNR_EDIT ? DB.conceptosCNR.find((c) => c.id === CNR_EDIT) : null;
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar concepto CNR' : 'Nuevo concepto CNR'}</div>
        <form onsubmit="guardarConceptoCNR(event)">
          <div class="grid grid-cols-2 gap-3">
            ${field('Concepto (nombre del cargo) *', input('cn_nombre', `required value="${e ? e.nombre.replace(/"/g, '&quot;') : ''}" placeholder="Ej: Uniforme"`))}
            ${field('Precio unitario (S/.)', input('cn_precio', `type="number" step="0.01" value="${e ? e.precio : ''}" placeholder="0.00"`))}
          </div>
          ${sedesChecksHTML('cn-sede-chk', e ? scopeSedes(e) : [SEDE_ACTUAL])}
          <div class="flex flex-wrap gap-5 mb-3">
            <label class="flex items-center gap-2 text-sm">
              <input type="checkbox" id="cn_stock" class="h-4 w-4 rounded accent-indigo-600" ${e && e.maneja_stock ? 'checked' : ''}>
              Maneja stock <span class="text-xs text-slate-400">(inventario: uniforme, buzo…)</span>
            </label>
            <label class="flex items-center gap-2 text-sm">
              <input type="checkbox" id="cn_torneo" class="h-4 w-4 rounded accent-indigo-600" ${e && e.es_torneo ? 'checked' : ''}>
              Es torneo <span class="text-xs text-slate-400">(inscripción a torneo)</span>
            </label>
          </div>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? `<button type="button" onclick="cancelCNREdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      <p class="text-xs text-slate-400 mb-2">Estos conceptos aparecen al generar un Cargo No Recurrente y autocompletan el precio. <b>Stock</b> = descuenta inventario · <b>Torneo</b> = seguimiento especial.</p>
      ${table(['Concepto', 'Precio unitario', 'Sedes', 'Stock', 'Torneo', 'Estado', ''],
        DB.conceptosCNR.map((c) => [
          `<b>${c.nombre}</b>`, S(c.precio), sedesScopeNom(c),
          c.maneja_stock ? badge('Stock', 'sky') : '—',
          c.es_torneo ? badge('Torneo', 'fuchsia') : '—',
          badge(c.activo ? 'Activo' : 'Inactivo', c.activo ? 'emerald' : 'slate'),
          `<button onclick="editarConceptoCNR('${c.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleConceptoCNR('${c.id}')" class="text-slate-500 hover:underline text-xs mr-3">${c.activo ? 'Desactivar' : 'Activar'}</button>
           <button onclick="eliminarConceptoCNR('${c.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },

  gastocat() {
    const e = GASTOCAT_EDIT ? DB.conceptosGasto.find((c) => c.id === GASTOCAT_EDIT) : null;
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar concepto de gasto' : 'Nuevo concepto de gasto'}</div>
        <form onsubmit="guardarConceptoGasto(event)">
          ${field('Nombre del concepto *', input('gc_nombre', `required value="${e ? e.nombre.replace(/"/g, '&quot;') : ''}" placeholder="Ej: Alquiler de cancha"`))}
          ${sedesChecksHTML('gc-sede-chk', e ? scopeSedes(e) : [SEDE_ACTUAL])}
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? `<button type="button" onclick="cancelGastoCatEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      <p class="text-xs text-slate-400 mb-2">Estos conceptos aparecen al registrar un gasto en la pantalla Gastos. Mientras el catálogo esté vacío se usan los conceptos estándar (Cancha, Materiales, Uniformes, Nómina, Otro).</p>
      ${DB.conceptosGasto.length ? table(['Concepto', 'Sedes', 'Estado', ''],
        DB.conceptosGasto.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((c) => [
          `<b>${c.nombre}</b>`, sedesScopeNom(c),
          badge(c.activo !== false ? 'Activo' : 'Inactivo', c.activo !== false ? 'emerald' : 'slate'),
          `<button onclick="editarConceptoGasto('${c.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleConceptoGasto('${c.id}')" class="text-slate-500 hover:underline text-xs mr-3">${c.activo !== false ? 'Desactivar' : 'Activar'}</button>
           <button onclick="eliminarConceptoGasto('${c.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))
        : '<p class="text-sm text-slate-400">Catálogo vacío · se usan los conceptos estándar.</p>'}`;
  },

  pagos() {
    const e = MP_EDIT ? DB.mediosPago.find((m) => m.id === MP_EDIT) : null;
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar medio de pago' : 'Nuevo medio de pago'}</div>
        <form onsubmit="guardarMedioPago(event)">
          ${field('Nombre del medio *', input('mp_nombre', `required value="${e ? e.nombre.replace(/"/g, '&quot;') : ''}" placeholder="Ej: Yape"`))}
          ${sedesChecksHTML('mp-sede-chk', e ? scopeSedes(e) : [SEDE_ACTUAL])}
          <label class="mb-3 flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input id="mp_sunat" type="checkbox" class="h-4 w-4 accent-indigo-600" ${e && e.genera_sunat ? 'checked' : ''}>
            🧾 Genera comprobante SUNAT (boleta/factura) · <span class="text-xs text-slate-400">sin marcar, sus pagos solo emiten recibo simple</span>
          </label>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? `<button type="button" onclick="cancelMPEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      <p class="text-xs text-slate-400 mb-2">Los medios <b>activos</b> aparecen al registrar un pago.</p>
      ${table(['Medio', 'Sedes', 'SUNAT', 'Estado', ''],
        DB.mediosPago.map((m) => [
          `<b>${m.nombre}</b>`, sedesScopeNom(m),
          m.genera_sunat ? badge('🧾 Boleta/Factura', 'emerald') : badge('Recibo simple', 'slate'),
          badge(m.activo ? 'Activo' : 'Inactivo', m.activo ? 'emerald' : 'slate'),
          `<button onclick="editarMedioPago('${m.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleMedioPago('${m.id}')" class="text-slate-500 hover:underline text-xs mr-3">${m.activo ? 'Desactivar' : 'Activar'}</button>
           <button onclick="eliminarMedioPago('${m.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },
  ciclos() {
    const e = CICLO_EDIT ? DB.ciclosPago.find((c) => c.id === CICLO_EDIT) : null;
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar ciclo de pago' : 'Nuevo ciclo de pago'}</div>
        <form onsubmit="guardarCicloPago(event)">
          <div class="grid grid-cols-2 gap-3">
            ${field('Día del mes (corte) *', input('ci_dia', `type="number" min="1" max="28" required value="${e ? e.dia : ''}" placeholder="Ej: 1"`))}
            ${field('Día de vencimiento *', input('ci_venc', `type="number" min="1" max="28" required value="${e ? (e.dia_venc ?? '') : ''}" placeholder="Ej: 5"`))}
          </div>
          ${sedesChecksHTML('ci-sede-chk', e ? scopeSedes(e) : [SEDE_ACTUAL])}
          <label class="flex items-center gap-2 text-sm mb-3">
            <input type="checkbox" id="ci_default" class="h-4 w-4 rounded accent-indigo-600" ${e && e.es_default ? 'checked' : ''}>
            Predeterminado <span class="text-xs text-slate-400">(se usa por defecto al generar CR)</span>
          </label>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? `<button type="button" onclick="cancelCicloEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      <p class="text-xs text-slate-400 mb-2">El <b>día de corte</b> marca el fin del ciclo (día − 1). El <b>vencimiento</b> es ese día dentro del mes del ciclo (ej. ciclo 01/08–31/08 con venc. día 5 → 05/08).</p>
      ${table(['Ciclo', 'Corte', 'Vencimiento', 'Sedes', 'Predeterminado', 'Estado', ''],
        DB.ciclosPago.map((c) => [
          `<b>${nombreCiclo(c)}</b>`, `día ${c.dia}`, `día ${c.dia_venc ?? '—'}`, sedesScopeNom(c),
          c.es_default ? badge('Por defecto', 'indigo') : '—',
          badge(c.activo ? 'Activo' : 'Inactivo', c.activo ? 'emerald' : 'slate'),
          `<button onclick="editarCicloPago('${c.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="toggleCicloPago('${c.id}')" class="text-slate-500 hover:underline text-xs mr-3">${c.activo ? 'Desactivar' : 'Activar'}</button>
           <button onclick="eliminarCicloPago('${c.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },
  promos() {
    const e = PROMO_EDIT ? DB.promociones.find((p) => p.id === PROMO_EDIT) : null;
    el('configTab').innerHTML = `
      <div class="rounded-xl bg-white ring-1 ring-slate-200 p-5 mb-6">
        <div class="text-sm font-semibold text-slate-700 mb-3">${e ? 'Editar promoción' : 'Nueva promoción'}</div>
        <form onsubmit="guardarPromo(event)">
          <div class="grid grid-cols-3 gap-3">
            ${field('Nombre *', input('pr_nombre', `required value="${e ? e.nombre.replace(/"/g, '&quot;') : ''}" placeholder="Ej: 3x2"`))}
            ${field('Meses total *', input('pr_total', `type="number" min="1" required value="${e ? e.meses_total : ''}" placeholder="3"`))}
            ${field('Meses pagados *', input('pr_pagados', `type="number" min="0" required value="${e ? e.meses_pagados : ''}" placeholder="2"`))}
          </div>
          ${sedesChecksHTML('pr-sede-chk', e ? scopeSedes(e) : [SEDE_ACTUAL])}
          <p class="text-xs text-slate-400 mb-3">Los últimos <b>(total − pagados)</b> meses van gratis.</p>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">${e ? 'Guardar cambios' : 'Agregar'}</button>
            ${e ? `<button type="button" onclick="cancelPromoEdit()" class="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>` : ''}
          </div>
        </form>
      </div>
      ${table(['Promoción', 'Meses', 'Pagados', 'Gratis', 'Sede', 'Estado', ''],
        DB.promociones.map((p) => [
          `<b>${p.nombre}</b>`, p.meses_total, p.meses_pagados, p.meses_total - p.meses_pagados, sedesScopeNom(p),
          badge(p.activo ? 'Activo' : 'Inactivo', p.activo ? 'emerald' : 'slate'),
          `<button onclick="editarPromo('${p.id}')" class="text-indigo-600 hover:underline text-xs mr-3">Editar</button>
           <button onclick="togglePromo('${p.id}')" class="text-slate-500 hover:underline text-xs mr-3">${p.activo ? 'Desactivar' : 'Activar'}</button>
           <button onclick="eliminarPromo('${p.id}')" class="text-rose-600 hover:underline text-xs">Eliminar</button>`]))}`;
  },
  publica()      { el('configTab').innerHTML = stub('Página pública de la empresa (marca blanca)'); },
};

// La pantalla Usuarios vive en el menú (admin y coordinadores)
SCREENS.usuarios = function () {
  if (!window.AcademiasDB || !AcademiasDB.on) {
    el('content').innerHTML = stub('Usuarios e invitaciones (requiere modo conectado)');
    return;
  }
  // Alcance según quién invita:
  //  admin            -> cualquier rol, cualquier sede
  //  coord. general   -> cualquier rol menos admin, cualquier sede
  //  coord. de sede   -> operador/cobranza/profesor/tesorero, SOLO su sede
  const esAdmin = !PERFIL || PERFIL.rol === 'admin';
  const esCoordSede = PERFIL && PERFIL.rol === 'coordinador' && PERFIL.sede_id;
  const roles = esAdmin
    ? [['coordinador', 'Coordinador'], ['operador', 'Operador'], ['cobranza', 'Cobranza'], ['tesorero', 'Tesorero'], ['profesor', 'Profesor'], ['admin', 'Administrador']]
    : esCoordSede
      ? [['operador', 'Operador'], ['cobranza', 'Cobranza'], ['tesorero', 'Tesorero'], ['profesor', 'Profesor']]
      : [['coordinador', 'Coordinador'], ['operador', 'Operador'], ['cobranza', 'Cobranza'], ['tesorero', 'Tesorero'], ['profesor', 'Profesor']];
  el('content').innerHTML = `
    <div class="max-w-2xl">
      <h3 class="font-semibold mb-1">Invitar usuario</h3>
      <p class="text-xs text-slate-500 mb-3">El acceso es <b>por email</b>: al invitar, la persona recibe un correo con un enlace de acceso directo; al abrirlo entra a la app y se une a tu empresa con el rol asignado. También puede registrarse o entrar con Google con ese mismo correo.</p>
      <p class="text-xs text-slate-400 mb-1"><b>Coordinador General</b> = Coordinador + 🌐 Todas las sedes · <b>Coordinador de Sede</b> = Coordinador + una sede específica.</p>
      <p class="text-xs text-slate-400 mb-3"><b>Operador</b>: registra alumnos, revisa su información y registra pagos · <b>Cobranza</b>: registra pagos y revisa cuentas por cobrar.</p>
      ${esCoordSede ? `<p class="text-xs text-amber-600 mb-3">Como Coordinador de Sede, tus invitaciones son para <b>${sede(PERFIL.sede_id) ? sede(PERFIL.sede_id).nombre_sede : 'tu sede'}</b>.</p>` : ''}
      <form onsubmit="enviarInvitacion(event)" class="mb-6 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input id="inv_email" type="email" required placeholder="correo@ejemplo.com" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
        <select id="inv_rol" class="rounded-lg border border-slate-300 px-2 py-2 text-sm bg-white">
          ${roles.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}
        </select>
        <select id="inv_sede" ${esCoordSede ? 'disabled' : ''} class="rounded-lg border border-slate-300 px-2 py-2 text-sm bg-white ${esCoordSede ? 'opacity-70' : ''}">
          ${esCoordSede
            ? `<option value="${PERFIL.sede_id}" selected>${sede(PERFIL.sede_id) ? sede(PERFIL.sede_id).nombre_sede : 'Mi sede'}</option>`
            : `<option value="">🌐 Todas las sedes</option>` + sedesActivas().map((s) => `<option value="${s.id}">${s.nombre_sede}</option>`).join('')}
        </select>
        <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Invitar</button>
      </form>
      <div id="usuariosBox" class="text-sm text-slate-400">Cargando usuarios...</div>
    </div>`;
  renderUsuarios();
};

window.guardarConceptoCNR = (ev) => {
  ev.preventDefault();
  const sedeIds = [...document.querySelectorAll('.cn-sede-chk:checked')].map((c) => c.value);
  const data = {
    nombre: val('cn_nombre'), precio: num('cn_precio'), sede_ids: sedeIds, sede_id: sedeIds[0] || null,
    maneja_stock: el('cn_stock').checked, es_torneo: el('cn_torneo').checked,
  };
  if (CNR_EDIT) {
    Object.assign(DB.conceptosCNR.find((c) => c.id === CNR_EDIT), data); CNR_EDIT = null; toast('Concepto actualizado');
  } else {
    DB.conceptosCNR.push({ id: uid('cn'), activo: true, ...data }); toast('Concepto agregado');
  }
  SCREENS.config();
};
// ---------- Catálogo de profesores / staff ----------
window.guardarStaffInline = (e) => {
  e.preventDefault();
  const sedeIds = [...document.querySelectorAll('.st-sede-chk:checked')].map((c) => c.value);
  const data = { nombre: val('st_nombre'), apellido: val('st_apellido'), rol: val('st_rol'),
    sede_ids: sedeIds, sede_id: sedeIds[0] || null };
  if (STAFF_EDIT) {
    Object.assign(staffDe(STAFF_EDIT), data); STAFF_EDIT = null; toast('Profesor actualizado');
  } else {
    DB.staff.push({ id: uid('st'), activo: true, ...data }); toast('Profesor agregado');
  }
  SCREENS.config();
};
window.editarStaff = (id) => { STAFF_EDIT = id; SCREENS.config(); };
window.cancelStaffEdit = () => { STAFF_EDIT = null; SCREENS.config(); };
window.toggleStaff = (id) => { const s = staffDe(id); if (s) { s.activo = s.activo === false; SCREENS.config(); } };
window.eliminarStaff = (id) => {
  const usado = DB.tracks.some((t) => t.coach_id === id) || Object.values(DB.trackStaff).some((ids) => (ids || []).includes(id))
    || (DB.trackEntrenadores || []).some((x) => x.staff_id === id);
  if (usado) { toast('No se puede eliminar: está asignado a un track. Inactívalo.'); return; }
  DB.staff = DB.staff.filter((s) => s.id !== id);
  if (STAFF_EDIT === id) STAFF_EDIT = null;
  toast('Profesor eliminado'); SCREENS.config();
};
// Alta rápida desde el formulario de track
window.coachRapido = () => {
  const nom = (el('f_coach_nuevo').value || '').trim();
  if (!nom) return;
  const partes = nom.split(/\s+/);
  const s = { id: uid('st'), nombre: partes[0], apellido: partes.slice(1).join(' ') || '', rol: 'profesor', sede_id: SEDE_ACTUAL, sede_ids: [SEDE_ACTUAL], activo: true };
  DB.staff.push(s);
  const selCoach = el('f_coach');
  selCoach.insertAdjacentHTML('beforeend', `<option value="${s.id}">${s.nombre} ${s.apellido}</option>`);
  selCoach.value = s.id;
  el('f_coach_nuevo').value = '';
  toast(`Profesor ${s.nombre} agregado ✓`);
};

window.editarConceptoCNR = (id) => { CNR_EDIT = id; SCREENS.config(); };
window.cancelCNREdit = () => { CNR_EDIT = null; SCREENS.config(); };
window.toggleConceptoCNR = (id) => { const c = DB.conceptosCNR.find((x) => x.id === id); if (c) { c.activo = !c.activo; SCREENS.config(); } };
window.eliminarConceptoCNR = (id) => {
  DB.conceptosCNR = DB.conceptosCNR.filter((c) => c.id !== id);
  if (CNR_EDIT === id) CNR_EDIT = null;
  toast('Concepto eliminado'); SCREENS.config();
};
// Autocompleta el monto según el concepto CNR elegido
window.cnrAutoPrecio = (selId, montoId) => {
  const c = DB.conceptosCNR.find((x) => x.id === el(selId).value);
  if (c && el(montoId)) el(montoId).value = c.precio || '';
};
// Muestra/oculta el selector de talla según si el concepto maneja stock
window.cnrTallaBox = () => {
  const b = el('cnr_tallaBox');
  // Stock del almacén de la SEDE DEL ALUMNO de la ficha abierta
  const jF = CNR_FICHA_JID ? jugador(CNR_FICHA_JID) : null;
  if (b) b.innerHTML = tallaSelectHTML(el('cnr_concepto').value, 'cnr_talla', (jF && jF.sede_id) || SEDE_ACTUAL);
};
window.fTallaBox = () => {
  const b = el('f_tallaBox');
  if (b) b.innerHTML = tallaSelectHTML(el('f_concepto').value, 'f_talla');
};

// ---------- Usuarios e invitaciones (módulo de seguridad) ----------
const ROL_LABEL = { admin: 'Administrador', coordinador: 'Coordinador', tesorero: 'Tesorero', profesor: 'Profesor', operador: 'Operador', cobranza: 'Cobranza' };
async function renderUsuarios() {
  const box = el('usuariosBox');
  if (!box) return;
  try {
    const { perfiles, invitaciones } = await AcademiasDB.usuarios.listar();
    const pendientes = invitaciones.filter((i) => i.estado === 'pendiente');
    const sedeNom = (id) => { const s = id && sede(id); return s ? s.nombre_sede : 'Todas'; };
    box.innerHTML = `
      <h3 class="font-semibold text-slate-800 mb-2">Usuarios de la empresa (${perfiles.length})</h3>
      <div class="rounded-xl ring-1 ring-slate-200 divide-y divide-slate-100 mb-6 bg-white">
        ${perfiles.map((p) => `
          <div class="flex items-center justify-between gap-2 px-4 py-2.5">
            <div class="min-w-0">
              <div class="text-sm font-medium text-slate-800 truncate">${p.email || p.nombre || p.user_id.slice(0, 8)}</div>
              <div class="text-xs text-slate-400">${p.rol === 'coordinador' ? (p.sede_id ? `Coordinador de Sede · ${sedeNom(p.sede_id)}` : 'Coordinador General') : `${ROL_LABEL[p.rol] || p.rol} · ${sedeNom(p.sede_id)}`}</div>
            </div>
            ${PERFIL && p.user_id === PERFIL.user_id
              ? '<span class="text-[11px] rounded-full bg-indigo-50 text-indigo-600 px-2 py-0.5 shrink-0">Tú</span>'
              : (!PERFIL || PERFIL.rol === 'admin')
                ? `<button onclick="quitarUsuarioUI('${p.user_id}','${(p.email || '').replace(/'/g, '')}')" class="text-xs text-rose-500 hover:text-rose-700 shrink-0">Quitar</button>`
                : ''}
          </div>`).join('')}
      </div>
      <h3 class="font-semibold text-slate-800 mb-2">Invitaciones pendientes (${pendientes.length})</h3>
      ${pendientes.length ? `
      <div class="rounded-xl ring-1 ring-slate-200 divide-y divide-slate-100 bg-white">
        ${pendientes.map((i) => `
          <div class="flex items-center justify-between gap-2 px-4 py-2.5">
            <div class="min-w-0">
              <div class="text-sm text-slate-800 truncate">${i.email}</div>
              <div class="text-xs text-slate-400">${ROL_LABEL[i.rol] || i.rol} · ${sedeNom(i.sede_id)} · ${fmtDMY(i.created_at.slice(0, 10))}</div>
            </div>
            <span class="flex shrink-0 gap-3">
              <button onclick="reenviarCorreoInvitacion('${i.email}')" class="text-xs text-indigo-600 hover:underline">Reenviar correo</button>
              <button onclick="revocarInvitacionUI('${i.id}')" class="text-xs text-rose-500 hover:text-rose-700">Revocar</button>
            </span>
          </div>`).join('')}
      </div>` : '<p class="text-sm text-slate-400">Sin invitaciones pendientes.</p>'}`;
  } catch (e) {
    box.innerHTML = `<p class="text-sm text-rose-500">No se pudieron cargar los usuarios: ${(e && e.message) || e}</p>`;
  }
}
window.enviarInvitacion = async (ev) => {
  ev.preventDefault();
  try {
    const email = el('inv_email').value.trim();
    const r = await AcademiasDB.usuarios.invitar(email, el('inv_rol').value, el('inv_sede').value || null);
    el('inv_email').value = '';
    toast(r.mailError
      ? `Invitación registrada, pero el correo no se pudo enviar (${r.mailError}). Usa "Reenviar correo" en unos minutos.`
      : `✓ Invitación registrada y correo de acceso enviado a ${email}`);
    renderUsuarios();
  } catch (e) { toast('⚠ ' + ((e && e.message) || e)); }
};
window.reenviarCorreoInvitacion = async (email) => {
  const err = await AcademiasDB.usuarios.enviarAcceso(email);
  toast(err ? '⚠ No se pudo enviar: ' + err : `✓ Correo de acceso reenviado a ${email}`);
};
window.revocarInvitacionUI = async (id) => {
  try { await AcademiasDB.usuarios.revocar(id); toast('Invitación revocada'); renderUsuarios(); }
  catch (e) { toast('⚠ ' + ((e && e.message) || e)); }
};
window.quitarUsuarioUI = async (userId, email) => {
  if (!confirm(`¿Quitar a ${email || 'este usuario'} de la empresa? Perderá el acceso.`)) return;
  try { await AcademiasDB.usuarios.quitar(userId); toast('Usuario quitado'); renderUsuarios(); }
  catch (e) { toast('⚠ ' + ((e && e.message) || e)); }
};

// ---------- Medios de pago (config) ----------
// ---------- Catálogo de conceptos de gasto ----------
window.guardarConceptoGasto = (ev) => {
  ev.preventDefault();
  const sedeIds = sedesChecksVal('gc-sede-chk');
  const data = { nombre: val('gc_nombre').trim(), sede_ids: sedeIds, sede_id: sedeIds[0] || null };
  if (!data.nombre) return;
  if (GASTOCAT_EDIT) { Object.assign(DB.conceptosGasto.find((c) => c.id === GASTOCAT_EDIT), data); GASTOCAT_EDIT = null; toast('Concepto actualizado'); }
  else { DB.conceptosGasto.push({ id: uid('gc'), activo: true, ...data }); toast('Concepto agregado'); }
  SCREENS.config();
};
window.editarConceptoGasto = (id) => { GASTOCAT_EDIT = id; SCREENS.config(); };
window.cancelGastoCatEdit = () => { GASTOCAT_EDIT = null; SCREENS.config(); };
window.toggleConceptoGasto = (id) => { const c = DB.conceptosGasto.find((x) => x.id === id); if (c) { c.activo = c.activo === false; SCREENS.config(); } };
window.eliminarConceptoGasto = (id) => {
  DB.conceptosGasto = DB.conceptosGasto.filter((c) => c.id !== id);
  if (GASTOCAT_EDIT === id) GASTOCAT_EDIT = null;
  toast('Concepto eliminado · los gastos ya registrados conservan su texto'); SCREENS.config();
};
window.guardarMedioPago = (ev) => {
  ev.preventDefault();
  const nombre = val('mp_nombre');
  const sedeIds = sedesChecksVal('mp-sede-chk');
  const data = { nombre, sede_ids: sedeIds, sede_id: sedeIds[0] || null,
    genera_sunat: !!(el('mp_sunat') && el('mp_sunat').checked) };
  if (MP_EDIT) { Object.assign(DB.mediosPago.find((m) => m.id === MP_EDIT), data); MP_EDIT = null; toast('Medio actualizado'); }
  else { DB.mediosPago.push({ id: uid('mp'), activo: true, ...data }); toast('Medio agregado'); }
  SCREENS.config();
};
window.editarMedioPago = (id) => { MP_EDIT = id; SCREENS.config(); };
window.cancelMPEdit = () => { MP_EDIT = null; SCREENS.config(); };
window.toggleMedioPago = (id) => { const m = DB.mediosPago.find((x) => x.id === id); if (m) { m.activo = !m.activo; SCREENS.config(); } };
window.eliminarMedioPago = (id) => {
  DB.mediosPago = DB.mediosPago.filter((m) => m.id !== id);
  if (MP_EDIT === id) MP_EDIT = null;
  toast('Medio eliminado'); SCREENS.config();
};

// ---------- Ciclos de pago (config) ----------
window.guardarCicloPago = (ev) => {
  ev.preventDefault();
  const dia = parseInt(val('ci_dia'), 10) || 1;
  const diaVenc = parseInt(val('ci_venc'), 10) || dia;
  const esDefault = el('ci_default').checked;
  if (esDefault) DB.ciclosPago.forEach((c) => { c.es_default = false; });
  const sedeIds = sedesChecksVal('ci-sede-chk');
  if (CICLO_EDIT) { Object.assign(DB.ciclosPago.find((c) => c.id === CICLO_EDIT), { dia, dia_venc: diaVenc, es_default: esDefault, sede_ids: sedeIds, sede_id: sedeIds[0] || null }); CICLO_EDIT = null; toast('Ciclo actualizado'); }
  else { DB.ciclosPago.push({ id: uid('ci'), dia, dia_venc: diaVenc, es_default: esDefault, sede_ids: sedeIds, sede_id: sedeIds[0] || null, activo: true }); toast('Ciclo agregado'); }
  // Garantiza al menos un predeterminado
  if (!DB.ciclosPago.some((c) => c.es_default) && DB.ciclosPago[0]) DB.ciclosPago[0].es_default = true;
  SCREENS.config();
};
window.editarCicloPago = (id) => { CICLO_EDIT = id; SCREENS.config(); };
window.cancelCicloEdit = () => { CICLO_EDIT = null; SCREENS.config(); };
window.toggleCicloPago = (id) => { const c = DB.ciclosPago.find((x) => x.id === id); if (c) { c.activo = !c.activo; SCREENS.config(); } };
window.eliminarCicloPago = (id) => {
  DB.ciclosPago = DB.ciclosPago.filter((c) => c.id !== id);
  if (CICLO_EDIT === id) CICLO_EDIT = null;
  if (!DB.ciclosPago.some((c) => c.es_default) && DB.ciclosPago[0]) DB.ciclosPago[0].es_default = true;
  toast('Ciclo eliminado'); SCREENS.config();
};

// ---------- Promociones (config) ----------
window.guardarPromo = (ev) => {
  ev.preventDefault();
  const total = parseInt(val('pr_total'), 10) || 1;
  const pagados = parseInt(val('pr_pagados'), 10);
  if (pagados > total) { toast('Meses pagados no puede superar al total'); return; }
  const sedeIds = sedesChecksVal('pr-sede-chk');
  const data = { nombre: val('pr_nombre'), meses_total: total, meses_pagados: isNaN(pagados) ? 0 : pagados, sede_ids: sedeIds, sede_id: sedeIds[0] || null };
  if (PROMO_EDIT) { Object.assign(DB.promociones.find((p) => p.id === PROMO_EDIT), data); PROMO_EDIT = null; toast('Promoción actualizada'); }
  else { DB.promociones.push({ id: uid('pr'), activo: true, ...data }); toast('Promoción agregada'); }
  SCREENS.config();
};
window.editarPromo = (id) => { PROMO_EDIT = id; SCREENS.config(); };
window.cancelPromoEdit = () => { PROMO_EDIT = null; SCREENS.config(); };
window.togglePromo = (id) => { const p = DB.promociones.find((x) => x.id === id); if (p) { p.activo = !p.activo; SCREENS.config(); } };
window.eliminarPromo = (id) => {
  DB.promociones = DB.promociones.filter((p) => p.id !== id);
  if (PROMO_EDIT === id) PROMO_EDIT = null;
  toast('Promoción eliminada'); SCREENS.config();
};

window.cambiarLogo = (inp) => {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = async () => {
    let url = r.result;
    if (window.AcademiasDB && AcademiasDB.on) {
      try { url = await subirMediaPublica(r.result, `${AcademiasDB.academiaId}/logos/empresa-${Date.now()}.jpg`); }
      catch (ex) { console.warn('[logo] fallback dataURL:', ex); }
    }
    DB.academia.logo_url = url; SCREENS.config();
  };
  r.readAsDataURL(f);
};

window.guardarPerfil = (e) => {
  e.preventDefault();
  Object.assign(DB.academia, {
    nombre_academia: val('p_nombre'), slug_url: val('p_slug'), email: val('p_email'), telefono: val('p_tel'),
    direccion1: val('p_dir1'), direccion2: val('p_dir2'), ciudad: val('p_ciudad'), pais: val('p_pais'),
    codigo_postal: val('p_cp'), ruc: val('p_ruc'), anio_fundacion: val('p_anio'), mision: val('p_mision'),
    whatsapp: val('p_whatsapp'), instagram: val('p_instagram'), facebook: val('p_facebook'),
    tiktok: val('p_tiktok'), youtube: val('p_youtube'), twitter: val('p_twitter'), google_maps_url: val('p_maps'),
  });
  toast('Perfil de la empresa guardado');
};

window.cambiarCabeceraSede = (inp) => {
  const f = inp.files && inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { SEDE_CABECERA = r.result; SCREENS.config(); };
  r.readAsDataURL(f);
};
window.cambiarLogoSede = (inp) => {
  const f = inp.files && inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { SEDE_LOGO = r.result; SCREENS.config(); };
  r.readAsDataURL(f);
};
window.sdTplImgFile = (inp) => {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => { SEDE_TPLIMG = r.result; SCREENS.config(); };
  r.readAsDataURL(f);
};
window.guardarSedeInline = async (e) => {
  e.preventDefault();
  // Logo y cabecera nuevos al Storage público; si falla, quedan embebidos
  if (window.AcademiasDB && AcademiasDB.on) {
    const sid = SEDE_EDIT || 'nueva';
    if (esDataURL(SEDE_LOGO)) { try { SEDE_LOGO = await subirMediaPublica(SEDE_LOGO, `${AcademiasDB.academiaId}/logos/sede-${sid}-logo-${Date.now()}.jpg`); } catch (ex) { console.warn('[logo sede]', ex); } }
    if (esDataURL(SEDE_CABECERA)) { try { SEDE_CABECERA = await subirMediaPublica(SEDE_CABECERA, `${AcademiasDB.academiaId}/logos/sede-${sid}-cab-${Date.now()}.jpg`); } catch (ex) { console.warn('[cabecera sede]', ex); } }
    if (esDataURL(SEDE_TPLIMG)) { try { SEDE_TPLIMG = await subirMediaPublica(SEDE_TPLIMG, `${AcademiasDB.academiaId}/logos/sede-${sid}-tplwsp-${Date.now()}.jpg`); } catch (ex) { console.warn('[tpl sede]', ex); } }
  }
  const data = {
    nombre_sede: val('sd_nombre'), direccion1: val('sd_dir1'), direccion2: val('sd_dir2'),
    ciudad: val('sd_ciudad'), pais: val('sd_pais'), codigo_postal: val('sd_cp'),
    telefono_coordinador: val('sd_tel'), google_maps_url: val('sd_maps'), cabecera_url: SEDE_CABECERA, logo_url: SEDE_LOGO,
    whatsapp_respuestas: val('sd_wsp').trim() || null,
    medios_cobro: val('sd_medios').trim().replace(/\s*\n\s*/g, ' · ') || null,   // una sola línea (requisito de Meta)
    tpl_cobranza: val('sd_tpl').trim() || null,
    tpl_imagen_url: (SEDE_TPLIMG && !esDataURL(SEDE_TPLIMG)) ? SEDE_TPLIMG : null,   // Meta necesita URL pública, no dataURL
    ruc_emisor: val('sd_ruc').trim() || null, razon_social_emisor: val('sd_rz').trim() || null,
    direccion_fiscal: val('sd_dirf').trim() || null,
    serie_boleta: val('sd_sb').trim().toUpperCase() || null, serie_factura: val('sd_sf').trim().toUpperCase() || null,
    correlativo_boleta: num('sd_cb') || 1, correlativo_factura: num('sd_cf') || 1,
  };
  if (SEDE_EDIT) {
    Object.assign(sede(SEDE_EDIT), data); SEDE_EDIT = null; toast('Sede actualizada');
  } else {
    DB.sedes.push({ id: uid('s'), activo: true, ...data }); toast('Sede agregada');
  }
  SEDE_CABECERA = null;
  SEDE_LOGO = null;
  SEDE_TPLIMG = null;
  renderSedeSelect(); SCREENS.config();
};
window.toggleSedeActiva = (id) => {
  const s = sede(id);
  if (!s) return;
  if (s.activo !== false && sedesActivas().length <= 1) { toast('No puedes inactivar la única sede activa'); return; }
  s.activo = s.activo === false;
  renderSedeSelect();   // si era la sede activa en uso, salta a la primera activa
  toast(s.activo ? `Sede ${s.nombre_sede} activada` : `Sede ${s.nombre_sede} inactivada · sus datos salen de dashboards y reportes`);
  SCREENS.config();
};
window.editarSede = (id) => { SEDE_EDIT = id; SEDE_CABECERA = (sede(id) && sede(id).cabecera_url) || null; SEDE_LOGO = (sede(id) && sede(id).logo_url) || null; SEDE_TPLIMG = (sede(id) && sede(id).tpl_imagen_url) || null; SCREENS.config(); };
window.cancelSedeEdit = () => { SEDE_EDIT = null; SEDE_CABECERA = null; SEDE_LOGO = null; SEDE_TPLIMG = null; SCREENS.config(); };
window.eliminarSede = (id) => {
  const usados = DB.tracks.filter((t) => t.sede_id === id).length;
  if (usados) { toast(`No se puede eliminar: la sede tiene ${usados} track(s)`); return; }
  DB.sedes = DB.sedes.filter((s) => s.id !== id);
  if (SEDE_EDIT === id) SEDE_EDIT = null;
  renderSedeSelect(); toast('Sede eliminada'); SCREENS.config();
};

// ---------- Migración de imágenes embebidas (dataURL) a Supabase Storage ----------
// Las filas con fotos/vouchers en base64 hacen lento el arranque: esta utilidad
// las sube a Storage y deja en la fila solo la URL/ruta (el sync guarda el cambio).
window.migrarImagenesStorage = async () => {
  if (!window.AcademiasDB || !AcademiasDB.on) { toast('Solo disponible en modo conectado'); return; }
  const aid = AcademiasDB.academiaId;
  const vouchers = DB.pagos.filter((p) => esDataURL(p.voucher_url));
  const fotos = DB.jugadores.filter((j) => esDataURL(j.foto_url));
  const sedesImg = DB.sedes.filter((s) => esDataURL(s.logo_url) || esDataURL(s.cabecera_url));
  const logoEmp = esDataURL(DB.academia.logo_url) ? 1 : 0;
  const total = vouchers.length + fotos.length + sedesImg.length + logoEmp;
  if (!total) { toast('✓ No hay imágenes embebidas: todo ya está en Storage'); return; }
  if (!confirm(`Se migrarán ${total} imagen(es) a Storage:\n· ${vouchers.length} voucher(s) de pago\n· ${fotos.length} foto(s) de alumnos\n· ${sedesImg.length} sede(s) con logo/cabecera${logoEmp ? '\n· logo de la empresa' : ''}\n\nLas filas quedan ligeras y el sistema cargará mucho más rápido. No cierres la pestaña hasta el aviso final. ¿Continuar?`)) return;
  let ok = 0, err = 0, i = 0;
  const paso = async (fn) => { try { await fn(); ok++; } catch (ex) { err++; console.warn('[migrar]', ex); }
    if (++i % 10 === 0) toast(`Migrando… ${i}/${total}`); };
  for (const p of vouchers) await paso(async () => { p.voucher_url = await subirVoucher(p.voucher_url, `${aid}/vouchers/${p.id}.jpg`); });
  for (const j of fotos) await paso(async () => { j.foto_url = await subirMediaPublica(j.foto_url, `${aid}/fotos/alumno-${j.id}.jpg`); });
  for (const s of sedesImg) await paso(async () => {
    if (esDataURL(s.logo_url)) s.logo_url = await subirMediaPublica(s.logo_url, `${aid}/logos/sede-${s.id}-logo.jpg`);
    if (esDataURL(s.cabecera_url)) s.cabecera_url = await subirMediaPublica(s.cabecera_url, `${aid}/logos/sede-${s.id}-cab.jpg`);
  });
  if (logoEmp) await paso(async () => { DB.academia.logo_url = await subirMediaPublica(DB.academia.logo_url, `${aid}/logos/empresa.jpg`); });
  toast(err ? `Migración: ${ok} ok · ${err} con error — vuelve a ejecutarla para reintentar` : `✓ ${ok} imagen(es) migradas · espera el punto verde (sync) antes de cerrar`);
  SCREENS.config();
};

// ---------- Desvinculación de tutores compartidos (tutor = dato del alumno, 1:1) ----------
// El tutor NO es una entidad compartida: cada alumno tiene el suyo. Esta utilidad
// separa a todos los alumnos que aún comparten un registro de tutor (datos legados):
// · tutor con 2 hijos (hermanos probables): cada niño recibe su COPIA con los mismos datos
// · tutor con 3+ hijos (placeholder contaminado): cada niño recibe un tutor EN BLANCO
// No se borra nada; los cargos y pagos de cada alumno siguen a su tutor nuevo.
function tutoresCompartidos() {
  const conteo = {};
  DB.jugadores.forEach((j) => { conteo[j.tutor_id] = (conteo[j.tutor_id] || 0) + 1; });
  return DB.tutores.filter((t) => (conteo[t.id] || 0) >= 2).map((t) => ({ t, hijos: conteo[t.id] }));
}
window.desvincularTutores = () => {
  if (ROL !== 'admin') { toast('Solo el Administrador puede ejecutar esta acción'); return; }
  const compartidos = tutoresCompartidos();
  if (!compartidos.length) { toast('✓ Ningún alumno comparte tutor: todos son 1 a 1'); return; }
  const nAl = compartidos.reduce((s, x) => s + x.hijos, 0);
  const lista = compartidos.slice(0, 12).map(({ t, hijos }) => `· ${t.nombres || '(sin nombre)'}${t.dni_tutor ? ' · DNI ' + t.dni_tutor : ''} — ${hijos} alumnos${hijos >= 3 ? ' → tutores EN BLANCO' : ' → copia para cada hermano'}`).join('\n');
  if (!confirm(`🔗 DESVINCULAR TUTORES COMPARTIDOS\n\nEl tutor es un dato de cada alumno: ${nAl} alumno(s) aún comparten ${compartidos.length} registro(s):\n\n${lista}${compartidos.length > 12 ? `\n… y ${compartidos.length - 12} más` : ''}\n\nCada alumno quedará con su tutor propio e independiente (con 3+ alumnos los datos se consideran contaminados y quedan en blanco para registrarlos de nuevo). No se borra nada; cargos y pagos siguen a cada alumno.\n\n¿Continuar?`)) return;
  let separados = 0;
  compartidos.forEach(({ t, hijos }) => {
    const kids = DB.jugadores.filter((j) => j.tutor_id === t.id);
    const contaminado = hijos >= 3;
    kids.forEach((j, idx) => {
      if (idx === 0 && !contaminado) return;   // con 2 hermanos, el primero conserva el registro original
      const nuevo = contaminado
        ? { id: uid('tu'), dni_tutor: null, nombres: null, telefono_celular: '', email_tutor: null, ruc: null, razon_social: null, perfil_reclamado: false }
        : { id: uid('tu'), dni_tutor: t.dni_tutor, nombres: t.nombres || null, telefono_celular: t.telefono_celular || '', email_tutor: t.email_tutor || null, ruc: t.ruc || null, razon_social: t.razon_social || null, perfil_reclamado: false };
      DB.tutores.push(nuevo);
      DB.cargos.forEach((c) => { if (c.jugador_id === j.id) c.tutor_id = nuevo.id; });
      DB.pagos.forEach((p) => { if (p.jugador_id === j.id) p.tutor_id = nuevo.id; });
      j.tutor_id = nuevo.id;
      separados++;
    });
    if (contaminado) {   // el registro original (ya sin hijos) queda en blanco por higiene
      t.dni_tutor = null; t.nombres = null; t.telefono_celular = ''; t.email_tutor = null;
      t.ruc = null; t.razon_social = null; t.perfil_reclamado = false;
    }
  });
  toast(`🔗 ${separados} alumno(s) desvinculados · cada uno tiene ahora su tutor propio`);
  SCREENS.config();
};

// =====================================================================
// TORNEOS
// =====================================================================
// Reporte de cobranza del torneo: participantes CON deuda (toda su deuda CR y
// CNR, no solo la inscripción), agrupados por categoría del torneo y ordenados
// por nombre, con subtotales. Abre ventana de impresión → "Guardar como PDF".
window.torneoImprimirDeuda = (tid) => {
  const t = DB.torneos.find((x) => x.id === tid); if (!t) return;
  const saldoC = (c) => c.monto - (c.pagado_monto || 0);
  const parts = DB.torneoJugadores.filter((x) => x.torneo_id === tid).map((x) => {
    const j = jugador(x.jugador_id); if (!j || !sedeOperativa(j.sede_id)) return null;   // sedes inactivas fuera
    const cat = (DB.torneoCategorias.find((cc) => cc.id === x.categoria_id) || {}).nombre || '—';
    const cs = DB.cargos.filter((c) => c.jugador_id === j.id && saldoC(c) > 0)
      .sort((a, b) => ((a.fecha_vencimiento || '') < (b.fecha_vencimiento || '') ? -1 : 1));
    const tut = tutor(j.tutor_id) || {};
    const sd = sede(j.sede_id);
    return { j, cat, cs, tel: tut.telefono_celular || '', sede: sd ? sd.nombre_sede : '—',
      total: cs.reduce((s, c) => s + saldoC(c), 0) };
  }).filter((a) => a && a.total > 0)
    .sort((a, b) => a.cat.localeCompare(b.cat, 'es', { numeric: true }) || nom(a.j).localeCompare(nom(b.j), 'es'));
  const nTot = DB.torneoJugadores.filter((x) => x.torneo_id === tid && jugadorOperativo(x.jugador_id)).length;
  if (!parts.length) { toast('Ningún participante del torneo tiene deuda 🎉'); return; }
  let filas = '', catAct = null, subCat = 0;
  const cierraCat = () => { if (catAct !== null) filas += `<tr class="sub"><td colspan="2">Subtotal categoría ${catAct}</td><td style="text-align:right">${S(subCat)}</td><td></td></tr>`; };
  parts.forEach((a) => {
    if (a.cat !== catAct) { cierraCat(); catAct = a.cat; subCat = 0;
      filas += `<tr class="cat"><td colspan="4">Categoría ${a.cat}</td></tr>`; }
    subCat += a.total;
    filas += `<tr>
      <td><b>${nom(a.j)}</b><div style="color:#64748b;font-size:10px">${a.sede}${a.j.estado_alumno !== 'activo' ? ' · ' + (a.j.estado_alumno === 'baja' ? 'BAJA' : a.j.estado_alumno.toUpperCase()) : ''}</div></td><td style="text-align:center">${a.tel || '—'}</td>
      <td style="text-align:right"><b>${S(a.total)}</b></td>
      <td>${a.cs.map((c) => `${c.tipo} · ${descCargo(c)} · ${S(saldoC(c))}${c.fecha_vencimiento && c.fecha_vencimiento < HOY ? ' <span class="venc">(vencido)</span>' : ''}`).join('<br>')}</td>
    </tr>`;
  });
  cierraCat();
  const total = parts.reduce((s, a) => s + a.total, 0);
  const w = window.open('', '_blank');
  if (!w) { toast('El navegador bloqueó la ventana de impresión'); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Deuda · ${t.nombre}</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; color: #171e2e; margin: 24px; }
      h1 { font-size: 18px; margin: 0 0 2px; } .sub2 { color: #64748b; font-size: 12px; margin-bottom: 14px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #f1f5f9; text-align: left; padding: 6px 8px; border-bottom: 2px solid #cbd5e1; }
      td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
      tr.cat td { background: #171e2e; color: #fff; font-weight: bold; }
      tr.sub td { background: #f8fafc; font-weight: bold; border-bottom: 2px solid #cbd5e1; }
      .venc { color: #c11d27; font-size: 10px; }
      tfoot td { font-weight: bold; border-top: 2px solid #94a3b8; font-size: 13px; }
      @media print { body { margin: 8mm; } }
    </style></head><body>
    <h1>Cobranza del torneo — ${t.nombre}</h1>
    <div class="sub2">${(DB.academia && DB.academia.nombre_academia) || ''} · Generado el ${fmtDMY(HOY)} · ${parts.length} de ${nTot} participante(s) con deuda (incluye toda su deuda CR y CNR)</div>
    <table>
      <thead><tr><th>Alumno</th><th style="text-align:center">Cel. tutor</th><th style="text-align:right">Deuda total</th><th>Detalle de deuda</th></tr></thead>
      <tbody>${filas}</tbody>
      <tfoot><tr><td colspan="2">TOTAL POR COBRAR</td><td style="text-align:right">${S(total)}</td><td></td></tr></tfoot>
    </table></body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
};
window.abrirTorneo = (id) => { TORNEO_SEL = id; go('torneos'); };
window.cerrarTorneo = () => { TORNEO_SEL = null; go('torneos'); };

function renderTorneoDetalle() {
  const t = DB.torneos.find((x) => x.id === TORNEO_SEL);
  if (!t) { TORNEO_SEL = null; SCREENS.torneos(); return; }
  const st = statsTorneo(t);
  const rentCls = st.rentabilidad > 0 ? 'text-emerald-600' : st.rentabilidad < 0 ? 'text-rose-600' : 'text-slate-700';
  const esProfe = ROL === 'profesor';   // profesor: arma el torneo, sin acciones financieras ni ficha del alumno
  const catHTML = (c) => {
    const jugs = DB.torneoJugadores.filter((x) => x.categoria_id === c.id && jugadorOperativo(x.jugador_id));
    const pendCat = jugs.filter((x) => !x.cargo_id).length;
    return `
    <div class="rounded-xl bg-white ring-1 ring-slate-200 p-4">
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-slate-800">Categoría ${c.nombre}</span>
          <span class="text-xs text-slate-400">· ${jugs.length} alumno(s)</span>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="text-slate-500">Costo inscripción</span>
          <span class="text-slate-400">S/</span>
          <input type="number" step="0.01" value="${c.costo_inscripcion}" onchange="editarCostoCatTorneo('${c.id}', this.value)"
            class="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right">
          <button onclick="formAgregarJugTorneo('${c.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">+ Agregar jugadores</button>
          ${pendCat && !esProfe ? `<button onclick="generarCNRsTorneo('${t.id}','${c.id}')" class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">Generar CNRs (${pendCat})</button>` : ''}
          ${jugs.length ? '' : `<button onclick="eliminarCatTorneo('${c.id}')" class="text-rose-500 hover:underline">Eliminar</button>`}
        </div>
      </div>
      ${jugs.length ? table(['Alumno', 'Inscripción S/', 'Pagado S/', 'CNR', ''],
        jugs.map((x) => {
          const j = jugador(x.jugador_id);
          const cargo = x.cargo_id ? DB.cargos.find((cc) => cc.id === x.cargo_id) : null;
          const pagadoJ = cargo ? Math.min(+cargo.pagado_monto || 0, +cargo.monto || 0) : 0;
          const estadoCNR = !x.cargo_id
            ? badge('Pendiente', 'amber')
            : (cargo && cargo.estado === 'pagado' ? badge('Generado · Pagado', 'emerald')
              : cargo && cargo.estado === 'parcial' ? badge('Generado · Parcial', 'amber')
              : badge('Generado · Por pagar', 'indigo'));
          return [
            esProfe ? `<span>${j ? nom(j) : '?'}</span>`
              : `<span class="cursor-pointer hover:text-indigo-600" onclick="formEditarAlumno('${x.jugador_id}')">${j ? nom(j) : '?'}</span>`,
            x.cargo_id ? S(x.precio_inscripcion) : `<input type="number" step="0.01" value="${x.precio_inscripcion || ''}" placeholder="0.00"
              onchange="editarPrecioTorneoJug('${x.id}', this.value)" class="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right">`,
            cargo ? `<span class="${pagadoJ >= (+cargo.monto || 0) && pagadoJ > 0 ? 'text-emerald-600 font-medium' : pagadoJ > 0 ? 'text-amber-600 font-medium' : 'text-slate-400'}">${S(pagadoJ)}</span>` : '<span class="text-slate-300">—</span>',
            estadoCNR,
            x.cargo_id ? '' : `<button onclick="quitarJugadorTorneo('${x.id}')" class="text-rose-500 hover:underline text-xs">Quitar</button>`,
          ];
        }))
        : '<p class="text-sm text-slate-400">Sin alumnos en esta categoría.</p>'}
    </div>`;
  };
  el('content').innerHTML = `
    <button onclick="cerrarTorneo()" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver a torneos</button>
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-bold">🏆 ${t.nombre}</h2>
          <button onclick="formTorneo('${t.id}')" class="text-xs text-indigo-600 hover:underline">Editar</button>
        </div>
        <div class="text-xs text-slate-400">${fmtFecha(t.fecha_inicio)}${t.descripcion ? ' · ' + t.descripcion : ''}</div>
      </div>
      ${esProfe ? '' : `<div class="flex flex-wrap gap-2">
        <button onclick="torneoImprimirDeuda('${t.id}')" title="Participantes del torneo con deuda (CR y CNR) para la cobranza"
          class="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">🖨 Deuda · Imprimir/PDF</button>
        <button onclick="generarCNRsTorneo('${t.id}')" ${st.pendientes ? '' : 'disabled'}
          class="rounded-lg px-4 py-2.5 text-sm font-medium ${st.pendientes ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
          GENERAR CNRs PENDIENTES${st.pendientes ? ` (${st.pendientes})` : ''}</button>
      </div>`}
    </div>
    <div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      ${card('Alumnos', st.jugs.length, `en ${st.cats.length} categoría(s)`)}
      ${card('Total inscripciones', S(st.totalInsc), 'asignado a alumnos')}
      ${esProfe ? '' : `
      ${card('CNRs generados', S(st.montoCNR), `${st.nConCNR} de ${st.jugs.length} alumnos`)}
      ${card('Pagado a la fecha', `<span class="text-emerald-600">${S(st.totalPagado)}</span>`, `pendiente ${S(st.montoCNR - st.totalPagado)}`)}
      ${card('Costo del torneo', S(st.costoTotal), 'suma de categorías')}
      ${card('Rentabilidad', `<span class="${rentCls}">${st.rentabilidad < 0 ? '−' : ''}${S(Math.abs(st.rentabilidad))}</span>`, 'CNRs − costo del torneo')}`}
    </div>
    <div class="space-y-3">${st.cats.map(catHTML).join('') || '<p class="text-sm text-slate-400">Agrega la primera categoría.</p>'}</div>
    <div class="mt-4 rounded-xl bg-slate-50 ring-1 ring-slate-200 p-4">
      <div class="text-xs font-medium text-slate-500 mb-2">Agregar categoría al torneo</div>
      <div class="flex flex-wrap items-center gap-2">
        <input id="tcat_nombre" placeholder="Ej: 2019" class="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm">
        <span class="text-xs text-slate-500">Costo inscripción S/</span>
        <input id="tcat_costo" type="number" step="0.01" placeholder="0.00" class="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm text-right">
        <button onclick="agregarCatTorneo('${t.id}')" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Agregar</button>
      </div>
    </div>`;
}

// Crear / editar torneo (nombre, fecha de inicio, descripción)
window.formTorneo = (id) => {
  const t = id ? DB.torneos.find((x) => x.id === id) : null;
  openModal(t ? 'Editar torneo' : 'Nuevo torneo', `
    <form onsubmit="guardarTorneo(event, ${t ? `'${t.id}'` : 'null'})">
      ${field('Nombre del torneo *', input('tor_nombre', `required value="${t ? (t.nombre || '').replace(/"/g, '&quot;') : ''}" placeholder="Ej: INTI CUP"`))}
      ${field('Fecha de inicio *', input('tor_fecha', `type="date" required value="${t ? t.fecha_inicio : HOY}"`))}
      ${field('Breve descripción', input('tor_desc', `value="${t ? (t.descripcion || '').replace(/"/g, '&quot;') : ''}" placeholder="Opcional"`))}
      ${submitBar(t ? 'Guardar cambios' : 'Crear torneo')}
    </form>`);
};
window.guardarTorneo = (e, id) => {
  e.preventDefault();
  if (id) {
    Object.assign(DB.torneos.find((x) => x.id === id), { nombre: val('tor_nombre'), fecha_inicio: val('tor_fecha'), descripcion: val('tor_desc') });
    closeModal(); toast('Torneo actualizado'); go('torneos');
  } else {
    const t = { id: uid('to'), nombre: val('tor_nombre'), fecha_inicio: val('tor_fecha'), descripcion: val('tor_desc'), activo: true };
    DB.torneos.push(t);
    closeModal(); toast('Torneo creado · agrega sus categorías'); TORNEO_SEL = t.id; go('torneos');
  }
};
window.agregarCatTorneo = (tid) => {
  const nombre = val('tcat_nombre').trim();
  if (!nombre) { toast('Ingresa el nombre de la categoría'); return; }
  DB.torneoCategorias.push({ id: uid('tc'), torneo_id: tid, nombre, costo_inscripcion: num('tcat_costo') || 0 });
  toast(`Categoría ${nombre} agregada`); renderTorneoDetalle();
};
window.editarCostoCatTorneo = (cid, v) => {
  const c = DB.torneoCategorias.find((x) => x.id === cid);
  if (c) { c.costo_inscripcion = parseFloat(v) || 0; renderTorneoDetalle(); }
};
window.eliminarCatTorneo = (cid) => {
  if (DB.torneoJugadores.some((x) => x.categoria_id === cid)) { toast('La categoría tiene alumnos'); return; }
  DB.torneoCategorias = DB.torneoCategorias.filter((x) => x.id !== cid);
  toast('Categoría eliminada'); renderTorneoDetalle();
};

// Agregar jugadores a una categoría: por track o buscando por nombre en toda la
// sede; selección múltiple que se conserva al cambiar el filtro, sin repetir en
// la misma categoría
let TJ_SEL = new Set();   // jugadores marcados en el modal (sobrevive a los re-render del filtro)
window.formAgregarJugTorneo = (catId) => {
  const c = DB.torneoCategorias.find((x) => x.id === catId);
  TJ_SEL = new Set();
  openModal(`Agregar jugadores · Categoría ${c.nombre}`, `
    <form onsubmit="guardarJugadoresTorneo(event,'${catId}')">
      ${field('Buscar por nombre', input('tj_q', `placeholder="Escribe un nombre… (busca en todas las sedes)" oninput="tjListaJugadores('${catId}')" autofocus`))}
      <div class="grid grid-cols-2 gap-3">
        ${field('Sede', select('tj_sede', [{ v: '', t: '🌐 Todas las sedes' }, ...sedesActivas().map((s) => ({ v: s.id, t: s.nombre_sede }))], `onchange="tjTracksDeSede(); tjListaJugadores('${catId}')"`))}
        ${field('Track (filtro adicional)', `<select id="tj_track" onchange="tjListaJugadores('${catId}')" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"></select>`)}
      </div>
      <div id="tj_lista" class="mb-3 max-h-64 overflow-y-auto rounded-lg ring-1 ring-slate-200 divide-y divide-slate-100"></div>
      <div id="tj_selinfo" class="mb-2 text-xs text-indigo-600 empty:hidden"></div>
      ${submitBar('Agregar seleccionados')}
    </form>`);
  tjTracksDeSede();
  tjListaJugadores(catId);
};
// Opciones de track según la sede elegida ("Todas" lista los tracks de todas
// las sedes activas, con la sede como sufijo para distinguirlos)
window.tjTracksDeSede = () => {
  const sid = val('tj_sede');
  const tks = DB.tracks.filter((t) => t.activo !== false && sedeOperativa(t.sede_id) && (!sid || t.sede_id === sid));
  el('tj_track').innerHTML = `<option value="">🌐 Todos los tracks</option>` + tks.map((t) =>
    `<option value="${t.id}">${t.nombre_track}${sid ? '' : ` · ${sede(t.sede_id) ? sede(t.sede_id).nombre_sede : ''}`}</option>`).join('');
};
window.tjMarcar = (jid, on) => {
  if (on) TJ_SEL.add(jid); else TJ_SEL.delete(jid);
  if (el('tj_selinfo')) el('tj_selinfo').textContent = TJ_SEL.size ? `${TJ_SEL.size} seleccionado(s)` : '';
};
window.tjListaJugadores = (catId) => {
  const q = (val('tj_q') || '').trim().toLowerCase();
  const tid = val('tj_track');
  const yaIds = new Set(DB.torneoJugadores.filter((x) => x.categoria_id === catId).map((x) => x.jugador_id));
  // Primero el NOMBRE (busca en TODAS las sedes activas); sede y track son
  // filtros adicionales opcionales
  const sid = val('tj_sede');
  const enTrack = tid ? new Set(DB.inscripciones.filter((i) => i.track_id === tid && i.activo).map((i) => i.jugador_id)) : null;
  let jugs = DB.jugadores.filter((j) => j.estado_alumno !== 'baja' && sedeOperativa(j.sede_id) && !yaIds.has(j.id)
    && (!sid || j.sede_id === sid) && (!enTrack || enTrack.has(j.id)));
  if (q) jugs = jugs.filter((j) => nom(j).toLowerCase().includes(q));
  jugs = jugs.sort((a, b) => nom(a).localeCompare(nom(b), 'es')).slice(0, 60);
  el('tj_lista').innerHTML = jugs.length
    ? jugs.map((j) => `<label class="flex items-center gap-2.5 px-3 py-2.5 text-sm cursor-pointer hover:bg-slate-50">
        <input type="checkbox" class="tjChk h-4 w-4 accent-indigo-600" value="${j.id}" ${TJ_SEL.has(j.id) ? 'checked' : ''}
          onchange="tjMarcar('${j.id}', this.checked)">
        <span>${nom(j)} <span class="text-xs text-slate-400">· Cat. ${anio(j.fecha_nacimiento)}${val('tj_sede') ? '' : ` · 📍 ${sede(j.sede_id) ? sede(j.sede_id).nombre_sede : ''}`}</span></span>
      </label>`).join('')
    : `<p class="p-3 text-sm text-slate-400">${q ? `Sin coincidencias para "${q}"${tid ? ' en ese track' : ''}.` : 'No hay jugadores disponibles (o ya están en la categoría).'}</p>`;
  tjMarcar(null, false);   // refresca el contador (null nunca está en el set)
};
window.guardarJugadoresTorneo = (e, catId) => {
  e.preventDefault();
  const c = DB.torneoCategorias.find((x) => x.id === catId);
  const sel = [...TJ_SEL];
  if (!sel.length) { toast('Selecciona al menos un jugador'); return; }
  const cnTorneo = DB.conceptosCNR.find((x) => x.es_torneo && x.activo);
  const precioDef = cnTorneo ? (+cnTorneo.precio || 0) : 0;
  sel.forEach((jid) => {
    if (DB.torneoJugadores.some((x) => x.categoria_id === catId && x.jugador_id === jid)) return;
    DB.torneoJugadores.push({ id: uid('tj'), torneo_id: c.torneo_id, categoria_id: catId, jugador_id: jid,
      precio_inscripcion: precioDef, cargo_id: null, fecha_agregado: HOY });
  });
  closeModal(); toast(`${sel.length} jugador(es) agregados · asigna sus precios`); renderTorneoDetalle();
};
window.editarPrecioTorneoJug = (id, v) => {
  const x = DB.torneoJugadores.find((y) => y.id === id);
  if (x && !x.cargo_id) { x.precio_inscripcion = parseFloat(v) || 0; renderTorneoDetalle(); }
};
window.quitarJugadorTorneo = (id) => {
  const x = DB.torneoJugadores.find((y) => y.id === id);
  if (!x) return;
  if (x.cargo_id) { toast('Ya tiene CNR generado; elimina primero el cargo desde su estado de cuenta'); return; }
  DB.torneoJugadores = DB.torneoJugadores.filter((y) => y.id !== id);
  toast('Jugador quitado del torneo'); renderTorneoDetalle();
};

// Genera los CNR de inscripción SOLO para los alumnos que aún no lo tienen
// catId opcional: si viene, genera solo los CNRs pendientes de esa categoría
window.generarCNRsTorneo = (tid, catId) => {
  const t = DB.torneos.find((x) => x.id === tid);
  const cat = catId ? DB.torneoCategorias.find((c) => c.id === catId) : null;
  const pend = DB.torneoJugadores.filter((x) => x.torneo_id === tid && !x.cargo_id
    && (!catId || x.categoria_id === catId) && jugadorOperativo(x.jugador_id));
  if (!pend.length) { toast('No hay CNRs pendientes de generar'); return; }
  // Genera a los que tienen precio asignado; los de S/ 0 o sin precio quedan
  // Pendientes y se generan en una próxima corrida cuando se les asigne precio
  const sinPrecio = pend.filter((x) => !(+x.precio_inscripcion > 0));
  const conPrecio = pend.filter((x) => +x.precio_inscripcion > 0);
  if (!conPrecio.length) { toast(`⚠ Ningún alumno tiene precio de inscripción asignado (${sinPrecio.length} pendiente(s))`); return; }
  const cnTorneo = DB.conceptosCNR.find((x) => x.es_torneo && x.activo);
  const glosa = glosaTorneo(t);
  conPrecio.forEach((x) => {
    const j = jugador(x.jugador_id);
    const cargo = { id: uid('c'), tutor_id: j.tutor_id, jugador_id: j.id, tipo: 'CNR',
      concepto_cnr_id: cnTorneo ? cnTorneo.id : null,
      concepto: 'Inscripción a torneo', descripcion: glosa,
      periodo: HOY.slice(0, 7), fecha_vencimiento: HOY,
      monto: +x.precio_inscripcion, pagado_monto: 0, estado: 'por_pagar' };
    DB.cargos.push(cargo);
    x.cargo_id = cargo.id;
  });
  toast(`✓ ${conPrecio.length} CNR generados${cat ? ` · Categoría ${cat.nombre}` : ''}${sinPrecio.length ? ` · ${sinPrecio.length} sin precio quedan pendientes` : ''}`);
  renderTorneoDetalle();
};

// ---------- Emisión de comprobantes (boleta / factura / recibo) ----------
// El tipo se decide solo: medio sin SUNAT → recibo simple; tutor con RUC+razón
// social → factura; lo demás → boleta (sin DNI sale a "cliente varios").
function clasificaDoc(p) {
  const m = DB.mediosPago.find((x) => x.nombre === p.medio);
  if (!m || !m.genera_sunat) return 'recibo';
  const t = DB.tutores.find((x) => x.id === p.tutor_id);
  if (t && /^\d{11}$/.test(String(t.ruc || '').trim()) && t.razon_social) return 'factura';
  return 'boleta';
}
let EM_TIPO = '';   // filtro de la cola de emisión: '' todos | recibo | boleta | factura
let EM_ABIERTA = false;   // la cola de emisión está en pantalla (el pull repinta la cola, no Tesorería)
let EM_Q = '';      // filtro por nombre del alumno
let EM_DESDE = '';  // fecha de pago desde (YYYY-MM-DD)
let EM_HASTA = '';  // fecha de pago hasta
let EM_SORT = { col: 'fecha', dir: 1 };   // orden por columna (fecha asc = se emiten en orden)
window.emOrdenar = (col) => {
  EM_SORT = { col, dir: EM_SORT.col === col ? -EM_SORT.dir : (col === 'total' ? -1 : 1) };
  colaEmision();
};
window.emFiltro = (campo, v) => {
  if (campo === 'q') EM_Q = v; else if (campo === 'desde') EM_DESDE = v; else if (campo === 'hasta') EM_HASTA = v;
  colaEmision();
};
window.colaEmision = (tipoSel) => {
  EM_ABIERTA = true;
  if (tipoSel !== undefined) EM_TIPO = tipoSel;
  // Al repintar (filtros/orden) se preserva lo marcado y el tipo elegido por fila
  const prevChk = {}, prevTipo = {};
  document.querySelectorAll('.emChk').forEach((c) => { prevChk[c.value] = c.checked; });
  document.querySelectorAll('[id^="emTipo_"]').forEach((sl) => { prevTipo[sl.id.slice(7)] = sl.value; });
  const s = sede(SEDE_ACTUAL);
  const ids = new Set(alumnosSede().map((j) => j.id));
  // SOLO pagos aprobados y sin comprobante
  let todos = DB.pagos.filter((p) => p.estado === 'aprobado' && !p.doc_tipo && ids.has(p.jugador_id));
  // Filtros por nombre (sin distinguir tildes) y rango de fecha de pago
  // (también recalculan los chips)
  const sinTildes = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = sinTildes(EM_Q.trim());
  if (q) todos = todos.filter((p) => { const j = jugador(p.jugador_id); return j && sinTildes(nom(j)).includes(q); });
  if (EM_DESDE) todos = todos.filter((p) => (p.fecha || '') >= EM_DESDE);
  if (EM_HASTA) todos = todos.filter((p) => (p.fecha || '') <= EM_HASTA);
  // Filtro por tipo de documento a emitir, según la clasificación automática:
  // recibo = medio sin SUNAT · factura = con RUC registrado · boleta = el resto
  const nDe = (t) => todos.filter((p) => clasificaDoc(p) === t).length;
  const cola = EM_TIPO ? todos.filter((p) => clasificaDoc(p) === EM_TIPO) : todos.slice();
  // Orden por columna (clic en la cabecera alterna ↑/↓)
  const nomDe = (p) => { const j = jugador(p.jugador_id); return j ? nom(j) : ''; };
  const cmp = {
    alumno: (a, b) => nomDe(a).localeCompare(nomDe(b), 'es'),
    total: (a, b) => (a.total ?? 0) - (b.total ?? 0),
    medio: (a, b) => String(a.medio || '').localeCompare(String(b.medio || ''), 'es'),
    fecha: (a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')),
    op: (a, b) => String(a.num_operacion || 'zzz').localeCompare(String(b.num_operacion || 'zzz')),
    doc: (a, b) => clasificaDoc(a).localeCompare(clasificaDoc(b)),
  }[EM_SORT.col] || ((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
  cola.sort((a, b) => cmp(a, b) * EM_SORT.dir);
  const th = (col, txt) => EM_SORT.col === col
    ? `<button onclick="emOrdenar('${col}')" class="cursor-pointer font-semibold text-indigo-600">${txt} ${EM_SORT.dir > 0 ? '↑' : '↓'}</button>`
    : `<button onclick="emOrdenar('${col}')" title="Ordenar por ${txt}" class="cursor-pointer font-medium underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-indigo-600">${txt} <span class="text-slate-300">↕</span></button>`;
  const chip = (v, txt) => `<button onclick="colaEmision('${v}')"
    class="rounded-full px-3 py-1.5 ring-1 ${EM_TIPO === v ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'}">${txt}</button>`;
  const dniOk = (t) => t && /^\d{8}$/.test(String(t.dni_tutor || '').trim());
  const rows = cola.map((p) => {
    const j = jugador(p.jugador_id);
    const t = DB.tutores.find((x) => x.id === p.tutor_id);
    const cls = clasificaDoc(p);
    const cliente = cls === 'factura' ? `${t.razon_social}<div class="text-[11px] text-slate-400">RUC ${t.ruc}</div>`
      : cls === 'recibo' ? '<span class="text-slate-400 text-xs">—</span>'
      : dniOk(t) ? `${(t.nombres || nom(j))}<div class="text-[11px] text-slate-400">DNI ${t.dni_tutor}</div>`
      : '<span class="text-amber-600 text-xs">Cliente varios (sin DNI)</span>';
    const semaforo = cls === 'recibo' ? '⚪' : cls === 'factura' ? '🟢' : dniOk(t) ? '🟢' : '🟡';
    return [
      `<input type="checkbox" class="emChk h-4 w-4 accent-indigo-600" value="${p.id}" ${prevChk[p.id] === false ? '' : 'checked'} onchange="emCount()">`,
      `${semaforo} <b>${j ? nom(j) : '—'}</b>`,
      S(p.total ?? 0),
      p.medio || '—',
      fmtDMY(p.fecha),
      p.num_operacion || '—',
      `<select id="emTipo_${p.id}" class="rounded border border-slate-300 px-2 py-1 text-xs bg-white">
        ${['recibo', 'boleta', 'factura'].map((x) => `<option value="${x}" ${x === (prevTipo[p.id] || cls) ? 'selected' : ''}>${x === 'recibo' ? 'Recibo simple' : x.charAt(0).toUpperCase() + x.slice(1)}</option>`).join('')}
      </select>
      ${ROL === 'admin' ? `<button type="button" onclick="vincularComprobanteExistente('${p.id}')" title="El comprobante ya salió en Nubefact pero no quedó registrado aquí: ingresa su número para vincularlo a este pago sin volver a emitir" class="mt-1 block text-[11px] text-indigo-600 hover:underline">🔗 Vincular N° emitido</button>` : ''}`,
      cliente,
    ];
  });
  const cfgOk = s.ruc_emisor && s.serie_boleta;
  el('content').innerHTML = `
    <button onclick="go('tesoreria')" class="mb-3 text-sm text-indigo-600 hover:underline">← Volver a Tesorería</button>
    <div class="mb-1 flex flex-wrap items-center gap-3">
      <h2 class="text-xl font-bold">🧾 Emitir comprobantes · ${s.nombre_sede}</h2>
      <span id="emInfo" class="text-xs text-indigo-600"></span>
    </div>
    <p class="text-xs text-slate-400 mb-2">Pagos aprobados sin comprobante · 🟢 listo · 🟡 boleta a "cliente varios" (sin DNI) · ⚪ recibo simple (no viaja a SUNAT)</p>
    ${cfgOk
      ? `<p class="text-xs text-slate-500 mb-3">Emisor: <b>${s.razon_social_emisor || ''}</b> · RUC <b>${s.ruc_emisor}</b> · Boleta <b>${s.serie_boleta}-${+s.correlativo_boleta || 1}</b>${s.serie_factura ? ` · Factura <b>${s.serie_factura}-${+s.correlativo_factura || 1}</b>` : ''} · precios con IGV incluido</p>`
      : '<p class="text-xs text-rose-600 mb-3">⚠ Esta sede no tiene RUC emisor o serie de boleta: configúralos en Configuración → Sedes. Mientras tanto solo se pueden generar recibos simples.</p>'}
    <div class="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
      ${chip('', `Todos (${todos.length})`)}
      ${chip('recibo', `⚪ Recibos (${nDe('recibo')})`)}
      ${chip('boleta', `🧾 Boletas (${nDe('boleta')})`)}
      ${chip('factura', `📄 Facturas (${nDe('factura')})`)}
    </div>
    <div class="mb-3 flex flex-wrap items-center gap-2 text-xs">
      <input value="${EM_Q.replace(/"/g, '&quot;')}" placeholder="🔎 Buscar alumno por nombre…"
        onchange="emFiltro('q', this.value)" class="w-60 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
      <label class="flex items-center gap-1.5 text-slate-500">Pagado desde
        <input type="date" value="${EM_DESDE}" onchange="emFiltro('desde', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
      <label class="flex items-center gap-1.5 text-slate-500">hasta
        <input type="date" value="${EM_HASTA}" onchange="emFiltro('hasta', this.value)" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"></label>
      ${(EM_Q || EM_DESDE || EM_HASTA) ? `<button onclick="EM_Q=''; EM_DESDE=''; EM_HASTA=''; colaEmision()" class="text-indigo-600 hover:underline">✕ Quitar filtros</button>` : ''}
    </div>
    ${cola.length ? `
      <div class="mb-3">
        <button onclick="emitirSeleccionados()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Procesar seleccionados</button>
      </div>
      ${table(['<input type="checkbox" checked onchange="document.querySelectorAll(\'.emChk\').forEach(c => { c.checked = this.checked; }); emCount()" class="h-4 w-4 accent-indigo-600">',
        th('alumno', 'Alumno'), th('total', 'Total'), th('medio', 'Medio de pago'), th('fecha', 'Fecha de pago'), th('op', 'N° Op.'), th('doc', 'Documento'), 'Cliente'], rows)}`
      : `<p class="text-sm text-slate-400">${(EM_TIPO || q || EM_DESDE || EM_HASTA) ? 'No hay pagos por emitir que coincidan con los filtros.' : '🎉 No hay pagos aprobados pendientes de comprobante en esta sede.'}</p>`}`;
  window.emCount = () => { const n = document.querySelectorAll('.emChk:checked').length; const i = el('emInfo'); if (i) i.textContent = n ? `${n} seleccionado(s)` : ''; };
  emCount();
};
// Paso 1: confirmación con el desglose de lo que se va a procesar
window.emitirSeleccionados = () => {
  const sel = [...document.querySelectorAll('.emChk:checked')].map((c) => c.value);
  if (!sel.length) { toast('Selecciona al menos un pago'); return; }
  const tipoDe = (pid) => { const p = DB.pagos.find((x) => x.id === pid);
    return el('emTipo_' + pid) ? el('emTipo_' + pid).value : clasificaDoc(p); };
  const n = { recibo: 0, boleta: 0, factura: 0 };
  sel.forEach((pid) => { n[tipoDe(pid)]++; });
  const partes = [];
  if (n.recibo) partes.push(`<b>${n.recibo}</b> Recibo(s) simple(s)`);
  if (n.boleta) partes.push(`<b>${n.boleta}</b> Boleta(s)`);
  if (n.factura) partes.push(`<b>${n.factura}</b> Factura(s)`);
  EM_PENDIENTE = sel.map((pid) => ({ pid, tipo: tipoDe(pid) }));   // tipos congelados al confirmar
  openModal('Emitir comprobantes', `
    <div class="text-center py-2">
      <div class="text-3xl mb-2">🧾</div>
      <p class="text-lg font-semibold mb-1">${sel.length} documento(s) a procesar</p>
      <p class="text-sm text-slate-600 mb-1">${partes.join(' · ')}</p>
      ${(n.boleta || n.factura) ? '<p class="text-xs text-slate-400">Boletas y facturas se envían a SUNAT; los recibos solo se numeran.</p>' : ''}
      <div class="mt-4 flex justify-center gap-2">
        <button type="button" onclick="closeModal()" class="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
        <button type="button" onclick="ejecutarEmision()" class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Aceptar</button>
      </div>
    </div>`);
};
// Vincular un pago con un comprobante YA emitido en Nubefact que no quedó
// registrado en el sistema (solo admin): consulta el serie-número, muestra a
// quién salió y por cuánto, y al confirmar lo asigna al pago sin reemitir.
window.vincularComprobanteExistente = async (pid) => {
  if (ROL !== 'admin') { toast('Solo el Administrador puede vincular comprobantes'); return; }
  const p = DB.pagos.find((x) => x.id === pid);
  if (!p || p.doc_tipo) return;
  if (!(window.AcademiasDB && AcademiasDB.on)) { toast('Requiere el modo conectado'); return; }
  const tipo = el('emTipo_' + pid) ? el('emTipo_' + pid).value : clasificaDoc(p);
  if (tipo === 'recibo') { toast('Los recibos simples no se vinculan: usa Procesar seleccionados'); return; }
  const s = sede(SEDE_ACTUAL);
  const serie = tipo === 'factura' ? s.serie_factura : s.serie_boleta;
  if (!serie) { toast(`Configura la serie de ${tipo} de la sede`); return; }
  const num = prompt(`Número de la ${tipo} ya emitida en Nubefact (serie ${serie}) que corresponde a este pago:`);
  if (!num || !(+num > 0)) return;
  try {
    const { data, error } = await AcademiasDB.sb.functions.invoke('emitir-comprobante',
      { body: { pago_id: pid, tipo, serie, numero: +num, consultar: true } });
    let errMsg = null;
    if (error) {
      errMsg = error.message || 'Error al consultar';
      try { const body = error.context && await error.context.json();
        if (body && body.error) errMsg = typeof body.error === 'string' ? body.error : JSON.stringify(body.error);
      } catch (e2) { /* genérico */ }
    } else if (data && data.error) {
      errMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
    }
    if (errMsg) throw new Error(errMsg);
    const tot = +(p.total ?? p.monto ?? 0);
    const coincide = data.total != null && Math.abs(data.total - tot) < 0.01;
    if (!confirm(`Nubefact ${serie}-${num}: ${data.cliente || '(sin denominación)'} · ${S(data.total || 0)}`
      + `\nPago a vincular: ${S(tot)}`
      + (coincide ? '' : '\n\n⚠ LOS MONTOS NO COINCIDEN: verifica que sea el comprobante correcto.')
      + `\n\n¿Vincular este comprobante al pago?`)) return;
    p.doc_tipo = tipo; p.doc_serie = serie; p.doc_numero = +num;
    p.doc_pdf_url = data.pdf || null; p.doc_xml_url = data.xml || null;
    p.sunat_estado = 'emitido'; p.sunat_error = null; p.emitido_at = new Date().toISOString();
    // El correlativo local nunca debe quedar por detrás de un número ya usado
    if (tipo === 'factura') { if ((+s.correlativo_factura || 1) <= +num) s.correlativo_factura = +num + 1; }
    else if ((+s.correlativo_boleta || 1) <= +num) s.correlativo_boleta = +num + 1;
    toast(`🔗 ${serie}-${num} vinculado al pago`);
    syncAhora();
    colaEmision();
  } catch (ex) {
    toast('No se pudo vincular: ' + (ex.message || ex));
  }
};
let EM_PENDIENTE = [];
// Paso 2 y 3: procesar mostrando EN PROCESO, y al terminar el resumen
window.ejecutarEmision = async () => {
  const lote = EM_PENDIENTE; EM_PENDIENTE = [];
  if (!lote.length) { closeModal(); return; }
  openModal('Emitiendo comprobantes', `
    <div class="text-center py-6">
      <div class="inline-block h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
      <div class="mt-3 text-sm font-semibold tracking-wide text-slate-700">⏳ EN PROCESO…</div>
      <div id="emProg" class="mt-1 text-xs text-slate-500">Procesando 0 de ${lote.length}</div>
      <p class="mt-2 text-[11px] text-slate-400">No cierres esta ventana hasta que termine.</p>
    </div>`);
  const s = sede(SEDE_ACTUAL);
  let hecho = 0, recibos = 0, emitidos = 0, errores = 0, err1 = '';
  // Operación de dinero: el pull multiusuario queda EN PAUSA durante el lote
  // (si pisara la memoria a mitad, las emisiones siguientes se perderían)
  if (window.AcademiasDB && AcademiasDB.on) AcademiasDB.sync.hold = true;
  try {
  for (const { pid, tipo } of lote) {
    if (el('emProg')) el('emProg').textContent = `Procesando ${++hecho} de ${lote.length}`;
    await new Promise((r) => setTimeout(r));   // deja respirar al spinner
    const p = DB.pagos.find((x) => x.id === pid);
    if (!p || p.doc_tipo) continue;
    if (tipo === 'recibo') {
      const nro = +s.correlativo_recibo || 1;
      p.doc_tipo = 'recibo'; p.doc_serie = 'R'; p.doc_numero = nro;
      p.sunat_estado = null; p.emitido_at = new Date().toISOString();
      s.correlativo_recibo = nro + 1; recibos++;
      continue;
    }
    // Boleta / factura → SUNAT vía edge function (Nubefact)
    if (!(window.AcademiasDB && AcademiasDB.on)) { errores++; err1 = err1 || 'La emisión SUNAT requiere el modo conectado'; continue; }
    if (!s.ruc_emisor) { errores++; err1 = err1 || 'Configura el RUC emisor de la sede'; continue; }
    const serie = tipo === 'factura' ? s.serie_factura : s.serie_boleta;
    if (!serie) { errores++; err1 = err1 || `Configura la serie de ${tipo} de la sede`; continue; }
    let numero = tipo === 'factura' ? (+s.correlativo_factura || 1) : (+s.correlativo_boleta || 1);
    try {
      // Si Nubefact responde que el serie-número ya existe: se adopta ese
      // comprobante cuando es el mismo pago (emisión previa que no llegó a
      // registrarse), o se avanza al siguiente número libre si es de otro
      let data = null, saltos = 0;
      for (;;) {
        const r = await AcademiasDB.sb.functions.invoke('emitir-comprobante',
          { body: { pago_id: pid, tipo, serie, numero } });
        data = r.data;
        // El cliente devuelve un mensaje genérico en errores HTTP: la causa real
        // está en el cuerpo de la respuesta de la función (error.context)
        let errMsg = null;
        if (r.error) {
          errMsg = r.error.message || 'Error al emitir';
          try {
            const body = r.error.context && await r.error.context.json();
            if (body && body.error) errMsg = typeof body.error === 'string' ? body.error : JSON.stringify(body.error);
          } catch (e2) { /* se queda el genérico */ }
        } else if (data && data.error) {
          errMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
        }
        if (errMsg) throw new Error(errMsg);
        if (data && data.ya_existia) {
          const totP = +(p.total ?? p.monto ?? 0);
          // Mismo pago = mismo total Y mismo documento del cliente (DNI/RUC, o
          // ambos "cliente varios"): evita adoptar la boleta de otro alumno
          // que casualmente tenga el mismo monto
          const tP = DB.tutores.find((x) => x.id === p.tutor_id);
          const docEsperado = tipo === 'factura' ? String((tP && tP.ruc) || '-')
            : (tP && /^\d{8}$/.test(String(tP.dni_tutor || '').trim())) ? String(tP.dni_tutor).trim() : '-';
          const docExistente = data.cliente_doc_existente == null ? null : (String(data.cliente_doc_existente).trim() || '-');
          const mismo = data.total_existente != null && Math.abs(data.total_existente - totP) < 0.01
            && (docExistente === null || docExistente === docEsperado);
          if (!mismo) {
            if (++saltos > 50) throw new Error(`La serie ${serie} tiene demasiados números ya ocupados en Nubefact: ajusta el correlativo en Configuración → Sedes`);
            numero++; continue;   // número de otro documento: probar el siguiente
          }
          // mismo total y cliente → es este pago: se vincula el comprobante ya emitido
        }
        break;
      }
      p.doc_tipo = tipo; p.doc_serie = serie; p.doc_numero = numero;
      p.doc_pdf_url = (data && data.pdf) || null; p.doc_xml_url = (data && data.xml) || null;
      p.sunat_estado = 'emitido'; p.sunat_error = null; p.emitido_at = new Date().toISOString();
      if (tipo === 'factura') s.correlativo_factura = numero + 1; else s.correlativo_boleta = numero + 1;
      emitidos++;
      // CRÍTICO: persistir YA cada comprobante SUNAT (número + PDF + correlativo)
      // y VERIFICAR que llegó al servidor (la baseline solo avanza tras un
      // upsert exitoso). Si no se guardó, el lote SE DETIENE: seguir emitiendo
      // a ciegas crea boletas en Nubefact sin registro local.
      await syncAhora();
      const enServidor = ((AcademiasDB.sync.baseline.pagos || {})[pid] || '').indexOf('"doc_numero":' + numero) >= 0;
      if (!enServidor) {
        errores++;
        err1 = `⚠ La ${tipo} ${serie}-${numero} SÍ se emitió en Nubefact pero NO se pudo guardar su registro (revisa tu conexión). El lote se detuvo: verifica el estado del sync y usa "🔗 Vincular N° emitido" con ese número si el pago sigue sin comprobante.`;
        break;
      }
    } catch (ex) {
      errores++; err1 = err1 || (ex.message || String(ex));
      p.sunat_estado = 'error'; p.sunat_error = ex.message || String(ex);
    }
  }
  await syncAhora();   // recibos simples y marcas de error también quedan guardados
  } finally { if (window.AcademiasDB && AcademiasDB.on) AcademiasDB.sync.hold = false; }
  // Resumen final del proceso
  el('modalTitle').textContent = 'Proceso finalizado';
  el('modalBody').innerHTML = `
    <div class="text-center py-2">
      <div class="text-3xl mb-2">${errores ? '⚠️' : '✅'}</div>
      <p class="text-lg font-semibold mb-2">${errores ? 'Proceso terminado con observaciones' : 'Proceso completado'}</p>
      <div class="mx-auto max-w-xs rounded-lg bg-slate-50 ring-1 ring-slate-200 p-3 text-sm text-left space-y-1">
        ${recibos ? `<div>⚪ Recibos simples generados: <b>${recibos}</b></div>` : ''}
        ${emitidos ? `<div>📄 Emitidos en SUNAT: <b class="text-emerald-600">${emitidos}</b></div>` : ''}
        ${errores ? `<div class="text-rose-600">✕ Con error: <b>${errores}</b><div class="text-[11px] text-rose-500">${String(err1).replace(/</g, '&lt;')}</div></div>` : ''}
        ${!recibos && !emitidos && !errores ? '<div class="text-slate-400">Nada que procesar.</div>' : ''}
      </div>
      <div class="mt-4">
        <button type="button" onclick="closeModal(); colaEmision();" class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Aceptar</button>
      </div>
    </div>`;
};

// Importe en letras (estilo comprobante): "CIENTO CINCUENTA CON 00/100 SOLES"
function numEnLetras(n) {
  const U = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE'];
  const D = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const C = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
  const h = (x) => {   // 0–999
    if (!x) return '';
    if (x === 100) return 'CIEN';
    let s = C[Math.floor(x / 100)]; x %= 100;
    if (!x) return s;
    if (s) s += ' ';
    if (x <= 20) return s + U[x];
    const d = Math.floor(x / 10), u = x % 10;
    return s + (d === 2 ? 'VEINTI' + U[u] : D[d] + (u ? ' Y ' + U[u] : ''));
  };
  const ent = Math.floor(+n || 0), cent = Math.round(((+n || 0) - ent) * 100);
  const miles = Math.floor(ent / 1000), resto = ent % 1000;
  let letras = ent === 0 ? 'CERO'
    : `${miles ? (miles === 1 ? 'MIL' : h(miles) + ' MIL') : ''}${resto ? (miles ? ' ' : '') + h(resto) : ''}`;
  return `${letras} CON ${String(cent).padStart(2, '0')}/100 SOLES`;
}
// Ver el comprobante de un pago: boleta/factura abre el PDF de SUNAT; el recibo
// simple se genera en pantalla (descargable/compartible como imagen).
window.verComprobantePago = (pid) => {
  const p = DB.pagos.find((x) => x.id === pid);
  if (!p) return;
  if (p.estado === 'rechazado') { toast('Un pago rechazado no tiene comprobante'); return; }
  if (p.doc_tipo && p.doc_tipo !== 'recibo') {
    if (p.doc_pdf_url) { window.open(p.doc_pdf_url, '_blank'); return; }
    toast(p.sunat_error ? '⚠ ' + p.sunat_error : 'El comprobante no tiene PDF disponible'); return;
  }
  // Sin doc emitido: VISTA PREVIA del recibo (mismo modelo, sin número)
  const preview = !p.doc_tipo;
  const j = jugador(p.jugador_id);
  const t = DB.tutores.find((x) => x.id === p.tutor_id);
  const sd = j ? sede(j.sede_id) : sede(p.sede_id);
  const a = DB.academia;
  const nro = preview ? 'VISTA PREVIA' : `${p.doc_serie || 'R'}-${String(p.doc_numero || '').padStart(6, '0')}`;
  const det = (p.detalle && p.detalle.length) ? [...p.detalle] : [{ concepto: 'Pago de servicios', monto: p.total ?? 0 }];
  // Meses GRATIS de la promoción liquidada con este pago: figuran en el
  // comprobante con importe 0.00 (el total no cambia)
  gratisLiquidadosEnPago(p).forEach((g) => det.push({ concepto: `${g.concepto} ${g.descripcion || ''} · GRATIS (Promo ${g.promo})`.trim(), monto: 0 }));
  const arch = preview ? 'recibo_vista_previa' : `recibo_${nro}`;
  const logo = (sd && sd.logo_url) || a.logo_url || null;
  const dato = (lbl, v) => `<tr><td class="pr-2 py-0.5 align-top text-[11px] font-bold text-slate-500 whitespace-nowrap">${lbl}</td><td class="py-0.5 text-[12px] text-slate-800">: ${v}</td></tr>`;
  openModal(preview ? 'Recibo · vista previa' : 'Recibo simple', `
    ${preview ? `<div class="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 ring-1 ring-amber-200">
      👁 <b>Vista previa</b> — este recibo aún no está emitido ni numerado${p.estado === 'pendiente' ? ' y el pago sigue <b>pendiente de aprobación</b>' : ''}. Se numera al emitirlo en Tesorería → 🧾 Emitir comprobantes.</div>` : ''}
    <div id="docCuenta" class="bg-white p-4" style="font-family: Arial, Helvetica, sans-serif">
      <div class="border border-slate-300 rounded-lg overflow-hidden">
        <!-- Cabecera: logo + sede a la izquierda · caja del número a la derecha -->
        <div class="flex items-start justify-between gap-3 p-4 pb-3">
          <div class="flex items-center gap-3 min-w-0">
            ${logo ? `<img src="${logo}" class="h-16 w-16 shrink-0 rounded-lg object-contain">` : '<div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-2xl">⚽</div>'}
            <div class="min-w-0">
              <div class="text-base font-black uppercase tracking-wide text-slate-900">${a.nombre_academia || ''}</div>
              <div class="text-sm font-semibold text-indigo-600">${sd ? sd.nombre_sede : ''}</div>
              ${sd && sd.direccion1 ? `<div class="text-[11px] text-slate-400">${sd.direccion1}${sd.ciudad ? ' - ' + sd.ciudad : ''}</div>` : ''}
            </div>
          </div>
          <div class="shrink-0 rounded-lg border-2 ${preview ? 'border-amber-500' : 'border-slate-700'} px-4 py-2.5 text-center">
            <div class="text-[11px] font-bold tracking-wide text-slate-500">RECIBO INTERNO</div>
            ${preview ? '<div class="text-sm font-black text-amber-600">VISTA PREVIA</div>' : `<div class="text-xl font-black text-slate-900">${nro}</div>`}
          </div>
        </div>
        <!-- Cliente y fechas -->
        <div class="mx-4 mb-3 flex flex-wrap gap-3">
          <div class="flex-1 min-w-[220px] rounded-lg border border-slate-200 px-3 py-2">
            <table>${dato('ALUMNO', `<b>${j ? nom(j) : '—'}</b>${j ? ` · Cat. ${anio(j.fecha_nacimiento)}` : ''}`)}
              ${t && t.nombres ? dato('RECIBIDO DE', t.nombres) : ''}
              ${dato('MEDIO', `${p.medio || '—'}${p.num_operacion ? ' · Op. ' + p.num_operacion : ''}`)}</table>
          </div>
          <div class="rounded-lg border border-slate-200 px-3 py-2">
            <table>${dato('FECHA DE PAGO', fmtDMY(p.fecha))}
              ${p.emitido_at ? dato('EMISIÓN', fmtDMY(String(p.emitido_at).slice(0, 10))) : ''}
              ${dato('MONEDA', 'SOLES')}</table>
          </div>
        </div>
        <!-- Detalle -->
        <div class="mx-4 mb-3">
          <table class="w-full text-[12px]">
            <thead><tr class="bg-slate-700 text-white">
              <th class="px-2 py-1.5 text-left w-12">CANT.</th>
              <th class="px-2 py-1.5 text-left">DESCRIPCIÓN</th>
              <th class="px-2 py-1.5 text-right w-24">IMPORTE</th></tr></thead>
            <tbody>${det.map((d, i) => `<tr class="${i % 2 ? 'bg-slate-50' : ''} border-b border-slate-100">
              <td class="px-2 py-1.5 align-top">1</td>
              <td class="px-2 py-1.5">${d.tipo ? d.tipo + ' · ' : ''}${d.concepto || ''}</td>
              <td class="px-2 py-1.5 text-right whitespace-nowrap">${S(d.monto)}</td></tr>`).join('')}</tbody>
          </table>
          <div class="mt-2 flex justify-end">
            <div class="flex items-center gap-6 rounded-lg bg-slate-50 ring-1 ring-slate-200 px-4 py-2">
              <span class="text-sm font-bold text-slate-600">TOTAL</span>
              <span class="text-lg font-black text-slate-900">${S(p.total ?? 0)}</span>
            </div>
          </div>
        </div>
        <!-- Importe en letras + pie -->
        <div class="mx-4 mb-3 rounded-lg border border-slate-200 px-3 py-2 text-[11px] text-slate-600">
          <b>IMPORTE EN LETRAS:</b> ${numEnLetras(p.total ?? 0)}
        </div>
        <div class="bg-slate-50 border-t border-slate-200 px-4 py-2 text-center text-[10px] text-slate-400">
          Documento interno de control · no es comprobante de pago válido para SUNAT · emitido desde Liguify Academias
        </div>
      </div>
    </div>
    <div class="flex flex-wrap justify-end gap-2 mt-3">
      <button onclick="descargarComprobante('${arch}')" class="rounded-lg bg-white ring-1 ring-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">📥 Descargar</button>
      <button onclick="compartirComprobante('${arch}')" class="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">📲 Compartir</button>
    </div>`);
};
window.compartirComprobante = async (nombre) => {
  if (typeof html2canvas === 'undefined') { toast('No se pudo cargar el generador de imagen'); return; }
  const canvas = await docCanvas();
  canvas.toBlob(async (blob) => {
    const file = new File([blob], `${nombre}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Recibo' }); } catch (e) { /* cancelado */ }
    } else {
      const link = document.createElement('a'); link.download = file.name; link.href = canvas.toDataURL('image/png'); link.click();
      toast('Imagen descargada · adjúntala en WhatsApp');
    }
  }, 'image/png');
};
window.descargarComprobante = async (nombre) => {
  if (typeof html2canvas === 'undefined') { toast('No se pudo cargar el generador de imagen'); return; }
  const canvas = await docCanvas();
  const link = document.createElement('a');
  link.download = `${nombre}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

// ---------- Gastos por sede ----------
window.gastoMes = (delta) => {
  const [y, m] = GASTO_MES.split('-').map(Number);
  GASTO_MES = isoDate(new Date(y, m - 1 + delta, 1)).slice(0, 7);
  SCREENS.gastos();
};
window.guardarGasto = (ev) => {
  ev.preventDefault();
  const monto = num('g_monto');
  if (!monto || monto <= 0) { toast('Ingresa un monto válido'); return; }
  const fecha = val('g_fecha') || HOY;
  DB.egresos.push({ id: uid('e'), sede_id: SEDE_ACTUAL, concepto: val('g_concepto'),
    descripcion: val('g_desc'), monto, fecha, periodo: fecha.slice(0, 7) });
  GASTO_MES = fecha.slice(0, 7);
  toast('Gasto registrado ✓');
  SCREENS.gastos();
};
window.eliminarGasto = (id) => {
  const e = DB.egresos.find((x) => x.id === id);
  if (!e) return;
  if (!confirm(`¿Eliminar el gasto "${e.descripcion || e.concepto}" de ${S(e.monto)}?`)) return;
  DB.egresos = DB.egresos.filter((x) => x.id !== id);
  toast('Gasto eliminado');
  SCREENS.gastos();
};

// ---------- Almacén: ingresos, pedidos y recepción ----------
const TALLAS_SUGERIDAS = ['4', '6', '8', '10', '12', '14', '16', 'XS', 'S', 'M', 'L', 'XL'];
function invFormCampos(pfx, conProveedor) {
  const conceptosInv = conceptosCNRSede().filter((c) => c.maneja_stock);
  return `
    ${field('Concepto', select(pfx + '_concepto', conceptosInv.map((c) => ({ v: c.id, t: c.nombre }))))}
    <div class="grid grid-cols-2 gap-3">
      ${field('Talla', `<input id="${pfx}_talla" list="tallasList" placeholder="S, M, 12..." class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
        <datalist id="tallasList">${TALLAS_SUGERIDAS.map((t) => `<option value="${t}">`).join('')}</datalist>`)}
      ${field('Cantidad', input(pfx + '_cant', 'type="number" min="1" value="1" required'))}
    </div>
    ${conProveedor ? field('Proveedor (opcional)', input(pfx + '_prov', 'placeholder="Confecciones XYZ"')) : ''}
    ${field(conProveedor ? 'Fecha del pedido' : 'Fecha del ingreso', input(pfx + '_fecha', `type="date" value="${HOY}" required`))}`;
}
window.formIngresoInv = () => {
  if (!conceptosCNRSede().some((c) => c.maneja_stock)) { toast('No hay conceptos inventariables'); return; }
  openModal('Ingreso a almacén', `
    <form onsubmit="guardarIngresoInv(event)">
      <p class="mb-3 text-xs text-slate-500">Registra unidades que entran al almacén de <b>${sede(SEDE_ACTUAL).nombre_sede}</b> (compra, donación, devolución...).</p>
      ${invFormCampos('inv', false)}
      ${field('Motivo', input('inv_motivo', 'value="Compra" required'))}
      ${submitBar('Registrar ingreso')}
    </form>`);
};
window.guardarIngresoInv = (e) => {
  e.preventDefault();
  const cant = num('inv_cant');
  if (!cant || cant < 1) { toast('Cantidad inválida'); return; }
  DB.invMovimientos.push({ id: uid('im'), sede_id: SEDE_ACTUAL, concepto_cnr_id: val('inv_concepto'),
    talla: val('inv_talla').trim().toUpperCase() || null, tipo: 'ingreso', cantidad: cant,
    motivo: val('inv_motivo'), fecha: val('inv_fecha') || HOY });
  closeModal(); toast('Ingreso registrado ✓'); go('almacen');
};
// ---------- Traslado de stock entre sedes ----------
// Un traslado = SALIDA en la sede origen + INGRESO en la destino, en el mismo
// acto y con motivo cruzado ("Traslado a/desde X") para la trazabilidad.
const stockInvDe = (sedeId, cnId, talla) => DB.invMovimientos
  .filter((m) => m.sede_id === sedeId && m.concepto_cnr_id === cnId && (m.talla || '') === (talla || ''))
  .reduce((s, m) => s + (m.tipo === 'ingreso' ? (+m.cantidad || 0) : -(+m.cantidad || 0)), 0);
const tallasConStockOrigen = (cnId) => {
  const acc = {};
  DB.invMovimientos.filter((m) => m.sede_id === SEDE_ACTUAL && m.concepto_cnr_id === cnId)
    .forEach((m) => { const k = m.talla || ''; acc[k] = (acc[k] || 0) + (m.tipo === 'ingreso' ? +m.cantidad : -(+m.cantidad)); });
  return Object.entries(acc).filter(([, v]) => v > 0);
};
window.formTrasladoInv = () => {
  const conceptos = conceptosCNRSede().filter((c) => c.maneja_stock)
    .filter((c) => DB.invMovimientos.some((m) => m.sede_id === SEDE_ACTUAL && m.concepto_cnr_id === c.id));
  if (!conceptos.length) { toast('Esta sede no tiene stock para trasladar'); return; }
  const destinos = sedesActivas().filter((s) => s.id !== SEDE_ACTUAL);
  openModal(`⇄ Traslado desde ${sede(SEDE_ACTUAL).nombre_sede}`, `
    <form onsubmit="guardarTrasladoInv(event)">
      <p class="mb-3 text-xs text-slate-500">Descuenta del almacén de <b>${sede(SEDE_ACTUAL).nombre_sede}</b> y suma al de la sede destino, en un solo acto (ambos kardex quedan con el motivo cruzado).</p>
      ${field('Sede destino', select('tr_destino', destinos.map((s) => ({ v: s.id, t: s.nombre_sede }))))}
      ${field('Concepto', select('tr_concepto', conceptos.map((c) => ({ v: c.id, t: c.nombre })), 'onchange="trTallas()"'))}
      ${field('Talla', `<select id="tr_talla" onchange="trMax()" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"></select>`)}
      ${field('Cantidad', input('tr_cant', 'type="number" min="1" step="1" required'))}
      <p id="tr_stock" class="-mt-2 mb-3 text-[11px] text-slate-400"></p>
      ${field('Motivo (opcional)', input('tr_motivo', 'placeholder="Ej. reposición para la campaña de matrícula"'))}
      ${submitBar('Trasladar')}
    </form>`);
  trTallas();
};
window.trTallas = () => {
  const tallas = tallasConStockOrigen(val('tr_concepto'));
  el('tr_talla').innerHTML = tallas.map(([t, st]) => `<option value="${t}">${t || 'Única'} · stock ${st}</option>`).join('');
  trMax();
};
window.trMax = () => {
  const st = stockInvDe(SEDE_ACTUAL, val('tr_concepto'), val('tr_talla'));
  el('tr_cant').max = st;
  if (!val('tr_cant') || num('tr_cant') > st) el('tr_cant').value = st;
  el('tr_stock').textContent = `Stock disponible en origen: ${st}`;
};
window.guardarTrasladoInv = (e) => {
  e.preventDefault();
  const cnId = val('tr_concepto'), talla = val('tr_talla') || null, destinoId = val('tr_destino');
  const cant = num('tr_cant');
  const stock = stockInvDe(SEDE_ACTUAL, cnId, talla);
  if (!destinoId || destinoId === SEDE_ACTUAL) { toast('Elige una sede destino distinta'); return; }
  if (!cant || cant < 1) { toast('Cantidad inválida'); return; }
  if (cant > stock) { toast(`Solo hay ${stock} en stock de esa talla`); return; }
  const extra = val('tr_motivo').trim();
  const origen = sede(SEDE_ACTUAL).nombre_sede, destino = sede(destinoId).nombre_sede;
  DB.invMovimientos.push({ id: uid('im'), sede_id: SEDE_ACTUAL, concepto_cnr_id: cnId, talla,
    tipo: 'salida', cantidad: cant, motivo: `⇄ Traslado a ${destino}${extra ? ' · ' + extra : ''}`, fecha: HOY });
  DB.invMovimientos.push({ id: uid('im'), sede_id: destinoId, concepto_cnr_id: cnId, talla,
    tipo: 'ingreso', cantidad: cant, motivo: `⇄ Traslado desde ${origen}${extra ? ' · ' + extra : ''}`, fecha: HOY });
  closeModal(); toast(`✓ ${cant} unidad(es) trasladadas a ${destino}`); go('almacen');
};
// Salida/ajuste manual: descuenta stock con motivo (merma, corrección, regalo)
window.formSalidaInv = () => {
  const conceptos = conceptosCNRSede().filter((c) => c.maneja_stock)
    .filter((c) => DB.invMovimientos.some((m) => m.sede_id === SEDE_ACTUAL && m.concepto_cnr_id === c.id));
  if (!conceptos.length) { toast('Esta sede no tiene stock'); return; }
  openModal(`− Salida / ajuste · ${sede(SEDE_ACTUAL).nombre_sede}`, `
    <form onsubmit="guardarSalidaInv(event)">
      <p class="mb-3 text-xs text-slate-500">Descuenta unidades del almacén con su motivo (merma, corrección de inventario, obsequio…). Queda en el kardex.</p>
      ${field('Concepto', select('tr_concepto', conceptos.map((c) => ({ v: c.id, t: c.nombre })), 'onchange="trTallas()"'))}
      ${field('Talla', `<select id="tr_talla" onchange="trMax()" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"></select>`)}
      ${field('Cantidad', input('tr_cant', 'type="number" min="1" step="1" required'))}
      <p id="tr_stock" class="-mt-2 mb-3 text-[11px] text-slate-400"></p>
      ${field('Motivo *', input('tr_motivo', 'required placeholder="Ej. corrección de inventario / merma / obsequio"'))}
      ${submitBar('Registrar salida')}
    </form>`);
  trTallas();
  el('tr_cant').value = 1;
};
window.guardarSalidaInv = (e) => {
  e.preventDefault();
  const cnId = val('tr_concepto'), talla = val('tr_talla') || null;
  const cant = num('tr_cant');
  const stock = stockInvDe(SEDE_ACTUAL, cnId, talla);
  if (!cant || cant < 1) { toast('Cantidad inválida'); return; }
  if (cant > stock) { toast(`Solo hay ${stock} en stock de esa talla`); return; }
  DB.invMovimientos.push({ id: uid('im'), sede_id: SEDE_ACTUAL, concepto_cnr_id: cnId, talla,
    tipo: 'salida', cantidad: cant, motivo: val('tr_motivo').trim(), fecha: HOY });
  closeModal(); toast('Salida registrada ✓'); go('almacen');
};
// Anular un movimiento manual: genera el contrario (historial intacto, estilo
// append-only del resto del sistema)
window.anularMovInv = (mid) => {
  const m = DB.invMovimientos.find((x) => x.id === mid);
  if (!m) return;
  const contrario = m.tipo === 'ingreso' ? 'salida' : 'ingreso';
  if (contrario === 'salida' && stockInvDe(m.sede_id, m.concepto_cnr_id, m.talla || null) < m.cantidad) {
    toast('No hay stock suficiente para anular este ingreso (ya se usó)'); return;
  }
  if (!confirm(`¿Anular este ${m.tipo} de ${m.cantidad} unidad(es)${m.talla ? ' talla ' + m.talla : ''}?\n\nSe genera el movimiento contrario; el historial no se borra.`)) return;
  DB.invMovimientos.push({ id: uid('im'), sede_id: m.sede_id, concepto_cnr_id: m.concepto_cnr_id, talla: m.talla || null,
    tipo: contrario, cantidad: m.cantidad, motivo: `Anulación de ${m.tipo} del ${fmtDMY(m.fecha)}${m.motivo ? ' (' + m.motivo + ')' : ''}`, fecha: HOY });
  toast('Movimiento anulado · stock corregido ✓'); go('almacen');
};
window.formPedidoInv = () => {
  if (!conceptosCNRSede().some((c) => c.maneja_stock)) { toast('No hay conceptos inventariables'); return; }
  openModal('Nuevo pedido', `
    <form onsubmit="guardarPedidoInv(event)">
      <p class="mb-3 text-xs text-slate-500">El pedido queda <b>pendiente</b>; al recibirlo se genera el ingreso al almacén automáticamente.</p>
      ${invFormCampos('ped', true)}
      ${submitBar('Crear pedido')}
    </form>`);
};
window.guardarPedidoInv = (e) => {
  e.preventDefault();
  const cant = num('ped_cant');
  if (!cant || cant < 1) { toast('Cantidad inválida'); return; }
  DB.invPedidos.push({ id: uid('ip'), sede_id: SEDE_ACTUAL, concepto_cnr_id: val('ped_concepto'),
    talla: val('ped_talla').trim().toUpperCase() || null, cantidad: cant, proveedor: val('ped_prov') || null,
    estado: 'pendiente', fecha: val('ped_fecha') || HOY, recibido_fecha: null });
  closeModal(); toast('Pedido creado ✓'); go('almacen');
};
window.recibirPedido = (id) => {
  const p = DB.invPedidos.find((x) => x.id === id);
  if (!p || p.estado !== 'pendiente') return;
  p.estado = 'recibido'; p.recibido_fecha = HOY;
  DB.invMovimientos.push({ id: uid('im'), sede_id: p.sede_id, concepto_cnr_id: p.concepto_cnr_id,
    talla: p.talla, tipo: 'ingreso', cantidad: p.cantidad,
    motivo: `Pedido recibido${p.proveedor ? ' · ' + p.proveedor : ''}`, pedido_id: p.id, fecha: HOY });
  toast('Pedido recibido · stock actualizado ✓'); go('almacen');
};
window.anularPedido = (id) => {
  const p = DB.invPedidos.find((x) => x.id === id);
  if (p && p.estado === 'pendiente') { p.estado = 'anulado'; toast('Pedido anulado'); go('almacen'); }
};

// ---------- Calendario de clases por sede ----------
window.calMes = (delta) => {
  const [y, m] = CAL_MES.split('-').map(Number);
  CAL_MES = isoDate(new Date(y, m - 1 + delta, 1)).slice(0, 7);
  SCREENS.calendario();
};
window.calToggleDia = (iso) => {
  const s = sede(SEDE_ACTUAL);
  const i = s.dias_clase.indexOf(iso);
  if (i >= 0) s.dias_clase.splice(i, 1); else s.dias_clase.push(iso);
  SCREENS.calendario();
};
window.calToggleDOW = (dow) => {
  const s = sede(SEDE_ACTUAL);
  const [y, m] = CAL_MES.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  const dias = [];
  for (let d = 1; d <= n; d++) { const dt = new Date(y, m - 1, d); if (dt.getDay() === dow) dias.push(isoDate(dt)); }
  const todosMarcados = dias.every((x) => s.dias_clase.includes(x));
  if (todosMarcados) s.dias_clase = s.dias_clase.filter((x) => !dias.includes(x));
  else dias.forEach((x) => { if (!s.dias_clase.includes(x)) s.dias_clase.push(x); });
  SCREENS.calendario();
};
window.calLimpiarMes = () => {
  const s = sede(SEDE_ACTUAL);
  s.dias_clase = s.dias_clase.filter((x) => !x.startsWith(CAL_MES));
  SCREENS.calendario();
};

// ---------- Navegación móvil (drawer) ----------
window.toggleNav = (open) => {
  const sb = el('sidebar'), ov = el('navOverlay');
  if (!sb) return;
  sb.classList.toggle('-translate-x-full', !open);
  ov.classList.toggle('hidden', !open);
};

// ---------- Selector de sede activa ----------
function renderSedeSelect() {
  const activas = sedesActivas();
  if (!activas.some((s) => s.id === SEDE_ACTUAL)) SEDE_ACTUAL = activas[0] ? activas[0].id : null;
  // En el Dashboard el mismo selector filtra y ofrece "Todas las sedes";
  // en las demás pantallas es la sede operativa (siempre una concreta).
  if (SCREEN === 'dashboard') {
    if (DASH_SEDE && !activas.some((s) => s.id === DASH_SEDE)) DASH_SEDE = '';
    el('sedeSelect').innerHTML = `<option value="" ${DASH_SEDE === '' ? 'selected' : ''}>🌐 Todas las sedes</option>` + activas
      .map((s) => `<option value="${s.id}" ${s.id === DASH_SEDE ? 'selected' : ''}>${s.nombre_sede}</option>`)
      .join('');
  } else {
    el('sedeSelect').innerHTML = activas
      .map((s) => `<option value="${s.id}" ${s.id === SEDE_ACTUAL ? 'selected' : ''}>${s.nombre_sede}</option>`)
      .join('');
  }
  // Logo de la sede consultada, junto al selector (📍 si no tiene o si es "Todas")
  const logoBox = el('sedeLogoBox');
  if (logoBox) {
    const sId = SCREEN === 'dashboard' ? DASH_SEDE : SEDE_ACTUAL;
    const s = sId && sede(sId);
    logoBox.innerHTML = s && s.logo_url
      ? `<img src="${s.logo_url}" alt="${s.nombre_sede}" class="h-8 w-8 rounded-lg object-cover ring-1 ring-slate-200">`
      : '📍';
  }
}

// =====================================================================
// INIT — arranque demo o conectado (Supabase)
// =====================================================================
// Un alumno en baja no debe conservar inscripciones activas: contaría en la
// rentabilidad de los tracks y se le seguirían generando CR. Corrige bajas
// hechas antes de este cambio (en conectado, el sync sube la corrección); si
// aún tenía inscripciones activas es una baja reciente sin fecha → hoy.
function normalizarBajas() {
  (DB.jugadores || []).filter((j) => j.estado_alumno === 'baja').forEach((j) => {
    const act = DB.inscripciones.filter((i) => i.jugador_id === j.id && i.activo);
    if (act.length && !j.baja_fecha) j.baja_fecha = HOY;
    act.forEach((i) => { i.activo = false; i.baja_fecha = j.baja_fecha || HOY; });
  });
}

function bootApp() {
  normalizarBajas();
  el('rolSelect').addEventListener('change', (e) => { ROL = e.target.value; TRACK_SEL = null; go(SCREEN); });
  el('sedeSelect').addEventListener('change', (e) => {
    const v = e.target.value;
    if (SCREEN === 'dashboard') {
      DASH_SEDE = v;                    // '' = Todas las sedes
      if (v) SEDE_ACTUAL = v;           // elegir una sede también fija el contexto operativo
      renderSedeSelect();               // refresca el logo de la sede en el header
      SCREENS.dashboard();
    } else {
      SEDE_ACTUAL = v; TRACK_SEL = null; go(SCREEN);
    }
  });
  renderSedeSelect();
  renderNav();
  go('dashboard');
  // Alertas de WhatsApp: badge en el menú + aviso si entra algo nuevo (cualquier pantalla)
  wspPollPendientes();
  setInterval(() => wspPollPendientes(true), 60000);
}

// ---------- Auth UI ----------
window.showAuthScreen = (view) => {
  el('authScreen').classList.remove('hidden');
  ['authLogin', 'authSignup', 'authCrear'].forEach((id) => el(id).classList.add('hidden'));
  el('auth' + view[0].toUpperCase() + view.slice(1)).classList.remove('hidden');
  authMsg('');
};
function authMsg(txt, ok) {
  const m = el('authMsg');
  m.textContent = txt || '';
  m.classList.toggle('hidden', !txt);
  m.className = `mt-3 rounded-lg px-3 py-2 text-xs ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'} ${txt ? '' : 'hidden'}`;
}
window.authSubmit = async (ev, mode) => {
  ev.preventDefault();
  const A = window.AcademiasDB;
  try {
    if (mode === 'login') {
      await A.auth.signIn(el('au_email').value.trim(), el('au_pass').value);
      await entrarConectado();
    } else {
      const r = await A.auth.signUp(el('as_email').value.trim(), el('as_pass').value);
      if (!r.session) { authMsg('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.', true); showAuthScreenKeepMsg('login'); return; }
      showAuthScreen('crear');
    }
  } catch (e) { authMsg(traducirAuthError(e)); }
};
function showAuthScreenKeepMsg(view) {
  const m = el('authMsg').textContent;
  const cls = el('authMsg').className;
  showAuthScreen(view);
  el('authMsg').textContent = m; el('authMsg').className = cls;
}
function traducirAuthError(e) {
  const m = (e && e.message) || String(e);
  if (/invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
  if (/already registered/i.test(m)) return 'Ese correo ya está registrado. Inicia sesión.';
  if (/email not confirmed/i.test(m)) return 'Debes confirmar tu correo antes de entrar.';
  return m;
}
window.authCrear = async (ev) => {
  ev.preventDefault();
  try {
    await AcademiasDB.crearAcademia(el('ac_nombre').value.trim(), el('ac_sede').value.trim());
    await entrarConectado();
  } catch (e) { authMsg(traducirAuthError(e)); }
};
window.authGoogle = async () => {
  try { await AcademiasDB.auth.signInGoogle(); }   // redirige a Google y vuelve con sesión
  catch (e) { authMsg(traducirAuthError(e)); }
};
window.doLogoutAcademias = async () => {
  if (window.AcademiasDB && AcademiasDB.on) await AcademiasDB.auth.signOut();
  location.reload();
};
// Multi-empresa: crear una NUEVA empresa desde una sesión ya activa.
// El usuario queda como admin de la nueva y esta pasa a ser la activa.
window.formNuevaEmpresa = () => {
  openModal('Nueva empresa', `
    <form onsubmit="crearNuevaEmpresaUI(event)">
      <p class="mb-3 text-xs text-slate-500">Crea otra empresa (marca) bajo tu mismo correo. Quedarás como <b>Administrador</b> de la nueva y podrás cambiar entre empresas desde el selector del menú.</p>
      ${field('Nombre de la empresa *', input('ne_nombre', 'required placeholder="Ej: SPORT BOYS SANTA ROSA"'))}
      ${field('Primera sede *', input('ne_sede', 'required placeholder="Ej: Sede Principal"'))}
      <p class="mb-3 text-xs text-slate-400">Después podrás agregar más sedes en Configuración → Sedes, e invitar usuarios en la pantalla Usuarios.</p>
      ${submitBar('Crear empresa')}
    </form>`);
};
window.crearNuevaEmpresaUI = async (ev) => {
  ev.preventDefault();
  try {
    await AcademiasDB.crearAcademia(val('ne_nombre').trim(), val('ne_sede').trim());
    location.reload();   // la nueva empresa queda activa; recarga limpia
  } catch (e) { toast('⚠ ' + ((e && e.message) || e)); }
};
// Multi-empresa: marca la empresa activa en el servidor y recarga limpio
window.cambiarEmpresaUI = async (academiaId) => {
  try {
    await AcademiasDB.cambiarEmpresa(academiaId);
    location.reload();
  } catch (e) { toast('⚠ ' + ((e && e.message) || e)); }
};

// ---------- Arranque conectado: hidratar DB y activar sincronización ----------
let PERFIL = null;        // perfil del usuario en la empresa ACTIVA (rol, sede, email)
let MIS_EMPRESAS = [];    // todas las empresas del usuario (multi-empresa)
async function entrarConectado() {
  try {
    // Acepta TODAS las invitaciones pendientes de este correo (pueden ser de
    // otras empresas aunque ya pertenezca a una)
    const unido = await AcademiasDB.usuarios.aceptarInvitacion().catch(() => null);
    let data = await AcademiasDB.loadAll();
    if (unido && !data.academia) data = await AcademiasDB.loadAll();
    if (!data.academia) { showAuthScreen('crear'); return; }
    Object.assign(DB, data);
    PERFIL = data.perfil || null;
    MIS_EMPRESAS = data.misEmpresas || [];
    delete DB.perfil;
    delete DB.misEmpresas;
    // Superadmin Liguify (panel de control). Si el RPC no existe aún
    // (panel_control.sql sin ejecutar), simplemente no es superadmin.
    ES_SUPER = false;
    try {
      const { data: sup } = await AcademiasDB.sb.rpc('es_superadmin');
      ES_SUPER = sup === true;
    } catch (e) { /* sin panel instalado */ }
    // Academia suspendida desde el Panel Liguify: bloquea la entrada
    // (el superadmin sí entra, para poder reactivarla)
    if (DB.academia.activa === false && !ES_SUPER) {
      const scr = el('authScreen');
      scr.classList.remove('hidden');
      scr.innerHTML = `
        <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900 p-6">
          <div class="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
            <div class="text-4xl mb-3">⏸️</div>
            <h2 class="text-lg font-bold mb-2">${DB.academia.nombre_academia || 'Tu academia'} está suspendida</h2>
            <p class="text-sm text-slate-500 mb-5">El acceso a la plataforma está pausado.
              Comunícate con Liguify para regularizar tu suscripción y reactivar el servicio.</p>
            <button onclick="doLogoutAcademias()" class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Salir</button>
          </div>
        </div>`;
      return;
    }
    // Empresa activa en el sidebar; conmutador si pertenece a varias
    const eBox = el('empresaBox');
    if (eBox) {
      eBox.classList.remove('hidden');
      eBox.innerHTML = `
        <div class="text-[11px] uppercase tracking-wide text-white/50 mb-1">Empresa</div>
        ${MIS_EMPRESAS.length > 1
          ? `<select onchange="cambiarEmpresaUI(this.value)" class="w-full bg-white/10 text-sm text-white rounded-md px-2 py-2 border border-white/20 [&>option]:text-slate-800">
              ${MIS_EMPRESAS.map((e2) => `<option value="${e2.id}" ${e2.id === DB.academia.id ? 'selected' : ''}>${e2.nombre}</option>`).join('')}
            </select>`
          : `<div class="font-display text-lg tracking-wide">${DB.academia.nombre_academia || ''}</div>`}
        <button onclick="formNuevaEmpresa()" class="mt-1 text-[11px] text-white/40 hover:text-white/80">➕ Nueva empresa…</button>`;
    }
    // Backfill: perfiles creados antes de v3 no tienen email guardado
    if (PERFIL && !PERFIL.email) {
      const { data: s } = await AcademiasDB.sb.auth.getSession();
      const mail = s && s.session ? s.session.user.email : null;
      if (mail) {
        PERFIL.email = mail;
        AcademiasDB.sb.from('perfiles').update({ email: mail }).eq('user_id', PERFIL.user_id).then(() => {});
      }
    }
    // Rol real del usuario: manda sobre el selector demo
    if (PERFIL) {
      ROL = PERFIL.rol;
      const rolBox = el('rolBox'), idBox = el('identBox');
      if (rolBox) rolBox.classList.add('hidden');
      if (idBox) {
        idBox.classList.remove('hidden');
        const sedeP = PERFIL.sede_id && sede(PERFIL.sede_id);
        const rolTxt = PERFIL.rol === 'coordinador'
          ? (sedeP ? `Coordinador · ${sedeP.nombre_sede}` : 'Coordinador General')
          : ({ admin: 'Administrador / Director', tesorero: 'Tesorero / Caja', profesor: 'Profesor', operador: 'Operador', cobranza: 'Cobranza' })[PERFIL.rol] || PERFIL.rol;
        idBox.innerHTML = `
          <div class="text-[11px] uppercase tracking-wide text-white/50 mb-0.5">${rolTxt}</div>
          <div class="text-xs text-white/80 truncate" title="${PERFIL.email || ''}">${PERFIL.email || ''}</div>`;
      }
    }
    SEDE_ACTUAL = (PERFIL && PERFIL.sede_id && sedesActivas().some((s) => s.id === PERFIL.sede_id))
      ? PERFIL.sede_id
      : (sedesActivas()[0] ? sedesActivas()[0].id : null);
    AcademiasDB.sync.onStatus((st, err) => {
      const d = el('syncDot');
      if (!d) return;
      d.classList.remove('hidden', 'bg-emerald-400', 'bg-amber-400', 'bg-rose-500', 'animate-pulse');
      if (st === 'saving') { d.classList.add('bg-amber-400', 'animate-pulse'); d.title = 'Guardando...'; }
      else if (st === 'error') {
        d.classList.add('bg-rose-500'); d.title = 'Error al guardar: ' + ((err && err.message) || '');
        if (!d.dataset.enError) { toast('⚠ Error al sincronizar: ' + ((err && err.message) || '')); d.dataset.enError = '1'; }
      } else { d.classList.add('bg-emerald-400'); d.title = 'Sincronizado'; delete d.dataset.enError; }
    });
    AcademiasDB.sync.start(DB);
    // Pull multiusuario: cada 45s (y al volver a la pestaña) baja los cambios
    // hechos desde otras laptops y repinta la pantalla actual — sin interrumpir
    // si el usuario está escribiendo en algún campo
    AcademiasDB.sync.onPulled(() => {
      const ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      if (SCREEN === 'whatsapp') renderWsp(true);
      else if (EM_ABIERTA && SCREEN === 'tesoreria') colaEmision();   // la cola de emisión no se pisa con el repintado
      else if (EV26_ABIERTA && SCREEN === 'alumnos') renderEval26();  // la evaluación de cierre tampoco
      else if (SCREEN === 'alumnos') renderAlumnosList();   // refresca solo la lista: conserva búsqueda, filtros y scroll
      else if (SCREENS[SCREEN]) SCREENS[SCREEN]();
      wspPollPendientes();
    });
    AcademiasDB.sync.startPull();
    el('syncDot').classList.remove('hidden');
    el('btnLogout').classList.remove('hidden');
    el('authScreen').classList.add('hidden');
    bootApp();
    // Rol local con sede asignada: opera solo su sede
    if (PERFIL && PERFIL.sede_id && PERFIL.rol !== 'admin') {
      el('sedeSelect').disabled = true;
      el('sedeSelect').classList.add('opacity-70');
    }
  } catch (e) {
    console.error(e);
    showAuthScreen('login');
    authMsg('No se pudo cargar la información: ' + ((e && e.message) || e));
  }
}

// SSO entre apps Liguify: si llegamos desde Torneos con la sesión en el fragmento
// (#sso=...), la aplicamos antes de decidir login. Mismo proyecto Supabase.
async function _consumeSSO(A) {
  const m = (location.hash || '').match(/[#&]sso=([^&]+)/);
  if (!m) return;
  try {
    const payload = JSON.parse(atob(decodeURIComponent(m[1])));
    if (payload.at && payload.rt) {
      await A.sb.auth.setSession({ access_token: payload.at, refresh_token: payload.rt });
    }
  } catch (e) { console.warn('[SSO] no se pudo aplicar la sesión entrante:', e); }
  history.replaceState(null, '', location.pathname + location.search);   // limpiar tokens de la URL
}

// ---------- 📐 Evaluación de cierre 2026 (hoja de trabajo, NO genera cargos) ----------
// Cierre de año: las clases terminaron antes de que venzan las matrículas.
// Por cada alumno de los tracks seleccionados calcula, contra la fecha de la
// última clase: días a recuperar (pagó más allá de la última clase: se le
// deben desde el inicio 2027), días por pagar (asistió en diciembre sin
// cobertura) y el CR prorrateado de diciembre (clases dictadas × mensualidad
// ÷ clases al mes). Solo evalúa y exporta; los CR se generarán en otra fase.
let EV26 = null;          // estado de la sede abierta (apunta a EV26S[sede])
let EV26S = {};           // cache por sede dentro de la sesión
let EV26_ABIERTA = false; // la vista está en pantalla (el pull multiusuario no debe sacarla)
window.abrirEval26 = async () => {
  EV26 = EV26S[SEDE_ACTUAL];
  const nueva = !EV26;
  if (nueva) EV26 = EV26S[SEDE_ACTUAL] = { fin: '2026-12-10', clasesDic: 3, clasesMes: 8, tracks: {}, quitadas: true, edits: {}, cont: {}, q: '', grabado: null };
  EV26_ABIERTA = true;
  renderEval26();
  // Primera apertura de la sede: recuperar el avance grabado (💾 Grabar)
  if (!nueva) return;
  try {
    if (window.AcademiasDB && AcademiasDB.on) {
      const { data } = await AcademiasDB.sb.from('eval_cierre').select('datos,updated_at')
        .eq('sede_id', SEDE_ACTUAL).eq('clave', 'cierre-2026').limit(1);
      if (data && data[0] && data[0].datos) { Object.assign(EV26, data[0].datos); EV26.grabado = data[0].updated_at; }
    } else {
      const raw = localStorage.getItem('ev26-' + SEDE_ACTUAL);
      if (raw) Object.assign(EV26, JSON.parse(raw));
    }
    if (EV26_ABIERTA && SCREEN === 'alumnos') renderEval26();
  } catch (e) { /* sin avance grabado (o eval_cierre.sql sin ejecutar) */ }
};
// Graba el avance de la sede (parámetros, tracks, ediciones y continuidad)
window.ev26Grabar = async () => {
  const datos = { fin: EV26.fin, clasesDic: EV26.clasesDic, clasesMes: EV26.clasesMes,
    quitadas: EV26.quitadas, tracks: EV26.tracks, edits: EV26.edits, cont: EV26.cont };
  try {
    if (window.AcademiasDB && AcademiasDB.on) {
      const { error } = await AcademiasDB.sb.from('eval_cierre').upsert({
        academia_id: AcademiasDB.academiaId, sede_id: SEDE_ACTUAL, clave: 'cierre-2026',
        datos, updated_at: new Date().toISOString(),
      }, { onConflict: 'academia_id,sede_id,clave' });
      if (error) throw error;
    } else {
      localStorage.setItem('ev26-' + SEDE_ACTUAL, JSON.stringify(datos));
    }
    EV26.grabado = new Date().toISOString();
    toast('💾 Avance grabado');
    renderEval26();
  } catch (e) {
    toast('No se pudo grabar: ' + ((e && e.message) || e) + ' · ¿Está ejecutado supabase/eval_cierre.sql?');
  }
};
const ev26dd = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
// Tracks de la sede para evaluar: también los inactivos (los 2026 pueden estarlo)
const ev26Tracks = () => DB.tracks.filter((t) => t.sede_id === SEDE_ACTUAL)
  .sort((a, b) => (a.nombre_track || '').localeCompare(b.nombre_track || '', 'es'));
function ev26Filas() {
  const sel = new Set(Object.keys(EV26.tracks).filter((k) => EV26.tracks[k]));
  const filas = [];
  DB.inscripciones.forEach((i) => {
    if (!sel.has(i.track_id)) return;
    if (!i.activo && !EV26.quitadas) return;
    const j = jugador(i.jugador_id);
    if (!j || j.estado_alumno !== 'activo') return;
    const t = track(i.track_id) || {};
    if (t.sede_id !== SEDE_ACTUAL) return;   // solo tracks de la sede activa
    const precio = i.costo_mensual_personalizado != null ? +i.costo_mensual_personalizado : +(t.mensualidad_sugerida || 0);
    const corte = i.ultima_fecha_corte || null;
    const fin = EV26.fin, cd = +EV26.clasesDic || 0, cm = +EV26.clasesMes || 8;
    const diasRec = corte && corte > fin ? ev26dd(fin, corte) : 0;
    const diasPag = corte && corte < fin ? ev26dd(corte, fin) : 0;
    // Clases a cobrar por defecto: cubierto hasta la última clase = 0; sin
    // cobertura en todo diciembre = las dictadas; cobertura parcial = proporcional
    const iniDic = fin.slice(0, 7) + '-01';
    const clasesDef = !corte ? 0
      : corte >= fin ? 0
      : corte < iniDic ? cd
      : Math.round(cd * ev26dd(corte, fin) / Math.max(1, ev26dd(iniDic, fin) + 1));
    const clases = EV26.edits[i.id] != null ? EV26.edits[i.id] : clasesDef;
    filas.push({ i, j, t, precio, corte, diasRec, diasPag, clases,
      cr: clases * precio / Math.max(1, cm), cont: EV26.cont[i.id] || '' });
  });
  const q = (EV26.q || '').toLowerCase();
  return filas
    .filter((f) => !q || nom(f.j).toLowerCase().includes(q))
    .sort((a, b) => (a.t.nombre_track || '').localeCompare(b.t.nombre_track || '', 'es') || nom(a.j).localeCompare(nom(b.j), 'es'));
}
window.ev26Param = (k, v) => { EV26[k] = (k === 'fin' || k === 'q') ? v : v; renderEval26(); };
window.ev26Track = (tid) => { EV26.tracks[tid] = !EV26.tracks[tid]; renderEval26(); };
window.ev26Todos = (b) => { ev26Tracks().forEach((t) => { EV26.tracks[t.id] = b; }); renderEval26(); };
window.ev26Quitadas = () => { EV26.quitadas = !EV26.quitadas; renderEval26(); };
window.ev26Clases = (iid, v) => { const n = parseFloat(v); EV26.edits[iid] = isNaN(n) || n < 0 ? 0 : n; renderEval26(); };
window.ev26Cont = (iid, v) => { EV26.cont[iid] = v; renderEval26(); };
function renderEval26() {
  const filas = ev26Filas();
  const totCR = filas.reduce((s, f) => s + f.cr, 0);
  const conDeuda = filas.filter((f) => f.cr > 0).length;
  const conSaldo = filas.filter((f) => f.diasRec > 0).length;
  const si = filas.filter((f) => f.cont === 'si').length, no = filas.filter((f) => f.cont === 'no').length;
  const chkT = ev26Tracks().map((t) => `
    <label class="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${EV26.tracks[t.id] ? 'bg-indigo-600 text-white' : 'bg-white ring-1 ring-slate-300 text-slate-600 hover:bg-slate-50'}">
      <input type="checkbox" class="hidden" ${EV26.tracks[t.id] ? 'checked' : ''} onchange="ev26Track('${t.id}')">
      ${t.nombre_track}${t.activo === false ? ' <span class="opacity-70">(inactivo)</span>' : ''}
    </label>`).join('');
  const fila = (f) => `
    <tr class="border-t border-slate-100 ${f.i.activo ? '' : 'bg-slate-50'}">
      <td class="px-3 py-2">
        <button onclick="formEditarAlumno('${f.j.id}')" class="font-semibold text-left hover:text-indigo-600 hover:underline">${nom(f.j)}</button>
        ${f.i.activo ? '' : '<span class="ml-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500">track quitado</span>'}
        <div class="text-[10px] text-slate-400">${f.t.nombre_track || '(track eliminado)'} · cat. ${anio(f.j.fecha_nacimiento)}</div>
      </td>
      <td class="px-3 py-2 text-right whitespace-nowrap">${S(f.precio)}</td>
      <td class="px-3 py-2 text-center whitespace-nowrap">${f.corte ? fmtDMY(f.corte) : '<span class="text-rose-600 text-xs font-medium">⚠ sin corte</span>'}</td>
      <td class="px-3 py-2 text-center">${f.diasRec ? `<b class="text-emerald-700">${f.diasRec}</b>` : '<span class="text-slate-300">—</span>'}</td>
      <td class="px-3 py-2 text-center">${f.diasPag ? `<b class="text-rose-600">${f.diasPag}</b>` : '<span class="text-slate-300">—</span>'}</td>
      <td class="px-3 py-2 text-center">
        <input type="number" min="0" step="0.5" value="${f.clases}" onchange="ev26Clases('${f.i.id}', this.value)"
          class="w-16 rounded-lg border ${EV26.edits[f.i.id] != null ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300'} px-2 py-1 text-sm text-center">
      </td>
      <td class="px-3 py-2 text-right whitespace-nowrap">${f.cr > 0 ? `<b>${S(f.cr)}</b>` : '<span class="text-slate-300">—</span>'}</td>
      <td class="px-3 py-2 text-center">
        <select onchange="ev26Cont('${f.i.id}', this.value)" class="rounded-lg border px-2 py-1 text-xs ${f.cont === 'si' ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : f.cont === 'no' ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-slate-300 text-slate-500'}">
          <option value="" ${f.cont === '' ? 'selected' : ''}>Por confirmar</option>
          <option value="si" ${f.cont === 'si' ? 'selected' : ''}>Sí continúa</option>
          <option value="no" ${f.cont === 'no' ? 'selected' : ''}>No continúa</option>
        </select>
      </td>
    </tr>`;
  el('content').innerHTML = `
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <button onclick="SCREENS.alumnos()" class="rounded-lg bg-white ring-1 ring-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">← Alumnos</button>
      <div>
        <h2 class="font-bold">📐 Evaluación de cierre 2026 — ${sede(SEDE_ACTUAL) ? sede(SEDE_ACTUAL).nombre_sede : ''}</h2>
        <p class="text-xs text-slate-400">Hoja de trabajo: no genera cargos ni modifica nada. Edita las clases a cobrar por alumno si hay casos especiales.</p>
      </div>
      <span class="flex-1"></span>
      ${EV26.grabado ? `<span class="text-[11px] text-slate-400">Grabado ${new Date(EV26.grabado).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>` : ''}
      <button onclick="ev26Grabar()" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">💾 Grabar avance</button>
      <button onclick="ev26Export()" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">⬇ Exportar a Excel</button>
    </div>

    <div class="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 space-y-3">
      <div class="flex flex-wrap items-end gap-4">
        <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Última clase 2026</label>
          <input type="date" value="${EV26.fin}" onchange="ev26Param('fin', this.value)" class="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"></div>
        <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Clases dictadas en diciembre</label>
          <input type="number" min="0" value="${EV26.clasesDic}" onchange="ev26Param('clasesDic', this.value)" class="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-center"></div>
        <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Clases al mes (base del prorrateo)</label>
          <input type="number" min="1" value="${EV26.clasesMes}" onchange="ev26Param('clasesMes', this.value)" class="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-center"></div>
        <label class="flex items-center gap-1.5 text-xs text-slate-500 pb-1.5 cursor-pointer">
          <input type="checkbox" ${EV26.quitadas ? 'checked' : ''} onchange="ev26Quitadas()" class="h-4 w-4 accent-indigo-600">
          Incluir inscripciones ya quitadas del track</label>
      </div>
      <div>
        <div class="mb-1.5 flex items-center gap-2">
          <span class="text-[11px] font-medium text-slate-500">Tracks a evaluar (marca solo los del 2026)</span>
          <button onclick="ev26Todos(true)" class="text-[11px] text-indigo-600 hover:underline">todos</button> ·
          <button onclick="ev26Todos(false)" class="text-[11px] text-indigo-600 hover:underline">ninguno</button>
        </div>
        <div class="flex flex-wrap gap-1.5">${chkT || '<span class="text-xs text-slate-400">Esta sede no tiene tracks.</span>'}</div>
      </div>
    </div>

    ${filas.length ? `
    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      ${card('Alumnos evaluados', filas.length, `${conSaldo} con días a recuperar`)}
      ${card('Con cobro de diciembre', conDeuda, 'alumnos con CR prorrateado')}
      ${card('Total a cobrar (dic)', S(totCR), `${EV26.clasesDic} clase(s) · base ${EV26.clasesMes}/mes`)}
      ${card('Continuidad 2027', `${si} sí · ${no} no`, `${filas.length - si - no} por confirmar`)}
    </div>
    <input value="${(EV26.q || '').replace(/"/g, '&quot;')}" oninput="EV26.q = this.value; renderEval26()" placeholder="Filtrar por nombre del alumno..."
      class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
    <div class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <table class="w-full text-sm">
        <thead><tr class="text-left text-xs uppercase tracking-wide text-slate-400">
          <th class="px-3 py-2.5">Alumno · Track</th>
          <th class="px-3 py-2.5 text-right">Mensualidad</th>
          <th class="px-3 py-2.5 text-center" title="ultima_fecha_corte de la inscripción">Matriculado hasta</th>
          <th class="px-3 py-2.5 text-center" title="Días pagados después de la última clase: se le deben desde el inicio 2027">Días a recuperar</th>
          <th class="px-3 py-2.5 text-center" title="Días asistidos sin cobertura hasta la última clase">Días por pagar</th>
          <th class="px-3 py-2.5 text-center">Clases a cobrar</th>
          <th class="px-3 py-2.5 text-right">CR prorrateado</th>
          <th class="px-3 py-2.5 text-center">¿Continúa 2027?</th>
        </tr></thead>
        <tbody>${filas.map(fila).join('')}</tbody>
        <tfoot><tr class="border-t-2 border-slate-200 font-bold">
          <td class="px-3 py-2.5">${filas.length} alumno(s)</td><td></td><td></td>
          <td class="px-3 py-2.5 text-center text-emerald-700">${filas.reduce((s, f) => s + f.diasRec, 0)}</td>
          <td class="px-3 py-2.5 text-center text-rose-600">${filas.reduce((s, f) => s + f.diasPag, 0)}</td>
          <td></td><td class="px-3 py-2.5 text-right">${S(totCR)}</td><td></td>
        </tr></tfoot>
      </table>
    </div>` : '<p class="rounded-xl bg-white p-6 text-sm text-slate-400 shadow-sm ring-1 ring-slate-200">Marca arriba los tracks que quieres evaluar.</p>'}
  </div>`;
}
// Exporta la evaluación como .xls (tabla HTML: Excel la abre con columnas)
window.ev26Export = () => {
  const filas = ev26Filas();
  if (!filas.length) { toast('No hay filas que exportar'); return; }
  const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = `<html><head><meta charset="utf-8"></head><body>
    <h3>Evaluación de cierre 2026 · ${esc(sede(SEDE_ACTUAL) ? sede(SEDE_ACTUAL).nombre_sede : '')} · generada el ${esc(fmtDMY(HOY))}</h3>
    <p>Última clase: ${esc(fmtDMY(EV26.fin))} · ${esc(EV26.clasesDic)} clase(s) dictadas en diciembre · base ${esc(EV26.clasesMes)} clases/mes</p>
    <table border="1"><tr><th>Alumno</th><th>Cat.</th><th>Track</th><th>Mensualidad</th><th>Matriculado hasta</th>
      <th>Días a recuperar</th><th>Días por pagar</th><th>Clases a cobrar</th><th>CR prorrateado</th><th>¿Continúa 2027?</th></tr>
    ${filas.map((f) => `<tr><td>${esc(nom(f.j))}</td><td>${esc(anio(f.j.fecha_nacimiento))}</td><td>${esc(f.t.nombre_track || '')}${f.i.activo ? '' : ' (quitado)'}</td>
      <td>${f.precio.toFixed(2)}</td><td>${f.corte ? esc(fmtDMY(f.corte)) : 'SIN CORTE'}</td>
      <td>${f.diasRec || ''}</td><td>${f.diasPag || ''}</td><td>${f.clases || ''}</td><td>${f.cr ? f.cr.toFixed(2) : ''}</td>
      <td>${f.cont === 'si' ? 'Sí' : f.cont === 'no' ? 'No' : 'Por confirmar'}</td></tr>`).join('')}
    <tr><td><b>TOTAL</b></td><td></td><td></td><td></td><td></td>
      <td><b>${filas.reduce((s, f) => s + f.diasRec, 0)}</b></td><td><b>${filas.reduce((s, f) => s + f.diasPag, 0)}</b></td><td></td>
      <td><b>${filas.reduce((s, f) => s + f.cr, 0).toFixed(2)}</b></td><td></td></tr>
    </table></body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }));
  a.download = `evaluacion_cierre_2026_${((sede(SEDE_ACTUAL) || {}).nombre_sede || 'sede').replace(/\s+/g, '_')}_${HOY}.xls`;
  a.click();
  URL.revokeObjectURL(a.href);
};

// ---------- 🛡️ Panel de control Liguify (solo superadmin) ----------
// Ve TODAS las academias del sistema (RPC security definer panel_academias):
// plan, monto mensual, sedes, alumnos, usuarios y estado; permite editar el
// plan y activar/suspender cada academia (panel_actualizar).
let PANEL_DATA = [];
SCREENS.panel = () => {
  if (!ES_SUPER) { el('content').innerHTML = '<p class="p-6 text-sm text-slate-400">Pantalla reservada al equipo Liguify.</p>'; return; }
  if (window.AcademiasDB && AcademiasDB.on) {
    el('content').innerHTML = '<p class="p-6 text-sm text-slate-400">Cargando todas las academias…</p>';
    AcademiasDB.sb.rpc('panel_academias').then(({ data, error }) => {
      if (SCREEN !== 'panel') return;
      if (error) {
        el('content').innerHTML = `<p class="p-6 text-sm text-rose-600">No se pudo cargar el panel: ${error.message}<br>
          <span class="text-slate-400">¿Está ejecutado supabase/panel_control.sql en el SQL Editor?</span></p>`;
        return;
      }
      PANEL_DATA = Array.isArray(data) ? data : [];
      renderPanel();
    });
  } else {
    PANEL_DATA = [
      { id: 'a1', nombre: 'TALES ACADEMY', activa: true, plan: 'pro', plan_monto: 250, creada: '2026-02-10', sedes: 2, alumnos: 128, usuarios: 6, landing: 'talesacademy' },
      { id: 'a2', nombre: 'CRISTAL SURCO', activa: true, plan: 'starter', plan_monto: 150, creada: '2026-05-02', sedes: 1, alumnos: 64, usuarios: 3, landing: null },
      { id: 'a3', nombre: 'CRISTAL SAN MIGUEL', activa: true, plan: 'starter', plan_monto: null, creada: '2026-06-15', sedes: 1, alumnos: 41, usuarios: 2, landing: null },
      { id: 'a4', nombre: 'ACADEMIA DEMO BAJA', activa: false, plan: 'starter', plan_monto: 120, creada: '2026-03-20', sedes: 1, alumnos: 18, usuarios: 1, landing: null },
    ];
    renderPanel();
  }
};
function renderPanel() {
  const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const activas = PANEL_DATA.filter((a) => a.activa !== false);
  const mrr = activas.reduce((s, a) => s + (Number(a.plan_monto) || 0), 0);
  const alumnos = PANEL_DATA.reduce((s, a) => s + (Number(a.alumnos) || 0), 0);
  const filas = PANEL_DATA.map((a, i) => {
    const off = a.activa === false;
    return `
    <tr class="border-t border-slate-100 ${off ? 'bg-slate-50 opacity-70' : ''}">
      <td class="px-4 py-3">
        <div class="font-semibold">${esc(a.nombre)}</div>
        <div class="text-xs text-slate-400">desde ${a.creada ? fmtDMY(a.creada) : '—'}</div>
      </td>
      <td class="px-4 py-3">
        <select id="pl_plan${i}" class="rounded-lg border border-slate-300 px-2 py-1.5 text-sm bg-white">
          ${['starter', 'pro', 'elite'].map((p) => `<option value="${p}" ${a.plan === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}
        </select>
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center gap-1">
          <span class="text-xs text-slate-400">S/</span>
          <input id="pl_monto${i}" type="number" min="0" step="0.01" value="${a.plan_monto ?? ''}" placeholder="0"
            class="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-right bg-white">
        </div>
      </td>
      <td class="px-4 py-3 text-center">${a.sedes ?? 0}</td>
      <td class="px-4 py-3 text-center font-semibold">${a.alumnos ?? 0}</td>
      <td class="px-4 py-3 text-center">${a.usuarios ?? 0}</td>
      <td class="px-4 py-3 text-center">${a.landing
        ? `<a href="https://liguify.com/${esc(a.landing)}" target="_blank" class="text-indigo-600 hover:underline text-xs font-medium">/${esc(a.landing)} ↗</a>`
        : '<span class="text-xs text-slate-300">—</span>'}</td>
      <td class="px-4 py-3 text-center">
        <span class="inline-block rounded-full px-2.5 py-1 text-xs font-bold ${off ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
          ${off ? 'Suspendida' : 'Activa'}</span>
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center justify-end gap-2">
          <button onclick="panelGuardar(${i})" class="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">💾 Guardar</button>
          <button onclick="panelToggle(${i})" class="rounded-lg px-3 py-1.5 text-xs font-medium ${off
            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
            : 'text-rose-700 ring-1 ring-rose-300 hover:bg-rose-50'}">${off ? '▶ Activar' : '⏸ Suspender'}</button>
        </div>
      </td>
    </tr>`;
  }).join('');
  el('content').innerHTML = `
  <div class="space-y-4">
    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      ${card('Academias', PANEL_DATA.length, 'registradas en el sistema')}
      ${card('Activas', activas.length, PANEL_DATA.length - activas.length ? `${PANEL_DATA.length - activas.length} suspendida(s)` : 'todas operando')}
      ${card('Alumnos activos', alumnos, 'en todas las academias')}
      ${card('Facturación mensual', S0(mrr), 'suma de planes de las activas')}
    </div>
    <div class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <table class="w-full text-sm">
        <thead><tr class="text-left text-xs uppercase tracking-wide text-slate-400">
          <th class="px-4 py-3">Academia</th><th class="px-4 py-3">Plan</th><th class="px-4 py-3">S/ mensual</th>
          <th class="px-4 py-3 text-center">Sedes</th><th class="px-4 py-3 text-center">Alumnos</th>
          <th class="px-4 py-3 text-center">Usuarios</th><th class="px-4 py-3 text-center">Página web</th>
          <th class="px-4 py-3 text-center">Estado</th><th class="px-4 py-3 text-right">Acciones</th>
        </tr></thead>
        <tbody>${filas || '<tr><td colspan="9" class="px-4 py-8 text-center text-slate-400">Sin academias registradas.</td></tr>'}</tbody>
      </table>
    </div>
    <p class="text-xs text-slate-400">Suspender una academia bloquea la entrada de todos sus usuarios a la app
      (verán un aviso para contactar a Liguify). Sus datos no se tocan y puedes reactivarla cuando quieras.</p>
  </div>`;
}
async function panelPersistir(i, cambios) {
  const a = PANEL_DATA[i];
  if (window.AcademiasDB && AcademiasDB.on) {
    const { error } = await AcademiasDB.sb.rpc('panel_actualizar', {
      p_academia: a.id,
      p_activa: cambios.activa ?? a.activa,
      p_plan: cambios.plan ?? null,
      p_monto: cambios.plan_monto !== undefined ? cambios.plan_monto : (a.plan_monto ?? null),
    });
    if (error) throw error;
  }
  Object.assign(a, cambios);
}
window.panelGuardar = async (i) => {
  const plan = el('pl_plan' + i).value;
  const m = parseFloat(el('pl_monto' + i).value);
  try {
    await panelPersistir(i, { plan, plan_monto: isNaN(m) ? null : m });
    toast('💾 Plan actualizado');
    renderPanel();
  } catch (e) { toast('No se pudo guardar: ' + (e.message || e)); }
};
window.panelToggle = async (i) => {
  const a = PANEL_DATA[i];
  const activar = a.activa === false;
  if (!activar && !confirm(`¿Suspender ${a.nombre}?\n\nSus usuarios no podrán entrar a la app hasta que la reactives. Sus datos no se tocan.`)) return;
  try {
    await panelPersistir(i, { activa: activar });
    toast(activar ? `▶ ${a.nombre} reactivada` : `⏸ ${a.nombre} suspendida`);
    renderPanel();
  } catch (e) { toast('No se pudo cambiar el estado: ' + (e.message || e)); }
};

// ---------- 🌐 Mi página web (landing pública del club en liguify.com/{slug}) ----------
// La tabla academias.landings NO pasa por el motor de sync: lectura y guardado
// directos en Supabase. Las imágenes van al bucket público academias-media.
let MP = null, MP_SEDES = [], MP_BENEFS = [], MP_PROFES = [];
SCREENS.mipagina = () => {
  el('content').innerHTML = '<p class="p-6 text-sm text-slate-400">Cargando tu página…</p>';
  cargarMiPagina();
};
async function cargarMiPagina() {
  if (!(window.AcademiasDB && AcademiasDB.on)) {
    el('content').innerHTML = '<p class="p-6 text-sm text-slate-400">🌐 Mi página web solo está disponible en modo conectado.</p>';
    return;
  }
  try {
    const { data, error } = await AcademiasDB.sb.from('landings').select('*').order('created_at').limit(1);
    if (error) throw error;
    MP = (data && data[0]) || null;
    if (MP) MP_SEDES = Array.isArray(MP.sedes_pub) ? JSON.parse(JSON.stringify(MP.sedes_pub)) : [];
    // Beneficios antiguos eran texto simple; ahora son tarjetas {titulo, texto, img}
    if (MP) MP_BENEFS = (Array.isArray(MP.beneficios) ? MP.beneficios : [])
      .map((b) => typeof b === 'string' ? { titulo: '', texto: b, img: '' } : { titulo: b.titulo || '', texto: b.texto || '', img: b.img || '' });
    if (MP) MP_PROFES = (Array.isArray(MP.profesores) ? MP.profesores : [])
      .map((p) => ({ nombre: p.nombre || '', cargo: p.cargo || '', texto: p.texto || '', img: p.img || '' }));
    renderMiPagina();
  } catch (e) {
    el('content').innerHTML = `<p class="p-6 text-sm text-rose-600">No se pudo cargar la página: ${(e && e.message) || e}</p>`;
  }
}
function renderMiPagina() {
  const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  if (!MP) {
    el('content').innerHTML = `
      <div class="max-w-xl rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 class="text-lg font-bold mb-1">🌐 Crea la página pública de tu club</h2>
        <p class="text-sm text-slate-500 mb-4">Una landing con tus sedes, fotos y un formulario de preinscripción
          para padres, con tu propia dirección <b>liguify.com/tu-club</b>. Ideal para campañas en redes.</p>
        <label class="block text-xs font-medium text-slate-500 mb-1">Dirección deseada (solo letras y números)</label>
        <div class="flex items-center gap-2 mb-4">
          <span class="text-sm text-slate-400">liguify.com/</span>
          <input id="mp_slug_nuevo" maxlength="40" class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="miclub">
        </div>
        <button onclick="crearMiPagina()" class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Crear mi página</button>
      </div>`;
    return;
  }
  const inp = (id, v2, ph = '', extra = '') =>
    `<input id="${id}" value="${esc(v2 ?? '')}" placeholder="${ph}" ${extra} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">`;
  const lab = (t) => `<label class="block text-xs font-medium text-slate-500 mb-1 mt-3">${t}</label>`;
  const pub = MP.estado === 'publicado';
  el('content').innerHTML = `
  <div class="max-w-3xl space-y-4">
    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 flex flex-wrap items-center gap-3">
      <div>
        <div class="text-sm font-bold">liguify.com/${esc(MP.slug)}</div>
        <div class="text-xs ${pub ? 'text-emerald-600' : 'text-amber-600'}">${pub ? '● Publicada — visible para todos' : '● Borrador — aún no visible'}</div>
      </div>
      <span class="flex-1"></span>
      ${pub ? `<a href="https://liguify.com/${esc(MP.slug)}" target="_blank" class="rounded-lg px-4 py-2 text-sm font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">Ver mi página ↗</a>` : ''}
      <button onclick="mpPublicar(${pub ? 'false' : 'true'})" class="rounded-lg px-4 py-2 text-sm font-medium ${pub ? 'text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'}">${pub ? 'Pasar a borrador' : '🚀 Publicar'}</button>
      <button onclick="guardarMiPagina()" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">💾 Guardar cambios</button>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-2">Identidad del club</h3>
      ${lab('Nombre del club (como lo ven los padres)')}${inp('mp_nombre', MP.nombre)}
      ${lab('Lema (el título grande de la página)')}${inp('mp_lema', MP.lema, 'Formamos jugadores, formamos personas')}
      ${lab('Descripción corta')}<textarea id="mp_desc" rows="2" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">${esc(MP.descripcion || '')}</textarea>
      ${lab('Texto del botón principal (lleva al formulario)')}${inp('mp_cta', MP.cta_texto, '⚽ Reserva una clase de prueba')}
      <div class="grid grid-cols-2 gap-4 mt-3">
        <div><label class="block text-xs font-medium text-slate-500 mb-1">Color principal (botones)</label>
          <input id="mp_c1" type="color" value="${esc(MP.color_primario || '#d9232e')}" class="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"></div>
        <div><label class="block text-xs font-medium text-slate-500 mb-1">Color de fondo (portada)</label>
          <input id="mp_c2" type="color" value="${esc(MP.color_secundario || '#18324f')}" class="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"></div>
      </div>
      <div class="grid grid-cols-2 gap-4 mt-4">
        <div>
          <div class="text-xs font-medium text-slate-500 mb-1">Logo del club</div>
          ${MP.logo_url ? `<img src="${esc(MP.logo_url)}" class="h-20 w-20 rounded-xl object-cover ring-1 ring-slate-200 mb-2">` : '<div class="h-20 w-20 rounded-xl bg-slate-100 grid place-items-center text-slate-400 text-xs mb-2">sin logo</div>'}
          <label class="inline-block cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">Subir logo
            <input type="file" accept="image/*" class="hidden" onchange="mpImagen(this, 'logo_url', 500)"></label>
          <p class="mt-1 text-[11px] text-slate-400">Cuadrado · ideal 500×500 px · PNG con fondo transparente.</p>
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 mb-1">Foto de portada (horizontal)</div>
          ${MP.portada_url ? `<img src="${esc(MP.portada_url)}" class="h-20 w-full rounded-xl object-cover ring-1 ring-slate-200 mb-2">` : '<div class="h-20 w-full rounded-xl bg-slate-100 grid place-items-center text-slate-400 text-xs mb-2">sin portada</div>'}
          <label class="inline-block cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">Subir portada
            <input type="file" accept="image/*" class="hidden" onchange="mpImagen(this, 'portada_url', 1600)"></label>
          <p class="mt-1 text-[11px] text-slate-400">Horizontal · ideal 1600×700 px. En celular se recorta por los lados: centra lo importante y evita flyers con texto en los bordes.</p>
        </div>
      </div>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-1">Galería (3 o 4 fotos del club)</h3>
      <p class="text-xs text-slate-400 mb-3">La primera foto sale grande. Usa fotos horizontales de entrenamientos, equipos y celebraciones · ideal 800×600 px (4:3), sin texto encima.</p>
      <div class="flex flex-wrap gap-3">
        ${(MP.fotos || []).map((f, i) => `
          <div class="relative">
            <img src="${esc(f)}" class="h-24 w-32 rounded-lg object-cover ring-1 ring-slate-200">
            <button onclick="mpQuitarFoto(${i})" class="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-rose-600 text-white text-xs font-bold">✕</button>
          </div>`).join('')}
        <label class="h-24 w-32 cursor-pointer rounded-lg border-2 border-dashed border-slate-300 grid place-items-center text-slate-400 text-sm hover:border-indigo-400 hover:text-indigo-500">+ Agregar
          <input type="file" accept="image/*" multiple class="hidden" onchange="mpFotos(this)"></label>
      </div>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-1">Sedes en la página</h3>
      <p class="text-xs text-slate-400 mb-3">El link de Maps se copia de Google Maps → Compartir → Copiar vínculo. En la página sale como el botón "📍 ¿Cómo llegar?". La imagen de horarios se muestra completa, sin recorte: cualquier tamaño sirve si el texto es legible (ideal 900–1200 px de ancho).</p>
      ${MP_SEDES.map((s, i) => `
      <div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Nombre</label>
            <input value="${esc(s.nombre || '')}" oninput="mpSedeSet(${i},'nombre',this.value)" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Dirección</label>
            <input value="${esc(s.direccion || '')}" oninput="mpSedeSet(${i},'direccion',this.value)" placeholder="Av. ... 123, distrito" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Distrito (para el directorio de Liguify)</label>
            <input value="${esc(s.distrito || '')}" oninput="mpSedeSet(${i},'distrito',this.value)" placeholder="San Miguel" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Horarios</label>
            <input value="${esc(s.horarios || '')}" oninput="mpSedeSet(${i},'horarios',this.value)" placeholder="Lun/Mié 4-6pm · Sáb 9-11am" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Link de Google Maps</label>
            <input value="${esc(s.maps_url || '')}" oninput="mpSedeSet(${i},'maps_url',this.value)" placeholder="https://maps.app.goo.gl/..." class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
        </div>
        <div class="mt-2 flex items-center gap-3">
          ${s.horarios_img ? `<img src="${esc(s.horarios_img)}" class="h-14 rounded-lg ring-1 ring-slate-200 object-cover cursor-pointer" onclick="window.open('${esc(s.horarios_img)}','_blank')" title="Ver imagen">` : ''}
          <label class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">🕐 ${s.horarios_img ? 'Cambiar' : 'Subir'} imagen de horarios
            <input type="file" accept="image/*" class="hidden" onchange="mpSedeImagen(this,${i})"></label>
          ${s.horarios_img ? `<button onclick="mpSedeQuitarImg(${i})" class="text-xs text-rose-600 hover:underline">Quitar imagen</button>` : ''}
          <button onclick="mpQuitarSede(${i})" class="ml-auto text-xs text-rose-600 hover:underline">Quitar sede</button>
        </div>
      </div>`).join('')}
      <button onclick="mpAgregarSede()" class="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">+ Agregar sede</button>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-1">Por qué elegirnos</h3>
      <p class="text-xs text-slate-400 mb-3">Tarjetas con foto de fondo, título y texto. La foto es opcional: sin foto, la tarjeta sale con los colores del club. Foto vertical · ideal 700×900 px, con lo importante al centro-arriba (el texto va abajo). Evita flyers con texto: se recortan en celular.</p>
      ${MP_BENEFS.map((b, i) => `
      <div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Título</label>
            <input value="${esc(b.titulo || '')}" oninput="mpBenefSet(${i},'titulo',this.value)" placeholder="ENTRENADORES CON EXPERIENCIA" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Texto</label>
            <input value="${esc(b.texto || '')}" oninput="mpBenefSet(${i},'texto',this.value)" placeholder="Todos nuestros profesores son..." class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
        </div>
        <div class="mt-2 flex items-center gap-3">
          ${b.img ? `<img src="${esc(b.img)}" class="h-14 w-20 rounded-lg ring-1 ring-slate-200 object-cover">` : ''}
          <label class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">🖼 ${b.img ? 'Cambiar' : 'Subir'} foto
            <input type="file" accept="image/*" class="hidden" onchange="mpBenefImagen(this,${i})"></label>
          ${b.img ? `<button onclick="mpBenefQuitarImg(${i})" class="text-xs text-rose-600 hover:underline">Quitar foto</button>` : ''}
          <button onclick="mpQuitarBenef(${i})" class="ml-auto text-xs text-rose-600 hover:underline">Quitar tarjeta</button>
        </div>
      </div>`).join('')}
      <button onclick="mpAgregarBenef()" class="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">+ Agregar tarjeta</button>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-1">Nuestros profesores</h3>
      <p class="text-xs text-slate-400 mb-3">Tarjetas con foto (vertical, tipo retrato · ideal 600×750 px, mismo encuadre para todos), nombre, cargo y una reseña corta. Sin foto, sale la inicial del nombre con los colores del club.</p>
      ${MP_PROFES.map((p, i) => `
      <div class="mb-3 rounded-lg ring-1 ring-slate-200 p-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Nombre</label>
            <input value="${esc(p.nombre || '')}" oninput="mpProfeSet(${i},'nombre',this.value)" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
          <div><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Cargo</label>
            <input value="${esc(p.cargo || '')}" oninput="mpProfeSet(${i},'cargo',this.value)" placeholder="Director deportivo / Profesor cat. 2012" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
        </div>
        <div class="mt-2"><label class="block text-[11px] font-medium text-slate-500 mb-0.5">Reseña (opcional)</label>
          <input value="${esc(p.texto || '')}" oninput="mpProfeSet(${i},'texto',this.value)" placeholder="Ex jugador profesional, 15 años formando menores" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"></div>
        <div class="mt-2 flex items-center gap-3">
          ${p.img ? `<img src="${esc(p.img)}" class="h-14 w-11 rounded-lg ring-1 ring-slate-200 object-cover">` : ''}
          <label class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">🖼 ${p.img ? 'Cambiar' : 'Subir'} foto
            <input type="file" accept="image/*" class="hidden" onchange="mpProfeImagen(this,${i})"></label>
          ${p.img ? `<button onclick="mpProfeQuitarImg(${i})" class="text-xs text-rose-600 hover:underline">Quitar foto</button>` : ''}
          <button onclick="mpQuitarProfe(${i})" class="ml-auto text-xs text-rose-600 hover:underline">Quitar profesor</button>
        </div>
      </div>`).join('')}
      <button onclick="mpAgregarProfe()" class="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50">+ Agregar profesor</button>
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-2">Contacto, redes y medición</h3>
      ${lab('WhatsApp (con 51, ej. 51999888777) — botón flotante de la página')}${inp('mp_wa', MP.whatsapp)}
      <div class="grid grid-cols-2 gap-x-4">
        <div>${lab('Instagram (URL)')}${inp('mp_ig', MP.instagram, 'https://instagram.com/...')}</div>
        <div>${lab('Facebook (URL)')}${inp('mp_fb', MP.facebook, 'https://facebook.com/...')}</div>
        <div>${lab('TikTok (URL)')}${inp('mp_tk', MP.tiktok)}</div>
        <div>${lab('YouTube (URL)')}${inp('mp_yt', MP.youtube)}</div>
      </div>
      ${lab('Píxel de Facebook/Meta (ID numérico) — mide visitas y preinscripciones de tus campañas')}${inp('mp_px', MP.fb_pixel, 'solo el número del píxel')}
    </div>

    <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 class="font-bold mb-1">Directorio de academias de Liguify</h3>
      <p class="text-xs text-slate-400 mb-3">Si tu página está publicada, aparece en <b>liguify.com/academias</b>, donde
        los padres buscan academia por distrito y deporte. El distrito se toma del campo Distrito de cada sede.</p>
      <label class="flex items-center gap-2 text-sm font-medium">
        <input id="mp_dir" type="checkbox" ${MP.en_directorio === false ? '' : 'checked'} class="h-4 w-4 accent-indigo-600">
        Aparecer en el directorio</label>
      <div class="mt-3 text-xs font-medium text-slate-500 mb-1.5">Deportes que enseña la academia</div>
      <div class="flex flex-wrap gap-x-5 gap-y-2">
        ${MP_DEPORTES_OPC.map((d, i) => `<label class="flex items-center gap-1.5 text-sm">
          <input id="mp_dep${i}" type="checkbox" ${(Array.isArray(MP.deportes) ? MP.deportes : []).includes(d) ? 'checked' : ''} class="h-4 w-4 accent-indigo-600"> ${d}</label>`).join('')}
      </div>
    </div>
  </div>`;
}
const MP_DEPORTES_OPC = ['Fútbol', 'Vóley', 'Básquet', 'Natación', 'Tenis', 'Atletismo', 'Artes marciales'];
window.crearMiPagina = async () => {
  const slug = (val('mp_slug_nuevo') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (slug.length < 3) { toast('Escribe una dirección de al menos 3 caracteres'); return; }
  const sedesIni = sedesActivas().map((s) => ({ nombre: s.nombre_sede, direccion: [s.direccion_linea1, s.ciudad].filter(Boolean).join(' '), distrito: '', horarios: '', maps_url: s.google_maps_url || '' }));
  const { data, error } = await AcademiasDB.sb.from('landings')
    .insert({ academia_id: AcademiasDB.academiaId, slug, estado: 'borrador',
      nombre: DB.academia.nombre_academia, sedes_pub: sedesIni }).select().limit(1);
  if (error) { toast(/duplicate|unique/i.test(error.message) ? 'Esa dirección ya está tomada, prueba otra' : 'No se pudo crear: ' + error.message); return; }
  MP = data[0]; MP_SEDES = MP.sedes_pub || [];
  toast('🌐 Página creada en borrador');
  renderMiPagina();
};
async function mpUpdate(cambios) {
  const { error } = await AcademiasDB.sb.from('landings').update(cambios).eq('id', MP.id);
  if (error) throw error;
  Object.assign(MP, cambios);
}
window.guardarMiPagina = async () => {
  try {
    await mpUpdate({
      nombre: val('mp_nombre') || MP.nombre, lema: val('mp_lema'), descripcion: val('mp_desc'),
      cta_texto: val('mp_cta').trim() || null,
      color_primario: val('mp_c1'), color_secundario: val('mp_c2'),
      whatsapp: val('mp_wa'), instagram: val('mp_ig'), facebook: val('mp_fb'),
      tiktok: val('mp_tk'), youtube: val('mp_yt'), fb_pixel: val('mp_px').replace(/\D/g, ''),
      beneficios: MP_BENEFS.map((b) => ({ titulo: (b.titulo || '').trim(), texto: (b.texto || '').trim(), img: b.img || '' }))
        .filter((b) => b.titulo || b.texto || b.img),
      profesores: MP_PROFES.map((p) => ({ nombre: (p.nombre || '').trim(), cargo: (p.cargo || '').trim(), texto: (p.texto || '').trim(), img: p.img || '' }))
        .filter((p) => p.nombre || p.cargo || p.img),
      sedes_pub: MP_SEDES.filter((s) => (s.nombre || '').trim()),
      deportes: MP_DEPORTES_OPC.filter((d, i) => { const c = el('mp_dep' + i); return c && c.checked; }),
      en_directorio: !!(el('mp_dir') && el('mp_dir').checked),
    });
    toast('💾 Página guardada' + (MP.estado === 'publicado' ? ' · los cambios ya están en vivo' : ''));
    renderMiPagina();
  } catch (e) { toast('No se pudo guardar: ' + (e.message || e)); }
};
window.mpPublicar = async (publicar) => {
  try {
    await mpUpdate({ estado: publicar ? 'publicado' : 'borrador' });
    toast(publicar ? '🚀 ¡Página publicada! Ya está en liguify.com/' + MP.slug : 'Página pasada a borrador');
    renderMiPagina();
  } catch (e) { toast('No se pudo cambiar el estado: ' + (e.message || e)); }
};
async function mpRedimensionar(dataUrl, maxW) {
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
  if (img.width <= maxW) return dataUrl;
  const c = document.createElement('canvas');
  c.width = maxW; c.height = Math.round(img.height * maxW / img.width);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
async function mpSubir(file, nombre, maxW) {
  const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
  const chica = await mpRedimensionar(dataUrl, maxW);
  return subirMediaPublica(chica, `${AcademiasDB.academiaId}/landing/${nombre}-${Date.now()}.jpg`);
}
window.mpImagen = async (inputEl, campo, maxW) => {
  const f = inputEl.files && inputEl.files[0]; if (!f) return;
  toast('Subiendo imagen…');
  try { await mpUpdate({ [campo]: await mpSubir(f, campo, maxW) }); toast('✓ Imagen actualizada'); renderMiPagina(); }
  catch (e) { toast('No se pudo subir: ' + (e.message || e)); }
};
window.mpFotos = async (inputEl) => {
  const files = Array.from(inputEl.files || []).slice(0, 8); if (!files.length) return;
  toast(`Subiendo ${files.length} foto(s)…`);
  try {
    const urls = [];
    for (const f of files) urls.push(await mpSubir(f, 'foto', 1600));
    await mpUpdate({ fotos: [...(MP.fotos || []), ...urls] });
    toast('✓ Fotos agregadas'); renderMiPagina();
  } catch (e) { toast('No se pudo subir: ' + (e.message || e)); }
};
window.mpQuitarFoto = async (i) => {
  const fotos = [...(MP.fotos || [])]; fotos.splice(i, 1);
  try { await mpUpdate({ fotos }); renderMiPagina(); } catch (e) { toast('No se pudo quitar: ' + (e.message || e)); }
};
window.mpSedeSet = (i, campo, valor) => { if (MP_SEDES[i]) MP_SEDES[i][campo] = valor; };
window.mpSedeImagen = async (inputEl, i) => {
  const f = inputEl.files && inputEl.files[0]; if (!f || !MP_SEDES[i]) return;
  toast('Subiendo imagen de horarios…');
  try {
    MP_SEDES[i].horarios_img = await mpSubir(f, `horarios-sede${i}`, 1200);
    await mpUpdate({ sedes_pub: MP_SEDES });
    toast('✓ Imagen de horarios actualizada'); renderMiPagina();
  } catch (e) { toast('No se pudo subir: ' + (e.message || e)); }
};
window.mpSedeQuitarImg = async (i) => {
  if (!MP_SEDES[i]) return;
  delete MP_SEDES[i].horarios_img;
  try { await mpUpdate({ sedes_pub: MP_SEDES }); renderMiPagina(); }
  catch (e) { toast('No se pudo quitar: ' + (e.message || e)); }
};
window.mpBenefSet = (i, campo, valor) => { if (MP_BENEFS[i]) MP_BENEFS[i][campo] = valor; };
window.mpAgregarBenef = () => { MP_BENEFS.push({ titulo: '', texto: '', img: '' }); renderMiPagina(); };
window.mpQuitarBenef = (i) => { MP_BENEFS.splice(i, 1); renderMiPagina(); };
window.mpBenefImagen = async (inputEl, i) => {
  const f = inputEl.files && inputEl.files[0]; if (!f || !MP_BENEFS[i]) return;
  toast('Subiendo foto…');
  try {
    MP_BENEFS[i].img = await mpSubir(f, `benef${i}`, 1000);
    await mpUpdate({ beneficios: MP_BENEFS });
    toast('✓ Foto actualizada'); renderMiPagina();
  } catch (e) { toast('No se pudo subir: ' + (e.message || e)); }
};
window.mpBenefQuitarImg = async (i) => {
  if (!MP_BENEFS[i]) return;
  MP_BENEFS[i].img = '';
  try { await mpUpdate({ beneficios: MP_BENEFS }); renderMiPagina(); }
  catch (e) { toast('No se pudo quitar: ' + (e.message || e)); }
};
window.mpProfeSet = (i, campo, valor) => { if (MP_PROFES[i]) MP_PROFES[i][campo] = valor; };
window.mpAgregarProfe = () => { MP_PROFES.push({ nombre: '', cargo: '', texto: '', img: '' }); renderMiPagina(); };
window.mpQuitarProfe = (i) => { MP_PROFES.splice(i, 1); renderMiPagina(); };
window.mpProfeImagen = async (inputEl, i) => {
  const f = inputEl.files && inputEl.files[0]; if (!f || !MP_PROFES[i]) return;
  toast('Subiendo foto…');
  try {
    MP_PROFES[i].img = await mpSubir(f, `profe${i}`, 800);
    await mpUpdate({ profesores: MP_PROFES });
    toast('✓ Foto actualizada'); renderMiPagina();
  } catch (e) { toast('No se pudo subir: ' + (e.message || e)); }
};
window.mpProfeQuitarImg = async (i) => {
  if (!MP_PROFES[i]) return;
  MP_PROFES[i].img = '';
  try { await mpUpdate({ profesores: MP_PROFES }); renderMiPagina(); }
  catch (e) { toast('No se pudo quitar: ' + (e.message || e)); }
};
window.mpAgregarSede = () => { MP_SEDES.push({ nombre: '', direccion: '', distrito: '', horarios: '', maps_url: '' }); renderMiPagina(); };
window.mpQuitarSede = (i) => { MP_SEDES.splice(i, 1); renderMiPagina(); };

// Los correos pegados desde WhatsApp/Excel suelen traer espacios o caracteres
// invisibles (U+00A0, U+200B…): el navegador los rechaza con un aviso confuso
// aunque el email sea válido. Se limpian al escribir/pegar en todo campo email.
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && t.type === 'email' && /[\s​-‍]/.test(t.value)) {
    t.value = t.value.replace(/[\s​-‍]/g, '');
  }
});

(async function init() {
  const A = window.AcademiasDB;
  if (!A || !A.on) { bootApp(); return; }               // modo demo (?demo=1 o sin config)
  await _consumeSSO(A);
  const session = await A.auth.getSession();
  if (!session) { showAuthScreen('login'); return; }
  await entrarConectado();
})();
