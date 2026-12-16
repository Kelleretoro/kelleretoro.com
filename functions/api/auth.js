// Puerta de entrada del CMS en Cloudflare Pages.
// Decap abre /api/auth; aquí se manda a GitHub con estado anti-CSRF.
// El estado va firmado con el secreto (que nunca sale de Cloudflare)
// para no depender de que el navegador guarde la cookie en la ventana
// emergente: Safari a veces la suelta y el regreso fallaba en silencio.
// GITHUB_CLIENT_ID vive como secreto/variable en Cloudflare, nunca aquí.
//
// La salida a GitHub va como página 200 con redirección por meta y JS,
// no como 302: en kelleretoro.com el Worker de consentimiento de la
// zona truena con el 302 de la función (Error 1101) y la puerta del CMS
// no abría en el dominio, aunque sí en la dirección de prueba.
async function firmarEstado(env) {
  const nonce = crypto.randomUUID();
  const expira = Date.now() + 600000;
  const carga = `${nonce}.${expira}`;
  const clave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode((env.GITHUB_CLIENT_SECRET || "").trim()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const firma = await crypto.subtle.sign("HMAC", clave, new TextEncoder().encode(carga));
  const firmaTexto = btoa(String.fromCharCode(...new Uint8Array(firma)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${carga}.${firmaTexto}`;
}

export async function onRequest({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response("Falta configurar GITHUB_CLIENT_ID en Cloudflare Pages.", { status: 503 });
  }
  const url = new URL(request.url);
  const state = env.GITHUB_CLIENT_SECRET ? await firmarEstado(env) : crypto.randomUUID();
  const destino = new URL("https://github.com/login/oauth/authorize");
  destino.searchParams.set("client_id", env.GITHUB_CLIENT_ID.trim());
  destino.searchParams.set("redirect_uri", url.origin + "/api/callback");
  destino.searchParams.set("scope", "repo,user");
  destino.searchParams.set("state", state);
  const destinoTexto = destino.toString();
  const destinoHtml = destinoTexto.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const pagina = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=${destinoHtml}">
<title>Autorizando…</title>
</head>
<body>
<p>Autorizando… <a href="${destinoHtml}">Continuar con GitHub</a></p>
<script>location.replace(${JSON.stringify(destinoTexto)});</script>
</body>
</html>`;
  return new Response(pagina, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "set-cookie": `decap_oauth_state=${state}; Path=/api; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      "cache-control": "no-store",
    },
  });
}
