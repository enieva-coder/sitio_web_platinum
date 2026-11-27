# Cómo publicar en el blog

Hay **dos maneras** de publicar. La recomendada (un clic) usa el backend.

---

## Opción A — Publicar con un clic (con el backend) ★ recomendada

### 1. Encendé el servidor (una sola vez)
En la carpeta del proyecto (`D:\Test Platinum`), abrí una terminal y ejecutá:

```bash
node server.js
```

Vas a ver algo como `Platinum Blog backend escuchando en http://localhost:4321`.
Dejá esa ventana abierta mientras trabajás.

### 2. Abrí el editor
En el navegador: **http://localhost:4321/es/blog/editor.html**

Ingresá la clave de acceso. Vas a ver:

- la **lista de artículos** (con botones *Editar* y *Borrar*),
- el **formulario** y la **vista previa en vivo**,
- el botón **Publicar artículo**.

### 3. Escribí y publicá
Completás el formulario, escribís el contenido en Markdown, y tocás
**Publicar artículo**. Listo: el artículo queda **guardado y publicado** al instante
(el servidor escribe `posts.json` y el archivo `.md` por vos).

Para **editar** uno existente: clic en *Editar*, cambiás lo que quieras y *Publicar*.
Para **borrar**: clic en *Borrar*.

> Si publicás en tu computadora, recordá **subir los cambios a tu hosting / GitHub**
> para que se vean online. Si el servidor corre directamente en tu hosting, ya queda live.

---

## Opción B — A mano (sin backend, sitio 100% estático)

Sirve si abrís el editor desde un servidor estático común (sin `node server.js`).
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
(un hash SHA-256) en `server.js` (`PASS_HASH`) y en `api/_lib.js`
(`PASS_HASH_DEFAULT`). Con la huella el servidor sabe si la clave es correcta, pero
de la huella no se puede sacar la clave, siempre que la clave sea larga y al azar.

### Cambiar la clave
1. Elegí una clave nueva **larga y al azar** (20 caracteres o más, letras y números).
   Una clave corta o fácil de adivinar sí se puede descubrir a partir de la huella.
2. Calculá su huella en la consola del navegador (F12 → Console):
   ```js
   crypto.subtle.digest('SHA-256', new TextEncoder().encode('LaClaveNueva'))
     .then(b => console.log(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join('')));
   ```
3. Reemplazá la huella en `server.js` y en `api/_lib.js`, subí los dos archivos y
   reiniciá la aplicación en cPanel (*Setup Node.js App* → *Restart*).

También se puede usar otra clave sin tocar el código, con la variable de entorno
`BLOG_PASSWORD` del servidor: si existe, manda sobre la huella.

> **Seguridad.** La clave se valida solo en el servidor y después se usa un token de
> sesión de 8 horas. Nunca escribas la clave en sí en ningún archivo del sitio:
> `server.js` y los demás se pueden descargar desde la web.
