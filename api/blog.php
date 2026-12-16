<?php
/* =====================================================================
 *  Platinum Ciberseguridad — backend del editor del blog (PHP)
 *  ---------------------------------------------------------------------
 *  Funciona en el hosting de cPanel tal cual, sin configurar nada.
 *  Escribe en  blog/posts.json  y  blog/posts/<slug>.md, los mismos
 *  archivos que lee el blog público.
 *
 *  Rutas (todas en este archivo, por parámetro r):
 *    GET  blog.php?r=posts               lista de artículos
 *    GET  blog.php?r=post&slug=<slug>    un artículo con su cuerpo
 *    POST blog.php?r=login   {password}               -> {token}
 *    POST blog.php?r=save    {token, post, body}      crea o actualiza
 *    POST blog.php?r=delete  {token, slug}            borra
 *  El token viaja en el cuerpo y no en la cabecera Authorization, porque
 *  muchos hostings la descartan antes de llegar a PHP.
 *
 *  Acá va solo el hash SHA-256 de la clave, nunca la clave: este archivo
 *  podría quedar a la vista. Para cambiar la clave, ver blog/COMO-PUBLICAR.md.
 * ===================================================================== */

// SHA-256 de la clave del editor
const PASS_HASH = 'f16f79fcd5cfebc9cc28d52b26906d8fed977468664d99862252efca02da92a2';
const TOKEN_TTL = 28800;          // 8 horas, en segundos
const SLUG_RE   = '/^[a-z0-9][a-z0-9-]{0,80}$/';
const MAX_BODY  = 2097152;        // 2 MB

$BLOG       = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'blog';
$POSTS_JSON = $BLOG . DIRECTORY_SEPARATOR . 'posts.json';
$POSTS_DIR  = $BLOG . DIRECTORY_SEPARATOR . 'posts';
/* Secreto para firmar las sesiones. Se crea solo la primera vez y queda
 * en un .php que, si alguien lo pide por la web, no muestra nada. */
$SECRET_FILE = __DIR__ . DIRECTORY_SEPARATOR . '_secreto.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

