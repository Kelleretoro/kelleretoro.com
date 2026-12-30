/* Portado del modelo aprobado de Kellǝr's Shots (JS íntegro) conectado a content/blog.json (CMS Decap), content/site.json (tubo) y contador de vistas. URLs /blog/<slug>. */
(function(){
"use strict";
  var POSTS = [];
var TUBO_TEXTO = "";
var VISTAS = {};
var app = document.getElementById("app");
var IS_BLOG_PAGE = !!app;
var NICHE_EL = document.querySelector("[data-ks-niche]");

  /* Etiquetas de una entrada: cada entrada lleva su lista en
     post.tags, que puede tener una, dos, tres o más etiquetas
     (por ejemplo ["Las de archivo", "Exposiciones"]). Todos los
     lugares que muestran o filtran etiquetas recorren esta lista,
     así una entrada con varias etiquetas las muestra todas y
     aparece en el índice al filtrar por cualquiera de ellas. */
  function postTags(post) {
    return post.tags || [];
  }

  /* Óvalo de etiqueta: el mismo botón de siempre (clase chip y
     data-tag), que al tocarlo filtra el índice por esa etiqueta. */
  function tagChipButton(tag) {
    return '<button type="button" class="chip" data-tag="' + esc(tag) + '" aria-label="Ver solo las entradas con la etiqueta ' + esc(tag) + '">' + esc(tag) + '</button>';
  }

  /* Portada ligera para filas y populares del nicho: misma foto,
     versión w800 de Blogger (se ve a ~300 px); la principal conserva
     su s1600. Solo cambia el peso, no el diseño ni el contenido. */
  function coverLigera(url) {
    return String(url || "").replace("/s1600/", "/w800/");
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* Calibración de los titulares (misma técnica que la cabeza de la
     principal Roman): las frases indicadas quedan unidas con espacios
     duros para que nunca se partan entre renglones. En todas las vistas
     (interior, tarjeta del índice y «Entradas más populares»): Día de
     Muertos («Millones de almas» junto), Luna Rosa («nuestros cielos»,
     «con su» y «su belleza única 🌕✨» juntos; en el interior, solo «única 🌕✨» junto, para que el corte pueda caer después de «belleza»), Hotel California
     («Todos Santos, México» junto en el índice y en Populares; en el interior, los bloques «Hotel California,» y «Todos Santos, México», calibrados para el 21 px de móvil hasta 410 px) y Roman («Telescopio Roman:»,
     «tu nombre», «en un pixel» y «del cosmos» juntos).
     Solo con heads=true (tarjeta del índice y cabeza de la entrada) se
     aplica además el corte de Shakira («Experience, CDMX» junto, con
     corte posible entre «Aquí» y «Experience»).
     El texto de los títulos no cambia. */
  function calibratedTitle(post, heads, interior) {
    var t = esc(post.title);
    if (post.slug === "millones-de-almas-reunidas-dia-de") {
      t = t.replace("Millones de almas", "Millones de almas").replace("Día de Muertos", "Día de Muertos").replace("México 2025", "México 2025");
    } else if (post.slug === "luna-rosa-ilumina-nuestros-cielos-con") {
      t = t.replace("nuestros cielos", "nuestros cielos").replace("con su", "con su");
      if (interior) {
        t = t.replace("única 🌕✨", "única 🌕 ✨");
      } else {
        t = t.replace("su belleza única 🌕✨", "su belleza única 🌕 ✨");
      }
    } else if (post.slug === "shakira-estoy-aqui-experience-cdmx") {
      if (heads) {
        t = t.replace("Estoy Aquí", "Estoy Aquí").replace("Experience, CDMX", "Experience, CDMX");
      } else {
        t = t.replace("Estoy Aquí Experience", "Estoy Aquí Experience");
      }
    } else if (post.slug === "telescopio-roman-adopta-un-pedacito-del") {
      t = t.replace("Telescopio Roman:", "Telescopio Roman:").replace("tu nombre", "tu nombre").replace("en un", "en un").replace("un pixel", "un pixel").replace("del cosmos", "del cosmos");
    } else if (post.slug === "hotel-california-todos-santos-mexico") {
      t = t.replace("Santos, México", "Santos, México");
      if (interior) {
        t = t.replace("Hotel California,", "Hotel California,").replace("Todos Santos", "Todos Santos");
      } else {
        t = t.replace("Todos Santos", "Todos Santos");
      }
    }
    return t;
  }

  /* Calibración de los títulos debajo de los botones «← Entrada
     anterior» y «Entrada más reciente →», al término de cada
     entrada, en el blog solo y dentro del nicho: la misma
     técnica de las demás cabezas (frases unidas con espacios
     duros, más text-wrap: balance en .post-nav-title), con los
     bloques ajustados al ancho del botón (media fila), para
     que ningún renglón termine en preposición, artículo o
     pronombre, no quede una palabra sola en el último renglón
     y los renglones queden parejos en móvil y escritorio.
     Día de Muertos («de almas», «de Muertos,» y «México 2025»
     juntos), Luna Rosa («nuestros cielos», «con su belleza» y
     «única 🌕✨» juntos), Shakira («Estoy Aquí» junto),
     Roman («tu nombre», «en un pixel» y «del cosmos» juntos)
     y Hotel California («Santos, México» junto). El texto de
     los títulos no cambia. */
  function calibratedNavTitle(post) {
    var t = esc(post.title);
    if (post.slug === "millones-de-almas-reunidas-dia-de") {
      t = t.replace("de almas", "de\u00a0almas").replace("de Muertos,", "de\u00a0Muertos,").replace("México 2025", "México\u00a02025");
    } else if (post.slug === "luna-rosa-ilumina-nuestros-cielos-con") {
      t = t.replace("nuestros cielos", "nuestros\u00a0cielos").replace("con su belleza", "con\u00a0su\u00a0belleza").replace("única 🌕✨", "única\u00a0🌕✨");
    } else if (post.slug === "shakira-estoy-aqui-experience-cdmx") {
      t = t.replace("Estoy Aquí", "Estoy\u00a0Aquí");
    } else if (post.slug === "telescopio-roman-adopta-un-pedacito-del") {
      t = t.replace("tu nombre", "tu\u00a0nombre").replace("en un pixel", "en\u00a0un\u00a0pixel").replace("del cosmos", "del\u00a0cosmos");
    } else if (post.slug === "hotel-california-todos-santos-mexico") {
      t = t.replace("Santos, México", "Santos,\u00a0México");
    }
    return t;
  }

  function renderRich(segs) {
    return segs.map(function (s) {
      if (s.a) return '<a class="hl-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.a) + "</a>";
      if (s.b) return '<span class="hl">' + esc(s.b) + "</span>";
      if (s.enlace) return '<a class="hl-link" href="' + esc(s.enlace) + '" target="_blank" rel="noopener noreferrer">' + esc(s.texto) + "</a>";
      if (s.negrita) return '<span class="hl">' + esc(s.texto) + "</span>";
      return esc(s.t || s.texto || "");
    }).join("");
  }

  function renderBlocks(post) {
    return post.blocks.map(function (b) {
      if (b.rich) return "<p>" + renderRich(b.rich) + "</p>";
      if (b.p) return "<p>" + esc(b.p) + "</p>";
      if (b.link) return '<p>' + esc(b.link.text) + ' <a href="' + esc(b.link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(b.link.url) + "</a></p>";
      var fig = '<figure><img src="' + esc(b.img) + '" alt="' + esc(b.alt) + '" loading="lazy" decoding="async" />';
      if (b.captionRich) fig += "<figcaption>" + renderRich(b.captionRich) + "</figcaption>";
      else if (b.caption) fig += "<figcaption>" + esc(b.caption) + "</figcaption>";
      fig += "</figure>";
      return fig;
    }).join("");
  }

  function shareMenu(post, up) {
    var t = esc(post.title);
    return (
      '<div class="share-menu' + (up ? " share-menu--up" : "") + '" hidden role="menu" aria-label="Compartir esta entrada">' +
        '<button type="button" class="share-item" data-share="copy" data-slug="' + post.slug + '" data-title="' + t + '">Obtener vínculo</button>' +
        '<button type="button" class="share-item" data-share="facebook" data-slug="' + post.slug + '" data-title="' + t + '">Facebook</button>' +
        '<button type="button" class="share-item" data-share="x" data-slug="' + post.slug + '" data-title="' + t + '">X</button>' +
        '<button type="button" class="share-item" data-share="pinterest" data-slug="' + post.slug + '" data-title="' + t + '">Pinterest</button>' +
        '<button type="button" class="share-item" data-share="email" data-slug="' + post.slug + '" data-title="' + t + '">Correo electrónico</button>' +
      '</div>'
    );
  }

  /* Menú Compartir de la foto interior de Día de Muertos: cada opción
     lleva su logo y su nombre, en este orden: Obtener vínculo, Facebook,
     WhatsApp, X, Pinterest y Correo. */
  function dmShareItem(post, kind, label) {
    var t = esc(post.title);
    return '<button type="button" class="share-item" data-share="' + kind + '" data-slug="' + post.slug + '" data-title="' + t + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + SHARE_ICON_PATHS[kind] + '"/></svg><span>' + label + '</span></button>';
  }

  function dmShareMenu(post) {
    return (
      '<div class="share-menu share-menu--right" hidden role="menu" aria-label="Compartir esta entrada">' +
        dmShareItem(post, "copy", "Obtener vínculo") +
        dmShareItem(post, "facebook", "Facebook") +
        dmShareItem(post, "whatsapp", "WhatsApp") +
        dmShareItem(post, "x", "X") +
        dmShareItem(post, "pinterest", "Pinterest") +
        dmShareItem(post, "email", "Correo") +
      '</div>'
    );
  }

  function renderIndexSummary(post) {
    var cls = post.slug === "millones-de-almas-reunidas-dia-de" ? "index-excerpt dm-excerpt" : "index-excerpt";
    return '<p class="' + cls + '">' + esc(post.excerpt) + '</p>';
  }

  function renderIndexActions(post, up) {
    return (
      '<div class="post-actions">' +
        '<div class="actions-left">' +
          '<div class="share-wrap">' +
            '<button type="button" class="action-link" data-share-toggle aria-haspopup="true" aria-expanded="false">COMPARTIR</button>' +
            shareMenu(post, up) +
          '</div>' +
          '<a class="action-link" href="/blog/' + post.slug + '#comentarios" data-goto-comments="1">PUBLICAR COMENTARIO</a>' +
        '</div>' +
        '<a class="read-more" href="/blog/' + post.slug + '">LEER MÁS</a>' +
      '</div>'
    );
  }

  var SHARE_ICON_PATHS = {
    copy: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
    facebook: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
    x: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
    pinterest: "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z",
    email: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
    whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
  };

  function shareIconButton(post, kind, label) {
    return '<button type="button" class="share-icon-btn" data-share="' + kind + '" data-slug="' + post.slug + '" data-title="' + esc(post.title) + '" aria-label="' + label + '" title="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + SHARE_ICON_PATHS[kind] + '"/></svg></button>';
  }

  function featuredShareButtons(post) {
    /* En pantalla, de izquierda a derecha: obtener vínculo, Facebook, WhatsApp, X, Pinterest y correo electrónico;
       es decir, de derecha a izquierda: correo electrónico, Pinterest, X, WhatsApp, Facebook y obtener vínculo. */
    return (
      '<div class="featured-share" role="group" aria-label="Compartir esta entrada">' +
        shareIconButton(post, "copy", "Obtener vínculo") +
        shareIconButton(post, "facebook", "Compartir en Facebook") +
        shareIconButton(post, "whatsapp", "Compartir en WhatsApp") +
        shareIconButton(post, "x", "Compartir en X") +
        shareIconButton(post, "pinterest", "Compartir en Pinterest") +
        shareIconButton(post, "email", "Compartir por correo electrónico") +
      '</div>'
    );
  }

  function renderFeaturedActions(post) {
    return (
      '<div class="post-actions post-actions--featured">' +
        '<a class="read-more" href="/blog/' + post.slug + '">LEER MÁS</a>' +
      '</div>'
    );
  }

  /* ---------- Regla de la principal: automática por fecha ----------
     La entrada más reciente por fecha (dateISO) es la principal: sale
     como destacada en el índice con el formato de principal y su
     interior lleva el título turquesa de principal. Al entrar una
     entrada más nueva, la anterior pasa sola a no principal: tarjeta
     normal en el índice y, en su interior, el formato de las no
     principales (el de Día de Muertos), sin el título turquesa de
     principal. Nada se fija a mano por entrada. */
  function principalPost() {
    var best = null;
    for (var i = 0; i < POSTS.length; i++) {
      if (!best || POSTS[i].dateISO > best.dateISO) best = POSTS[i];
    }
    return best;
  }

  function renderFeatured(post) {
    /* La cabeza de la principal lleva la calibración de titulares de
       la entrada que sea principal (con espacios duros en las frases
       indicadas, para que ningún renglón termine en preposición o
       artículo ni quede un renglón con una sola palabra). */
    var headTitle = calibratedTitle(post, true);
    return (
      '<section class="featured-post" aria-label="Entrada destacada">' +
        '<header class="featured-head">' +
          '<h2 class="featured-title"><a href="/blog/' + post.slug + '">' + headTitle + '</a></h2>' +
          '<div class="featured-date"><time>' + esc(post.date) + '</time></div>' +
        '</header>' +
        '<div class="featured-photo">' +
          '<img class="featured-bg" src="' + post.cover + '" alt="' + esc(post.coverAlt) + '" width="1600" height="1067" fetchpriority="high" decoding="async" />' +
          '<div class="featured-shade" aria-hidden="true"></div>' +
          featuredShareButtons(post) +
          '<div class="featured-content">' +
            '<div class="featured-bottom">' +
              '<div class="fb-spacer" aria-hidden="true"></div>' +
              '<div class="featured-top">' +
                '<p class="byline">Por: <strong>' + esc(post.author || "•K e l £ ǝ r•") + '</strong></p>' +
                '<hr class="hero-rule" />' +
              '</div>' +
              '<div class="fb-side">' +
                '<a class="featured-comments" href="/blog/' + post.slug + '#comentarios" data-goto-comments="1">PUBLICAR COMENTARIO</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="featured-panel">' +
        '<div class="post-body">' + renderIndexSummary(post) + '</div>' +
        renderFeaturedActions(post) +
      '</div>'
    );
  }

  function renderPopular(excludeSlug, inNiche) {
     var sorted = POSTS.slice().sort(function (a, b) {
    return (VISTAS[b.slug] || 0) - (VISTAS[a.slug] || 0);
  });
    if (excludeSlug) sorted = sorted.filter(function (post) { return post.slug !== excludeSlug; });
    /* La versión más completa en los dos lados, a petición de
       Oscar: las populares van en tira como la opción 3 — foto,
       título y fecha por tarjeta — igual en el blog en general
       y dentro del nicho de la opción 2, en móvil y escritorio;
       en móvil se quedan como originalmente es la propuesta 3:
       de dos en dos, desglosadas hacia abajo, sin flechas. El
       orden es el real por vistas de Blogger y la entrada que
       se está leyendo no sale cuando aplica (excludeSlug), como
       siempre. Solo dentro del nicho (inNiche) cada tarjeta
       entera lleva data-mounted-open, el mismo tratamiento que
       las filas, para que al picar la foto, el título o la
       fecha la nota se abra dentro del nicho por el candado de
       siempre, sin salir; los enlaces se conservan intactos
       (href="#/entrada/…"), para Google, y «- Ir a Kellǝr's
       Shots» sigue hasta el final como única salida. Las
       populares del blog solo y del índice se llaman sin
       inNiche y quedan como siempre, sin el atributo. */
    var cards = sorted.map(function (post) {
      var openAttr = inNiche ? ' data-mounted-open="' + post.slug + '"' : '';
      return (
        '<article class="pop-card"' + openAttr + '>' +
          '<a class="pop-card-photo" href="/blog/' + post.slug + '"><img src="' + coverLigera(post.cover) + '" alt="' + esc(post.coverAlt) + '" loading="lazy" decoding="async" />' +
          '<h3 class="pop-card-title"><a href="/blog/' + post.slug + '">' + calibratedTitle(post) + '</a></h3>' +
          '<p class="pop-card-date"><time>' + esc(post.date) + '</time></p>' +
        '</article>'
      );
    }).join("");
    return (
      '<section class="popular popular--strip" aria-label="Entradas más populares"><h2>Entradas más populares</h2>' +
        '<div class="pop-strip">' + cards + '</div>' +
      '</section>'
    );
  }

  /* ---------- Vista previa de las presentaciones MONTADAS en el sitio ----------
     Dos marcos que imitan el nicho del sitio en vivo donde hoy va
     incrustado el blog (bajo «•Kel£ǝr• por México»), cada uno con una
     presentación distinta a la del blog solo:
     2) La principal (la más reciente, Roman) en grande ocupa
     todo el espacio visible del nicho y las demás entradas, en
     filas, se ven haciendo scroll dentro del nicho, sin
     paginación, con «VER MÁS · Ir a Kellǝr´s Shots» partido en
     dos: al picar «VER MÁS» esa leyenda se va, aparece
     «Entradas más populares» dentro del nicho e
     «Ir a Kellǝr´s Shots» sale del nicho al blog completo (el
     índice de arriba).
     3) En fila horizontal: las entradas en tira, no en lista vertical.
     Es solo una previa del modelo: la vista del blog no cambia. */
  function mountedFrame(inner) {
    return (
      '<div class="mounted-frame">' +
        '<div class="mounted-box">' + inner + '</div>' +
      '</div>'
    );
  }

  /* Solo opción 2 montada: la leyenda del nicho partida en dos
     renglones a la vista. «VER MÁS», al centro y en su propio
     renglón, es un botón (data-mounted-more): al picarlo, esa
     leyenda se va y aparece «Entradas más populares» dentro del
     nicho (la copia inNiche de renderPopular, sin la entrada que
     se está viendo, excludeSlug, y con cada popular abriendo su
     nota dentro del nicho por el candado de siempre). Debajo,
     cargada a la derecha y 2 px menor, «- Ir a Kellǝr´s Shots»
     en dos colores («- Ir a» en el claro grisáceo azulado de
     «Entradas con la etiqueta» y «Kellǝr´s Shots» en turquesa)
     conserva su enlace de siempre (href="#/"): es la salida del
     nicho al blog completo, y al aparecer las populares queda
     hasta el final, debajo de ellas, en la misma posición. Las
     populares nacen cerradas (hidden) y aparecen una sola vez:
     así termina el viaje por el nicho. La flecha de regreso al
     inicio del nicho ya no va en esta línea: va fija abajo a la
     derecha dentro del recuadro del nicho, fuera de su zona de
     scroll (renderMountedPreviews), para encontrarla siempre
     al bajar dentro de él, sin esperar al final del viaje.
     Dentro de una entrada abierta en el nicho (inInterior) esta
     misma salida va hasta el final, en la misma posición, pero
     sin su «VER MÁS» ni su panel de populares: ahí el tope
     «VER MÁS» ya va en general al término del interior,
     acabando los botones de entrada anterior y más reciente
     (buildPostViewHtml), y al picarlo aparecen las populares
     dentro del nicho, con «- Ir a Kellǝr´s Shots» hasta el
     final como única salida. En la lista del nicho la leyenda
     partida queda como estaba. */
  function renderMountedMoreHtml(excludeSlug, inInterior) {
    return (
      '<p class="mounted-more">' +
        (inInterior ? '' : '<button type="button" class="read-more mounted-more-btn" data-mounted-more="1" aria-expanded="false" aria-controls="mountedMorePanel" aria-label="VER MÁS: mostrar Entradas más populares sin salir del nicho">VER MÁS</button>') +
        '<a class="read-more mounted-more-go" href="/blog/"><span class="mounted-more-go-pre">- Ir a</span> <span class="mounted-more-go-name">Kellǝr´s Shots</span></a>' +
      '</p>' +
      (inInterior ? '' : '<div class="mounted-more-panel" id="mountedMorePanel" tabindex="-1" hidden>' + renderPopular(excludeSlug, true) + '</div>')
    );
  }

  function renderNicheHtml() {
    mountedOpt2ListHtml = null;
    mountedOpt2CurrentSlug = null;
    mountedOpt2TagFilter = null;
    var byDate = POSTS.slice().sort(function (a, b) {
      return a.dateISO < b.dateISO ? 1 : (a.dateISO > b.dateISO ? -1 : 0);
    });
    if (!byDate.length) return '';
    var featured = byDate[0];

    function mountedRow(post) {
      return (
        '<article class="mounted-row" data-mounted-open="' + post.slug + '">' +
          '<div class="mounted-row-main">' +
            '<h4 class="mounted-row-title"><a href="/blog/' + post.slug + '">' + calibratedTitle(post, true) + '</a></h4>' +
            '<p class="mounted-row-date"><time>' + esc(post.date) + '</time></p>' +
            '<p class="mounted-row-excerpt">' + esc(post.excerpt) + '</p>' +
          '</div>' +
          '<img class="mounted-row-photo" src="' + coverLigera(post.cover) + '" alt="' + esc(post.coverAlt) + '" loading="lazy" decoding="async" />' +
        '</article>'
      );
    }

    /* Opción 2: el espacio del nicho es la principal (Roman
       grande, ocupando todo el espacio visible del recuadro) y lo
       demás se ve haciendo scroll dentro del nicho: las demás
       entradas en filas y la línea partida «VER MÁS · Ir a
       Kellǝr´s Shots» quedan dentro de la misma zona de scroll,
       debajo de la principal. Sin paginación. La altura de la
       zona la ajusta fitMountedOpt2() al alto exacto de la
       principal. La flecha de regreso va fuera de la zona de
       scroll pero dentro del recuadro, fija abajo a la derecha
       de su envoltorio: así se encuentra siempre al bajar
       dentro del nicho —en su lista, en una entrada abierta o
       en la lista por etiqueta— y regresa al inicio del nicho.
       En la lista aparece en cuanto se baja, para no tapar su
       inicio; en una entrada abierta o en la lista por
       etiqueta se mantiene visible desde arriba de esa vista,
       porque el inicio del nicho es su lista. */
    var opt2 =
      '<div class="mounted-niche">' +
      '<div class="mounted-niche-head">' +
      '<div class="mounted-niche-tubo">' + (TUBO_TEXTO ? renderTuboSeparador() : '') + '</div>' +
      '<button type="button" class="blog-menu-btn mounted-menu-btn" id="mountedMenuBtn" aria-label="Abrir menú del blog en el nicho" aria-haspopup="true" aria-expanded="false" aria-controls="mountedDrawer">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' +
      '</button>' +
      '</div>' +
      '<div class="mounted-scroll-wrap">' +
      '<div class="mounted-scroll" id="mountedOpt2Scroll" tabindex="0" role="region" aria-label="Blog montado en el sitio: la principal ocupa el nicho y las demás entradas se ven haciendo scroll">' +
      '<article class="mounted-featured" data-mounted-open="' + featured.slug + '">' +
        '<div class="mounted-featured-photo">' +
          '<img src="' + featured.cover + '" alt="' + esc(featured.coverAlt) + '" width="1600" height="1067" fetchpriority="high" decoding="async" />' +
          '<h4 class="mounted-featured-title"><a href="/blog/' + featured.slug + '">' + calibratedTitle(featured, true) + '</a></h4>' +
        '</div>' +
        '<p class="mounted-featured-date"><time>' + esc(featured.date) + '</time></p>' +
        '<p class="mounted-excerpt">' + esc(featured.excerpt) + '</p>' +
        '<p class="mounted-featured-author">Por: <strong>•K e l £ ǝ r•</strong></p>' +
      '</article>' +
      byDate.slice(1).map(mountedRow).join("") +
      renderMountedMoreHtml(featured.slug) +
      '</div>' +
      '<button type="button" class="mounted-top-btn" data-mounted-top="1" hidden aria-label="Ir al inicio del nicho" title="Ir al inicio del nicho"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l7 7h-4v11h-6V10H5z"/></svg></button>' +
      '</div>' +
      '<div class="drawer-overlay mounted-drawer-overlay" id="mountedDrawerOverlay"></div>' +
      '<aside class="blog-drawer mounted-drawer" id="mountedDrawer" aria-label="Menú del blog en el nicho" aria-hidden="true">' +
        '<div class="drawer-top">' +
          '<button type="button" class="drawer-close" id="mountedDrawerClose" aria-label="Cerrar menú del blog en el nicho">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="4" y1="12" x2="20" y2="12"/><polyline points="13 5 20 12 13 19"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="drawer-logo">' +
          '<img src="/LETREROKELLER.png" alt="Letrero KELLER" width="1280" height="660" loading="lazy" decoding="async">' +
        '</div>' +
        '<section class="blog-drawer-section" aria-label="Etiquetas">' +
          '<button type="button" class="tags-toggle" id="mountedTagsToggle" aria-expanded="false" aria-controls="mountedTagsList">' +
            '<span>Etiquetas</span>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polyline points="6 9 12 15 18 9"/></svg>' +
          '</button>' +
          '<ul class="tags-list" id="mountedTagsList" hidden>' +
            '<li><button type="button" class="tag-btn" data-mounted-tag="Cascabelera" aria-pressed="false">Cascabelera</button></li>' +
            '<li><button type="button" class="tag-btn" data-mounted-tag="Exposiciones" aria-pressed="false">Exposiciones</button></li>' +
            '<li><button type="button" class="tag-btn" data-mounted-tag="Las de archivo" aria-pressed="false">Las de archivo</button></li>' +
          '</ul>' +
        '</section>' +
        '<section class="blog-drawer-section" aria-label="Conéctate con •K e l £ ǝ r•">' +
          '<h2 class="drawer-connect-title">Conéctate con •K e l £ ǝ r•</h2>' +
          '<ul>' +
            '<li><a class="connect-link" href="https://www.instagram.com/kelleretoro/" target="_blank" rel="noopener noreferrer">Instagram</a></li>' +
            '<li><a class="connect-link" href="https://www.facebook.com/kelleretoroph" target="_blank" rel="noopener noreferrer">Facebook</a></li>' +
            '<li><a class="connect-link" href="https://kelleretoro.com/" target="_blank" rel="noopener noreferrer">•K e l £ ǝ r• Site</a></li>' +
          '</ul>' +
        '</section>' +
      '</aside>' +
      '</div>';

    return opt2;
  }

  /* ---------- Opción 2 montada: el nicho mide lo que mide la principal ----------
     La zona de scroll de la opción 2 toma exactamente el alto de
     la principal (su foto completa más el sumario), para que el
     espacio visible del nicho sea la principal y lo demás se vea
     haciendo scroll dentro del recuadro. Se recalcula al pintar,
     cuando carga la foto de la principal, cuando cargan las
     fuentes y al cambiar el ancho de la ventana, así queda igual
     en móvil y en escritorio. La opción 3 y la vista del blog no
     pasan por aquí. */
  /* ---------- Solo opción 2 montada: abrir las entradas dentro del nicho ----------
     Al picar el título de una entrada dentro de la opción 2, su
     interior se pinta dentro del mismo recuadro de scroll, sin
     navegar a la vista del blog solo. De la línea partida, el
     único enlace que sigue saliendo del nicho es «Ir a
     Kellǝr´s Shots» (href="#/"), que no pasa por aquí; «LEER
     MÁS» hace aparecer «Entradas más populares» dentro del
     nicho. La opción 3 y
     la vista del blog no se tocan. El alto del nicho no cambia: sigue
     siendo el de la principal, y el interior se recorre con el
     scroll del propio nicho. «← Volver» regresa a la lista de
     la opción 2 dentro del mismo nicho. */
  var mountedOpt2ListHtml = null;
  var mountedOpt2CurrentSlug = null;
  /* Solo opción 2 montada: la etiqueta de la lista filtrada que se
     está viendo dentro del nicho, o null si no hay filtro. */
  var mountedOpt2TagFilter = null;

  /* Solo opción 2 montada: el interior que se abre dentro del nicho
     es el mismo del blog solo (buildPostViewHtml, con inNiche), sin
     una versión reducida propia, con su tope «VER MÁS» en general
     acabando los botones de entrada anterior y más reciente: al
     picarlo aparecen «Entradas más populares» dentro del nicho,
     con candado para no salir disparados. Debajo del interior van
     la vuelta a la lista del nicho y, hasta el final en la misma
     posición, «- Ir a Kellǝr´s Shots» como única salida. */
  function renderMountedPostHtml(post) {
    var index = 0;
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].slug === post.slug) { index = i; break; }
    }
    return (
      buildPostViewHtml(post, index, true) +
      '<button type="button" class="mounted-back-btn" data-mounted-back="1">← Volver</button>' +
      renderMountedMoreHtml(post.slug, true)
    );
  }

  /* Solo opción 2 montada: la lista filtrada por una etiqueta,
     dentro del mismo nicho. Al picar una etiqueta de la entrada
     abierta en el nicho, en vez de salir al índice filtrado del
     blog solo, el nicho muestra las entradas con esa etiqueta en
     el mismo formato de filas de su lista (cada fila abre su nota
     dentro del nicho, por el candado de siempre), con la nota de
     la etiqueta y «← Volver» (data-mounted-back, el mismo botón de
     vuelta de las entradas del nicho) que regresa a la lista del
     nicho. El blog solo, el índice y la opción 3 no se tocan. */
  function renderMountedTagListHtml(tag) {
    var filtered = POSTS.filter(function (post) { return postTags(post).indexOf(tag) !== -1; });
    var rows = filtered.map(function (post) {
      return (
        '<article class="mounted-row" data-mounted-open="' + post.slug + '">' +
          '<div class="mounted-row-main">' +
            '<h4 class="mounted-row-title"><a href="/blog/' + post.slug + '">' + calibratedTitle(post, true) + '</a></h4>' +
            '<p class="mounted-row-date"><time>' + esc(post.date) + '</time></p>' +
            '<p class="mounted-row-excerpt">' + esc(post.excerpt) + '</p>' +
          '</div>' +
          '<img class="mounted-row-photo" src="' + coverLigera(post.cover) + '" alt="' + esc(post.coverAlt) + '" loading="lazy" />' +
        '</article>'
      );
    }).join("");
    return (
      '<button type="button" class="mounted-back-btn" data-mounted-back="1">← Volver</button>' +
      '<p class="mounted-tag-note">Entradas con la etiqueta <strong>' + esc(tag) + '</strong></p>' +
      (rows || '<p class="mounted-tag-note">No hay entradas con esta etiqueta.</p>') +
      '<button type="button" class="mounted-back-btn" data-mounted-back="1">← Volver al índice del blog</button>'
    );
  }

  function showMountedTagList(tag) {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller || !tag) return;
    /* La lista del nicho solo se guarda cuando se está en ella:
       si hay una entrada abierta (o ya una lista filtrada), el
       HTML guardado ya es la lista y no se sobrescribe. */
    if (!mountedOpt2CurrentSlug && !mountedOpt2TagFilter) mountedOpt2ListHtml = scroller.innerHTML;
    mountedOpt2TagFilter = tag;
    mountedOpt2CurrentSlug = null;
    scroller.innerHTML = renderMountedTagListHtml(tag);
    scroller.scrollTop = 0;
    syncMountedTopBtn(scroller);
    var backBtn = scroller.querySelector("[data-mounted-back]");
    if (backBtn) backBtn.focus({ preventScroll: true });
  }

  /* Solo opción 2 montada: la etiqueta picada dentro del nicho,
     buscada recorriendo los ancestros a mano (sin closest()),
     igual que el resto del candado del nicho. */
  function mountedTagFrom(target, scroller) {
    var n = target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n !== scroller) {
      if (n.getAttribute && n.getAttribute("data-tag")) return n.getAttribute("data-tag");
      n = n.parentNode;
    }
    return null;
  }

  function openMountedPost(slug) {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller) return;
    var post = null;
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].slug === slug) { post = POSTS[i]; break; }
    }
    if (!post) return;
    if (!mountedOpt2CurrentSlug && !mountedOpt2TagFilter) mountedOpt2ListHtml = scroller.innerHTML;
    mountedOpt2TagFilter = null;
    mountedOpt2CurrentSlug = slug;
    contarVista(slug);
    scroller.innerHTML = renderMountedPostHtml(post);
    initComentarios(post.slug);
    scroller.scrollTop = 0;
    syncMountedTopBtn(scroller);
    if (STD_SUMMARY[post.slug]) fixDmSummarySpacing();
    if (typeof ensureExternalLinksNewTab === "function") ensureExternalLinksNewTab();
    var backBtn = scroller.querySelector("[data-mounted-back]");
    if (backBtn) backBtn.focus({ preventScroll: true });
  }
  function closeMountedPost() {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller || !mountedOpt2ListHtml) return;
    scroller.innerHTML = mountedOpt2ListHtml;
    mountedOpt2CurrentSlug = null;
    mountedOpt2TagFilter = null;
    scroller.scrollTop = 0;
    syncMountedTopBtn(scroller);
    fitMountedOpt2();
  }

  /* Solo opción 2 montada: candado DIRECTO en el nicho. El
     interceptor va pegado al propio elemento del nicho
     (#mountedOpt2Scroll), en fase de captura, no solo al
     documento: cualquier toque dentro del nicho que caiga sobre
     una fila completa (data-mounted-open: título, foto o
     sumario de la principal o de cualquier entrada en fila)
     abre esa nota dentro del nicho y nunca llega a la
     navegación normal que abre la nota en grande. El enlace del
     título se conserva intacto en el HTML (href="#/entrada/…"),
     así que fuera del nicho —y para Google— el camino a la nota
     sigue existiendo. De la línea partida, «Ir a Kellǝr´s
     Shots» (href="#/", dentro de .mounted-more) queda FUERA de
     este candado: sigue siendo la única salida del nicho y no
     se toca; «VER MÁS» (data-mounted-more) se atiende aquí
     mismo: al picarlo se va y hace aparecer «Entradas más
     populares» dentro del nicho, sin navegar. Como el candado vive en el
     elemento del nicho y no en su contenido, sobrevive a que
     el interior se pinte y se restaure con innerHTML al abrir
     una nota y al volver. La
     opción 3 y la vista del blog solo no pasan por aquí. */
  function mountedOpenSlugFrom(target, scroller) {
    var n = target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n !== scroller) {
      if (n.classList && n.classList.contains("mounted-more")) return null;
      if (n.getAttribute && n.getAttribute("data-mounted-open")) return n.getAttribute("data-mounted-open");
      if (n.tagName === "A") {
        var m = (n.getAttribute("href") || "").match(/^\/blog\/([^\/#]+)$/);
        if (m) return m[1];
      }
      n = n.parentNode;
    }
    return null;
  }

  /* Solo opción 2 montada: el botón «VER MÁS» de la línea
     partida, buscado recorriendo los ancestros a mano (sin
     closest()), igual que el resto del candado del nicho. */
  function mountedMoreBtnFrom(target, scroller) {
    var n = target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n !== scroller) {
      if (n.getAttribute && n.getAttribute("data-mounted-more")) return n;
      n = n.parentNode;
    }
    return null;
  }

  /* Solo opción 2 montada: la flecha fija abajo a la derecha
     dentro del nicho. Va fuera de la zona de scroll, en su
     envoltorio, así sobrevive a que el contenido del nicho se
     pinte y se restaure (lista, entrada abierta o lista por
     etiqueta) y se encuentra siempre que no estamos en el
     inicio del nicho: en su lista aparece en cuanto se baja
     y se oculta al regresar arriba, para no tapar el inicio;
     en una entrada abierta o en la lista por etiqueta se
     mantiene visible desde arriba de esa vista, porque el
     inicio del nicho es su lista, y al picarla regresa ahí. */
  function mountedTopBtnEl(scroller) {
    if (!scroller || !scroller.parentNode) return null;
    return scroller.parentNode.querySelector("[data-mounted-top]");
  }

  function syncMountedTopBtn(scroller) {
    var topBtn = mountedTopBtnEl(scroller);
    if (topBtn) {
      topBtn.hidden = !(scroller.scrollTop > 0 || mountedOpt2CurrentSlug || mountedOpt2TagFilter);
    }
  }

  /* Solo opción 2 montada: al picar la flecha, el nicho regresa
     a su inicio, a la principal, sin salir de él y sin navegar:
     en la lista del nicho, su propio scroll sube hasta arriba;
     si se está dentro de una entrada abierta en el nicho, se
     regresa a la lista del nicho (la principal arriba), igual
     que con «← Volver». Nada más se mueve: las populares y
     «- Ir a Kellǝr´s Shots» quedan donde terminaron el viaje. */
  function goMountedTop(scroller) {
    if ((mountedOpt2CurrentSlug || mountedOpt2TagFilter) && mountedOpt2ListHtml) {
      closeMountedPost();
    } else {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduce && scroller.scrollTo) {
        scroller.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        scroller.scrollTop = 0;
      }
    }
    syncMountedTopBtn(scroller);
    scroller.focus({ preventScroll: true });
  }

  /* Tope «VER MÁS» al término de cada interior, en general: el
     botón, buscado recorriendo los ancestros a mano (sin
     closest()), igual que el resto del candado del nicho. */
  function postMoreBtnFrom(target, root) {
    var n = target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n !== root) {
      if (n.getAttribute && n.getAttribute("data-post-more")) return n;
      n = n.parentNode;
    }
    return null;
  }

  /* Al picar el tope «VER MÁS» del interior, esa leyenda se va
     y aparece «Entradas más populares» con sus entradas, en
     móvil y escritorio, y la vista sube hasta dejarlas a la
     vista desde su título. Dentro del nicho el candado lo
     atiende en captura sobre el propio nicho (bindMountedOpt2Lock)
     y aquí mismo se reconoce: el scroll que sube es el del
     nicho, las populares abren su nota dentro de él por el
     candado de siempre y «- Ir a Kellǝr´s Shots» queda hasta el final,
     en la misma posición, como única salida. Fuera del nicho
     sube la página, dejando el título bajo la barra del sitio
     (63 px). */
  function showPostMorePopular(btn) {
    var wrap = btn.parentNode;
    var panel = wrap ? wrap.querySelector(".post-more-panel") : null;
    if (!panel || !panel.hidden) return;
    panel.hidden = false;
    if (wrap) wrap.removeChild(btn);
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (scroller && scroller.contains(panel)) {
      scroller.scrollTop += panel.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      syncMountedTopBtn(scroller);
    } else {
      var y = panel.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - 63;
      window.scrollTo(0, Math.max(0, y));
    }
    panel.focus({ preventScroll: true });
  }

  /* Solo opción 2 montada: al picar «VER MÁS», esa leyenda se
     va, aparece «Entradas más populares» dentro del mismo nicho
     y «- Ir a Kellǝr´s Shots» queda hasta el final, debajo de
     las populares y cargada a la derecha en la misma posición,
     con sus dos colores y su tamaño, saliendo al blog completo.
     Así termina el viaje por el nicho, en móvil y escritorio,
     sin navegar y sin cambiar el alto del nicho: las populares
     se recorren con el scroll del propio nicho, que sube hasta
     dejarlas al borde superior para que se vean desde su
     título. Si la entrada abierta en el nicho ya traía sus
     populares arriba, esa copia se quita al aparecer esta, para
     que la sección salga una sola vez, hasta el final. */
  function showMountedMorePopular(btn, scroller) {
    var panel = scroller.querySelector(".mounted-more-panel");
    if (!panel || !panel.hidden) return;
    var wrap = btn.parentNode;
    var populares = scroller.querySelectorAll(".popular");
    for (var i = 0; i < populares.length; i++) {
      if (!panel.contains(populares[i]) && populares[i].parentNode) {
        populares[i].parentNode.removeChild(populares[i]);
      }
    }
    panel.hidden = false;
    if (wrap) wrap.removeChild(btn);
    if (wrap && panel.parentNode) panel.parentNode.insertBefore(wrap, panel.nextSibling);
    scroller.scrollTop += panel.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    syncMountedTopBtn(scroller);
    panel.focus({ preventScroll: true });
  }

  function bindMountedOpt2Lock() {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller || scroller._opt2Lock) return;
    scroller._opt2Lock = true;
    scroller.addEventListener("click", function (e) {
      /* Solo las etiquetas dentro de la entrada abierta en el
         nicho: se detienen aquí, en captura sobre el propio
         nicho, antes de que el clic llegue al manejador general
         de etiquetas (que filtra el índice del blog solo y saca
         del nicho), y la lista filtrada se muestra dentro del
         mismo nicho. Las etiquetas del índice, del interior del
         blog solo y del menú lateral no pasan por este nicho y
         no se tocan. */
      var tag = mountedTagFrom(e.target, scroller);
      if (tag) {
        e.preventDefault();
        e.stopPropagation();
        showMountedTagList(tag);
        return;
      }
      /* Solo el tope «VER MÁS» al término del interior abierto
         en el nicho: candado para no salir disparados, se
         detiene aquí en captura sobre el propio nicho, esa
         leyenda se va y aparecen «Entradas más populares»
         dentro del nicho, sin navegar; cada popular abre su
         nota dentro del nicho por este mismo candado y la
         única salida sigue siendo «- Ir a Kellǝr´s Shots»
         hasta el final. */
      var postMoreBtn = postMoreBtnFrom(e.target, scroller);
      if (postMoreBtn) {
        e.preventDefault();
        e.stopPropagation();
        showPostMorePopular(postMoreBtn);
        return;
      }
      /* Solo «VER MÁS» de la línea partida: al picarlo se va,
         aparece «Entradas más populares» dentro del nicho y
         «- Ir a Kellǝr´s Shots» queda hasta el final. Esa
         leyenda no lleva data-mounted-more y sigue su
         navegación de siempre, fuera del nicho. */
      var moreBtn = mountedMoreBtnFrom(e.target, scroller);
      if (moreBtn) {
        e.preventDefault();
        e.stopPropagation();
        showMountedMorePopular(moreBtn, scroller);
        return;
      }
      var slug = mountedOpenSlugFrom(e.target, scroller);
      if (!slug) return;
      e.preventDefault();
      e.stopPropagation();
      openMountedPost(slug);
    }, true);
    /* Solo la flecha fija abajo a la derecha dentro del nicho:
       va fuera de la zona de scroll, así su clic se atiende
       aquí mismo y regresa al inicio del nicho, a la principal,
       sin salir de él. En la lista aparece en cuanto se baja
       y se oculta en su inicio, para no taparlo; en una
       entrada abierta o en la lista por etiqueta se mantiene
       visible desde arriba de esa vista. */
    var topBtn = mountedTopBtnEl(scroller);
    if (topBtn) {
      topBtn.addEventListener("click", function () {
        goMountedTop(scroller);
      });
    }
    /* Solo la hamburguesa del nicho: va en su encabezado, fuera
       de la zona de scroll, así se encuentra siempre —en su
       lista, en una entrada abierta o en la lista por etiqueta—
       y sobrevive a que el contenido del nicho se pinte y se
       restaure. Abre el mismo menú del blog contenido en el
       nicho; se cierra con su flecha, con el fondo o con Escape
       (el manejador general de Escape), y al picar una etiqueta
       filtra dentro del nicho sin salir de él. */
    var mountedMenuBtn = document.getElementById("mountedMenuBtn");
    if (mountedMenuBtn) mountedMenuBtn.addEventListener("click", openMountedDrawer);
    var mountedDrawerClose = document.getElementById("mountedDrawerClose");
    if (mountedDrawerClose) mountedDrawerClose.addEventListener("click", function () { closeMountedDrawer(); });
    var mountedDrawerOverlay = document.getElementById("mountedDrawerOverlay");
    if (mountedDrawerOverlay) mountedDrawerOverlay.addEventListener("click", function () { closeMountedDrawer(); });
    var mountedTagsToggle = document.getElementById("mountedTagsToggle");
    var mountedTagsList = document.getElementById("mountedTagsList");
    if (mountedTagsToggle && mountedTagsList) {
      mountedTagsToggle.addEventListener("click", function () {
        var expanded = mountedTagsToggle.getAttribute("aria-expanded") === "true";
        mountedTagsToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        mountedTagsList.hidden = expanded;
      });
    }
    var mountedTagBtns = document.querySelectorAll("#mountedDrawer [data-mounted-tag]");
    for (var mt = 0; mt < mountedTagBtns.length; mt++) {
      mountedTagBtns[mt].addEventListener("click", function () {
        var tag = this.getAttribute("data-mounted-tag");
        closeMountedDrawer(false);
        showMountedTagList(tag);
      });
    }
    scroller.addEventListener("scroll", function () {
      syncMountedTopBtn(scroller);
    }, { passive: true });
    syncMountedTopBtn(scroller);
  }

  /* Solo opción 2 montada: el alto del nicho se vuelve a medir
     solo cada vez que la principal cambia de alto —al cargar
     su foto, al cargar las fuentes, al volver a la lista del
     nicho o al redimensionarse la tarjeta—, para que nunca
     quede fijo un alto medido en un instante sin foto. El
     observador va en variables y no en atributos data-*: el
     atributo sí viajaría en el HTML guardado de la lista y,
     al restaurarla con innerHTML, la principal nueva nacería
     ya marcada. Dentro de una entrada abierta o de la lista
     por etiqueta no hay principal en el nicho: el alto se
     conserva y se vuelve a medir al regresar a la lista. */
  var mountedOpt2ResizeObserver = null;
  var mountedOpt2ObservedFeatured = null;

  function applyMountedOpt2Height(scroller, featured) {
    if (!scroller || !featured) return;
    if (document.getElementById("mountedOpt2Scroll") !== scroller) return;
    if (!scroller.contains(featured)) return;
    var img = featured.querySelector("img");
    /* No se mide hasta que la foto tenga alto real en la
       página: el reservado desde el primer pintado con la
       medida fija de Oscar (1600 × 1067) o, ya cargada, el de
       su proporción real. Sin ese alto, la medición saldría
       solo con el sumario y el autor, y el nicho se colapsaría
       en una banda. */
    if (img && img.offsetHeight <= 0) return;
    var alto = featured.offsetHeight;
    if (alto > 0 && scroller.style.height !== alto + "px") {
      scroller.style.height = alto + "px";
    }
  }

  function observeMountedOpt2Featured(featured) {
    if (!window.ResizeObserver || !featured) return;
    if (!mountedOpt2ResizeObserver) {
      mountedOpt2ResizeObserver = new ResizeObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].target === mountedOpt2ObservedFeatured) {
            applyMountedOpt2Height(
              document.getElementById("mountedOpt2Scroll"),
              mountedOpt2ObservedFeatured
            );
          }
        }
      });
    }
    if (mountedOpt2ObservedFeatured !== featured) {
      if (mountedOpt2ObservedFeatured) {
        mountedOpt2ResizeObserver.unobserve(mountedOpt2ObservedFeatured);
      }
      mountedOpt2ObservedFeatured = featured;
      mountedOpt2ResizeObserver.observe(featured);
    }
  }

  function fitMountedOpt2() {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller) return;
    var featured = scroller.querySelector(".mounted-featured");
    if (!featured) return;
    observeMountedOpt2Featured(featured);
    var img = featured.querySelector("img");
    /* Al cargar (o fallar) la foto de la principal se vuelve
       a medir, por si su alto real difiere del reservado. La
       marca de la espera va en una propiedad del elemento y
       no en un atributo data-*: el atributo sí viaja en el
       HTML guardado de la lista, y al restaurarla con
       innerHTML, al picar «← Volver», la foto nueva nacía ya
       marcada y la espera nunca se armaba. */
    if (img && !img.complete && !img._fitEspera) {
      img._fitEspera = true;
      var alCargarFoto = function () {
        img._fitEspera = false;
        fitMountedOpt2();
      };
      img.addEventListener("load", alCargarFoto);
      img.addEventListener("error", alCargarFoto);
    }
    applyMountedOpt2Height(scroller, featured);
    /* Segunda medición en el siguiente cuadro: al aparecer la
       barra de scroll el ancho útil cambia un poco y con él el
       alto de la foto; se reajusta para que no asome nada de la
       siguiente entrada. */
    requestAnimationFrame(function () {
      applyMountedOpt2Height(scroller, featured);
    });
  }

  /* ---------- Menú lateral del blog: Etiquetas (filtran el índice, como en Blogger)
     y Conéctate con •K e l £ ǝ r• (links externos en pestaña nueva) ---------- */
  var TAGS = [];
  var activeTag = null;

  function syncDrawerTags() {
    var btns = document.querySelectorAll(".blog-drawer [data-tag]");
    for (var i = 0; i < btns.length; i++) {
      var isActive = btns[i].getAttribute("data-tag") === activeTag;
      btns[i].classList.toggle("active", isActive);
      btns[i].setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }
    function pintarDrawerTags() {
    var ul = document.getElementById("tagsList");
    if (!ul) return;
    ul.innerHTML = TAGS.map(function (tag) {
      return '<li><button type="button" class="tag-btn" data-tag="' + esc(tag) + '" aria-pressed="false">' + esc(tag) + '</button></li>';
    }).join("");
    syncDrawerTags();
  }
    function openDrawer() {
    var drawer = document.getElementById("blogDrawer");
    var overlay = document.getElementById("drawerOverlay");
    var btn = document.getElementById("blogMenuBtn");
    if (!drawer) return;
    syncDrawerTags();
    /* «Etiquetas» nace cerrada cada vez que se abre el panel. */
    var tagsToggleOnOpen = document.getElementById("tagsToggle");
    var tagsListOnOpen = document.getElementById("tagsList");
    if (tagsToggleOnOpen) tagsToggleOnOpen.setAttribute("aria-expanded", "false");
    if (tagsListOnOpen) tagsListOnOpen.hidden = true;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (overlay) overlay.classList.add("open");
    if (btn) btn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    var closeBtn = document.getElementById("drawerClose");
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    var drawer = document.getElementById("blogDrawer");
    var overlay = document.getElementById("drawerOverlay");
    var btn = document.getElementById("blogMenuBtn");
    if (!drawer) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    if (overlay) overlay.classList.remove("open");
    if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    document.body.classList.remove("drawer-open");
  }

  /* Solo la hamburguesa del nicho (opción 2 montada): el mismo
     menú del blog, contenido en el nicho. Al abrirlo, «Etiquetas»
     nace cerrada, como en el blog solo, y la etiqueta activa es
     la del filtro del nicho. Al picar una etiqueta, el panel se
     cierra y la lista filtrada se muestra dentro del mismo nicho
     (showMountedTagList, con su candado de siempre: cada entrada
     abre su nota dentro del nicho), sin navegar al índice del
     blog solo. No lleva data-tag, así el manejador general de
     etiquetas no lo saca del nicho. El menú del blog solo y todo
     lo demás no se tocan. */
  function syncMountedDrawerTags() {
    var btns = document.querySelectorAll("#mountedDrawer [data-mounted-tag]");
    for (var i = 0; i < btns.length; i++) {
      var isActive = btns[i].getAttribute("data-mounted-tag") === mountedOpt2TagFilter;
      btns[i].classList.toggle("active", isActive);
      btns[i].setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }
  function openMountedDrawer() {
    var drawer = document.getElementById("mountedDrawer");
    var overlay = document.getElementById("mountedDrawerOverlay");
    var btn = document.getElementById("mountedMenuBtn");
    if (!drawer) return;
    syncMountedDrawerTags();
    var tagsToggleOnOpen = document.getElementById("mountedTagsToggle");
    var tagsListOnOpen = document.getElementById("mountedTagsList");
    if (tagsToggleOnOpen) tagsToggleOnOpen.setAttribute("aria-expanded", "false");
    if (tagsListOnOpen) tagsListOnOpen.hidden = true;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (overlay) overlay.classList.add("open");
    if (btn) btn.setAttribute("aria-expanded", "true");
    var closeBtn = document.getElementById("mountedDrawerClose");
    if (closeBtn) closeBtn.focus();
  }
  function closeMountedDrawer(focusBtn) {
    var drawer = document.getElementById("mountedDrawer");
    var overlay = document.getElementById("mountedDrawerOverlay");
    var btn = document.getElementById("mountedMenuBtn");
    if (!drawer) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    if (overlay) overlay.classList.remove("open");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      if (focusBtn !== false) btn.focus();
    }
  }

  function renderIndexEntry(post) {
    return (
      '<article class="index-post">' +
        '<div class="index-layout">' +
          '<div class="index-main">' +
            '<header class="post-head">' +
              '<h2 class="index-post-title"><a href="/blog/' + post.slug + '">' + calibratedTitle(post, true) + '</a></h2>' +
              '<div class="post-meta"><time>' + esc(post.date) + '</time></div>' +
            '</header>' +
            '<div class="post-body">' + renderIndexSummary(post) + '</div>' +
          '</div>' +
          '<figure class="index-cover"><button type="button" data-photo="' + post.cover + '" data-photo-alt="' + esc(post.coverAlt) + '" aria-label="Ver en grande la foto de: ' + esc(post.title) + '"><img src="' + post.cover + '" alt="' + esc(post.coverAlt) + '" loading="lazy" decoding="async" /></button></figure>' +
        '</div>' +
        renderIndexActions(post) +
        (postTags(post).length ? '<span class="post-tags index-tags">' + postTags(post).map(tagChipButton).join("") + '</span>' : '') +
      '</article>'
    );
  }

  /* Tubo separador entre la principal y las no principales, solo
     en el índice sin filtrar: pantalla futurista fina con el texto
     corriendo. El texto va dos veces en la cinta (la segunda copia
     oculta a lectores de pantalla) para que la corrida sea continua,
     sin salto al repetir. */
  function renderTuboSeparador() {
    var texto = esc(TUBO_TEXTO).replace(/•/g, '<span class="tubo-punto">•</span>').replace(/▲/g, '<span class="tubo-tri">▲</span>');
    /* Orilla lateral del ejemplo de pantalla futurista, en
       nuestros colores: corchete con brazos, interior oscuro,
       rayitas de ventilación, acentos teal y muescas en el
       borde exterior. La derecha usa el mismo dibujo espejado
       por CSS. Solo es el marco: el texto y su corrida no
       cambian. */
    var orilla =
      '<path class="orilla-marco" d="M3 7 L9 1 H31 L35 5 H27 L23 9 H11 V35 H23 L27 39 H35 L31 43 H9 L3 37 Z"/>' +
      '<path class="orilla-interior" d="M6 9 L10.5 4.5 H28 L30.5 7 H25.5 L21.5 11.5 H13.5 V32.5 H21.5 L25.5 37 H30.5 L28 39.5 H10.5 L6 35 Z"/>' +
      '<path class="orilla-raya" d="M7 29 L12.5 23.5 M7 24 L12.5 18.5 M7 19 L12.5 13.5" fill="none"/>' +
      '<rect class="orilla-acento" x="16" y="6.2" width="7" height="1.6"/>' +
      '<rect class="orilla-acento" x="16" y="36.2" width="7" height="1.6"/>' +
      '<rect class="orilla-corte" x="1.5" y="14.5" width="3" height="2"/>' +
      '<rect class="orilla-corte" x="1.5" y="27.5" width="3" height="2"/>';
    /* La pantalla va en su banda anclada (.tubo-ancla, ver el
       CSS) con la línea de las notas debajo; el tubo en sí no
       cambia. */
    return (
      '<div class="tubo-ancla">' +
      '<div class="tubo-separador" role="separator" aria-label="' + esc(TUBO_TEXTO) + '">' +
        '<i class="tubo-regla tubo-regla--arriba" aria-hidden="true"></i>' +
        '<i class="tubo-regla tubo-regla--abajo" aria-hidden="true"></i>' +
        '<svg class="tubo-orilla tubo-orilla--izq" viewBox="0 0 36 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + orilla + '</svg>' +
        '<svg class="tubo-orilla tubo-orilla--der" viewBox="0 0 36 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + orilla + '</svg>' +
        '<div class="tubo-ventana" aria-hidden="true"><div class="tubo-cinta">' +
          '<span class="tubo-texto">' + texto + '<span class="tubo-trazo" aria-hidden="true">' + texto + '</span></span>' +
          '<span class="tubo-texto" aria-hidden="true">' + texto + '<span class="tubo-trazo" aria-hidden="true">' + texto + '</span></span>' +
        '</div></div>' +
      '</div>' +
      '<div class="tubo-linea" aria-hidden="true"></div>' +
      '</div>'
    );
  }

  /* Toque en móvil sobre la pantalla del tubo: pausa en su
     totalidad solo mientras el dedo está encima y, al
     levantarlo (o cancelarse el toque), vuelve a funcionar,
     como en escritorio al retirar el puntero. Sin esto, el
     hover se quedaba pegado tras tocarla en móvil y ya no
     volvía a funcionar. Solo marca el tubo tocado; no se
     toca nada más. */
  document.addEventListener("touchstart", function (e) {
    var tubo = e.target && e.target.closest ? e.target.closest(".tubo-separador") : null;
    if (tubo) tubo.classList.add("tubo-tocado");
  }, { passive: true });
  function soltarTubo() {
    var tubo = document.querySelector(".tubo-separador.tubo-tocado");
    if (tubo) tubo.classList.remove("tubo-tocado");
  }
  document.addEventListener("touchend", soltarTubo, { passive: true });
  document.addEventListener("touchcancel", soltarTubo, { passive: true });

  /* Vista de todas las etiquetas en la misma página: destino de
     «Ver todas las etiquetas» desde la vista filtrada. No abre el
     menú lateral; la lista completa se pinta en el área principal,
     con la etiqueta activa marcada. Tocar una etiqueta filtra el
     índice por ella (el mismo data-tag de siempre) y «← Volver»
     regresa a la vista filtrada de la que se vino. */
  function renderAllTags() {
    document.title = "By kellerEToro ▲ | Kellǝr's Shots";
    var items = TAGS.map(function (tag) {
      var isActive = tag === activeTag;
      return '<li><button type="button" class="tag-btn' + (isActive ? ' active' : '') + '" data-tag="' + esc(tag) + '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' + esc(tag) + '</button></li>';
    }).join("");
    app.innerHTML =
      '<section class="all-tags-view" aria-label="Todas las etiquetas">' +
        (activeTag ? '<p class="all-tags-back"><span class="all-tags-back-text">← Volver a Entradas con la etiqueta</span> <button type="button" class="chip" data-tag="' + esc(activeTag) + '" aria-label="Volver a Entradas con la etiqueta ' + esc(activeTag) + '">' + esc(activeTag) + '</button></p>' : '') +
        '<h1 class="all-tags-title" tabindex="-1">Etiquetas</h1>' +
        '<ul class="all-tags-list">' + items + '</ul>' +
        '<button type="button" class="all-tags-index-back" data-back-to-index="1">← Volver al índice del blog</button>' +
      '</section>';
    syncDrawerTags();
    var title = app.querySelector(".all-tags-title");
    if (title) title.focus();
  }


  /* Índice del blog: «VER MÁS» antes de «Entradas más populares»,
     como en el nicho y al término de cada interior (Oscar,
     2026-12-15): las populares nacen cerradas en su panel y al
     picarlo esa leyenda se va y aparecen, con el mismo tope
     (data-post-more) y el mismo aspecto de siempre. El «LEER MÁS»
     de cada entrada se queda como estaba. */
  function renderIndexMorePopular() {
    return (
      '<div class="post-more">' +
        '<button type="button" class="read-more post-more-btn" data-post-more="1" aria-expanded="false" aria-controls="postMorePanel" aria-label="VER MÁS: mostrar Entradas más populares">VER MÁS</button>' +
        '<div class="post-more-panel" id="postMorePanel" tabindex="-1" hidden>' + renderPopular() + '</div>' +
      '</div>'
    );
  }

  var currentPage = 1;
  function paginationHtml(page, pages) {
    if (pages < 2) return "";
    function pageHref(n) { if (activeTag) return "/blog/etiqueta/" + encodeURIComponent(activeTag) + (n > 1 ? "?pagina=" + n : ""); return n === 1 ? "/blog/" : "/blog/pagina/" + n; }
    var prev = page > 1 ? '<a href="' + pageHref(page - 1) + '" data-page="' + (page - 1) + '">← Entradas más recientes</a>' : "<span></span>";
    var next = page < pages ? '<a href="' + pageHref(page + 1) + '" data-page="' + (page + 1) + '">Entradas anteriores →</a>' : "<span></span>";
    return '<nav class="ks-pagination" aria-label="Paginación del blog">' + prev + '<span class="ks-page-num">Página ' + page + " de " + pages + "</span>" + next + "</nav>";
  }
  function renderIndex(page) {
    document.title = "By kellerEToro ▲ | Kellǝr's Shots";
    page = page || currentPage || 1;
    var PER = 5;
    if (activeTag) {
      var filtered = POSTS.filter(function (post) { return postTags(post).indexOf(activeTag) !== -1; })
        .sort(function (a, b) { return a.dateISO < b.dateISO ? 1 : -1; });
      var fpages = Math.max(1, Math.ceil(filtered.length / PER));
      page = Math.min(page, fpages); currentPage = page;
      var fEntries = filtered.slice((page - 1) * PER, page * PER).map(renderIndexEntry).join("");
      app.innerHTML =
        '<p class="filter-note">Entradas con la etiqueta <span class="chip">' + esc(activeTag) + '</span> · <button type="button" class="filter-clear" data-show-all-tags="1">Ver todas las etiquetas</button></p>' +
        '<section class="post-list" aria-label="Entradas del blog">' + (fEntries || '<p class="filter-note">No hay entradas con esta etiqueta.</p>') + '</section>' +
        paginationHtml(page, fpages) +
        renderIndexMorePopular() +
        '<button type="button" class="all-tags-index-back" data-back-to-index="1">← Volver al índice del blog</button>';
      syncDrawerTags();
      return;
    }
    var byDate = POSTS.slice().sort(function (a, b) {
      return a.dateISO < b.dateISO ? 1 : (a.dateISO > b.dateISO ? -1 : 0);
    });
    var pages = Math.max(1, Math.ceil(byDate.length / PER));
    page = Math.min(page, pages); currentPage = page;
    var slice = byDate.slice((page - 1) * PER, page * PER);
    var html;
    if (page === 1 && slice.length) {
      var featured = slice[0];
      var entries = slice.slice(1).map(renderIndexEntry).join("");
      var tubo = (TUBO_TEXTO && entries) ? renderTuboSeparador() : "";
      var lista = '<section class="post-list" aria-label="Entradas del blog">' + entries + '</section>';
      html = renderFeatured(featured) + lista;
    } else {
      html = '<section class="post-list" aria-label="Entradas del blog">' + slice.map(renderIndexEntry).join("") + '</section>';
    }
    app.innerHTML = html + paginationHtml(page, pages) + renderIndexMorePopular();
    syncDrawerTags();
  }

  /* ---------- Sumario de Día de Muertos: ajuste final fijo ----------
     El sumario queda pegado a la primera foto (sin el margen inferior
     de esa foto) y con separación abajo, entre el sumario y el cuerpo. */
  function fixDmSummarySpacing() {
    var block = document.getElementById("dmSummaryBlock");
    if (!block) return;
    var bodyEl = block.closest ? block.closest(".post-body") : null;
    var firstFig = bodyEl ? bodyEl.querySelector("figure") : null;
    if (firstFig) firstFig.style.marginBottom = "0px";
  }

  /* ---------- Formato interior completo (el de Día de Muertos) ----------
     Cinco entradas llevan el formato completo en su interior: tras la
     primera foto, la charola con el sumario en turquesa y el autor en
     óvalo, y el botón Compartir sobre la primera foto. Día de Muertos
     ya lo tenía; Luna Rosa, Telescopio Roman, Hotel California y
     Shakira quedan igual que él, cada una con SU sumario (el de Luna
     y el de Shakira son los textos exactos de Oscar; el de Roman y
     el de Hotel son sus sumarios actuales del índice). */
  var STD_SUMMARY = {};

  /* ---------- Interior de una entrada: UNA sola construcción ----------
     El interior que se ve en el blog solo y el que se abre dentro
     del nicho de la opción 2 montada salen de esta misma función,
     para que sean iguales y no haya que mantener dos versiones.
     La única diferencia es la vuelta: en el blog solo es el enlace
     «← Volver al índice del blog» y en el nicho es el mismo renglón
     como botón que regresa a la lista del nicho, sin salir de él. */
  function buildPostViewHtml(post, index, inNiche) {
    var body = renderBlocks(post);
    if (STD_SUMMARY[post.slug]) {
      /* Menú Compartir en la esquina superior derecha de la foto
         interior (la primera foto de la entrada): botón «Compartir»
         sobre la foto que abre el menú; cada opción lleva su logo y
         su nombre: Facebook, WhatsApp, X, Pinterest, Correo y
         Obtener vínculo. */
      var dmShareHtml =
        '<div class="share-wrap dm-share-wrap">' +
          '<button type="button" class="photo-share-toggle" data-share-toggle aria-haspopup="true" aria-expanded="false">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>' +
            '<span>Compartir</span>' +
          '</button>' +
          dmShareMenu(post) +
        '</div>';
      body = body.replace("<figure>", '<figure class="dm-photo">');
      var dmFigEnd = body.indexOf("</figure>");
      if (dmFigEnd !== -1) {
        body = body.slice(0, dmFigEnd) + dmShareHtml + body.slice(dmFigEnd);
      }
      /* Logos de compartir dentro de la charola del sumario: solo
         se ven en móvil (CSS: .dm-share-in-summary), en el segundo
         renglón de la charola, a la izquierda, debajo del sumario,
         frente al óvalo del autor pegado a la derecha. Son los 6
         logos solos, sin nombres, en este orden: Obtener vínculo,
         Facebook, WhatsApp, X, Pinterest y Correo, a 20 px cada
         uno (tamaño fijado en el CSS de móvil). En escritorio
         quedan ocultos, no se ponen logos en la charola y
         Compartir se queda sobre la foto, como estaba. Cada logo
         es el mismo botón de compartir de siempre (data-share),
         solo que sin nombre visible. */
      var dmShareInSummaryHtml =
        '<div class="dm-share-in-summary" role="group" aria-label="Compartir esta entrada">' +
          shareIconButton(post, "copy", "Obtener vínculo") +
          shareIconButton(post, "facebook", "Compartir en Facebook") +
          shareIconButton(post, "whatsapp", "Compartir en WhatsApp") +
          shareIconButton(post, "x", "Compartir en X") +
          shareIconButton(post, "pinterest", "Compartir en Pinterest") +
          shareIconButton(post, "email", "Compartir por correo electrónico") +
        '</div>';
      /* Dentro de la charola: el sumario en turquesa a la izquierda y
         el autor a la derecha, dentro de un óvalo visible con borde,
         también dentro de la charola, fijo en la parte inferior
         derecha. */
      var dmSummaryHtml =
        '<div class="dm-summary-block" id="dmSummaryBlock">' +
          '<p class="dm-summary">' + esc(STD_SUMMARY[post.slug]) + '</p>' +
          dmShareInSummaryHtml +
          '<span class="dm-author-oval">Por: <strong>' + esc(post.author || "•K e l £ ǝ r•") + '</strong></span>' +
        '</div>';
      var firstFigEnd = body.indexOf("</figure>");
      if (firstFigEnd !== -1) {
        var figClose = firstFigEnd + "</figure>".length;
        body = body.slice(0, figClose) + dmSummaryHtml + body.slice(figClose);
      }
    }

    /* Solo en las entradas con el formato completo (Día de Muertos,
       Luna Rosa, Telescopio Roman, Hotel California y Shakira): el
       autor sale de la cabeza y va dentro de la charola del sumario,
       en el óvalo de la derecha. En las demás entradas la cabeza
       conserva fecha y autor como siempre. */
    var metaAuthor = STD_SUMMARY[post.slug]
      ? ''
      : '<span aria-hidden="true">·</span><span>Por: <strong>' + esc(post.author || "•K e l £ ǝ r•") + '</strong></span>';

    /* Las etiquetas van al final del cuerpo de la entrada,
       justo antes de «Entradas más populares»: primero el título
       «Etiquetas:» (solo el texto, sin emoji) y luego los óvalos,
       con el mismo aspecto y la misma función de filtrar
       (data-tag) que tenían en la cabeza; solo cambia su lugar.
       Una entrada puede tener varias etiquetas: se muestran
       todas, cada una en su óvalo, y cada óvalo filtra al
       tocarlo. */
    var tagChip = postTags(post).length
      ? '<p class="post-tags"><span class="post-tags-label">Etiquetas:</span>' + postTags(post).map(tagChipButton).join("") + '</p>'
      : '';

    /* Botones al término del interior, con el destino calculado
       ordenando por fecha (dateISO, de la más reciente a la más
       antigua), no por la posición en la lista POSTS: la
       «anterior» es la inmediatamente más vieja que la que se
       lee y la «más reciente» la inmediatamente más nueva. La
       flecha y el lado coinciden con la leyenda: anterior a la
       izquierda con «←» y más reciente a la derecha con «→»,
       cada botón con el título de su nota destino debajo, en
       letra más chica. En los extremos va un solo botón, en su
       lado. Dentro del nicho (inNiche) cada botón lleva además
       data-mounted-open con su destino, para que el candado del
       nicho lo abra dentro de él sin sacar; la única salida
       sigue siendo «- Ir a Kellǝr's Shots». Fuera del nicho el
       enlace es el de siempre. */
    var byDateNav = POSTS.slice().sort(function (a, b) {
      return a.dateISO < b.dateISO ? 1 : (a.dateISO > b.dateISO ? -1 : 0);
    });
    var navPos = -1;
    for (var navI = 0; navI < byDateNav.length; navI++) {
      if (byDateNav[navI].slug === post.slug) { navPos = navI; break; }
    }
    var masReciente = navPos > 0 ? byDateNav[navPos - 1] : null;
    var anterior = (navPos !== -1 && navPos < byDateNav.length - 1) ? byDateNav[navPos + 1] : null;
    var nav = '<nav class="post-nav" aria-label="Entradas anterior y más reciente">';
    if (anterior) {
      nav += '<a class="prev" href="/blog/' + anterior.slug + '"' +
        (inNiche ? ' data-mounted-open="' + anterior.slug + '"' : '') +
        ' aria-label="Entrada anterior: ' + esc(anterior.title) + '">' +
        '<span class="post-nav-label"><span aria-hidden="true">←</span> Entrada anterior</span>' +
        '<span class="post-nav-title">' + calibratedNavTitle(anterior) + '</span></a>';
    }
    if (masReciente) {
      nav += '<a class="next" href="/blog/' + masReciente.slug + '"' +
        (inNiche ? ' data-mounted-open="' + masReciente.slug + '"' : '') +
        ' aria-label="Entrada más reciente: ' + esc(masReciente.title) + '">' +
        '<span class="post-nav-label">Entrada más reciente <span aria-hidden="true">→</span></span>' +
        '<span class="post-nav-title">' + calibratedNavTitle(masReciente) + '</span></a>';
    }
    nav += "</nav>";

    var backHome = inNiche
      ? '<button type="button" class="back-link mounted-back-btn" data-mounted-back="1">← Volver al índice del blog</button>'
      : '<a class="back-link" href="/blog/">← Volver al índice del blog</a>';

    /* Tope en general al término del interior, acabando los
       botones de entrada anterior y más reciente: «VER MÁS»
       al centro; al picarlo esa leyenda se va y aparece
       «Entradas más populares» con sus entradas (sin la que se
       está leyendo), en móvil y escritorio, igual en el blog
       solo y dentro del nicho. En el nicho la copia inNiche
       lleva su candado de siempre (cada popular abre su nota
       dentro del nicho) y la única salida sigue siendo
       «- Ir a Kellǝr´s Shots» hasta el final. Las populares
       nacen cerradas (hidden) en su panel, fuera de .post-view
       como ya iban, para conservar su ancho de siempre. */
    var postMore =
      '<div class="post-more">' +
        '<button type="button" class="read-more post-more-btn" data-post-more="1" aria-expanded="false" aria-controls="postMorePanel" aria-label="VER MÁS: mostrar Entradas más populares' + (inNiche ? ' sin salir del nicho' : '') + '">VER MÁS</button>' +
        '<div class="post-more-panel" id="postMorePanel" tabindex="-1" hidden>' + renderPopular(post.slug, inNiche) + '</div>' +
      '</div>';
    return (
      '<div class="post-view' + (STD_SUMMARY[post.slug] ? ' dm-post-view' : '') + '">' +
        backHome +
        '<article>' +
          '<header class="post-head">' +
            '<h1' + (principalPost() && post.slug === principalPost().slug ? ' class="featured-title"' : (post.slug === "hotel-california-todos-santos-mexico" ? ' class="hotel-cal-title"' : '')) + '>' + calibratedTitle(post, true, true) + '</h1>' +
            '<div class="post-meta"><time>' + esc(post.date) + '</time>' + metaAuthor + '</div>' +
          '</header>' +
          '<div class="post-body">' + body + '</div>' +
          tagChip +
          '<section class="comments" id="comentarios" aria-label="Comentarios de la entrada">' +
            '<h2>Comentarios</h2>' +
                    '<div id="listaComentarios" class="comentarios-lista" data-slug="' + post.slug + '"></div>' +
        '<form id="formComentario" class="comentarios-form" data-slug="' + post.slug + '">' +
          '<input type="text" name="nombre" placeholder="Tu nombre" maxlength="80" required />' +
          '<textarea name="texto" placeholder="Escribe tu comentario" maxlength="2000" required></textarea>' +
          '<button type="submit">Publicar comentario</button>' +
        '</form>' +
          '</section>' +
          '<footer class="post-foot"><span class="site-url">www.kelleretoro.com</span></footer>' +
        '</article>' +
        nav +
      '</div>' +
      postMore
    );
  }

  /* ---------- Comentarios de Facebook: como las entradas se pintan
     al navegar (innerHTML), hay que pedirle al SDK de Facebook que
     procese el widget .fb-comments recién insertado. Si el SDK aún
     no carga, no hace nada: al terminar de cargar, el propio SDK
     procesa lo que ya esté en la página (xfbml=1). ---------- */
  function parseFbComments() {
    if (window.FB && FB.XFBML && FB.XFBML.parse) FB.XFBML.parse();
  }

  function contarVista(slug) {
    try {
      fetch("/api/views", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: slug }) })
        .then(function (r) { return r.json(); }).then(function (t) { VISTAS = t || VISTAS; aplicarVistas(); }).catch(function () {});
    } catch (e) {}
  }
  function aplicarVistas() {
    POSTS.forEach(function (p) { if (typeof VISTAS[p.slug] === "number") p.views = VISTAS[p.slug]; });
  }
    function cargarComentarios(slug) {
    var lista = document.getElementById("listaComentarios");
    if (!lista) return;
    fetch("/api/comentarios?slug=" + encodeURIComponent(slug))
      .then(function (r) { return r.json(); })
      .then(function (cs) {
        if (!cs.length) { lista.innerHTML = '<p class="comentarios-vacio">Sé el primero en comentar.</p>'; return; }
        lista.innerHTML = cs.map(function (c) {
          return '<article class="comentario"><p class="comentario-autor">' + esc(c.nombre) + '</p><p class="comentario-texto">' + esc(c.texto) + '</p></article>';
        }).join("");
      })
      .catch(function () {});
  }
    function initComentarios(slug) {
    cargarComentarios(slug);
    var form = document.getElementById("formComentario");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = form.nombre.value.trim();
      var texto = form.texto.value.trim();
      if (!nombre || !texto) return;
      fetch("/api/comentarios", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: slug, nombre: nombre, texto: texto })
      }).then(function (r) { return r.json(); }).then(function (res) {
        console.log("POST COMENTARIO:", res);
        if (res.ok) { form.reset(); cargarComentarios(slug); }
      }).catch(function () {});
    });
  }
