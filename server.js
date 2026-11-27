/* =====================================================================
 *  Platinum Ciberseguridad — backend de publicación del blog
 *  ---------------------------------------------------------------------
 *  Servidor Node SIN dependencias. Sirve el sitio estático y expone una
 *  API protegida por clave para publicar / editar / borrar artículos,
 *  escribiendo de verdad en  blog/posts.json  y  blog/posts/*.md
 *
 *  Uso:
 *      node server.js
 *  Luego abrí:  http://localhost:4321/blog/editor.html
 *
 *  Configuración por variables de entorno (opcionales):
 *      PORT            puerto (def. 4321)
 *      BLOG_PASSWORD   otra clave para el editor (reemplaza a la de PASS_HASH)
 *      BLOG_SECRET     secreto fijo para firmar los tokens de sesión
 *  En el código va solo el hash de la clave, nunca la clave: este archivo
 *  se puede descargar desde el sitio publicado.
 * ===================================================================== */
'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');

var ROOT = __dirname;
var POSTS_JSON = path.join(ROOT, 'blog', 'posts.json');
var POSTS_DIR = path.join(ROOT, 'blog', 'posts');

var PORT = process.env.PORT || 4321;
/* SHA-256 de la clave del editor. Del hash no se puede sacar la clave
 * (es larga y al azar), así que puede estar a la vista. Para cambiar la
 * clave: reemplazá este hash (ver blog/COMO-PUBLICAR.md) o usá BLOG_PASSWORD. */
var PASS_HASH = process.env.BLOG_PASSWORD
  ? sha256(process.env.BLOG_PASSWORD)
  : 'f16f79fcd5cfebc9cc28d52b26906d8fed977468664d99862252efca02da92a2';
/* El secreto de las sesiones NO sale de la clave ni del hash (que es
 * público): es al azar en cada arranque. Al reiniciar, hay que volver a entrar. */
var SECRET = process.env.BLOG_SECRET || crypto.randomBytes(32).toString('hex');
var TOKEN_TTL = 1000 * 60 * 60 * 8; // 8 horas

var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;

var TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8'
};

/* ---- helpers ------------------------------------------------------- */
function sha256(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
// Compara en tiempo constante (sobre los hashes, que siempre miden lo mismo)
function claveOk(pass) {
  var a = Buffer.from(sha256(String(pass || ''))), b = Buffer.from(PASS_HASH);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(payload) {
  var data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  var sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return data + '.' + sig;
}
function verify(token) {
  if (!token || token.indexOf('.') === -1) return null;
  var parts = token.split('.');
  var expected = Buffer.from(crypto.createHmac('sha256', SECRET).update(parts[0]).digest('base64url'));
  var got = Buffer.from(parts[1] || '');
  if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected)) return null;
  try {
    var payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch (e) { return null; }
}
function authed(req) {
  var h = req.headers['authorization'] || '';
  return verify(h.replace(/^Bearer\s+/i, ''));
}

function send(res, code, obj) {
  var body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise(function (resolve, reject) {
    var chunks = [], size = 0;
    req.on('data', function (c) { size += c.length; if (size > 2 * 1024 * 1024) { reject(new Error('too-large')); req.destroy(); } chunks.push(c); });
    req.on('end', function () {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}); }
      catch (e) { reject(new Error('bad-json')); }
    });
    req.on('error', reject);
  });
}
function readPosts() {
  try { return JSON.parse(fs.readFileSync(POSTS_JSON, 'utf8')); }
  catch (e) { return []; }
}
function writePosts(arr) {
  fs.writeFileSync(POSTS_JSON, JSON.stringify(arr, null, 2) + '\n', 'utf8');
}

