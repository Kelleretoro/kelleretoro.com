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
  // Decap muestra err.message; sin ese campo el fallo queda en silencio
  // y solo se ve regresar a la pantalla de inicio de sesión.
  if (tipo === "error" && !carga.message) carga.message = carga.error || "No se pudo autorizar.";
  const mensaje = `authorization:github:${tipo}:` + JSON.stringify(carga);
  const textoVisible = tipo === "error" ? carga.message : "Autorizando…";
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">` +
    `<title>kellerEToro CMS</title></head><body>` +
    `<p>${textoVisible.replace(/[<>&"]/g, "")}</p><script>` +
    `const mensaje = ${JSON.stringify(mensaje).replace(/</g, "\\u003c")};` +
    `if (!window.opener) {` +
    `  document.querySelector("p").textContent = "Cierra esta ventana e inténtalo de nuevo desde el CMS.";` +
    `} else {` +
    `  function recibir(evento) {` +
    `    if (evento.origin !== window.location.origin) return;` +
    `    if (evento.source !== window.opener) return;` +
    `    if (evento.data !== "authorizing:github") return;` +
    `    window.opener.postMessage(mensaje, evento.origin);` +
    `    window.removeEventListener("message", recibir, false);` +
    `  }` +
    `  window.addEventListener("message", recibir, false);` +
    `  window.opener.postMessage("authorizing:github", window.location.origin);` +
    `}` +
    `</script></body></html>`;
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "set-cookie": "decap_oauth_state=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    },
  });
}

async function estadoValido(state, stateGuardado, clientSecret) {
  if (state && stateGuardado && state === stateGuardado) return true;
  // Respaldo sin cookie: estado firmado en /api/auth, vigente 10 minutos.
  const partes = String(state || "").split(".");
  if (partes.length !== 3) return false;
  const [nonce, expira, firmaTexto] = partes;
  if (!nonce || !/^\d+$/.test(expira) || Number(expira) < Date.now()) return false;
  try {
    const clave = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(clientSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const firma = Uint8Array.from(
      atob(firmaTexto.replace(/-/g, "+").replace(/_/g, "/")),
      (c) => c.charCodeAt(0),
    );
    return await crypto.subtle.verify(
      "HMAC", clave, firma, new TextEncoder().encode(`${nonce}.${expira}`),
    );
  } catch {
    return false;
  }
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const stateGuardado = leerCookie(request, "decap_oauth_state");
  // Un espacio o salto de línea al pegar las llaves en Cloudflare
  // no debe tumbar la autorización.
  const clientId = (env.GITHUB_CLIENT_ID || "").trim();
  const clientSecret = (env.GITHUB_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) {
    return paginaRespuesta("error", { message: "Falta configurar el acceso del CMS en Cloudflare Pages." });
  }
  if (!code || !(await estadoValido(state, stateGuardado, clientSecret))) {
    return paginaRespuesta("error", { message: "La autorización no se pudo verificar (estado). Inténtalo de nuevo." });
  }
  try {
    const respuesta = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: url.origin + "/api/callback",
      }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok || !datos.access_token) {
      // Solo el código de error de GitHub, nunca secretos ni el código temporal.
      const codigoError = String(datos.error || "sin_codigo").replace(/[^a-z_]/g, "");
      return paginaRespuesta("error", {
        message: `GitHub no completó la autorización (${codigoError}). Inténtalo de nuevo.`,
      });
    }
    const carga = { token: datos.access_token, provider: "github" };
    if (datos.refresh_token) carga.refresh_token = datos.refresh_token;
    if (datos.expires_in) carga.expires_in = datos.expires_in;
    return paginaRespuesta("success", carga);
  } catch {
    return paginaRespuesta("error", { message: "GitHub no completó la autorización. Inténtalo de nuevo." });
  }
}
