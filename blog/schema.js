    mountedOpt2CurrentSlug = slug;
    contarVista(slug);
    inyectarSchemaPost(post);
    scroller.innerHTML = renderMountedPostHtml(post);
  /* Alineación de cada bloque de texto, desde el CMS */
  var MAPA_ALIN = {
    "alin_hero_titulo": ".hero h1",
    "alin_hero_tagline": ".hero .tagline",
    "alin_tubo": ".tubo-texto",
    "alin_sec_titulos": ".sec-head h2",
    "alin_sec_bajadas": ".sec-head p",
    "alin_about_titulos": ".about-panel h3",
    "alin_mision": ".about-grid .about-block:nth-of-type(1) .about-panel p",
    "alin_historia": ".about-grid .about-block:nth-of-type(2) .about-panel p",
    "alin_enfoque": ".about-grid .about-block:nth-of-type(3) .about-panel p",
    "alin_blog_titulo": ".mounted-featured-title",
    "alin_blog_sumario": ".index-excerpt",
    "alin_blog_cuerpo": ".mounted-scroll p",
    "alin_footer": ".site-footer p"
  };
  fetch("/content/site.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (s) {
      Object.keys(MAPA_ALIN).forEach(function (k) {
        var el = document.querySelector(MAPA_ALIN[k]);
        if (el && s[k]) el.style.textAlign = s[k];
      });
    })
    .catch(function () {});
