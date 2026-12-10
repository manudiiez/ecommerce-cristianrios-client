# Conventional Commits

Especificación base: https://www.conventionalcommits.org/es/v1.0.0/

## Estructura

```
tipo(scope)!: descripción corta en imperativo

Cuerpo opcional: el porqué del cambio, no el qué (el qué ya está en el diff).
Líneas de hasta ~100 caracteres.

BREAKING CHANGE: qué deja de funcionar y cómo migrar
Refs #42
```

## Tipos

| Tipo | Cuándo | Efecto en la versión |
|---|---|---|
| `feat` | Funcionalidad nueva visible para quien usa el producto | minor |
| `fix` | Corrige un comportamiento incorrecto | patch |
| `perf` | Mejora de rendimiento sin cambiar el comportamiento | patch |
| `refactor` | Reestructura código sin cambiar el comportamiento | — |
| `docs` | Solo documentación | — |
| `test` | Agrega o corrige tests | — |
| `build` | Dependencias, Dockerfile, empaquetado | — |
| `ci` | Workflows de GitHub Actions | — |
| `chore` | Mantenimiento que no encaja en lo anterior (configs, promociones de rama) | — |
| `style` | Formato, espacios; nada de lógica | — |
| `revert` | Revierte un commit anterior | según lo revertido |

Cualquier tipo con `!` o con `BREAKING CHANGE:` en el pie sube **major**. En `0.x` sube **minor**.

## Scopes

Son el módulo afectado, en minúscula y sin espacios. Cada repo define su lista en el bloque `flujo-github` de su `CLAUDE.md`, a partir de su estructura de carpetas. Ejemplos de lo que suele haber:

- **Backend / API:** nombres de recursos o módulos (`users`, `orders`, `auth`, `db`, `migrations`, `workers`, `config`), integraciones externas (`payments`, `email`)
- **Frontend:** páginas o features (`home`, `catalogo`, `producto`, `carrito`, `checkout`), y capas transversales (`ui`, `api`, `seo`)
- **Infra:** `docker`, `deps`, `release`

Para cambios transversales, se omite el scope.

## Ejemplos

Buenos:

```
feat(catalogo): agregar filtro por rango de precio
fix(payments): reintentar el cobro cuando el proveedor devuelve 429
perf(images): generar miniaturas en el build en lugar de en cada request
refactor(api): extraer cliente HTTP común para todos los servicios
build(docker): usar imagen base node 20-alpine
ci: construir imagen :testing solo si pasan los tests
chore(release): promover develop a testing
feat(api)!: cambiar el formato de precio a objeto {amount, currency}

BREAKING CHANGE: `price` pasa de número a `{amount, currency}`. Los clientes deben leer `price.amount`.
```

Malos, y por qué:

| Mensaje | Problema |
|---|---|
| `arreglos varios` | No tiene tipo; "varios" indica que hay que dividir el commit |
| `fix: Arreglado el bug.` | Debe ir en imperativo, con minúscula inicial y sin punto |
| `feat(catalogo): agregar filtro y corregir login y actualizar deps` | Son tres commits distintos |
| `update` | No tiene tipo ni dice nada |
| `fix(Catalogo): …` | El scope va en minúscula |

## Commits que el hook acepta sin validar

- Mensajes que arrancan con `Merge ` (merges de promoción y back-merge)
- `Revert "…"` generados por `git revert`
- `fixup!` y `squash!`, que se usan con `git rebase -i --autosquash` antes de abrir el PR

## Squash y títulos de PR

Los PRs a `develop` se mergean con **squash**, y el repo está configurado para que el commit resultante use el **título del PR**. Por eso:

- El título del PR es lo que queda en el historial y lo que lee `next-version.sh`.
- Los commits intermedios de la rama igual se validan con el hook, pero lo que más importa es el título.
- Si el PR mezcla un `feat` y un `fix`, el título lleva el tipo de mayor impacto (`feat`).
