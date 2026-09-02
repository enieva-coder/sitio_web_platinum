/* =====================================================================
 *  Motor del blog — renderiza el listado y los artículos a partir de
 *  posts.js (registro) y posts/<slug>.md (contenido en Markdown).
 *  No requiere build ni dependencias externas.
 * ===================================================================== */
(function () {
  'use strict';

  var CATS = {
    ia: { label: 'IA Generativa', cls: 'cat-ia' },
    quantum: { label: 'Quantum-Safe', cls: 'cat-quantum' },
    endpoints: { label: 'Endpoints', cls: 'cat-endpoints' },
    defensiva: { label: 'Defensiva', cls: 'cat-defensiva' },
    general: { label: 'Ciberseguridad', cls: 'cat-defensiva' }
  };
  function cat(p) { return CATS[p.cat] || CATS.general; }

  /* ---- Mini Markdown → HTML ----------------------------------------- */
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function inline(s) {
    return esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  }
  function mdToHtml(md) {
    var lines = String(md).replace(/\r\n/g, '\n').split('\n');
    var html = '', i = 0;
    var blockStart = /^(#{2,3}\s|>\s?|\s*[-*]\s|\s*\d+\.\s)/;
    while (i < lines.length) {
      var line = lines[i];
      if (/^\s*$/.test(line)) { i++; continue; }
      if (/^###\s+/.test(line)) { html += '<h3>' + inline(line.replace(/^###\s+/, '')) + '</h3>'; i++; continue; }
      if (/^##\s+/.test(line)) { html += '<h2>' + inline(line.replace(/^##\s+/, '')) + '</h2>'; i++; continue; }
      if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        html += '<blockquote>' + inline(q.join(' ')) + '</blockquote>';
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        var ul = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { ul.push('<li>' + inline(lines[i].replace(/^\s*[-*]\s+/, '')) + '</li>'); i++; }
        html += '<ul>' + ul.join('') + '</ul>';
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        var ol = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { ol.push('<li>' + inline(lines[i].replace(/^\s*\d+\.\s+/, '')) + '</li>'); i++; }
        html += '<ol>' + ol.join('') + '</ol>';
        continue;
      }
      var p = [line]; i++;
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !blockStart.test(lines[i])) { p.push(lines[i]); i++; }
      html += '<p>' + inline(p.join(' ')) + '</p>';
    }
    return html;
  }

  /* ---- Shared bits --------------------------------------------------- */
  // The cover mark comes from the shared icon set in app.js, keyed by the
  // post's category. The old per-post `glyph` was an emoji: it dragged its
  // own colour onto the amber covers and never matched the rest of the site.
  var COVER_ICON = {
    ia: 'llm', quantum: 'quantum', endpoints: 'endpoint',
    defensiva: 'scan', general: 'cipher'
  };
  function coverMark(p) {
    var set = window.PlatinumIcons;
    if (!set) return '';
    var name = COVER_ICON[(p.cat || 'general').toLowerCase()] || 'cipher';
    return '<span class="glyph">' + set.get(name) + '</span>';
  }
  function cover(p, extra) {
    var c = cat(p);
    return '<div class="post-cover ' + c.cls + (extra ? ' ' + extra : '') + '">' +
      coverMark(p) +
      '<span class="post-chip">' + c.label + '</span></div>';
  }
  function meta(p, mb) {
    return '<div class="post-meta"' + (mb ? ' style="margin-bottom:.8rem"' : '') + '>' +
      '<span>' + p.author + '</span><span class="dot"></span><span>' + p.date + '</span></div>';
  }
  function postCard(p) {
    return '<a href="articulo.html?p=' + p.slug + '" class="post-card">' +
      cover(p) +
      '<h3>' + p.title + '</h3>' +
      '<p>' + p.excerpt + '</p>' +
      meta(p, true) +
      '<span class="read">Leer artículo →</span></a>';
  }
  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
  }

  /* ---- Index --------------------------------------------------------- */
  function renderIndex(mount, posts) {
    posts = posts || [];
    if (!posts.length) { mount.innerHTML = '<section><div class="container"><p>Aún no hay artículos publicados.</p></div></section>'; return; }
    var feat = posts.filter(function (p) { return p.featured; })[0] || posts[0];
    var rest = posts.filter(function (p) { return p !== feat; });

    var featured =
      '<section style="padding-top:3.5rem;"><div class="container">' +
        '<a href="articulo.html?p=' + feat.slug + '" class="featured-post glass-card">' +
          cover(feat) +
          '<div class="fp-body">' +
            '<span class="featured-flag">Artículo destacado</span>' +
            '<h2>' + feat.title + '</h2>' +
            '<p>' + feat.excerpt + '</p>' +
            meta(feat) +
          '</div>' +
        '</a>' +
      '</div></section>';

    var grid = rest.length ?
      '<section style="padding-top:1rem;"><div class="container">' +
        '<h2 class="section-title" style="font-size:1.6rem;margin-bottom:2rem;">Últimos artículos</h2>' +
        '<div class="post-grid">' + rest.map(postCard).join('') + '</div>' +
      '</div></section>' : '';

    // Sin formulario de suscripcion: el sitio no captura datos, el contacto
    // es directo. Un correo abierto por el visitante deja la decision de su lado.
    var news =
      '<section><div class="container"><div class="glass-card post-cta" style="margin-top:1rem;">' +
        '<span class="section-tag" style="margin-bottom:.6rem;">Notas técnicas</span>' +
        '<h2 style="font-size:1.8rem;margin-bottom:.8rem;">¿Quiere recibir estos análisis?</h2>' +
        '<p style="color:var(--text-secondary);max-width:52ch;margin:0 auto 1.8rem;">Escríbanos y lo sumamos a la lista. Un correo mensual, sin ruido: las amenazas que importan y cómo anticiparse a ellas.</p>' +
        '<a href="mailto:info@platinumciber.com?subject=Notas%20t%C3%A9cnicas%20de%20Platinum" class="btn btn-primary">Pedir las notas por correo</a>' +
      '</div></div></section>';

    mount.innerHTML = featured + grid + news;
  }

  /* ---- Article ------------------------------------------------------- */
  function renderArticle(mount, posts) {
    posts = posts || [];
    var slug = (new URLSearchParams(location.search)).get('p');
    var post = posts.filter(function (p) { return p.slug === slug; })[0];

    if (!post) {
      document.title = 'Artículo no encontrado | Platinum Ciberseguridad';
      mount.innerHTML =
        '<section class="post-hero"><div class="container" style="text-align:center;padding-bottom:4rem;">' +
          '<span class="section-tag">Blog</span>' +
          '<h1 class="post-title">Artículo no encontrado</h1>' +
          '<p class="post-lead">El artículo que busca no existe o fue movido.</p>' +
          '<a href="index.html" class="btn btn-primary">Volver al blog</a>' +
        '</div></section>';
      return;
    }

    document.title = post.title + ' | Platinum Ciberseguridad';
    var c = cat(post);

    var ctaData = post.cta || {
      title: 'Hable con un especialista de Platinum',
      text: 'Lo ayudamos a llevar esto a su organización con un plan concreto.',
      label: 'Contactar',
      href: '../contacto/index.html'
    };
    var ctaHtml =
      '<div class="container"><div class="glass-card post-cta">' +
        '<h2 style="font-size:1.6rem;margin-bottom:.8rem;">' + ctaData.title + '</h2>' +
        '<p style="color:var(--text-secondary);max-width:46ch;margin:0 auto 1.6rem;">' + ctaData.text + '</p>' +
        '<a href="' + ctaData.href + '" class="btn btn-primary">' + ctaData.label + '</a>' +
      '</div></div>';

    var related = posts.filter(function (p) { return p.slug !== post.slug; }).slice(0, 2);
    var relatedHtml = related.length ?
      '<section><div class="container">' +
        '<h2 class="section-title" style="font-size:1.5rem;margin-bottom:1.8rem;">Seguir leyendo</h2>' +
        '<div class="related-grid">' + related.map(function (p) {
          return '<a href="articulo.html?p=' + p.slug + '" class="post-card">' + cover(p) +
            '<h3>' + p.title + '</h3><span class="read">Leer artículo →</span></a>';
        }).join('') + '</div>' +
      '</div></section>' : '';

    mount.innerHTML =
      '<article>' +
        '<section class="post-hero"><div class="container">' +
          '<a href="index.html" class="post-chip" style="text-decoration:none;">← ' + c.label + '</a>' +
          '<h1 class="post-title">' + post.title + '</h1>' +
          '<p class="post-lead">' + post.lead + '</p>' +
          '<div class="post-byline"><span class="avatar">' + initials(post.author) + '</span><div>' +
            '<div class="who">' + post.author + '</div>' +
            '<div class="post-meta">' + post.date + '<span class="dot"></span>' + post.readTime + ' de lectura</div>' +
          '</div></div>' +
        '</div><div class="container">' + cover(post, 'post-cover-full') + '</div></section>' +
        '<section style="padding-top:3rem;">' +
          '<div class="post-body" id="post-body"><p>Cargando contenido…</p></div>' +
          ctaHtml +
        '</section>' +
        relatedHtml +
      '</article>';

    // El cuerpo sale de la API si el artículo se publicó desde el navegador;
    // si no, del .md que viaja en el deploy.
    fetch('/api/posts/' + encodeURIComponent(post.slug), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (!j || !j.body) throw 0; return j.body; })
      .catch(function () {
        return fetch('posts/' + post.slug + '.md')
          .then(function (r) { if (!r.ok) throw new Error('404'); return r.text(); });
      })
      .then(function (md) { document.getElementById('post-body').innerHTML = mdToHtml(md); })
      .catch(function () {
        document.getElementById('post-body').innerHTML =
          '<p>No se pudo cargar el contenido del artículo. Verifique que exista el archivo <code>posts/' + post.slug + '.md</code> y que el sitio se esté sirviendo por HTTP.</p>';
      });
  }

  /* ---- Public API (used by the editor) ------------------------------ */
  window.PlatinumBlog = { mdToHtml: mdToHtml, CATS: CATS };

  /* ---- Boot ---------------------------------------------------------- *
     Primero la API (que devuelve lo publicado desde el navegador), y si
     no responde, el posts.json que viaja en el deploy. Asi el blog nunca
     queda en blanco por un problema del backend.                        */
  function loadPosts() {
    return fetch('/api/posts', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        if (!j || !Array.isArray(j.posts) || !j.posts.length) throw 0;
        return j.posts;
      })
      .catch(function () {
        return fetch('posts.json', { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .catch(function () { return window.BLOG_POSTS || []; });
      });
  }
  function boot() {
    var idx = document.getElementById('blog-index');
    var art = document.getElementById('blog-article');
    if (!idx && !art) return;
    loadPosts().then(function (posts) {
      if (idx) renderIndex(idx, posts);
      if (art) renderArticle(art, posts);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
