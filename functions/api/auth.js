// Puerta de entrada del CMS en Cloudflare Pages.
// Decap abre /api/auth; aquí se manda a GitHub con estado anti-CSRF.
// GITHUB_CLIENT_ID vive como secreto/variable en Cloudflare, nunca aquí.
// Redespliegue tras pegar las llaves del CMS en Cloudflare (sin efecto).
export async function onRequest({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response("Falta configurar GITHUB_CLIENT_ID en Cloudflare Pages.", { status: 503 });
  }
  const url = new URL(request.url);
  const state = crypto.randomUUID();
  const destino = new URL("https://github.com/login/oauth/authorize");
  destino.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  destino.searchParams.set("redirect_uri", url.origin + "/api/callback");
  destino.searchParams.set("scope", "repo,user");
  destino.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      location: destino.toString(),
      "set-cookie": `decap_oauth_state=${state}; Path=/api; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      "cache-control": "no-store",
    },
  });
}