function renderPost(post, index) {
    contarVista(post.slug);
    document.title = "by kellerEToro ▲ | " + post.title;
    app.innerHTML = buildPostViewHtml(post, index, false);
    syncDrawerTags();
      initComentarios(post.slug);
    if (STD_SUMMARY[post.slug]) fixDmSummarySpacing();
  }

  function findPost(slug) {
    for (var i = 0; i < POSTS.length; i++) if (POSTS[i].slug === slug) return POSTS[i];
    return null;
  }
  function route() {
    if (!IS_BLOG_PAGE) return;
    var path = location.pathname.replace(/\/+$/, "") || "/";
    var qs = new URLSearchParams(location.search);
    var slug = null, page = 1;
    var m;
    if ((m = path.match(/^\/blog\/pagina\/(\d+)$/))) page = +m[1];
    else if ((m = path.match(/^\/blog\/etiqueta\/(.+)$/))) { activeTag = decodeURIComponent(m[1]); }
    else if (path === "/blog/etiquetas") { renderAllTags(); window.scrollTo(0, 0); ensureExternalLinksNewTab(); return; }
    else if ((m = path.match(/^\/blog\/(.+)$/))) slug = decodeURIComponent(m[1]);
    if (qs.get("entrada")) slug = qs.get("entrada");
    if (qs.get("etiqueta")) activeTag = qs.get("etiqueta");
    if (qs.get("pagina")) page = +qs.get("pagina") || 1;
    var hash = location.hash || "";
    if ((m = hash.match(/^#\/entrada\/(.+)$/))) slug = m[1];
    if (slug) {
      var post = findPost(slug);
      if (post) {
        renderPost(post, POSTS.indexOf(post));
        if (hash === "#comentarios") {
          setTimeout(function () { var t = document.getElementById("comentarios"); if (t) t.scrollIntoView(); }, 60);
        } else window.scrollTo(0, 0);
        ensureExternalLinksNewTab();
        return;
      }
    }
    renderIndex(page);
    window.scrollTo(0, 0);
    ensureExternalLinksNewTab();
  }
  function navigateTo(path) {
    try { history.pushState(null, "", path); } catch (err) {}
    route();
  }

  document.addEventListener("click", function (e) {
    if (!IS_BLOG_PAGE) return;
    var node = e.target;
    while (node && node !== document) {
      if (node.tagName === "A") {
        var href = node.getAttribute("href") || "";
        if (href.indexOf("/blog/") === 0 || href === "/blog") {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          if ((href === "/blog/" || href === "/blog") && !node.hasAttribute("data-page")) activeTag = null;
          navigateTo(href);
          if (href.indexOf("#comentarios") !== -1) {
            setTimeout(function () { var t = document.getElementById("comentarios"); if (t) t.scrollIntoView(); }, 60);
          }
        }
        return;
      }
      node = node.parentNode;
    }
  });

  /* Solo opción 2 montada: candado reforzado del nicho. Además del
     chequeo de arriba, este interceptor corre en fase de captura,
     antes que cualquier otro manejador de clics: si el toque cae
     dentro del nicho de la opción 2 y es el título de una entrada
     (un enlace a «#/entrada/…»), lo detiene ahí mismo y abre la
     entrada dentro del nicho, para que el clic nunca llegue a la
     navegación normal que abre la nota en grande. La pertenencia
     al nicho se comprueba recorriendo los ancestros a mano y con
     contains(), sin depender de closest(), que era el único
     chequeo anterior y el que fallaba en móvil. El enlace se
     conserva en el HTML (el href queda intacto), así que fuera
     del nicho —y para Google— el camino a la nota sigue
     existiendo; y «Ir a Kellǝr´s Shots» (href="#/") no pasa
     por aquí: sigue siendo la única salida del nicho. «LEER
     MÁS» tampoco: es un botón y se atiende en el candado
     pegado al propio nicho.
     La opción 3 y la vista del blog solo no se tocan. */
  document.addEventListener("click", function (e) {
    var scroller = document.getElementById("mountedOpt2Scroll");
    if (!scroller) return;
    var t = e.target;
    if (t && t.nodeType !== 1) t = t.parentElement;
    if (!t || !scroller.contains(t)) return;
    var a = null;
    var n = t;
    while (n && n !== scroller) {
      if (n.tagName === "A") { a = n; break; }
      n = n.parentNode;
    }
    if (!a) {
      /* Toda la fila abre la nota: si el toque no cayó en un
         enlace (la foto o el sumario de la fila, que no son
         enlaces) pero sí dentro de una fila con
         data-mounted-open, se abre esa nota dentro del nicho.
         La línea partida «VER MÁS · Ir a Kellǝr´s Shots» no
         lleva data-mounted-open y no pasa por aquí. */
      var rowSlug = mountedOpenSlugFrom(t, scroller);
      if (!rowSlug) return;
      e.preventDefault();
      e.stopPropagation();
      openMountedPost(rowSlug);
      return;
    }
    var m = (a.getAttribute("href") || "").match(/^\/blog\/([^\/#]+)$/);
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    openMountedPost(m[1]);
  }, true);

  /* Solo opción 2 montada: «← Volver» dentro de la entrada abierta
     en el nicho regresa a la lista de la opción 2, sin salir. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("[data-mounted-back]")) {
      e.preventDefault();
      closeMountedPost();
    }
  });

  /* Tope «VER MÁS» al término de cada interior, en general:
     al picarlo esa leyenda se va y aparece «Entradas más
     populares». Dentro del nicho este clic nunca llega aquí:
     el candado pegado al propio nicho lo detiene en captura
     y lo atiende ahí, sin salir disparados. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var btn = e.target.closest("[data-post-more]");
    if (!btn) return;
    e.preventDefault();
    showPostMorePopular(btn);
  });

  /* ---------- Compartir: menú desplegable y acciones reales ---------- */
  function entryUrl(slug) { return "https://kelleretoro.com/blog/" + slug; }

  function closeShareMenus() {
    var menus = document.querySelectorAll(".share-menu");
    for (var i = 0; i < menus.length; i++) menus[i].hidden = true;
    var toggles = document.querySelectorAll("[data-share-toggle]");
    for (var j = 0; j < toggles.length; j++) toggles[j].setAttribute("aria-expanded", "false");
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (err) {}
    document.body.removeChild(ta);
    done();
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var toggle = e.target.closest("[data-share-toggle]");
    if (toggle) {
      var menu = toggle.parentNode.querySelector(".share-menu");
      var willOpen = menu.hidden;
      closeShareMenus();
      if (willOpen) {
        menu.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
      }
      return;
    }
    var item = e.target.closest("[data-share]");
    if (item) {
      var slug = item.getAttribute("data-slug");
      var title = item.getAttribute("data-title") || "";
      var url = entryUrl(slug);
      var kind = item.getAttribute("data-share");
      if (kind === "copy") {
        copyText(url, function () {
          if (item.classList.contains("share-icon-btn")) {
            var originalIcon = item.innerHTML;
            item.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
            setTimeout(function () { item.innerHTML = originalIcon; }, 1100);
            return;
          }
          if (item.querySelector && item.querySelector("svg")) {
            /* Opción con logo (menú de la foto interior de Día de
               Muertos): el aviso conserva el logo y el nombre. */
            var originalHtml = item.innerHTML;
            item.innerHTML = "¡Vínculo copiado!";
            setTimeout(function () {
              item.innerHTML = originalHtml;
              closeShareMenus();
            }, 1100);
            return;
          }
          var original = item.textContent;
          item.textContent = "¡Vínculo copiado!";
          setTimeout(function () {
            item.textContent = original;
            closeShareMenus();
          }, 1100);
        });
      } else if (kind === "facebook") {
        window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), "_blank", "noopener,noreferrer");
        closeShareMenus();
      } else if (kind === "x") {
        window.open("https://twitter.com/intent/tweet?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(title), "_blank", "noopener,noreferrer");
        closeShareMenus();
      } else if (kind === "pinterest") {
        window.open("https://pinterest.com/pin/create/button/?url=" + encodeURIComponent(url) + "&description=" + encodeURIComponent(title), "_blank", "noopener,noreferrer");
        closeShareMenus();
      } else if (kind === "email") {
        var a = document.createElement("a");
        a.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(title + "\n" + url);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        closeShareMenus();
      } else if (kind === "whatsapp") {
        window.open("https://wa.me/?text=" + encodeURIComponent(title + " " + url), "_blank", "noopener,noreferrer");
        closeShareMenus();
      }
      return;
    }
    if (!e.target.closest(".share-wrap")) closeShareMenus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeShareMenus();
  });

  /* ---------- «PUBLICAR COMENTARIO»: abrir la entrada en su sección de comentarios ---------- */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (!e.target.closest("[data-goto-comments]")) return;
    setTimeout(function () {
      var target = document.getElementById("comentarios");
      if (target) target.scrollIntoView();
    }, 0);
  });

  /* ---------- Etiquetas: filtran el índice, como en Blogger ----------
     Tocar una etiqueta lleva al índice mostrando solo las entradas con
     esa etiqueta; tocar la misma etiqueta otra vez mantiene el filtro.
     En la vista filtrada, «Ver todas las etiquetas» muestra la
     lista completa en una vista en la misma página, sin abrir el
     menú lateral; no quita el filtro ni manda a ver todas las
     entradas. El mismo
     filtro sirve para las etiquetas del menú
     lateral y para los óvalos de etiqueta del índice y del interior de
     cada entrada (todos llevan data-tag): desde el menú, el panel se
     cierra al filtrar; desde un óvalo, el panel no se toca. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("[data-back-to-index]")) {
      /* «← Volver al índice del blog», abajo en la vista de todas
         las etiquetas: quita el filtro y regresa al índice
         completo. */
      activeTag = null;
      currentPage = 1;
      navigateTo("/blog/");
      syncDrawerTags();
      return;
    }
    var tagBtn = e.target.closest("[data-tag]");
    if (tagBtn && IS_BLOG_PAGE) {
      var tag = tagBtn.getAttribute("data-tag");
      activeTag = tag;
      currentPage = 1;
      var drawerEl = document.getElementById("blogDrawer");
      if (drawerEl && drawerEl.classList.contains("open")) closeDrawer();
      navigateTo("/blog/etiqueta/" + encodeURIComponent(tag));
      syncDrawerTags();
      return;
    }
    if (e.target.closest("[data-show-all-tags]")) {
      /* «Ver todas las etiquetas»: vista en la misma página con
         todas las etiquetas, sin abrir el menú lateral. El filtro
         de la vista no se quita y no se manda a ver todas las
         entradas. */
      try { history.pushState(null, "", "/blog/etiquetas"); } catch (err) {}
      renderAllTags();
      window.scrollTo(0, 0);
    }
  });

  /* ---------- Foto del índice en grande (visor) ----------
     Tocar la foto de una entrada del índice abre la foto misma, en
     grande, en el visor; no abre la entrada. El título y «VER MÁS»
     siguen abriendo la entrada, como siempre. Se cierra con la X,
     tocando el fondo fuera de la foto o con Escape. */
  (function () {
    var lightbox = document.getElementById("photoLightbox");
    var lightboxImg = document.getElementById("lightboxImg");
    var closeBtn = document.getElementById("lightboxClose");
    var lastPhotoBtn = null;
    function openLightbox(btn) {
      if (!lightbox || !lightboxImg) return;
      lastPhotoBtn = btn;
      lightboxImg.src = btn.getAttribute("data-photo");
      lightboxImg.alt = btn.getAttribute("data-photo-alt") || "";
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      if (closeBtn) closeBtn.focus();
    }
    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
      document.body.classList.remove("lightbox-open");
      if (lastPhotoBtn) lastPhotoBtn.focus();
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var photoBtn = e.target.closest("[data-photo]");
      if (photoBtn) { openLightbox(photoBtn); return; }
      if (lightbox && !lightbox.hidden && e.target === lightbox) closeLightbox();
    });
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  })();

  /* ---------- Panel lateral: abrir con las 3 rayitas, cerrar con la flecha, el fondo o Escape ---------- */
  (function () {
    var menuBtn = document.getElementById("blogMenuBtn");
    var closeBtn = document.getElementById("drawerClose");
    var overlay = document.getElementById("drawerOverlay");
    if (menuBtn) menuBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
    /* «Etiquetas»: menú dentro del menú, se abre y se cierra con su renglón. */
    var tagsToggle = document.getElementById("tagsToggle");
    var tagsList = document.getElementById("tagsList");
    if (tagsToggle && tagsList) {
      tagsToggle.addEventListener("click", function () {
        var expanded = tagsToggle.getAttribute("aria-expanded") === "true";
        tagsToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        tagsList.hidden = expanded;
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var drawer = document.getElementById("blogDrawer");
        if (drawer && drawer.classList.contains("open")) closeDrawer();
        var mountedDrawer = document.getElementById("mountedDrawer");
        if (mountedDrawer && mountedDrawer.classList.contains("open")) closeMountedDrawer();
      }
    });
  })();

  /* ---------- Links externos: siempre en pestaña nueva ----------
     Todo enlace que sale del blog (http/https) abre en una pestaña
     nueva para que el blog quede abierto atrás. Los enlaces internos
     del blog (#/ y #/entrada/...) no se tocan. */
  function ensureExternalLinksNewTab() {
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href") || "";
      if (/^https?:\/\//i.test(href)) {
        links[i].setAttribute("target", "_blank");
        var rel = (links[i].getAttribute("rel") || "").split(/\s+/).filter(Boolean);
        if (rel.indexOf("noopener") === -1) rel.push("noopener");
        if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
        links[i].setAttribute("rel", rel.join(" "));
      }
    }
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var a = e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/^https?:\/\//i.test(href)) {
      a.setAttribute("target", "_blank");
      var rel = (a.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
      if (rel.indexOf("noopener") === -1) rel.push("noopener");
      if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
      a.setAttribute("rel", rel.join(" "));
    }
  }, true);
  /* El nicho de la opción 2 se reajusta al alto de la principal
     cuando cambia el ancho de la ventana (giro del teléfono,
     escritorio) y cuando termina de cargar la página o las
     fuentes; además, el observador de fitMountedOpt2 lo vuelve
     a medir cada vez que la principal cambia de alto. Si la
     opción 2 no está en pantalla, no hace nada. */
  window.addEventListener("resize", fitMountedOpt2);
  window.addEventListener("load", fitMountedOpt2);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMountedOpt2);

  /* Flecha del blog en general, fija abajo a la derecha de la
     pantalla: se encuentra en cuanto bajamos del inicio de
     donde estamos, para no taparlo cuando ya estamos en él, y
     al picarla regresa a ese inicio —índice, vista filtrada,
     etiquetas o interior de entrada— sin navegar a otra
     vista. La subida respeta el scroll suave de la página y,
     con movimiento reducido, el corte directo ya declarado en
     el CSS. La flecha del nicho es aparte: regresa al inicio
     del nicho y se encuentra siempre que no estamos en él. */
  (function () {
    var btn = document.getElementById("blogTopBtn");
    if (!btn) return;
    function syncBlogTopBtn() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      btn.hidden = !(y > 0);
    }
    window.addEventListener("scroll", syncBlogTopBtn, { passive: true });
    window.addEventListener("resize", syncBlogTopBtn);
    window.addEventListener("load", syncBlogTopBtn);
    btn.addEventListener("click", function () {
      window.scrollTo(0, 0);
      btn.blur();
    });
    syncBlogTopBtn();
  })();

  window.addEventListener("popstate", route);
  /* ---------- Arranque producción: datos del CMS + vistas + tubo ---------- */
  function fechaLarga(iso) {
    var MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
    var p = String(iso || "").slice(0, 10).split("-");
    if (p.length !== 3) return String(iso || "");
    return (+p[2]) + " de " + MESES[+p[1] - 1] + " de " + p[0];
  }
  function bloqueCMS(b) {
    if (!b) return null;
    if (b.p || b.rich || b.link || b.img) return b;
    if (b.tipo === "parrafo" || b.type === "parrafo") return { p: b.texto || "" };
    if (b.tipo === "foto" || b.type === "foto") return { img: b.foto || b.img || "", alt: b.alt || "", caption: b.pie || b.caption || "" };
    if (b.tipo === "rico" || b.type === "rico") return { rich: b.segmentos || [] };
    if (b.tipo === "enlace" || b.type === "enlace") return { link: { text: b.texto || "", url: b.url || "" } };
    if (b.texto) return { p: b.texto };
    if (b.foto) return { img: b.foto, alt: b.alt || "", caption: b.pie || "" };
    return null;
  }
  function adaptarEntrada(e) {
    var bloques = (e.bloques || []).map(bloqueCMS).filter(Boolean);
    if (!bloques.length && e.cuerpo) {
      if (e.portada) bloques.push({ img: e.portada, alt: e.portada_alt || e.titulo || "" });
      String(e.cuerpo).split(/\n\s*\n/).forEach(function (p) { if (p.trim()) bloques.push({ p: p.trim() }); });
    }
    var post = {
      slug: e.slug, title: e.titulo, views: e.vistas_base || 0,
      date: fechaLarga(e.fecha), dateISO: String(e.fecha || "").slice(0, 10),
      tags: (Array.isArray(e.etiquetas) ? e.etiquetas : String(e.etiquetas || "").split(",")).map(function (t) { return String(t).trim(); }).filter(Boolean),
      cover: e.portada || "",
      coverAlt: e.portada_alt || e.titulo || "",
      excerpt: e.sumario || "", author: e.autor || "•K e l £ ǝ r•", blocks: bloques
    };
    if (e.sumario_interior) STD_SUMMARY[post.slug] = e.sumario_interior;
    return post;
  }
  /* Tamaños de letra editables por Oscar en el CMS (content/site.json,
     campos tam_* en px). Sin campo o con valor inválido rige el valor
     actual del CSS, así nada cambia hasta que él lo mueva. */
  var TAM_CMS = {"tam_nicho_esc_titulo_principal":"--cms-tam-nicho-esc-titulo-principal", "tam_nicho_esc_sumario_principal":"--cms-tam-nicho-esc-sumario-principal", "tam_nicho_esc_autor":"--cms-tam-nicho-esc-autor", "tam_nicho_esc_titulo_fila":"--cms-tam-nicho-esc-titulo-fila", "tam_nicho_esc_sumario_fila":"--cms-tam-nicho-esc-sumario-fila", "tam_nicho_esc_fecha_fila":"--cms-tam-nicho-esc-fecha-fila", "tam_nicho_esc_titulo_interior":"--cms-tam-nicho-esc-titulo-interior", "tam_nicho_esc_cuerpo_interior":"--cms-tam-nicho-esc-cuerpo-interior", "tam_nicho_mov_titulo_principal":"--cms-tam-nicho-mov-titulo-principal", "tam_nicho_mov_sumario_principal":"--cms-tam-nicho-mov-sumario-principal", "tam_nicho_mov_autor":"--cms-tam-nicho-mov-autor", "tam_nicho_mov_titulo_fila":"--cms-tam-nicho-mov-titulo-fila", "tam_nicho_mov_sumario_fila":"--cms-tam-nicho-mov-sumario-fila", "tam_nicho_mov_fecha_fila":"--cms-tam-nicho-mov-fecha-fila", "tam_nicho_mov_titulo_interior":"--cms-tam-nicho-mov-titulo-interior", "tam_nicho_mov_cuerpo_interior":"--cms-tam-nicho-mov-cuerpo-interior", "tam_blog_esc_titulo_blog":"--cms-tam-blog-esc-titulo-blog", "tam_blog_esc_titulo_principal":"--cms-tam-blog-esc-titulo-principal", "tam_blog_esc_sumario_principal":"--cms-tam-blog-esc-sumario-principal", "tam_blog_esc_titulo_indice":"--cms-tam-blog-esc-titulo-indice", "tam_blog_esc_sumario_indice":"--cms-tam-blog-esc-sumario-indice", "tam_blog_esc_titulo_interior":"--cms-tam-blog-esc-titulo-interior", "tam_blog_esc_cuerpo_interior":"--cms-tam-blog-esc-cuerpo-interior", "tam_blog_esc_populares":"--cms-tam-blog-esc-populares", "tam_blog_tubo":"--cms-tam-blog-tubo", "tam_blog_mov_titulo_blog":"--cms-tam-blog-mov-titulo-blog", "tam_blog_mov_titulo_principal":"--cms-tam-blog-mov-titulo-principal", "tam_blog_mov_sumario_principal":"--cms-tam-blog-mov-sumario-principal", "tam_blog_mov_titulo_indice":"--cms-tam-blog-mov-titulo-indice", "tam_blog_mov_sumario_indice":"--cms-tam-blog-mov-sumario-indice", "tam_blog_mov_cuerpo_interior":"--cms-tam-blog-mov-cuerpo-interior", "tam_carrusel_esc_pie":"--cms-tam-carrusel-esc-pie", "tam_carrusel_mov_pie":"--cms-tam-carrusel-mov-pie", "tam_tubo_stroke":"--cms-tam-tubo-stroke", "tam_tubo_glow":"--cms-tam-tubo-glow", "tubo_nicho_esc_trazo":"--tubo-nicho-esc-trazo", "tubo_nicho_esc_radio":"--tubo-nicho-esc-radio", "tubo_nicho_mov_trazo":"--tubo-nicho-mov-trazo", "tubo_nicho_mov_radio":"--tubo-nicho-mov-radio", "tubo_blog_mov_trazo":"--tubo-blog-mov-trazo", "tubo_blog_mov_radio":"--tubo-blog-mov-radio", "tubo_blog_esc_trazo":"--tubo-blog-esc-trazo", "tubo_blog_esc_radio":"--tubo-blog-esc-radio"};
  function aplicarTamanos(s) {
    if (!s) return;
    Object.keys(TAM_CMS).forEach(function (k) {
      var v = parseFloat(s[k]);
      if (isFinite(v) && v > 0) document.documentElement.style.setProperty(TAM_CMS[k], v + "px");
    });
        var op = parseFloat(s.tubo_glow_opacidad);
    if (isFinite(op)) document.documentElement.style.setProperty("--cms-tubo-glow-op", op);
    [["tubo_nicho_esc_intensidad","--tubo-nicho-esc-op"],["tubo_nicho_mov_intensidad","--tubo-nicho-mov-op"],["tubo_blog_mov_intensidad","--tubo-blog-mov-op"],["tubo_blog_esc_intensidad","--tubo-blog-esc-op"]].forEach(function (par) {
      var v = parseFloat(s[par[0]]);
      if (isFinite(v)) document.documentElement.style.setProperty(par[1], v);
    });
  }
  function arrancar() {

    /* El nicho se pinta en cuanto llega blog.json: no espera al
       contador de vistas (función Netlify, puede tardar en frío)
       ni a site.json (solo lo usa el tubo del blog completo).
       Las vistas llegan después y actualizan el orden de
       populares si su panel aún no se abrió. */
    var pBlog = fetch("/content/blog.json", { cache: "no-cache" }).then(function (r) { return r.json(); });
    var pSite = fetch("/content/site.json?v=20261215-13", { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return {}; });
    if (!IS_BLOG_PAGE) pSite.then(aplicarTamanos);
    fetch("/api/views").then(function (r) { return r.json(); }).then(function (v) {
      VISTAS = v || {};
      aplicarVistas();
      var panel = document.getElementById("mountedMorePanel");
      if (panel && panel.hidden && POSTS.length) {
        var principal = POSTS.slice().sort(function (a, b) { return a.dateISO < b.dateISO ? 1 : -1; })[0];
        panel.innerHTML = renderPopular(principal.slug, true);
      }
    }).catch(function () {});
    Promise.all([pBlog, pSite, fetch("/api/views").then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (res) {
      POSTS = (res[0].entradas || []).map(adaptarEntrada) ; VISTAS = res[2] || {};;
      console.log("POSTS:", POSTS.length, res[0]);

      TAGS = [];
      POSTS.forEach(function (p) {
        postTags(p).forEach(function (t) {
          if (TAGS.indexOf(t) === -1) TAGS.push(t);
        });
      });
      TAGS.sort();
      pintarDrawerTags();
      aplicarTamanos(res[1]);
      TUBO_TEXTO = (res[1] && res[1].tubo_texto) || "";
      var tb = document.getElementById("toolbarTubo");
      if (tb) tb.innerHTML = TUBO_TEXTO ? renderTuboSeparador() : "";
        aplicarVistas();
      if (IS_BLOG_PAGE) route();
      if (NICHE_EL) {
           console.log("NICHE:", NICHE_EL, "len:", renderNicheHtml().length);
    NICHE_EL.innerHTML = renderNicheHtml();

        bindMountedOpt2Lock();
        fitMountedOpt2();
      }
      ensureExternalLinksNewTab();
      }).catch(function (e) { console.error("ERROR REAL:", e); });
  }
  arrancar();

})();
