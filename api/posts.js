'use strict';
const L = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    return L.send(res, 200, { posts: await L.loadPosts() });
  }

  if (req.method !== 'POST') return L.send(res, 405, { error: 'Método no permitido.' });
  if (!L.authed(req)) return L.send(res, 401, { error: 'No autorizado.' });
  if (!L.hasStore()) {
    return L.send(res, 503, {
      error: 'No hay almacén conectado: falta enlazar el store de Vercel Blob al proyecto.'
    });
  }

  let body;
  try { body = await L.readJsonBody(req); }
  catch (e) {
    return L.send(res, 400, {
      error: e.message === 'too-large' ? 'Contenido demasiado grande.' : 'Solicitud inválida.'
    });
  }

  const p = body.post || {};
  const slug = String(p.slug || '').trim();
  if (!L.SLUG_RE.test(slug)) {
    return L.send(res, 400, { error: 'Slug inválido (usá minúsculas, números y guiones).' });
  }
  if (!String(p.title || '').trim()) return L.send(res, 400, { error: 'Falta el título.' });

  const clean = {
    slug: slug,
    title: String(p.title || ''),
    lead: String(p.lead || ''),
    excerpt: String(p.excerpt || ''),
    cat: String(p.cat || 'general'),
    author: String(p.author || 'Equipo Platinum'),
    date: String(p.date || ''),
    readTime: String(p.readTime || ''),
    featured: !!p.featured
  };
  if (p.cta && (p.cta.title || p.cta.text || p.cta.label || p.cta.href)) {
    clean.cta = {
      title: String(p.cta.title || ''), text: String(p.cta.text || ''),
      label: String(p.cta.label || 'Contactar'), href: String(p.cta.href || '../contacto/index.html')
    };
  }

  const posts = await L.loadPosts();
  if (clean.featured) posts.forEach(function (x) { x.featured = false; });

  let idx = -1;
  posts.forEach(function (x, i) { if (x.slug === slug) idx = i; });
  if (idx >= 0) posts[idx] = clean; else posts.unshift(clean);

  try {
    await L.saveBody(slug, String(body.body || ''));
    await L.savePosts(posts);
  } catch (e) {
    return L.send(res, 500, { error: 'No se pudo guardar: ' + e.message });
  }

  L.send(res, 200, { ok: true, created: idx < 0, post: clean });
};
