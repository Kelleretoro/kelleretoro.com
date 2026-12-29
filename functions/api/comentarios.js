export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") || "";
  if (!slug) return new Response("[]", { headers: { "content-type": "application/json" } });
  const { results } = await env.VISTAS_DB.prepare(
    "SELECT id, nombre, texto, fecha FROM comentarios WHERE slug = ? AND aprobado = 1 ORDER BY id DESC LIMIT 200"
  ).bind(slug).all();
  return new Response(JSON.stringify(results || []), { headers: { "content-type": "application/json" } });
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const slug = String(body.slug || "").slice(0, 200);
    const nombre = String(body.nombre || "").trim().slice(0, 80);
    const texto = String(body.texto || "").trim().slice(0, 2000);
    if (!slug || !nombre || !texto) {
      return new Response(JSON.stringify({ ok: false, error: "Faltan datos" }), { status: 400, headers: { "content-type": "application/json" } });
    }
    await env.VISTAS_DB.prepare(
      "INSERT INTO comentarios (slug, nombre, texto, fecha, aprobado) VALUES (?, ?, ?, ?, 1)"
    ).bind(slug, nombre, texto, new Date().toISOString()).run();
    return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: { "content-type": "application/json" } });
  }
}
