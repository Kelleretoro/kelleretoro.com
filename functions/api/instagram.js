// Instagram dentro del sitio: misma respuesta que la función actual.
// El token vive SOLO como secreto en Cloudflare Pages
// (INSTAGRAM_ACCESS_TOKEN); nunca en el código ni en el navegador.
// Redespliegue para que rijan las variables recién guardadas en Cloudflare.
export async function onRequest({ env }) {
  const headers = { "content-type": "application/json", "cache-control": "public, max-age=300" };
  const token = env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    return new Response(JSON.stringify({ configured: false, items: [] }), { headers });
  }
  const userId = env.INSTAGRAM_USER_ID;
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
}