/* ---- API ----------------------------------------------------------- */
function handleApi(req, res, url) {
  var route = url.pathname.replace(/^\/api/, '');

  // POST /api/login  { password }
  if (route === '/login' && req.method === 'POST') {
    return readBody(req).then(function (b) {
      if (claveOk(b.password)) {
        send(res, 200, { token: sign({ exp: Date.now() + TOKEN_TTL }) });
      } else { send(res, 401, { error: 'Clave incorrecta.' }); }
    }).catch(function () { send(res, 400, { error: 'Solicitud inválida.' }); });
  }

  // GET /api/posts  → lista
  if (route === '/posts' && req.method === 'GET') {
    return send(res, 200, { posts: readPosts() });
  }

  // GET /api/posts/<slug>  → metadata + cuerpo (.md)
  var m = route.match(/^\/posts\/([^\/]+)$/);
  if (m && req.method === 'GET') {
    var slug = decodeURIComponent(m[1]);
    var post = readPosts().filter(function (p) { return p.slug === slug; })[0];
    if (!post) return send(res, 404, { error: 'No existe.' });
    var body = '';
    try { body = fs.readFileSync(path.join(POSTS_DIR, slug + '.md'), 'utf8'); } catch (e) {}
    return send(res, 200, { post: post, body: body });
  }

  // A partir de acá: requiere autenticación
  if (!authed(req)) return send(res, 401, { error: 'No autorizado.' });

  // POST /api/posts  { post:{...}, body:"md" }  → crea o actualiza
  if (route === '/posts' && req.method === 'POST') {
    return readBody(req).then(function (b) {
      var p = b.post || {};
      var slug = String(p.slug || '').trim();
      if (!SLUG_RE.test(slug)) return send(res, 400, { error: 'Slug inválido (usá minúsculas, números y guiones).' });
      if (!String(p.title || '').trim()) return send(res, 400, { error: 'Falta el título.' });

      var clean = {
        slug: slug,
        title: String(p.title || ''),
        lead: String(p.lead || ''),
        excerpt: String(p.excerpt || ''),
        cat: String(p.cat || 'general'),
        // el icono de portada ya no se guarda: sale del set compartido por categoría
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

      var posts = readPosts();
      if (clean.featured) posts.forEach(function (x) { x.featured = false; });

      var idx = -1;
      posts.forEach(function (x, i) { if (x.slug === slug) idx = i; });
      if (idx >= 0) posts[idx] = clean; else posts.unshift(clean);

      try {
        if (!fs.existsSync(POSTS_DIR)) fs.mkdirSync(POSTS_DIR, { recursive: true });
        fs.writeFileSync(path.join(POSTS_DIR, slug + '.md'), String(b.body || ''), 'utf8');
        writePosts(posts);
      } catch (e) { return send(res, 500, { error: 'No se pudo guardar: ' + e.message }); }

      send(res, 200, { ok: true, created: idx < 0, post: clean });
    }).catch(function (e) { send(res, 400, { error: e.message === 'too-large' ? 'Contenido demasiado grande.' : 'Solicitud inválida.' }); });
  }

  // DELETE /api/posts/<slug>
  if (m && req.method === 'DELETE') {
    var dslug = decodeURIComponent(m[1]);
    var posts2 = readPosts().filter(function (p) { return p.slug !== dslug; });
    try {
      writePosts(posts2);
      var md = path.join(POSTS_DIR, dslug + '.md');
      if (fs.existsSync(md)) fs.unlinkSync(md);
    } catch (e) { return send(res, 500, { error: e.message }); }
    return send(res, 200, { ok: true });
  }

  send(res, 404, { error: 'Ruta no encontrada.' });
}

/* ---- static -------------------------------------------------------- */
function serveStatic(req, res, url) {
  var rel = decodeURIComponent(url.pathname);
  var full = path.normalize(path.join(ROOT, rel));
  if (full.indexOf(ROOT) !== 0) { res.writeHead(403); return res.end('Forbidden'); }

  fs.stat(full, function (err, st) {
    if (!err && st.isDirectory()) full = path.join(full, 'index.html');
    fs.readFile(full, function (e2, data) {
      if (e2) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<h1>404</h1>'); }
      var type = TYPES[path.extname(full).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type });
      res.end(data);
    });
  });
}

/* ---- server -------------------------------------------------------- */
http.createServer(function (req, res) {
  var url = new URL(req.url, 'http://localhost');
  if (url.pathname.indexOf('/api/') === 0 || url.pathname === '/api') {
    return handleApi(req, res, url);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, url);
}).listen(PORT, function () {
  console.log('\n  Platinum Blog backend escuchando en  http://localhost:' + PORT);
  console.log('  Editor:  http://localhost:' + PORT + '/blog/editor.html');
  console.log('  Clave del editor: ' + (process.env.BLOG_PASSWORD ? 'la de BLOG_PASSWORD' : 'la configurada en server.js (PASS_HASH)') + '\n');
});
