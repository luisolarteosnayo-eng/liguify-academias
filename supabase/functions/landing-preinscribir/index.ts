// ============================================================================
// 🌐 landing-preinscribir · Supabase Edge Function (Deno) — Liguify Academias
// Recibe la preinscripción del formulario PÚBLICO de liguify.com/{slug} y la
// guarda en academias.preinscripciones con service role (el público no tiene
// escritura directa en la BD).
//
// DESPLIEGUE: Edge Functions → Deploy new function → nombre: landing-preinscribir
// ⚠ IMPORTANTE: DESACTIVAR "Verify JWT" en la configuración de la función
// (el formulario es público: los padres no tienen sesión).
//
// Anti-spam (en capas):
// · Honeypot "web": si llega lleno, es un bot y se descarta en silencio.
// · Validación de formato de todos los campos.
// · Dedupe por DNI+niño en 24h.
// · Límite por IP: máximo 5 preinscripciones por hora desde la misma IP.
// · Cloudflare Turnstile (anti-robots): se ACTIVA al crear el secreto
//   TURNSTILE_SECRET en Supabase → Edge Functions → Secrets. Sin el secreto,
//   la función funciona igual con las demás capas.
// ============================================================================

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const db = async (method: string, path: string, body?: unknown) => {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
        method,
        headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, 'Content-Type': 'application/json',
          'Accept-Profile': 'academias', 'Content-Profile': 'academias', Prefer: 'return=representation' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const b = await r.json().catch(() => null);
      if (!r.ok) throw new Error((b && b.message) || `Error ${r.status}`);
      return b;
    };

    const p = await req.json().catch(() => ({}));
    // Honeypot: un humano nunca llena este campo (está oculto en el form)
    if (String(p.web || '').trim()) return json({ ok: true });

    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;

    // Turnstile (anti-robots): solo si el secreto está configurado
    const TS_SECRET = Deno.env.get('TURNSTILE_SECRET') || '';
    if (TS_SECRET) {
      const tok = String(p.cf_token || '');
      if (!tok) return json({ error: 'Completa la verificación anti-robots' }, 400);
      const vr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret: TS_SECRET, response: tok, ...(ip ? { remoteip: ip } : {}) }),
      });
      const vb = await vr.json().catch(() => ({ success: false }));
      if (!vb.success) return json({ error: 'La verificación anti-robots falló. Recarga la página e inténtalo de nuevo.' }, 400);
    }

    const limpia = (v: unknown, max = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
    const slug = limpia(p.slug, 50).toLowerCase();
    const nino = limpia(p.nino_nombre);
    const fnac = limpia(p.nino_fecha_nacimiento, 10);
    const sede = limpia(p.sede);
    const padre = limpia(p.padre_nombre);
    const dni = limpia(p.padre_dni, 12).replace(/\D/g, '');
    const tel = limpia(p.telefono, 20).replace(/[^\d+]/g, '');
    const email = limpia(p.email).toLowerCase();

    if (!slug) return json({ error: 'Falta la academia' }, 400);
    if (nino.length < 3) return json({ error: 'Escribe el nombre completo del niño(a)' }, 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fnac)) return json({ error: 'Selecciona la fecha de nacimiento' }, 400);
    if (padre.length < 3) return json({ error: 'Escribe el nombre del padre o apoderado' }, 400);
    if (!/^\d{8}$/.test(dni)) return json({ error: 'El DNI debe tener 8 dígitos' }, 400);
    if (tel.replace(/\D/g, '').length < 9) return json({ error: 'Escribe un celular válido (9 dígitos)' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Escribe un correo válido' }, 400);

    // El landing debe existir y estar publicado
    const [l] = await db('GET', `landings?slug=eq.${slug}&estado=eq.publicado&select=id,academia_id,nombre`);
    if (!l) return json({ error: 'La página de la academia no está disponible' }, 404);

    // Límite por IP: máximo 5 preinscripciones por hora desde la misma IP
    if (ip) {
      const hace1h = new Date(Date.now() - 3600 * 1000).toISOString();
      const porIp = await db('GET',
        `preinscripciones?ip=eq.${encodeURIComponent(ip)}&created_at=gte.${hace1h}&select=id&limit=5`);
      if (porIp.length >= 5) return json({ error: 'Demasiados envíos desde esta conexión. Inténtalo más tarde.' }, 429);
    }

    // Dedupe: la misma preinscripción (DNI + niño) en las últimas 24h no se duplica
    const hace24 = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const repetidas = await db('GET',
      `preinscripciones?landing_id=eq.${l.id}&padre_dni=eq.${dni}&nino_nombre=ilike.${encodeURIComponent(nino)}&created_at=gte.${hace24}&select=id&limit=1`);
    if (repetidas.length) return json({ ok: true, duplicado: true });

    await db('POST', 'preinscripciones', {
      landing_id: l.id, academia_id: l.academia_id, slug,
      nino_nombre: nino, nino_fecha_nacimiento: fnac, sede: sede || null,
      padre_nombre: padre, padre_dni: dni, telefono: tel, email, ip,
    });
    return json({ ok: true });
  } catch (err) {
    return json({ error: String((err as Error).message || err) }, 500);
  }
});