/* ---- helpers ------------------------------------------------------- */
function responder($code, $obj) {
  http_response_code($code);
  echo json_encode($obj, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function b64url($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64url_dec($s) { return base64_decode(strtr($s, '-_', '+/')); }
function txt($v, $def = '') { return is_scalar($v) ? (string) $v : $def; }

function secreto() {
  global $SECRET_FILE;
  if (is_file($SECRET_FILE)) {
    $s = include $SECRET_FILE;
    if (is_string($s) && strlen($s) >= 32) return $s;
  }
  $s = bin2hex(random_bytes(32));
  $ok = @file_put_contents($SECRET_FILE, "<?php\n// Generado automáticamente. No compartir.\nreturn '" . $s . "';\n", LOCK_EX);
  if ($ok === false) responder(500, array('error' => 'El servidor no puede escribir en la carpeta api/.'));
  return $s;
}
function firmar($payload) {
  $data = b64url(json_encode($payload));
  return $data . '.' . b64url(hash_hmac('sha256', $data, secreto(), true));
}
function token_ok($token) {
  if (!is_string($token) || strpos($token, '.') === false) return false;
  $p = explode('.', $token, 2);
  $esperado = b64url(hash_hmac('sha256', $p[0], secreto(), true));
  if (!hash_equals($esperado, $p[1])) return false;
  $payload = json_decode(b64url_dec($p[0]), true);
  return is_array($payload) && isset($payload['exp']) && $payload['exp'] > time();
}
function clave_ok($pass) {
  return hash_equals(PASS_HASH, hash('sha256', txt($pass)));
}

function leer_posts() {
  global $POSTS_JSON;
  $raw = @file_get_contents($POSTS_JSON);
  $arr = $raw === false ? null : json_decode($raw, true);
  return is_array($arr) ? $arr : array();
}
// Escribe a un temporal y lo renombra: nunca queda un posts.json a medias
function escribir($archivo, $contenido) {
  $tmp = $archivo . '.tmp' . bin2hex(random_bytes(4));
  if (@file_put_contents($tmp, $contenido, LOCK_EX) === false) return false;
  if (!@rename($tmp, $archivo)) { @unlink($tmp); return false; }
  return true;
}
function guardar_posts($posts) {
  global $POSTS_JSON;
  $json = json_encode(array_values($posts), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  return $json !== false && escribir($POSTS_JSON, $json . "\n");
}
function se_puede_escribir() {
  global $BLOG, $POSTS_JSON, $POSTS_DIR;
  return is_writable($BLOG) && (!file_exists($POSTS_JSON) || is_writable($POSTS_JSON))
    && (!is_dir($POSTS_DIR) || is_writable($POSTS_DIR));
}
function cuerpo_json() {
  $raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
  if (strlen($raw) > MAX_BODY) responder(413, array('error' => 'Contenido demasiado grande.'));
  $j = json_decode($raw, true);
  if (!is_array($j)) responder(400, array('error' => 'Solicitud inválida.'));
  return $j;
}
function md_de($slug) {
  global $POSTS_DIR;
  return $POSTS_DIR . DIRECTORY_SEPARATOR . $slug . '.md';
}

/* ---- rutas --------------------------------------------------------- */
$r = isset($_GET['r']) ? $_GET['r'] : '';
$metodo = $_SERVER['REQUEST_METHOD'];

if ($r === 'posts' && $metodo === 'GET') {
  responder(200, array('posts' => leer_posts()));
}

if ($r === 'post' && $metodo === 'GET') {
  $slug = txt(isset($_GET['slug']) ? $_GET['slug'] : '');
  if (!preg_match(SLUG_RE, $slug)) responder(400, array('error' => 'Slug inválido.'));
  foreach (leer_posts() as $p) {
    if (isset($p['slug']) && $p['slug'] === $slug) {
      $body = @file_get_contents(md_de($slug));
      responder(200, array('post' => $p, 'body' => $body === false ? '' : $body));
    }
  }
  responder(404, array('error' => 'No existe.'));
}

if ($metodo !== 'POST') responder(404, array('error' => 'Ruta no encontrada.'));
$b = cuerpo_json();

if ($r === 'login') {
  if (!clave_ok(isset($b['password']) ? $b['password'] : '')) {
    sleep(1); // frena los intentos al azar
    responder(401, array('error' => 'Clave incorrecta.'));
  }
  responder(200, array('token' => firmar(array('exp' => time() + TOKEN_TTL)), 'readOnly' => !se_puede_escribir()));
}

// A partir de acá: hace falta haber entrado con la clave
if (!token_ok(isset($b['token']) ? $b['token'] : '')) responder(401, array('error' => 'La sesión venció. Volvé a entrar.'));

if ($r === 'save') {
  $p = isset($b['post']) && is_array($b['post']) ? $b['post'] : array();
  $slug = trim(txt(isset($p['slug']) ? $p['slug'] : ''));
  if (!preg_match(SLUG_RE, $slug)) responder(400, array('error' => 'Slug inválido (usá minúsculas, números y guiones).'));
  $g = function ($k, $def = '') use ($p) { return txt(isset($p[$k]) ? $p[$k] : $def, $def); };
  if (trim($g('title')) === '') responder(400, array('error' => 'Falta el título.'));

  $limpio = array(
    'slug' => $slug, 'title' => $g('title'), 'lead' => $g('lead'), 'excerpt' => $g('excerpt'),
    'cat' => $g('cat', 'general'), 'author' => $g('author', 'Equipo Platinum'),
    'date' => $g('date'), 'readTime' => $g('readTime'), 'featured' => !empty($p['featured'])
  );
  if (isset($p['cta']) && is_array($p['cta'])) {
    $c = $p['cta'];
    $ct = function ($k, $def = '') use ($c) { return txt(isset($c[$k]) ? $c[$k] : $def, $def); };
    if ($ct('title') !== '' || $ct('text') !== '' || $ct('label') !== '' || $ct('href') !== '') {
      $limpio['cta'] = array('title' => $ct('title'), 'text' => $ct('text'),
        'label' => $ct('label') !== '' ? $ct('label') : 'Contactar',
        'href' => $ct('href') !== '' ? $ct('href') : '../contacto/index.html');
    }
  }

  $posts = leer_posts();
  if ($limpio['featured']) foreach ($posts as $i => $x) $posts[$i]['featured'] = false;
  $idx = -1;
  foreach ($posts as $i => $x) if (isset($x['slug']) && $x['slug'] === $slug) $idx = $i;
  if ($idx >= 0) $posts[$idx] = $limpio; else array_unshift($posts, $limpio);

  if (!is_dir($POSTS_DIR)) @mkdir($POSTS_DIR, 0755, true);
  if (!escribir(md_de($slug), txt(isset($b['body']) ? $b['body'] : '')) || !guardar_posts($posts)) {
    responder(500, array('error' => 'No se pudo guardar: el servidor no puede escribir en la carpeta blog/.'));
  }
  responder(200, array('ok' => true, 'created' => $idx < 0, 'post' => $limpio));
}

if ($r === 'delete') {
  $slug = txt(isset($b['slug']) ? $b['slug'] : '');
  if (!preg_match(SLUG_RE, $slug)) responder(400, array('error' => 'Slug inválido.'));
  $posts = array_values(array_filter(leer_posts(), function ($x) use ($slug) {
    return !(isset($x['slug']) && $x['slug'] === $slug);
  }));
  if (!guardar_posts($posts)) responder(500, array('error' => 'No se pudo guardar el cambio.'));
  if (is_file(md_de($slug))) @unlink(md_de($slug));
  responder(200, array('ok' => true));
}

responder(404, array('error' => 'Ruta no encontrada.'));
