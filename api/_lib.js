/* =====================================================================
 *  Helpers compartidos de la API del blog (Vercel Functions).
 *
 *  Mismo contrato que el server.js local, para que el editor funcione
 *  sin cambios en los dos entornos:
 *      POST   /api/login          { password }        -> { token }
 *      GET    /api/posts                              -> { posts }
 *      GET    /api/posts/<slug>                       -> { post, body }
 *      POST   /api/posts          { post, body }      -> { ok, created }
 *      DELETE /api/posts/<slug>                       -> { ok }
 *
 *  El almacen es Vercel Blob. Los archivos que ya estan en el repo se
 *  usan como semilla y como respaldo de solo lectura: si el store no
 *  esta conectado todavia, el blog sigue funcionando.
 * ===================================================================== */
'use strict';

const crypto = require('crypto');

const POSTS_KEY = 'blog/posts.json';
const BODY_KEY = (slug) => `blog/posts/${slug}.md`;

// SHA-256 de la clave del editor (la misma que en server.js). Del hash no se
// puede sacar la clave, así que puede estar a la vista. La env BLOG_PASSWORD,
// si existe, la reemplaza.
const PASS_HASH_DEFAULT = 'f16f79fcd5cfebc9cc28d52b26906d8fed977468664d99862252efca02da92a2';
const TOKEN_TTL = 1000 * 60 * 60 * 8;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;

function sha256(s) {
  return crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
}
function passHash() {
  return process.env.BLOG_PASSWORD ? sha256(process.env.BLOG_PASSWORD) : PASS_HASH_DEFAULT;
}
// Compara en tiempo constante (sobre los hashes, que siempre miden lo mismo)
function claveOk(pass) {
  const a = Buffer.from(sha256(pass || '')), b = Buffer.from(passHash());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// El secreto de las sesiones no puede salir del hash (es público). Sin
// BLOG_SECRET se usa uno al azar por instancia: en Vercel conviene definirlo.
const RANDOM_SECRET = crypto.randomBytes(32).toString('hex');
function secret() { return process.env.BLOG_SECRET || RANDOM_SECRET; }

function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(data).digest('base64url');
  return data + '.' + sig;
}
function verify(token) {
  if (!token || token.indexOf('.') === -1) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret()).update(data).digest('base64url');
  // comparacion en tiempo constante: la firma se compara byte a byte
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString());
    return payload.exp && payload.exp > Date.now() ? payload : null;
  } catch (e) { return null; }
}
function authed(req) {
  const h = req.headers['authorization'] || '';
  return verify(h.replace(/^Bearer\s+/i, ''));
}

function send(res, code, obj) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(code).send(JSON.stringify(obj));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 2 * 1024 * 1024) throw new Error('too-large');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

/* ---- Vercel Blob ----------------------------------------------------
   Se usa el SDK oficial y no REST a mano: desde que Vercel conecta los
   stores por OIDC ya no inyecta BLOB_READ_WRITE_TOKEN, y la firma de esa
   credencial la resuelve la libreria. */
const { put, list, del } = require('@vercel/blob');

function hasStore() {
  return !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function blobPut(pathname, body, contentType) {
  return put(pathname, body, {
    access: 'public',
    contentType: contentType,
    addRandomSuffix: false,
    allowOverwrite: true,
    // sin cache: si no, un articulo recien publicado tarda en verse
    cacheControlMaxAge: 0
  });
}

async function blobGet(pathname) {
  const { blobs } = await list({ prefix: pathname, limit: 100 });
  const hit = (blobs || []).find((b) => b.pathname === pathname);
  if (!hit) return null;
  // El CDN cachea la URL del blob: se le cuelga la fecha de subida para
  // que cada version sea una URL distinta y nunca se lea una copia vieja.
  const stamp = encodeURIComponent(hit.uploadedAt || Date.now());
  const file = await fetch(hit.url + (hit.url.includes('?') ? '&' : '?') + 'v=' + stamp, { cache: 'no-store' });
  if (!file.ok) return null;
  // se decodifica explicitamente como UTF-8: los acentos no son opcionales
  return new TextDecoder('utf-8').decode(await file.arrayBuffer());
}

async function blobDel(pathname) {
  try { await del(pathname); return true; }
  catch (e) { return false; }
}

/* ---- Respaldo de solo lectura ---------------------------------------
   Los .md y el posts.json del repo viajan dentro del bundle gracias al
   includeFiles de vercel.json. No se leen por HTTP contra el propio
   deploy porque esa URL puede estar detras de Deployment Protection. */
const fs = require('fs');
const path = require('path');

function seedRead(rel) {
  const roots = [process.cwd(), path.join(__dirname, '..'), '/var/task'];
  for (const root of roots) {
    try {
      const full = path.join(root, rel);
      if (fs.existsSync(full)) return fs.readFileSync(full, 'utf8');
    } catch (e) { /* siguiente raiz */ }
  }
  return null;
}
async function seedPosts() {
  const raw = seedRead(path.join('blog', 'posts.json'));
  if (!raw) return [];
  try { return JSON.parse(raw); } catch (e) { return []; }
}
async function seedBody(slug) {
  return seedRead(path.join('blog', 'posts', slug + '.md')) || '';
}

async function loadPosts() {
  if (hasStore()) {
    const raw = await blobGet(POSTS_KEY);
    if (raw) { try { return JSON.parse(raw); } catch (e) {} }
  }
  return await seedPosts();
}
async function loadBody(slug) {
  if (hasStore()) {
    const raw = await blobGet(BODY_KEY(slug));
    if (raw !== null) return raw;
  }
  return await seedBody(slug);
}
async function savePosts(arr) {
  await blobPut(POSTS_KEY, JSON.stringify(arr, null, 2) + '\n', 'application/json; charset=utf-8');
}
async function saveBody(slug, md) {
  await blobPut(BODY_KEY(slug), md, 'text/markdown; charset=utf-8');
}

module.exports = {
  sha256, claveOk, sign, verify, authed, send, readJsonBody,
  hasStore, blobDel, loadPosts, loadBody, savePosts, saveBody,
  BODY_KEY, SLUG_RE, TOKEN_TTL
};
