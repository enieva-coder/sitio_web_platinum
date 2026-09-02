'use strict';
const L = require('../_lib');

module.exports = async function handler(req, res) {
  const slug = decodeURIComponent(String(req.query.slug || ''));
  if (!L.SLUG_RE.test(slug)) return L.send(res, 400, { error: 'Slug inválido.' });

  if (req.method === 'GET') {
    const posts = await L.loadPosts();
    const post = posts.filter(function (p) { return p.slug === slug; })[0];
    if (!post) return L.send(res, 404, { error: 'No existe.' });
    return L.send(res, 200, { post: post, body: await L.loadBody(slug) });
  }

  if (req.method !== 'DELETE') return L.send(res, 405, { error: 'Método no permitido.' });
  if (!L.authed(req)) return L.send(res, 401, { error: 'No autorizado.' });
  if (!L.hasStore()) {
    return L.send(res, 503, {
      error: 'No hay almacén conectado: falta enlazar el store de Vercel Blob al proyecto.'
    });
  }

  const posts = (await L.loadPosts()).filter(function (p) { return p.slug !== slug; });
  try {
    await L.savePosts(posts);
    await L.blobDel(L.BODY_KEY(slug));
  } catch (e) {
    return L.send(res, 500, { error: 'No se pudo borrar: ' + e.message });
  }
  L.send(res, 200, { ok: true });
};
