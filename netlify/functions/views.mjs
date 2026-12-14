// Contador de vistas 100% gratuito dentro del sitio (Netlify Blobs).
// GET  /.netlify/functions/views           -> { slug: total, ... }
// POST /.netlify/functions/views {slug}    -> suma una vista y devuelve totales
// La base real de Blogger vive en content/blog.json (vistas_base) y el
// cliente la suma a estos incrementos; aquí solo se guardan incrementos.
import { getStore } from "@netlify/blobs";

const BASE = {
  "luna-rosa-ilumina-nuestros-cielos-con": 88,
  "millones-de-almas-reunidas-dia-de": 81,
  "hotel-california-todos-santos-mexico": 58,
  "shakira-estoy-aqui-experience-cdmx": 51,
  "telescopio-roman-adopta-un-pedacito-del": 47,
};

export default async (req) => {
  const store = getStore("vistas-blog");
  let inc = {};
  try { inc = (await store.get("incrementos", { type: "json" })) || {}; } catch { inc = {}; }
  if (req.method === "POST") {
    let slug = "";
    try { slug = (await req.json()).slug || ""; } catch { slug = ""; }
    if (slug && /^[a-z0-9-]{1,120}$/.test(slug)) {
      inc[slug] = (inc[slug] || 0) + 1;
      await store.setJSON("incrementos", inc);
    }
  }
  const totales = { ...BASE };
  for (const [k, v] of Object.entries(inc)) totales[k] = (totales[k] || 0) + v;
  return new Response(JSON.stringify(totales), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};
