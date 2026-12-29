@AGENTS.md

# Convenciones del proyecto

## Capa de datos (regla dura)
- Todo dato pasa por `@/lib/api` (el index). Ningún componente, hook o página
  importa desde `lib/api/services/` directamente.
- No hay capa de mocks: todo dato viene siempre de la API real de Payload.
  La única excepción hardcodeada es `DEFAULT_STORE` en
  `lib/api/store-fallback.ts` (nombre, eslogan, WhatsApp, email) — se usa
  como fallback de `store.get()` cuando la API no responde, y en los
  error boundaries (`error.tsx`/`global-error.tsx`) para poder mostrar un
  canal de contacto real aunque el backend esté caído.
- Al agregar una entidad nueva: types → service interface → export en index.

## Estilos
- [Tailwind v4 / CSS Modules — según lo que elijas]. Colores/espaciados solo
  via tokens definidos en globals.css. Prohibido `bg-[#hex]` en componentes.

## Estructura
- `components/ui/` = primitivos sin dominio. `components/features/[entidad]/` = dominio.
- Server Components por defecto; `"use client"` solo con estado/eventos, y en
  el nivel más bajo posible.
- Páginas delgadas (~50 líneas): componen features, no implementan.

## Comandos
- `npm run build` debe pasar antes de dar por cerrada cualquier tarea.

<!-- flujo-github:inicio -->
## Flujo de trabajo Git / GitHub

Este repo usa la skill **`flujo-github`** (`.claude/skills/flujo-github/SKILL.md`). Cargala **siempre** antes de hacer un commit, crear o leer issues, crear ramas, abrir PRs, promover ramas o crear tags de versión.

Lo esencial:

- Ramas permanentes: `develop` (por defecto, integración) → `testing` (staging, imagen `:testing`) → `main` (sin imagen; las versiones salen de tags `vX.Y.Z`).
- Todo cambio arranca con un issue. Antes de arreglar algo, crear el issue.
- Nunca push directo a `develop`, `testing` ni `main`. Claude nunca mergea PRs: los de `remoto` los mergea GitHub Actions, el resto el usuario.
- **Rama `remoto` (activa en este repo):** las ramas de trabajo (`feat/N-slug`, `fix/N-slug`, `chore/N-slug`) salen de `remoto` y el PR va a `remoto` con `Closes #N`. Si pasan los checks se mergea solo, sin pedir confirmación. Ver "Modo remoto" en la skill.
- A `develop` llega un único PR `remoto → develop`, que Claude mantiene al día y **solo el usuario** revisa y mergea. Una rama va directo a `develop` únicamente si el usuario lo pide.
- Las ramas mergeadas se borran solas (workflow `cleanup-branches`). `main`, `testing`, `develop` y `remoto` no se borran nunca.
- Commits y títulos de PR en Conventional Commits, descripción en español e imperativo.
- Al empezar: `git config core.hooksPath` debe ser `.githooks`.

### Scopes de este repo

- Features (`src/components/features/`, `src/app/`): `home`, `catalog`, `product`, `cart`, `kits`, `flash`, `pedido`, `contacto`, `mundos`
- Transversales: `ui` (primitivos), `api` (`src/lib/api`), `seo` (metadata, sitemap, robots), `styles` (tokens/globals.css), `hooks`
- Infra: `docker`, `deps`, `release`

Para cambios que tocan varias features, se omite el scope.

### Comandos

- Tests: no hay suite de tests todavía.
- Lint: `npm run lint` (hoy tiene un error previo en `src/app/page.tsx`; en CI no bloquea hasta que se corrija).
- Build: `npm run build` (obligatorio antes de abrir un PR).

### Imágenes y deploy

- Imagen: `ghcr.io/manudiiez/ecommerce-cristianrios-client` — `:testing` al mergear en `testing`, `:vX.Y.Z` al crear un tag. `develop` y `main` no construyen imagen.
- Deploy de staging: Dokploy, por webhook (secret `DOKPLOY_DEPLOY_WEBHOOK_URL`) después de publicar `:testing`. Producción la elige el usuario en Dokploy por tag.
<!-- flujo-github:fin -->
