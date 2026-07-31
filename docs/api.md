# API — referencia para el dashboard

Documento de referencia técnica de la API REST de Payload que expone este proyecto. Pensado para construir un dashboard simplificado (crear/editar productos, ofertas, kits, etc.) sin tener que leer el código fuente del backend. Se irá ampliando a medida que el dashboard crezca.

> Los nombres de campos, tipos y slugs quedan en su forma literal (inglés/técnico), tal cual los devuelve la API. La prosa está en español.

## Índice

1. [Introducción](#1-introducción)
2. [Autenticación](#2-autenticación)
3. [Convenciones REST generales](#3-convenciones-rest-generales)
4. Colecciones:
   [`worlds`](#41-worlds-mundos) ·
   [`categories`](#42-categories-categorías) ·
   [`sizes`](#43-sizes-tamaños) ·
   [`finishes`](#44-finishes-acabados) ·
   [`products`](#45-products-productos) ·
   [`whatsapp-items`](#46-whatsapp-items) ·
   [`kits`](#47-kits) ·
   [`flash-deals`](#48-flash-deals-ofertas-relámpago) ·
   [`orders`](#49-orders-pedidos) ·
   [`media`](#410-media-imágenes) ·
   [`users`](#411-users-usuarios)
5. [Endpoints custom](#5-endpoints-custom)
6. [Carga de imágenes (media)](#6-carga-de-imágenes-media)
7. [Global `store`](#7-global-store)
8. [Recetas para las acciones más comunes](#8-recetas-para-las-acciones-más-comunes)

---

## 1. Introducción

- **Base URL:** `/api` (sin prefijo adicional; en local típicamente `http://localhost:3000/api`).
- Todo el intercambio es **JSON** (`Content-Type: application/json`), excepto la carga de archivos en `media` que es `multipart/form-data` (ver [sección 6](#6-carga-de-imágenes-media)).
- También existe **GraphQL** en `/api/graphql` (con playground en `/api/graphql-playground` en desarrollo), pero este documento cubre solo REST — es lo que necesita el dashboard.
- El admin de Payload (interfaz visual) vive en `/admin`, separado de la API.
- **CORS: no está configurado** en `payload.config.ts`. Si el dashboard se sirve desde otro dominio/puerto, las respuestas no van a poder leerse desde el browser hasta que se agregue una config `cors` en el backend, o se despliegue el dashboard en el mismo origen.

## 2. Autenticación

La colección `users` tiene `auth: true` sin overrides, así que todo es el comportamiento **default** de Payload:

| Endpoint | Método | Body | Respuesta |
|---|---|---|---|
| `/api/users/login` | POST | `{ "email": "...", "password": "..." }` | `{ user, token, exp }` + cookie `payload-token` (httpOnly) |
| `/api/users/logout` | POST | — | limpia la cookie |
| `/api/users/me` | GET | — | `{ user, token?, exp? }` del usuario autenticado (o `{ user: null }`) |
| `/api/users/refresh-token` | POST | — | renueva el token antes de que expire |
| `/api/users/forgot-password` | POST | `{ "email": "..." }` | dispara el mail de reseteo (requiere SMTP configurado) |
| `/api/users/reset-password` | POST | `{ "token": "...", "password": "..." }` | resetea la contraseña |

- **Duración del token:** 2 horas (default de Payload, no hay `tokenExpiration` custom).
- **Cómo autenticar el resto de los requests:** o bien la cookie `payload-token` (si el dashboard corre en el mismo origen y usa `credentials: 'include'`), o bien el header `Authorization: JWT <token>` devuelto por `/login` o `/me`.
- El campo `role` (`developer` | `store_owner`) tiene `saveToJWT: true`, así que **viaja adentro del JWT** — el dashboard puede leerlo directamente de la respuesta de `login`/`me` sin pedir nada aparte, para mostrar/ocultar funciones según el rol.
- No hay estrategia de API Key habilitada en `users` (`useAPIKey` no está seteado): solo login por cookie/JWT.

### Campos de `users`

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `email` | email | sí | agregado automáticamente por `auth: true`, único |
| `password` | text (write-only) | sí (al crear) | nunca se devuelve en las respuestas |
| `role` | select: `developer` \| `store_owner` | sí | default `store_owner`. **Solo un usuario `developer` puede asignarlo o cambiarlo** (en creación o edición); si un `store_owner` intenta enviarlo, el valor se ignora silenciosamente (restricción a nivel de campo, no tira error) |

**Access control de `users`:**

| Operación | Regla |
|---|---|
| `read` | un `developer` ve todos los usuarios; un `store_owner` solo ve usuarios con su mismo `role` |
| `create` | cualquier usuario autenticado |
| `update` / `delete` | mismo criterio que `read` |

## 3. Convenciones REST generales

Aplican igual a las 10 colecciones de catálogo/ventas (`worlds`, `categories`, `sizes`, `finishes`, `products`, `whatsapp-items`, `kits`, `flash-deals`, `orders` — no `media`, que se documenta aparte):

| Acción | Request |
|---|---|
| Listar | `GET /api/<coleccion>?where[...]=...&sort=...&limit=...&page=...&depth=...` |
| Obtener uno | `GET /api/<coleccion>/:id` |
| Crear | `POST /api/<coleccion>` con body JSON |
| Editar (parcial) | `PATCH /api/<coleccion>/:id` con body JSON — solo hace falta mandar los campos que cambian |
| Borrar | `DELETE /api/<coleccion>/:id` |

**Query params útiles para listar:**
- `where` — filtros, ej. `?where[world][equals]=<id>` o `?where[slug][equals]=jesus`.
- `sort` — ej. `?sort=order` o `?sort=-createdAt` (el `-` invierte el orden).
- `limit` / `page` — paginación (`limit=0` trae todos).
- `depth` — cuántos niveles de relaciones "populan" (ver abajo). Default `2`.
- `select` — para traer solo ciertos campos y aligerar la respuesta.

**`depth` — importante para todas las relaciones:**
Con `depth=0` las relaciones vienen como **id crudo** (string/number). Con `depth=1` o más, vienen **pobladas** como objeto completo del documento relacionado. Ejemplo sobre `products`:

```
GET /api/products/64f.../?depth=0
→ { "category": "64a1...", "world": "64b2...", "availableSizes": ["64c1...", "64c2..."] }

GET /api/products/64f.../?depth=1
→ { "category": { "id": "64a1...", "name": "Jesús", ... }, "world": { "id": "64b2...", "name": "Religioso", ... }, "availableSizes": [{ "id": "64c1...", "label": "15 cm", "price": 4500, ... }, ...] }
```
Para el dashboard: usar `depth=0` en listados grandes (más liviano) y `depth=1`/`2` cuando se necesita mostrar nombres/labels de las relaciones sin hacer requests aparte.

**Errores:** Payload responde con status `400` (validación), `403` (permisos), `404` (no encontrado) o `500`, y body:
```json
{ "errors": [{ "message": "texto del error, en español si es una validación custom del proyecto" }] }
```
Los mensajes de validación propios del proyecto (hooks) están en español y se documentan tal cual (literal) en cada colección más abajo, para que el dashboard pueda mostrarlos directamente al usuario o mapearlos a texto propio.

---

## 4. Colecciones

### 4.1 `worlds` (Mundos)

Los "mundos" (Religioso, Holístico, etc.) son la entidad raíz — todo lo demás cuelga de un mundo.

**Access:** `read` público (`anyone`) · `create`/`update`/`delete` cualquier usuario autenticado (`admins`).

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `slug` | text, único | sí | — | minúsculas, sin espacios/acentos. **Inmutable una vez creado** (bloqueado en `update`) |
| `name` | text | sí | — | |
| `kicker` | text | no | — | texto chico arriba del título |
| `blurb` | text | no | — | descripción breve |
| `order` | number | sí | `0` | orden de aparición; **los dos primeros por `order`** son los que se muestran como principales en el hero de la web |
| `accent` | select: `clay` \| `rose` \| `spice` | sí | — | color de acento del mundo en el diseño |

Orden por defecto en listados: `order` ascendente.

**Crear (mínimo):**
```json
{ "slug": "religioso", "name": "Religioso", "order": 1, "accent": "clay" }
```

**Editar (parcial):**
```json
{ "kicker": "Fe y devoción", "blurb": "Figuras religiosas en yeso, para el hogar y el altar." }
```

---

### 4.2 `categories` (Categorías)

Una categoría pertenece a un mundo y agrupa productos (`products.category`). No define ningún modo/tipo — eso ya no existe en el schema (ver [`whatsapp-items`](#46-whatsapp-items), que hoy es independiente de `categories`).

**Access:** `read` público · `create`/`update`/`delete` autenticado.

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `slug` | text, único | sí | — | inmutable una vez creado |
| `name` | text | sí | — | |
| `world` | relationship → `worlds` | sí | — | |
| `note` | textarea | no | — | nota interna, no se muestra en la web |
| `count` | number | — | — | **virtual, solo lectura** — cantidad de productos de la categoría, calculado en cada lectura. Nunca enviar este campo |

**Crear:**
```json
{ "slug": "jesus", "name": "Jesús", "world": "<id-de-world>" }
```

---

### 4.3 `sizes` (Tamaños)

**Esta es la tabla de precios de la tienda.** El precio de cada producto sale de acá — nunca se edita en el producto.

**Access:** `read` público · `create`/`update`/`delete` autenticado. Orden por defecto: `order` ascendente.

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `slug` | text, único | sí | — | inmutable una vez creado |
| `label` | text | sí | — | ej. `"15 cm"`, `"Chico"` |
| `world` | relationship → `worlds` | sí | — | un tamaño pertenece a un solo mundo |
| `price` | number, min 0 | sí | — | precio final, acabado **crudo**, en pesos sin decimales |
| `paintedPrice` | number, min 0 | sí | — | precio final, acabado **pintada** — es un precio **absoluto**, no un recargo sobre `price`. Validado: **no puede ser menor a `price`** (error: *"El precio pintado no puede ser menor al precio base."*) |
| `order` | number | sí | `0` | orden de aparición |

**Crear:**
```json
{ "slug": "r-15", "label": "15 cm", "world": "<id-religioso>", "price": 4500, "paintedPrice": 6300, "order": 2 }
```

---

### 4.4 `finishes` (Acabados)

Normalmente solo hay dos: `crudo` y `pintada`. **El slug `pintada` es literal en la lógica de precios** (ver [4.5](#45-products-productos)) — si se crea un acabado nuevo con otro slug, no usa `size.paintedPrice` aunque conceptualmente sea "pintado" (usa `size.price` igual que "crudo").

**Access:** `read` público · `create`/`update`/`delete` autenticado.

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `slug` | text, único | sí | inmutable una vez creado. **El valor `"pintada"` es especial** (ver arriba) |
| `label` | text | sí | |
| `sub` | text | no | subtítulo, ej. `"Sin pintar"` |
| `swatch` | text | no | color hex para mostrar una muestra visual, ej. `#d8c3a5`. Validado con regex `^#([0-9A-Fa-f]{3}){1,2}$` |

**Crear:**
```json
{ "slug": "crudo", "label": "Crudo", "sub": "Sin pintar", "swatch": "#d8c3a5" }
```

---

### 4.5 `products` (Productos)

La colección más compleja. **El precio nunca vive acá** — se deriva 100% de `sizes` + `finishes` + el `discount` opcional del producto (ver fórmula abajo). No existe ningún campo de precio en `products`.

**Access:** `read` público · `create`/`update`/`delete` autenticado.

Endpoint extra: [`GET /api/products/:slug/related`](#5-endpoints-custom).

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `slug` | text, único | sí | — | inmutable una vez creado |
| `name` | text | **condicional** | — | obligatorio salvo en el mundo Holístico (ver reglas por mundo abajo) |
| `internalCode` | text | **condicional** | — | código interno de la clienta (ej. `"CH 5"`), solo se muestra en la web si está completo. Obligatorio en el mundo Holístico, opcional en el resto (ver reglas por mundo abajo). Validado con regex `^[A-Za-z0-9 -]+$` (error: *"Solo se permiten letras, números, espacios y guiones."*) |
| `displayTitle` | text | — | — | **oculto/solo lectura**, no lo envíes. Se completa solo en el servidor con `name \|\| internalCode \|\| "Sin título"` — útil como título de fallback cuando `name` viene vacío (mundo Holístico) |
| `category` | relationship → `categories` | no | — | opcional. Si se envía, **debe coincidir en `world` con el producto** (se valida server-side) |
| `world` | relationship → `worlds` | sí | — | ver reglas por mundo abajo |
| `availableSizes` | relationship → `sizes`, hasMany | sí | — | todos deben pertenecer al mismo `world` del producto. En el mundo Holístico debe haber **exactamente 1** |
| `finishes` | relationship → `finishes`, hasMany | sí | — | |
| `images` | array | no | `[]` | ver estructura abajo |
| `blurb` | textarea | no | — | descripción |
| `tag` | text | no | — | ej. `"Nuevo"`, `"Más vendido"` |
| `featured` | checkbox | no | `false` | para destacados de la home |
| `featuredOrder` | number | no | — | solo relevante si `featured: true` |
| `discount` | group (opcional) | no | — | ver estructura abajo |

**Reglas condicionales por `world` (hook `beforeValidate`, mensajes literales):**
- Mundo **Holístico** (`world.slug === "holistico"`): `internalCode` es obligatorio (*"Los productos del mundo Holístico deben tener código interno."*) y `availableSizes` debe tener **exactamente un** tamaño (*"Los productos del mundo Holístico solo permiten un tamaño."*). `name` es opcional — alcanza con el código interno.
- Cualquier otro mundo (ej. Religioso): `name` es obligatorio (*"Los productos de este mundo deben tener nombre."*). `internalCode` es opcional y `availableSizes` puede tener varios tamaños.

**Estructura de `images[]`:**

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `image` | upload → `media` | sí | id de un documento de `media` ya subido (subir primero, ver [sección 6](#6-carga-de-imágenes-media)) |
| `cover` | checkbox | no (`false`) | si ninguna imagen tiene `cover: true`, el servidor fuerza automáticamente la primera como portada (hook `enforceSingleCover`) — **como máximo una puede quedar `true`**, si mandás varias en `true` el servidor las corrige a solo una |
| `size` | relationship → `sizes` | no | opcional; si se envía, **debe estar dentro de `availableSizes`** del mismo producto |
| `finish` | relationship → `finishes` | no | opcional; si se envía, **debe estar dentro de `finishes`** del mismo producto |

**Estructura de `discount` (grupo opcional):**

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `pct` | number, 1–99 | — | — | porcentaje de descuento |
| `label` | text | — | — | ej. `"20% OFF"` |
| `scope` | select: `all` \| `finish` | — | `all` | si es `finish`, el descuento solo aplica al acabado elegido en `finish` |
| `finish` | relationship → `finishes` | condicional | — | **requerido si `scope: "finish"`** (error si falta: *"Elegiste 'Solo un acabado' para el descuento: seleccioná a qué acabado aplica."*) |
| `sizeScope` | select: `all` \| `specific` | — | `all` | si es `specific`, el descuento solo aplica a los tamaños listados en `sizes` |
| `sizes` | relationship → `sizes`, hasMany | condicional | — | **requerido (no vacío) si `sizeScope: "specific"`** (error si falta: *"Elegiste 'Tamaños específicos' para el descuento: seleccioná al menos un tamaño."*) |

Si `scope: "finish"` y `sizeScope: "specific"` están **ambos** activos, el descuento solo aplica cuando se cumplen las dos condiciones a la vez.

**Fórmula de precio (nunca se envía, se calcula; usarla para mostrar previews en el dashboard, o llamar a [`/api/pricing/quote`](#5-endpoints-custom)):**
```
base = finish.slug === "pintada" ? size.paintedPrice : size.price
descuentoAplica = discount.pct > 0
  Y (discount.scope !== "finish"    O discount.finish === finish elegido)
  Y (discount.sizeScope !== "specific" O tamaño elegido ∈ discount.sizes)
precioFinal = descuentoAplica ? round100(base * (1 - pct/100)) : base
// round100 = redondeo al múltiplo de 100 más cercano
```
`paintedPrice` es un precio final absoluto (no un recargo sobre `price`) — ver [`sizes`](#43-sizes-tamaños).

**Otras validaciones cruzadas (hook `beforeValidate`, mensajes literales):**
- Mundo del producto ≠ mundo de la categoría (cuando hay `category`) → *"El mundo del producto debe coincidir con el mundo de su categoría."*
- Algún tamaño de `availableSizes` de otro mundo → *"Todos los tamaños seleccionados deben pertenecer al mismo mundo del producto."*
- `images[].size` fuera de `availableSizes` → *"Una de las imágenes tiene un tamaño que no está entre los tamaños disponibles del producto."*
- `images[].finish` fuera de `finishes` → *"Una de las imágenes tiene un acabado que no está entre los acabados disponibles del producto."*

**Crear (mínimo válido — mundo Religioso):**
```json
{
  "slug": "jesus-sagrado-corazon",
  "name": "Jesús Sagrado Corazón",
  "category": "<id-categoria-jesus>",
  "world": "<id-world-religioso>",
  "availableSizes": ["<id-size-r15>", "<id-size-r20>"],
  "finishes": ["<id-finish-crudo>", "<id-finish-pintada>"]
}
```

**Crear (mínimo válido — mundo Holístico, sin `name`, un solo tamaño):**
```json
{
  "slug": "hol-cuarzo-01",
  "internalCode": "CH 5",
  "world": "<id-world-holistico>",
  "availableSizes": ["<id-size-h-unico>"],
  "finishes": ["<id-finish-crudo>"]
}
```

**Crear (completo, con etiqueta, destacado y descuento parcial):**
```json
{
  "slug": "arcangel-miguel",
  "name": "Arcángel Miguel",
  "internalCode": "REL-ANG-002",
  "category": "<id-categoria-angeles>",
  "world": "<id-world-religioso>",
  "availableSizes": ["<id-r15>", "<id-r20>", "<id-r25>", "<id-r30>"],
  "finishes": ["<id-crudo>", "<id-pintada>"],
  "blurb": "Arcángel Miguel con espada.",
  "tag": "Edición limitada",
  "featured": true,
  "featuredOrder": 3,
  "discount": {
    "pct": 20,
    "label": "20% OFF en 15 y 20 cm",
    "scope": "all",
    "sizeScope": "specific",
    "sizes": ["<id-r15>", "<id-r20>"]
  }
}
```

**Editar (parcial — solo cambiar el descuento):**
```json
{ "discount": { "pct": 15, "label": "15% OFF", "scope": "all", "sizeScope": "all" } }
```

**Editar (parcial — vincular imágenes ya subidas):**
```json
{ "images": [{ "image": "<id-media-1>", "cover": true }, { "image": "<id-media-2>" }] }
```

---

### 4.6 `whatsapp-items`

Ítems simples (sahumerios, velas, bombitas de humo, etc.) — no tienen ficha de producto, solo un botón de "consultar por WhatsApp". **No están relacionados a `world` ni `category`** (son ítems planos; hoy se usan en la práctica para el mundo India, pero eso es un criterio de uso del admin, no una relación de datos). **Esta colección tampoco tiene campo `slug`** — se identifica por `name`.

**Access:** `read` público · `create`/`update`/`delete` autenticado.

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `name` | text | sí | único de facto en la práctica del seed, pero **no está marcado `unique` a nivel de schema** |
| `blurb` | text | no | descripción breve |
| `price` | number, min 0 | no | **solo informativo** — no se usa para carrito ni se valida contra tamaños/acabados |
| `images` | array (`{ image, cover }`) | no | mismo patrón que en `products`/`kits` — `enforceSingleCover` fuerza una sola portada |
| `waMessage` | textarea | no | mensaje prellenado que se abre en WhatsApp al hacer clic |

**Crear:**
```json
{
  "name": "Sahumerio Nag Champa",
  "blurb": "Caja x15 varillas de Nag Champa.",
  "waMessage": "Hola! Quiero consultar por el Sahumerio Nag Champa 🌿"
}
```

---

### 4.7 `kits`

Combos de **precio fijo**. El precio NO se calcula a partir de los ítems que lo componen — se define a mano en `price`/`regular`.

**Access:** `read` público · `create`/`update`/`delete` autenticado.

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `slug` | text, único | sí | inmutable una vez creado |
| `name` | text | sí | |
| `blurb` | textarea | no | |
| `images` | array (`{ image, cover }`) | no | mismo patrón que en `products` — `enforceSingleCover` fuerza una sola portada |
| `world` | relationship → `worlds` | sí | |
| `items` | array, mínimo 1 elemento | sí | ver estructura abajo |
| `price` | number, min 0 | sí | precio final del kit |
| `regular` | number, min 0 | **no** | precio de referencia "por separado", opcional. **Si se envía, debe ser mayor a `price`** — la validación solo corre cuando `regular` está presente |
| `note` | text | no | |
| `tag` | text | no | |

**Estructura de `items[]`:**

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `name` | text | condicional | **obligatorio solo si el ítem NO tiene `product`** (ítems que solo se venden "de palabra"/WhatsApp, sin ficha). Si el ítem sí tiene `product`, **este campo se sobreescribe automáticamente con el nombre del producto** aunque se envíe otra cosa |
| `qty` | number, min 1 | sí | |
| `product` | relationship → `products` | no | opcional |
| `size` | relationship → `sizes` | no | solo válido si hay `product`; **debe pertenecer a `availableSizes` de ese producto** |
| `finish` | relationship → `finishes` | no | solo válido si hay `product`; **debe pertenecer a `finishes` de ese producto** |

**Validaciones (mensajes literales):**
- `regular` presente y `regular <= price` → *"El precio de referencia debe ser mayor al precio final del kit."* (si `regular` no se envía, no hay validación)
- Ítem sin `product` y sin `name` → *"Los ítems sin producto necesitan un nombre visible (se usan para ítems que solo se venden por WhatsApp)."*
- `item.product` apunta a un producto inexistente → *"Uno de los ítems del kit tiene un producto que no existe."*
- `item.size` fuera de `availableSizes` del producto → *'El tamaño elegido no está entre los tamaños disponibles de "<nombre del producto>".'*
- `item.finish` fuera de `finishes` del producto → *'El acabado elegido no está entre los acabados disponibles de "<nombre del producto>".'*

**Crear:**
```json
{
  "slug": "kit-emprendedor-junior",
  "name": "Kit Emprendedor Junior",
  "blurb": "Figuras sin pintar en distintos tamaños, para arrancar a revender.",
  "world": "<id-world-religioso>",
  "price": 9000,
  "regular": 12000,
  "tag": "Para revender",
  "items": [
    { "qty": 1, "product": "<id-jesus-sagrado-corazon>", "size": "<id-r15>", "finish": "<id-crudo>" },
    { "qty": 1, "product": "<id-virgen-de-lujan>", "size": "<id-r15>", "finish": "<id-crudo>" },
    { "name": "Bolsa de exhibición de regalo", "qty": 1 }
  ]
}
```
(El campo `name` de los dos primeros ítems no hace falta enviarlo — se completa solo con el nombre del producto.)

---

### 4.8 `flash-deals` (Ofertas relámpago)

Ofertas por tiempo limitado, **independientes de productos y kits**, con su propio precio fijo. Slug de la colección: `flash-deals` (con guion).

**Access:** `read` público · `create`/`update`/`delete` autenticado.

Endpoint extra: [`GET /api/flash-deals/soonest`](#5-endpoints-custom).

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `slug` | text, único | sí | inmutable una vez creado |
| `name` | text | sí | |
| `kicker` | text | no | texto chico arriba del título |
| `blurb` | textarea | no | |
| `images` | array (`{ image, cover }`) | no | mismo patrón que `products`/`kits` |
| `price` | number, min 0 | sí | precio de oferta |
| `regular` | number, min 0 | sí | precio de referencia; **debe ser mayor a `price`** |
| `stockLeft` | number, min 0 | sí | stock restante |
| `stockTotal` | number, min 0 | sí | **`stockLeft` no puede ser mayor a este valor** |
| `endsAt` | date (día y hora) | sí | fecha/hora exacta de finalización. **Se guarda tal cual, nunca se recalcula sola.** Enviar como ISO string (ej. `"2026-08-02T23:59:00.000-03:00"`) |
| `variantGroups` | array | no | ejes de variación (ej. Talla, Color) — **puramente decorativo, no afecta el precio**. El frontend arma solo todas las combinaciones posibles |

**Estructura de `variantGroups[]`:**
```ts
{ slug: string, name: string, values: [{ slug: string, label: string }, ...] }  // mínimo 1 value
```

**⚠️ Importante sobre `endsAt` en las respuestas de lectura:** un hook `afterRead` convierte `endsAt` a **epoch milliseconds** (número) en toda respuesta `GET`/`find`. O sea: **se envía como ISO string al crear/editar, pero se recibe como número (`Date.now()`-like) al leer.** El dashboard tiene que manejar ambos formatos según si está armando un request o leyendo uno.

**Validaciones (mensajes literales):**
- `regular <= price` → *"El precio de referencia debe ser mayor al precio de oferta."*
- `stockLeft > stockTotal` → *"El stock restante no puede ser mayor al stock total."*
- Dos `variantGroups` con el mismo `slug` → *"El grupo de variación '<slug>' está repetido."*
- Dos `values` con el mismo `slug` dentro del mismo grupo → *"El valor '<slug>' está repetido dentro del grupo '<slug-grupo>'."*

**Crear (con variantes):**
```json
{
  "slug": "oferta-remera-argentina",
  "name": "Remera Selección Argentina",
  "kicker": "Solo por hoy",
  "blurb": "Remera oficial, 3 talles a elección.",
  "price": 12000,
  "regular": 16000,
  "stockLeft": 8,
  "stockTotal": 20,
  "endsAt": "2026-08-09T23:59:00.000-03:00",
  "variantGroups": [
    {
      "slug": "talla",
      "name": "Talla",
      "values": [
        { "slug": "m", "label": "M" },
        { "slug": "l", "label": "L" },
        { "slug": "xl", "label": "XL" }
      ]
    }
  ]
}
```

**Crear (sin variantes, una sola variante fija):**
```json
{
  "slug": "oferta-caja-vinos-valle-de-uco",
  "name": "Caja de Vinos Valle de Uco",
  "price": 45000,
  "regular": 58000,
  "stockLeft": 3,
  "stockTotal": 10,
  "endsAt": "2026-08-15T23:59:00.000-03:00"
}
```

**Editar stock (parcial):**
```json
{ "stockLeft": 2 }
```

---

### 4.9 `orders` (Pedidos)

**No es un cobro**: es la captura de contacto + detalle del carrito, para cerrar la venta por WhatsApp/email. `create` es público (lo llama la web al finalizar el pedido); leer/editar/borrar requiere estar autenticado.

**Access:** `create` público (`anyone`) · `read`/`update`/`delete` autenticado (`admins`).

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `code` | text, único | — | — | **generado en el servidor al crear** (`HNN-XXXXXX`). Nunca enviarlo |
| `status` | select: `nuevo` \| `contactado` \| `cerrado` \| `cancelado` | sí | `nuevo` | flujo: Nuevo → Contactado → Cerrado/Cancelado |
| `form` | group | — | — | ver abajo |
| `items` | array, mínimo 1 | sí | — | ver abajo |
| `count` | number | — (solo lectura) | — | **recalculado en el servidor** (suma de `qty`). Nunca enviarlo |
| `total` | number | — (solo lectura) | — | **recalculado en el servidor** (suma de `unitPrice * qty`). Nunca enviarlo |

**Estructura de `form` (datos de contacto y envío):**

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `nombre` | text | sí | — | |
| `tel` | text | sí | — | necesario para armar el link de WhatsApp |
| `email` | email | sí | — | |
| `envio` | group | sí | — | dirección de envío, ver estructura abajo |
| `notas` | textarea | no | — | |

**Estructura de `form.envio`:**

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `pais` | select | sí | `"argentina"` | única opción disponible hoy es `argentina`; solo lectura en el admin |
| `direccion` | text | sí | — | calle y número completos |
| `provincia` | select | sí | — | una de las 24 provincias argentinas, ver valores abajo |
| `departamento` | text | sí | — | departamento/partido/zona, ej. `"Godoy Cruz"` |
| `codigoPostal` | text | sí | — | |
| `direccionExtra` | text | no | — | piso/depto/habitación |

**Valores válidos de `form.envio.provincia`** (`value` a enviar → nombre visible):
`buenos-aires` (Buenos Aires) · `caba` (Ciudad Autónoma de Buenos Aires) · `catamarca` (Catamarca) · `chaco` (Chaco) · `chubut` (Chubut) · `cordoba` (Córdoba) · `corrientes` (Corrientes) · `entre-rios` (Entre Ríos) · `formosa` (Formosa) · `jujuy` (Jujuy) · `la-pampa` (La Pampa) · `la-rioja` (La Rioja) · `mendoza` (Mendoza) · `misiones` (Misiones) · `neuquen` (Neuquén) · `rio-negro` (Río Negro) · `salta` (Salta) · `san-juan` (San Juan) · `san-luis` (San Luis) · `santa-cruz` (Santa Cruz) · `santa-fe` (Santa Fe) · `santiago-del-estero` (Santiago del Estero) · `tierra-del-fuego` (Tierra del Fuego, Antártida e Islas del Atlántico Sur) · `tucuman` (Tucumán)

**Estructura de `items[]`** (el discriminador de tipo de línea es el campo `type`, **no** flags booleanos):

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `type` | select: `product` \| `kit` \| `flash` | sí | |
| `refId` | text | sí | **slug** del producto/kit/oferta (no el id de Mongo/Postgres) |
| `name` | text | sí | se puede mandar vacío/genérico — si `type` resuelve un doc real, el servidor lo completa con el nombre real si venía vacío |
| `sizeLabel` | text | no | se recalcula server-side para `type: "product"` |
| `finishLabel` | text | no | ídem |
| `variantLabel` | text | no | libre, no lo autocompleta ningún hook (pensado para variantes de `flash-deals`) |
| `unitPrice` | number | sí | **se recalcula siempre en el servidor** — el valor enviado por el cliente se ignora y se sobreescribe. Igual hay que mandar un número (pasa validación de "requerido") |
| `wasPrice` | number | — (solo lectura) | se completa solo si había descuento activo al momento del pedido |
| `qty` | number, min 1 | sí | |
| `sizeSlug` | text (oculto en admin) | **requerido si `type: "product"`** | slug de un `sizes` real |
| `finishSlug` | text (oculto en admin) | **requerido si `type: "product"`** | slug de un `finishes` real |

**Lógica server-side por tipo de línea (hook `beforeChange`, corre siempre, incluso en `PATCH`):**
- `type: "product"` → busca `sizes`/`products`/`finishes` por slug (`refId` = slug del producto). Si falta `sizeSlug`/`finishSlug` → *"Falta el tamaño o el acabado para el ítem '<name>'."* Si no encuentra alguno → *"El tamaño '<slug>' no existe."* / *"El producto '<refId>' no existe."* / *"El acabado '<slug>' no existe."* Calcula precio con la misma fórmula de [4.5](#45-products-productos) (incluye descuento si aplica).
- `type: "kit"` → busca `kits` por `slug === refId`. Si no existe → *"El kit '<refId>' no existe."* `unitPrice` = `kit.price` fijo (sin descuento).
- `type: "flash"` → busca `flash-deals` por `slug === refId`. Si no existe → *"La oferta '<refId>' no existe."* `unitPrice` = `deal.price` fijo.
- Tipo desconocido → *"Tipo de ítem desconocido: '<type>'."*

**Pedido mínimo configurable:** después de recalcular `total`, si el global [`store.minOrderTotal`](#7-global-store) es mayor a `0` y `total` queda por debajo, el `create` falla con `400`: *"El pedido debe superar el mínimo de $\<minOrderTotal\> para poder confirmarse."* (el monto en el mensaje es el valor configurado). Con `minOrderTotal: 0` el mínimo queda desactivado. Solo aplica a `create`, no a `PATCH`. Conviene consultar `GET /api/globals/store` antes de mostrar el checkout para poder validar en el frontend y no solo depender del error del servidor.

**Side-effect al crear (no cambia la respuesta, pero conviene saberlo):** en `create` se dispara automáticamente un email a `store.email` con el detalle del pedido, la dirección de envío y un link de WhatsApp al cliente. Si el envío de mail falla, el pedido **igual se crea** (el error queda solo en el log del servidor).

**Crear un pedido — solo productos:**
```json
{
  "form": {
    "nombre": "María Fernández",
    "tel": "+5491122334455",
    "email": "maria.fernandez@example.com",
    "envio": {
      "direccion": "Av. San Martín 1234",
      "provincia": "mendoza",
      "departamento": "Godoy Cruz",
      "codigoPostal": "5501"
    }
  },
  "items": [
    {
      "type": "product",
      "refId": "jesus-sagrado-corazon",
      "name": "Jesús Sagrado Corazón 15 cm Crudo",
      "sizeSlug": "r-15",
      "finishSlug": "crudo",
      "unitPrice": 0,
      "qty": 2
    }
  ]
}
```
(`unitPrice: 0` es un placeholder aceptado — el servidor lo recalcula igual. `form.envio.pais` no hace falta enviarlo, default `"argentina"`. `status`/`code`/`count`/`total` tampoco hace falta enviarlos.)

**Crear un pedido — mezcla producto + kit + oferta relámpago:**
```json
{
  "form": {
    "nombre": "Sofía Martínez",
    "tel": "+5491144556677",
    "email": "sofia@example.com",
    "envio": {
      "direccion": "Belgrano 550",
      "provincia": "cordoba",
      "departamento": "Capital",
      "codigoPostal": "5000",
      "direccionExtra": "Depto 3B"
    }
  },
  "items": [
    { "type": "product", "refId": "angel-de-la-guarda", "name": "Ángel de la Guarda 30 cm Pintada", "sizeSlug": "r-30", "finishSlug": "pintada", "unitPrice": 0, "qty": 1 },
    { "type": "kit", "refId": "kit-bienestar-holistico", "name": "Kit Bienestar Holístico", "unitPrice": 0, "qty": 1 },
    { "type": "flash", "refId": "oferta-remera-argentina", "name": "Remera Selección Argentina - Talla L", "variantLabel": "L", "unitPrice": 0, "qty": 2 }
  ]
}
```

**Editar solo el estado (dashboard marcando "contactado"):**
```json
{ "status": "contactado" }
```

---

### 4.10 `media` (Imágenes)

**Access:** `read` público (`() => true`) · `create`/`update`/`delete`: **cualquier usuario autenticado** (no hay reglas explícitas, aplica el default de Payload).

| Campo | Tipo | Requerido | Notas |
|---|---|---|---|
| `alt` | text | sí | texto alternativo de la imagen |
| *(el archivo en sí)* | upload | sí | ver [sección 6](#6-carga-de-imágenes-media) — se sube junto con `alt` en `multipart/form-data` |

Solo acepta `image/*`. Genera automáticamente 2 variantes (ver sección 6).

---

### 4.11 `users` (Usuarios)

Ver [sección 2 (Autenticación)](#2-autenticación) — ahí están los campos y el access control completos.

---

## 5. Endpoints custom

Además del CRUD estándar, hay 3 endpoints a medida:

### `POST /api/pricing/quote`

Cotiza el precio de una combinación producto + tamaño + acabado sin tener que traer los 3 documentos y calcular a mano en el dashboard. **No tiene control de acceso propio** (endpoint abierto, cualquiera puede llamarlo).

**Body:**
```json
{ "productSlug": "jesus-sagrado-corazon", "sizeSlug": "r-15", "finishSlug": "crudo" }
```
Los 3 campos son obligatorios — si falta alguno: `400` *"Faltan datos: productSlug, sizeSlug y finishSlug son requeridos."*

**Respuesta:**
```json
{ "price": 4500 }
```
o, si había descuento aplicado:
```json
{ "price": 3600, "was": 4500 }
```
(`was` = precio antes del descuento; solo aparece si el descuento aplicaba a esa combinación específica.)

**Errores:** `404` con `"Producto no encontrado"` / `"Tamaño no encontrado"` / `"Acabado no encontrado"` según cuál slug no exista.

Internamente usa la misma fórmula que [4.5](#45-products-productos): `base = finishSlug === "pintada" ? size.paintedPrice : size.price` (precio absoluto, no recargo).

### `GET /api/products/:slug/related`

Productos relacionados a uno dado: primero de la misma categoría, y si faltan para completar el `limit`, se rellena con productos del mismo mundo.

**Query param opcional:** `?limit=4` (default `4` si no se manda o no es un número positivo).

**Respuesta:**
```json
{ "docs": [ { "id": "...", "slug": "...", "name": "...", ... }, ... ] }
```

**Error:** `404` *"Producto no encontrado"* si el `:slug` no existe.

### `GET /api/flash-deals/soonest`

Devuelve la oferta relámpago activa que está por vencer más pronto (`endsAt` mayor a "ahora", ordenado ascendente, la primera). Útil para un banner/widget de "oferta del momento" en el dashboard.

**Respuesta:** el documento completo de la oferta, o `null` si no hay ninguna activa (sin envolver en `{docs}`).

---

## 6. Carga de imágenes (`media`)

Subir un archivo a Payload es **multipart/form-data**, no JSON. Patrón estándar:

```
POST /api/media
Content-Type: multipart/form-data

file: <binario de la imagen>
_payload: {"alt":"Jesús Sagrado Corazón 15 cm crudo"}
```

En fetch/JS:
```js
const form = new FormData()
form.append('file', fileInput.files[0])
form.append('_payload', JSON.stringify({ alt: 'Jesús Sagrado Corazón 15 cm crudo' }))

const res = await fetch('/api/media', {
  method: 'POST',
  body: form,
  headers: { Authorization: `JWT ${token}` }, // o cookie de sesión
})
const { doc } = await res.json()
// doc.id            -> usar este id en products.images[].image / kits.images[].image / etc.
// doc.url           -> imagen original
// doc.sizes.thumbnail.url -> 500x600, WebP, para grillas/listados
// doc.sizes.large.url     -> 1600px de ancho, WebP, para la ficha de producto
```

- Solo se aceptan mimetypes `image/*`.
- Las URLs (`url`, `sizes.thumbnail.url`, `sizes.large.url`) apuntan **directo a Cloudflare R2** (no a una ruta `/api/media/file/...` de Payload), porque el proyecto tiene `disablePayloadAccessControl: true` en el storage adapter.
- Flujo recomendado para el dashboard al crear un producto con fotos:
  1. Crear el producto primero (sin `images`, o con `images: []`).
  2. Subir cada imagen a `POST /api/media` (obteniendo un `id` por cada una).
  3. `PATCH /api/products/:id` con `{ "images": [{ "image": "<id-media>", "cover": true, ... }] }`.

---

## 7. Global `store`

Configuración general de la tienda (WhatsApp, contacto, redes). Es un **global**, no una colección: no tiene lista ni `id` — hay un solo documento.

**Access:** `read` público · `update`: cualquier usuario autenticado. (No existe `create`/`delete` en globals.)

| Endpoint | Método |
|---|---|
| `/api/globals/store` | GET (leer) |
| `/api/globals/store` | POST (actualizar) |

| Campo | Tipo | Requerido | Default | Notas |
|---|---|---|---|---|
| `name` | text | sí | `"Hanna · Yesos y Aromas"` | |
| `tagline` | text | no | — | |
| `whatsapp` | text | sí | — | **solo números**, sin `+`/espacios/guiones, formato internacional (ej. `5492610000000`). Validado con regex `^\d{6,15}$`. Sin este campo → *"Este campo es obligatorio."*; con formato inválido → *"Formato inválido. Usá solo números, sin '+' ni espacios. Ejemplo: 5492610000000."* |
| `whatsappDisplay` | text | no | — | formato legible para mostrar en la web, ej. `"+54 9 261 000-0000"` |
| `email` | email | sí | — | a esta dirección llegan los avisos de pedidos nuevos |
| `instagram` | text | no | — | usuario sin `@` |
| `minOrderTotal` | number, min 0 | sí | `30000` | monto mínimo del `total` de un pedido para poder crearlo (ver [4.9 `orders`](#49-orders-pedidos)). **`0` desactiva el mínimo** |

**Editar (parcial):**
```json
{ "whatsapp": "5492610000000", "whatsappDisplay": "+54 9 261 000-0000" }
```

**Editar el pedido mínimo:**
```json
{ "minOrderTotal": 0 }
```

---

## 8. Recetas para las acciones más comunes

### A. Crear un producto nuevo de cero

1. Confirmar que existan (o crear si faltan) el `world` y, opcionalmente, la `category` correctos:
   `GET /api/worlds?where[slug][equals]=religioso` / `GET /api/categories?where[slug][equals]=jesus`
2. Resolver los ids de los `sizes` y `finishes` que va a tener el producto (por slug, igual que arriba).
3. Chequear si el `world` elegido es Holístico (`slug === "holistico"`): si lo es, el producto necesita `internalCode` y **un solo** size en `availableSizes` (y `name` es opcional); si no, necesita `name` (ver reglas condicionales en [4.5](#45-products-productos)).
4. Crear el producto:
   ```
   POST /api/products
   { "slug": "...", "name": "...", "category": "<id>", "world": "<id>", "availableSizes": [...], "finishes": [...] }
   ```
5. (Opcional) Subir fotos con `POST /api/media` (ver [sección 6](#6-carga-de-imágenes-media)) y vincularlas con `PATCH /api/products/:id`.
6. (Opcional) Agregar `discount` en el mismo create o en un `PATCH` posterior.

### B. Crear una oferta relámpago con variantes

1. `POST /api/flash-deals` con `price`, `regular` (> `price`), `stockLeft` (≤ `stockTotal`), `stockTotal`, `endsAt` (ISO string futuro) y, si aplica, `variantGroups` (ver [4.8](#48-flash-deals-ofertas-relámpago)).
2. Recordar: al **leer** esa oferta después, `endsAt` viene como número (epoch ms), no como el string que se mandó.
3. Para bajar stock a medida que se vende: `PATCH /api/flash-deals/:id { "stockLeft": <nuevo valor> }`.

### C. Crear un kit combinando productos + ítem libre

1. Resolver los ids de los `products`/`sizes`/`finishes` que van a formar parte del kit.
2. `POST /api/kits` con `price` y, opcionalmente, `regular` (si se envía, debe ser `> price`) y el array `items` — para los ítems con `product`, no hace falta mandar `name` (se autocompleta); para ítems "de regalo"/WhatsApp sin producto, `name` es obligatorio (ver [4.7](#47-kits)).

### D. Cotizar un precio antes de armar un pedido

En vez de traer `products` + `sizes` + `finishes` y calcular a mano en el dashboard, usar directamente:
```
POST /api/pricing/quote
{ "productSlug": "...", "sizeSlug": "...", "finishSlug": "..." }
```
y usar `price`/`was` de la respuesta para mostrar el precio (tachado si `was` viene presente). Internamente compara contra `size.paintedPrice` (precio absoluto) cuando `finishSlug === "pintada"`, no un recargo.

### E. Mostrar el pedido mínimo en el checkout

1. `GET /api/globals/store` y leer `minOrderTotal`.
2. Si es `0`, no hay mínimo. Si es mayor a `0`, deshabilitar el botón de confirmar pedido (o mostrar un aviso) mientras el `total` del carrito calculado en el frontend sea menor a ese valor — así se evita depender solo del error `400` de `enforceMinOrder` al hacer `POST /api/orders`.
