// Instagram dentro del sitio (Oscar, 2026-12-15): fotos recientes de
// @kelleretoro sin salir de kelleretoro.com.
// El token vive SOLO como variable de entorno en Netlify
// (INSTAGRAM_ACCESS_TOKEN); nunca en el código ni en el navegador.
// Opcional: INSTAGRAM_USER_ID si el token es de inicio de sesión con
// Facebook (Graph API); sin él se usa Instagram Login (graph.instagram.com).
// INSTAGRAM_USER_ID guardado en Netlify el 2026-12-15; este despliegue
// aplica las variables nuevas.
// Sin token responde {configured:false} y la sección muestra su estado
// preparado, sin datos inventados.
export default async () => {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const headers = { "content-type": "application/json", "cache-control": "public, max-age=300" };
  if (!token) {
    return new Response(JSON.stringify({ configured: false, items: [] }), { headers });
  }
  const userId = process.env.INSTAGRAM_USER_ID;
  const base = userId
    ? `https://graph.facebook.com/v21.0/${encodeURIComponent(userId)}/media`
    : "https://graph.instagram.com/me/media";
  const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
  try {
    const r = await fetch(`${base}?fields=${fields}&limit=6&access_token=${encodeURIComponent(token)}`);
    if (!r.ok) throw new Error("instagram");
    const d = await r.json();
    const items = (d.data || [])
      .filter((it) => it.media_url || it.thumbnail_url)
      .map((it) => ({
        caption: it.caption || "",
        media_type: it.media_type || "",
        media_url: it.media_url || "",
        thumbnail_url: it.thumbnail_url || "",
        permalink: it.permalink || "",
        timestamp: it.timestamp || "",
      }));
    return new Response(JSON.stringify({ configured: true, items }), { headers });
  } catch {
    return new Response(JSON.stringify({ configured: false, items: [] }), { headers });
  }
};
