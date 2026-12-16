// Regreso de GitHub al CMS: cambia el código temporal por el token
// en el servidor y lo entrega solo a la ventana del CMS, mismo origen.
// GITHUB_CLIENT_SECRET vive solo como secreto en Cloudflare Pages.
function leerCookie(request, nombre) {
  const cookies = request.headers.get("cookie") || "";
  for (const parte of cookies.split(";")) {
    const [clave, ...resto] = parte.trim().split("=");
    if (clave === nombre) return resto.join("=");
  }
  return "";
}

function paginaRespuesta(tipo, carga) {
  const mensaje = `authorization:github:${tipo}:` + JSON.stringify(carga);
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">` +
    `<title>kellerEToro CMS</title></head><body><script>` +
    `const mensaje = ${JSON.stringify(mensaje).replace(/</g, "\\u003c")};` +
    `function recibir(evento) {` +
    `  if (evento.origin !== window.location.origin) return;` +
    `  window.opener.postMessage(mensaje, evento.origin);` +
    `  window.removeEventListener("message", recibir, false);` +
    `}` +
    `window.addEventListener("message", recibir, false);` +
    `window.opener.postMessage("authorizing:github", window.location.origin);` +
    `</script></body></html>`;
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "set-cookie": "decap_oauth_state=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    },
  });
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const stateGuardado = leerCookie(request, "decap_oauth_state");
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return paginaRespuesta("error", { error: "Falta configurar el acceso del CMS en Cloudflare Pages." });
  }
  if (!code || !state || !stateGuardado || state !== stateGuardado) {
    return paginaRespuesta("error", { error: "La autorización no se pudo verificar. Inténtalo de nuevo." });
  }
  try {
    const respuesta = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: url.origin + "/api/callback",
      }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok || !datos.access_token) throw new Error("oauth");
    return paginaRespuesta("success", { token: datos.access_token, provider: "github" });
  } catch {
    return paginaRespuesta("error", { error: "GitHub no completó la autorización. Inténtalo de nuevo." });
  }
}
