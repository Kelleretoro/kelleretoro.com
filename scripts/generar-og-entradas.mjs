// Genera, en cada despliegue, una página estática por entrada del blog
// (blog/<slug>.html) idéntica a blog/index.html pero con el
// Open Graph / Twitter Card reales de esa entrada: título, resumen y
// portada. Así, al compartir una entrada en redes, se ve la entrada
// compartida y no el título genérico del blog. Las entradas nuevas
// del CMS quedan cubiertas solas en el siguiente despliegue, porque
// esto lee content/blog.json. No toca diseño, textos ni enlaces.
npm install image-size     ← esto fuera
import { imageSize } from 'image-size';

async function imgTag(src, alt, { hero = false } = {}) {
  let dims = '';
  try {
    const res = await fetch(src);
    const buf = Buffer.from(await res.arrayBuffer());
    const { width, height } = imageSize(buf);
    if (width && height) dims = ` width="${width}" height="${height}"`;
  } catch {
    // si falla la lectura, se emite sin dimensiones y no se rompe el build
  }

  const attrs = hero
    ? ' fetchpriority="high" decoding="async"'
    : ' loading="lazy" decoding="async"';

  return `<img src="${src}" alt="${alt || ''}"${dims}${attrs}>`;
}
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const plantilla = readFileSync(join(raiz, "blog", "index.html"), "utf8");
const datos = JSON.parse(readFileSync(join(raiz, "content", "blog.json"), "utf8"));
const entradas = Array.isArray(datos.entradas) ? datos.entradas : [];

const SITIO = "https://kelleretoro.com";
const IMAGEN_GENERICA = SITIO + "/foto-principal-angel.jpg";

function esc(valor) {
  return String(valor == null ? "" : valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textoLimpio(valor, maximo) {
  const limpio = String(valor == null ? "" : valor).replace(/\s+/g, " ").trim();
  if (limpio.length <= maximo) return limpio;
  return limpio.slice(0, maximo - 1).replace(/\s+\S*$/, "") + "…";
}

function urlAbsoluta(valor) {
  const v = String(valor == null ? "" : valor).trim();
  if (!v) return IMAGEN_GENERICA;
  if (/^https?:\/\//i.test(v)) return v;
  return SITIO + (v.startsWith("/") ? v : "/" + v);
}

// Reemplaza el content de una etiqueta meta ya presente en la plantilla.
function ponerMeta(html, atributo, nombre, valor) {
  const patron = new RegExp(
    "(<meta\\s+" + atributo + '="' + nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"\\s+content=")[^"]*(")',
    "i"
  );
  if (!patron.test(html)) {
    throw new Error("Falta la etiqueta meta " + nombre + " en blog/index.html");
  }
  return html.replace(patron, "$1" + esc(valor) + "$2");
}

let generadas = 0;
for (const entrada of entradas) {
  const slug = String(entrada.slug || "").trim();
  // Solo direcciones seguras para carpeta; una entrada con slug raro
  // se salta con aviso y no tumba el despliegue.
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    console.warn("OG: se salta entrada con slug no válido:", JSON.stringify(slug));
    continue;
  }
  const titulo = textoLimpio(entrada.titulo, 200) || "Kellǝr's Shots";
  const descripcion =
    textoLimpio(entrada.sumario || entrada.sumario_interior, 300) ||
    "Kellǝr's Shots, el blog de •K e l £ ǝ r•. Capturando México ▲ | Tiempo, escenarios ǝ instantes";
  const imagen = urlAbsoluta(entrada.portada);
  const url = SITIO + "/blog/" + slug;

  let html = plantilla;
  html = html.replace(/<title>[^<]*<\/title>/i, "<title>" + esc(titulo) + " | Kellǝr's Shots</title>");
  html = ponerMeta(html, "name", "description", descripcion);
  html = ponerMeta(html, "property", "og:type", "article");
  html = ponerMeta(html, "property", "og:title", titulo);
  html = ponerMeta(html, "property", "og:description", descripcion);
  html = ponerMeta(html, "property", "og:image", imagen);
  html = ponerMeta(html, "property", "og:image:alt", textoLimpio(entrada.portada_alt, 300) || titulo);
  html = ponerMeta(html, "property", "og:url", url);
  html = ponerMeta(html, "name", "twitter:title", titulo);
  html = ponerMeta(html, "name", "twitter:description", descripcion);
  html = ponerMeta(html, "name", "twitter:image", imagen);

  const extras = ['<link rel="canonical" href="' + esc(url) + '" />'];
  const fecha = String(entrada.fecha || "").slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    extras.push('<meta property="article:published_time" content="' + fecha + '" />');
  }
  if (entrada.autor) {
    extras.push('<meta property="article:author" content="' + esc(textoLimpio(entrada.autor, 100)) + '" />');
  }
  for (const etiqueta of Array.isArray(entrada.etiquetas) ? entrada.etiquetas : []) {
    if (etiqueta) extras.push('<meta property="article:tag" content="' + esc(textoLimpio(etiqueta, 100)) + '" />');
  }
  html = html.replace("</head>", extras.join("\n") + "\n</head>");

  // Archivo plano, no carpeta: con blog/<slug>/index.html Netlify
  // responde 301 a la dirección con diagonal final y el Worker de
  // Cloudflare (Zaraz) truena con Error 1101 en la dirección sin
  // diagonal, que es la que se comparte en redes.
  writeFileSync(join(raiz, "blog", slug + ".html"), html);
  generadas++;
}
console.log("OG por entrada: " + generadas + " páginas generadas en blog/<slug>.html");
