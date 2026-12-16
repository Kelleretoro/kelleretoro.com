// Contador de vistas en Cloudflare D1.
// GET  /api/views          -> { slug: total, ... }
// POST /api/views {slug}   -> suma una vista y devuelve totales
// La base real de Blogger se suma aquí; D1 guarda solo incrementos.
// Binding requerido en Pages: VISTAS_DB. Sin binding responde la base,
// sin inventar incrementos, para que la prueba no se caiga.
// Redespliegue 2026-12-16: activar el binding VISTAS_DB enlazado por Oscar.
const BASE = {
  "luna-rosa-ilumina-nuestros-cielos-con": 88,
  "millones-de-almas-reunidas-dia-de": 81,
  "hotel-california-todos-santos-mexico": 58,
  "shakira-estoy-aqui-experience-cdmx": 51,
  "telescopio-roman-adopta-un-pedacito-del": 47,
};

async function asegurarTabla(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS vistas_incrementos (slug TEXT PRIMARY KEY, incrementos INTEGER NOT NULL DEFAULT 0)"
  ).run();
}

export async function onRequest({ request, env }) {
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  const totales = { ...BASE };
  const db = env.VISTAS_DB;
  if (!db) return new Response(JSON.stringify(totales), { headers });
  try {
    await asegurarTabla(db);
    if (request.method === "POST") {
      let slug = "";
      try { slug = (await request.json()).slug || ""; } catch { slug = ""; }
      if (slug && /^[a-z0-9-]{1,120}$/.test(slug)) {
        await db.prepare(
          "INSERT INTO vistas_incrementos (slug, incrementos) VALUES (?1, 1) " +
          "ON CONFLICT(slug) DO UPDATE SET incrementos = incrementos + 1"
        ).bind(slug).run();
      }
    }
    const filas = await db.prepare(
      "SELECT slug, incrementos FROM vistas_incrementos"
    ).all();
    for (const fila of filas.results || []) {
      totales[fila.slug] = (totales[fila.slug] || 0) + Number(fila.incrementos || 0);
    }
  } catch {
    // Si D1 aún no está lista, la página conserva la base real.
  }
  return new Response(JSON.stringify(totales), { headers });
}
