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

El editor pide una clave (la definida por el administrador del sitio).

### Cambiar la clave
- **Con backend:** arrancá el servidor con la variable de entorno, por ejemplo:
  ```bash
  set BLOG_PASSWORD=MiClaveNueva && node server.js     # Windows (cmd)
  $env:BLOG_PASSWORD="MiClaveNueva"; node server.js     # Windows (PowerShell)
  ```
  La clave nunca queda escrita en el código.
- **Sin backend (modo manual):** generá el hash de tu clave (consola del navegador, F12):
  ```js
  crypto.subtle.digest('SHA-256', new TextEncoder().encode('MiClaveNueva'))
    .then(b => console.log(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join('')));
  ```
  Copiá el hash y reemplazá `var STATIC_HASH = '...'` en `editor.html`
  (y `var PASS_HASH = '...'` en `server.js` si también usás el backend).

> **Seguridad.** Con backend, la clave se valida en el servidor y se usa un token de
> sesión: es seguridad real. El modo manual (sin backend) es solo un deterrente. Para
> exponer el editor en internet, protegé además la ruta a nivel de hosting o usá HTTPS.
