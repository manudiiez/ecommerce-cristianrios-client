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