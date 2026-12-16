# Cómo publicar en el blog

Hay **dos maneras** de publicar. La recomendada (un clic) es desde el sitio publicado.

---

## Opción A — Publicar con un clic desde el sitio ★ recomendada

El backend es **`api/blog.php`**: corre en el hosting de cPanel tal cual, sin
configurar nada (no hace falta Node). Guarda directamente en `blog/posts.json` y en
`blog/posts/<slug>.md`, que son los archivos que lee el blog.

### 1. Abrí el editor
En el navegador: **https://www.platinumciber.com/blog/editor.html**

Ingresá la clave de acceso. Vas a ver:

- la **lista de artículos** (con botones *Editar* y *Borrar*),
- el **formulario** y la **vista previa en vivo**,
- el botón **Publicar artículo**.

### 2. Escribí y publicá
Completás el formulario, escribís el contenido en Markdown, y tocás
**Publicar artículo**. Listo: el artículo queda **publicado al instante**.

Para **editar** uno existente: clic en *Editar*, cambiás lo que quieras y *Publicar*.
Para **borrar**: clic en *Borrar*.

> **Ojo al subir una versión nueva del sitio.** Los artículos viven en el servidor
> (`blog/posts.json` y `blog/posts/`). Antes de reemplazar el sitio con un zip,
> **descargá esos dos desde cPanel** y ponelos en el zip, o no los sobrescribas:
> si no, se pierde lo publicado desde el editor.

> Si el editor dice *“El servidor no puede guardar”*, en cPanel poné permisos `755`
> a las carpetas `blog` y `blog/posts`, y `644` a `blog/posts.json`.

---

## Opción B — A mano (sin backend, sitio 100% estático)

Sirve si el editor no puede guardar en el servidor.
El editor entra en **modo manual** y, en vez de publicar solo, te **genera los archivos**
para que los pegues. Son **2 pasos**:

### Paso 1 — Registrar el artículo en `posts.json`
El editor te muestra un bloque en *“Exportar · entrada para posts.json”*. Copialo y
pegalo dentro del arreglo de **`posts.json`** (al principio = más reciente). Ejemplo:

```json
{
  "slug": "mi-nuevo-articulo",
  "title": "Título del artículo",
  "lead": "La bajada, 1–2 frases.",
  "excerpt": "Resumen para la tarjeta del listado.",
  "cat": "defensiva",
  "glyph": "🛡️",
  "author": "Tu Nombre",
  "date": "27 jun 2026",
  "readTime": "6 min",
  "featured": true
}
```

> Acordate de la **coma** entre objetos `{ }` del arreglo.

### Paso 2 — Crear el archivo de contenido
Descargá (o copiá) el `.md` que genera el editor y guardalo en la carpeta
**`posts/`** con el mismo `slug`: `posts/mi-nuevo-articulo.md`.

También podés escribir el `.md` a mano en Markdown:

```markdown
Primer párrafo de introducción.

## Un subtítulo

Texto con **negrita**, *cursiva*, `código` y [un enlace](https://ejemplo.com).

- Una lista
- Otro punto

> Una cita destacada.
```

---

## Categorías (`cat`)

| valor       | etiqueta y color de portada |
|-------------|------------------------------|
| `ia`        | IA Generativa (azul/cian)    |
| `quantum`   | Quantum-Safe (índigo)        |
| `endpoints` | Endpoints (teal)             |
| `defensiva` | Defensiva (azul oscuro)      |
| `general`   | Ciberseguridad (azul)        |

El **título no va dentro del `.md`** (sale de `posts.json`).

---

## Acceso (clave)

El editor pide una clave. En el código **no está la clave, solo su huella**
(un hash SHA-256), en `api/blog.php` (`PASS_HASH`). Con la huella el servidor sabe
si la clave es correcta, pero de la huella no se puede sacar la clave, siempre que
la clave sea larga y al azar.

### Cambiar la clave
1. Elegí una clave nueva **larga y al azar** (20 caracteres o más, letras y números).
   Una clave corta o fácil de adivinar sí se puede descubrir a partir de la huella.
2. Calculá su huella en la consola del navegador (F12 → Console):
   ```js
   crypto.subtle.digest('SHA-256', new TextEncoder().encode('LaClaveNueva'))
     .then(b => console.log(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join('')));
   ```
3. Reemplazá la huella en `api/blog.php` y subí ese archivo a cPanel. Listo.
   (Si usás el servidor local `server.js` o `api/_lib.js`, cambiala ahí también.)

> **Seguridad.** La clave se valida solo en el servidor y después se usa un token de
> sesión de 8 horas, firmado con un secreto que `api/blog.php` crea solo la primera
> vez (`api/_secreto.php`, no se comparte ni va al repositorio). Nunca escribas la
> clave en sí en ningún archivo del sitio: se pueden descargar desde la web.
