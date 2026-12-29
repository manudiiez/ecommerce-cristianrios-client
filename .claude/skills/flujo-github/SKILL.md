---
name: flujo-github
description: Flujo de trabajo Git/GitHub genérico (ramas develop → testing → main, issue antes de cada cambio, Conventional Commits, PRs que mergea el usuario, promociones, imagen :testing, versiones con tags, hotfix, limpieza de ramas e instalación en un repo nuevo o existente). Usar SIEMPRE antes de hacer un commit, crear o leer issues, crear ramas, abrir PRs, promover ramas, sacar una versión, o cuando se pida instalar/ordenar el flujo en un repositorio.
---

# Flujo de trabajo GitHub

El repo usa tres ramas permanentes y ramas de trabajo cortas. **Nadie pushea directo a `develop`, `testing` ni `main`**: todo entra por Pull Request, y los PRs los mergea siempre el usuario, nunca Claude.

```
feat/42-filtro-precio ─┐
fix/57-precio-null ────┼─(PR squash)──▶ develop ──(PR merge)──▶ testing ──(PR merge)──▶ main ──▶ tag vX.Y.Z
chore/… ───────────────┘                  │                       │                      │
                                     solo checks          tests + imagen          nada; el tag crea
                                                          :testing / :sha-…        la imagen :vX.Y.Z
```

| Rama | Para qué | Quién escribe | Qué dispara CI |
|---|---|---|---|
| `develop` | Integración diaria. Rama por defecto del repo. De acá nacen todas las ramas de trabajo. | PRs (squash) desde ramas de trabajo; back-merge desde `main` | Checks de PR (título + política de ramas). **No construye imagen.** |
| `testing` | Staging. Lo que se va a probar completo. | Solo PR `develop → testing` (merge commit), lo abre el usuario o Claude si se le pide | Tests → si pasan, imagen `:testing` y `:sha-<commit>` (+ deploy de staging si está configurado) |
| `main` | Lo liberable. Cada tag es una versión candidata a producción. | Solo PR `testing → main` o `hotfix/* → main` (merge commit) | Push a `main`: **nada**. Push de tag `vX.Y.Z`: imagen `:vX.Y.Z` |

Qué versión corre en producción lo decide el usuario en su servidor de deploy (Dokploy, Coolify, etc.), eligiendo el tag de la imagen.

Los datos propios de cada repo (scopes, comandos de test/lint, nombre de imagen, secret del deploy de staging) viven en el bloque `flujo-github` del `CLAUDE.md` del repo, no en esta skill.

## Reglas que Claude nunca rompe

1. **Primero el issue.** Todo cambio de código (arreglo, mejora o funcionalidad) arranca con un issue. Si el usuario dice "arreglá X" o "quiero cambiar X" y no hay issue, Claude lo crea antes de tocar código, y el PR lo referencia con `Closes #N`.
2. Nunca `git push` a `develop`, `testing` o `main`. Nunca `--force` sobre ellas. Nunca borrar ni mover un tag `v*`.
3. Nunca mergear un PR (`gh pr merge` ni por API). Claude crea el PR, pasa el link y ahí termina; el usuario revisa y mergea en GitHub. Única variante: los PR hacia `remoto` los mergea GitHub Actions (ver "Modo remoto").
4. Nunca commitear en una rama permanente. Si estás en una, creá una rama de trabajo primero.
5. Todo commit y todo título de PR sigue Conventional Commits (ver abajo). Si el hook `commit-msg` rechaza un mensaje, se corrige el mensaje; nunca se usa `--no-verify`.
6. Nunca crear un tag de versión ni una release sin que el usuario lo pida explícitamente.
7. Nunca borrar `main`, `testing`, `develop` ni `remoto`. Las ramas de trabajo sí se borran cuando su PR se mergea (ver "Limpieza de ramas").
8. Antes de cualquier operación, `git fetch --prune` y verificar que el árbol de trabajo esté limpio (`git status --porcelain`). Si hay cambios ajenos a la tarea, preguntar antes de tocarlos.

Al empezar a trabajar en el repo, verificá que el hook esté activo: `git config core.hooksPath` debe devolver `.githooks`. Si no, ejecutá `git config core.hooksPath .githooks`.

## Conventional Commits

Formato: `tipo(scope opcional)!: descripción`

- **Tipos:** `feat` (funcionalidad nueva), `fix` (corrección), `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`, `style`, `revert`.
- **Descripción:** en español, imperativo, minúscula inicial, sin punto final, máximo 72 caracteres en la primera línea. Ej.: `fix(carrito): evitar total negativo al aplicar un cupón`.
- **Scope:** el módulo afectado. Usar los scopes definidos en el `CLAUDE.md` del repo; si ninguno encaja, omitirlo antes que inventar uno nuevo cada vez.
- **Cambio que rompe compatibilidad:** `!` después del tipo/scope **y** un pie `BREAKING CHANGE: qué se rompe y cómo migrar`. Importa sobre todo si otros sistemas consumen este repo (una API, un paquete, un contrato de datos).
- **Pie con el issue:** `Refs #N` en los commits intermedios.
- Un commit = un cambio coherente. Si el diff mezcla cosas, separalo en varios commits (`git add -p`).

Detalle, ejemplos y el mapeo a SemVer: `references/conventional-commits.md`.

## Ramas de trabajo

- Nacen **siempre** de `develop` actualizado (o de `remoto`, si el `CLAUDE.md` del repo lo tiene activo; ver "Modo remoto"): `git switch develop && git pull --ff-only && git switch -c <rama>`.
- Nombre: `<tipo>/<n°issue>-<slug-corto>` → `feat/42-filtro-precio`, `fix/57-precio-null`, `chore/88-actualizar-deps`.
- Tipos de rama válidos: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`, `style`, `revert`. Para urgencias en producción, `hotfix/` (ver Hotfix). El check `branch-policy` rechaza cualquier otro prefijo hacia `develop`.
- Vida corta: si `develop` avanzó, actualizar con `git rebase origin/develop` (es tu rama, se puede reescribir) y `git push --force-with-lease` **solo sobre la rama de trabajo**.

## Modo remoto

Aplica solo si el `CLAUDE.md` del repo dice que la rama `remoto` está activa. Sirve para que el usuario pida cambios desde el celular sin aprobar cada PR. Donde esta skill dice "desde `develop`" o "PR a `develop`" para una rama de trabajo, se usa `remoto`; todo lo demás (issue primero, convenciones, verificaciones) sigue igual.

```
fix/57-… ─(PR squash, automático)─▶ remoto ─(un solo PR, lo mergea el usuario)─▶ develop
```

En cada pedido:

1. **Sincronizar `remoto` con `develop`** antes de sacar la rama. Es el único push directo permitido a `remoto`:
   ```bash
   git fetch --prune && git switch remoto && git pull --ff-only
   git merge --no-edit origin/develop && git push origin remoto
   ```
   Si hay conflictos, `git merge --abort` y resolverlos en una rama `chore/…` con PR a `remoto`. Nunca `--force` sobre `remoto`.
2. Issue, rama desde `remoto`, commits, verificación local y PR a `remoto` con `Closes #N`.
3. El workflow `pr-checks` corre `pr-title`, `branch-policy` y `verify`; si pasan, el job `automerge` hace squash y borra la rama. Esperar el resultado. Si un check falla, corregir en la misma rama y volver a pushear; no saltearlo.
4. **Crear o actualizar el PR `remoto → develop`**, siempre después del merge anterior. Título convencional que resuma lo acumulado; cuerpo con la lista de cambios, cómo probarlos y un `Closes #N` por issue. Hay que editarlo en cada tanda: los merges de Actions no disparan checks, y es esa edición la que los corre sobre el último commit.
5. Pasarle al usuario ese link. Ese PR **no se mergea nunca** desde Claude.

A tener en cuenta:

- Los issues se cierran cuando `remoto` entra a `develop`, no antes.
- El PR `remoto → develop` se mergea con **"Create a merge commit"**, no squash: con squash las historias divergen y el PR siguiente vuelve a listar cambios ya integrados.
- Para que un PR a `remoto` espere revisión, abrirlo como draft: `automerge` lo ignora hasta que se marque como listo.
- Si un PR a `remoto` toca `.github/workflows/`, el token de Actions puede no tener permiso para mergearlo: queda abierto y lo mergea el usuario.
- Avisar en el resumen, y en el PR a `develop`, si el cambio incluye migraciones, borra datos o depende de que se despliegue antes el otro repo (panel / cliente).
- En sesiones de Claude en la nube `gh pr` y `gh issue` pueden fallar porque no hay GraphQL. Usar REST: `gh api repos/<owner>/<repo>/issues` y `.../pulls` con `-f title=… -f head=… -f base=… -F body=@archivo`.

## Tareas habituales

### "Arreglá X" / "Quiero cambiar X" / "Creá un issue porque pasa X"

1. Si falta información clave (pasos para reproducir, qué se esperaba, entorno: local / testing / producción y versión), preguntá lo mínimo necesario. Si no hay forma de preguntar, creálo con lo que hay y marcá lo faltante en el cuerpo.
2. Antes de crear, buscá duplicados: `gh issue list --state all --search "<palabras clave>"`. Si hay uno abierto que encaja, usá ese.
3. Creálo siguiendo la estructura de `.github/ISSUE_TEMPLATE/` (bug o feature), con el cuerpo en un archivo temporal:
   ```bash
   gh issue create --title "<descripción corta>" --label "bug,prioridad:alta" --body-file <archivo>
   ```
   Etiquetas: tipo (`bug`, `feature`, `mejora`, `chore`, `docs`), prioridad (`prioridad:critica|alta|media|baja`), `hotfix`. Bug en producción que bloquea → `prioridad:critica`.
4. Si el pedido era solo crear el issue, devolvé el número y el link. Si era arreglar o cambiar algo, seguí con "Resolvamos el issue N".

### "Mostrame los issues" / "¿qué hay pendiente?"

- `gh issue list --state open --limit 50 --json number,title,labels,assignees,updatedAt` y resumí agrupando por prioridad.
- Para uno en particular: `gh issue view N --comments`. Leé también los comentarios: ahí suele estar el contexto real.

### "Resolvamos el issue N"

1. `gh issue view N --comments` para entender el problema completo. Si es ambiguo, preguntá antes de codear.
2. Rama desde `develop`: `fix/N-slug` o `feat/N-slug` según el tipo del issue. Opcional: `gh issue develop N --base develop --name fix/N-slug --checkout` (vincula la rama al issue).
3. Para bugs, si el repo tiene tests: escribí primero un test que reproduzca el fallo, verificá que falla y después arreglá.
4. Corré los comandos de verificación del repo (tests, lint, build: están en el `CLAUDE.md`). No abras PR con verificaciones rotas.
5. Commits convencionales con `Refs #N`.
6. `git push -u origin <rama>` y abrí el PR a `develop`:
   ```bash
   gh pr create --base develop --title "fix(scope): descripción" --body-file <archivo>
   ```
   - El **título** del PR es el mensaje del commit final (squash), así que tiene que ser convencional.
   - El cuerpo sigue `.github/pull_request_template.md` e incluye `Closes #N`. Como `develop` es la rama por defecto, el issue se cierra solo cuando el usuario mergea. **No cierres el issue a mano.**
7. Pasá el link del PR con un resumen de qué cambió y cómo probarlo. Ahí termina: el usuario revisa y mergea en GitHub. Después del merge, la rama se borra sola en GitHub; en local: `git switch develop && git pull --ff-only && git branch -d <rama>`.

### "Pasá develop a testing" (promoción)

Normalmente la hace el usuario. Si se la pide a Claude:

1. `git fetch --prune`. Mostrá qué entra: `git log --oneline origin/testing..origin/develop`. Si no hay nada, decilo y no abras PR.
2. Si ya hay un PR abierto `develop → testing`, no crees otro; mostrá el existente.
3. Abrí el PR:
   ```bash
   gh pr create --base testing --head develop --title "chore(release): promover develop a testing" --body "<lista de cambios con sus PRs/issues>"
   ```
4. Recordale al usuario que se mergea con **"Create a merge commit"** (no squash). Si se hace squash, las ramas divergen y la próxima promoción trae conflictos falsos.
5. Al mergear, CI corre los tests y, si pasan, publica la imagen `:testing` (y dispara el deploy de staging si está configurado).

### "Pasá testing a main"

Igual que la anterior, con `--base main --head testing` y título `chore(release): promover testing a main`. Antes de abrir el PR, verificá que el último workflow de `testing` haya pasado: `gh run list --branch testing --limit 3`. Si falló, avisá y no abras el PR. Mergear a `main` no construye nada: la imagen de producción sale recién con el tag.

### "Sacá una versión" / "Creá el tag"

Solo cuando el usuario lo pide:

1. `git fetch --tags --prune`.
2. Calculá la versión sugerida: `bash .claude/skills/flujo-github/scripts/next-version.sh`. Lee los commits desde el último tag en `main`:
   - `BREAKING CHANGE` o `!` → major
   - `feat` → minor
   - `fix` o `perf` → patch
   - en `0.x`, un breaking change sube minor
3. Mostrale al usuario la versión sugerida y la lista de cambios, y esperá su confirmación. Si indica otra versión, usá esa.
4. Creá el tag anotado **sobre `origin/main`** y publicalo:
   ```bash
   git tag -a vX.Y.Z origin/main -m "vX.Y.Z"
   git push origin vX.Y.Z
   gh release create vX.Y.Z --verify-tag --generate-notes --title "vX.Y.Z"
   ```
5. CI construye la imagen `:vX.Y.Z`. El usuario la elige en su servidor de deploy para producción.

### Hotfix (bug en producción que no puede esperar el ciclo normal)

Se usa cuando `testing`/`develop` tienen cambios que todavía no deben ir a producción.

1. Issue con labels `bug,hotfix,prioridad:critica`.
2. **Si producción está rota, primero rollback**: en el servidor de deploy, volver a la imagen del tag anterior. Arreglar viene después.
3. Rama desde `main`: `git switch -c hotfix/N-slug origin/main`.
4. Fix mínimo (+ test si el repo tiene). Commit `fix(scope): …` con `Refs #N`.
5. PR `hotfix/N-slug → main` (merge commit). Cuerpo con `Fixes #N`. El issue no se cierra solo porque `main` no es la rama por defecto; cerralo con un comentario cuando esté desplegado y el usuario lo confirme.
6. Cuando el usuario mergea: tag patch (ver "Sacá una versión").
7. **Back-merge obligatorio:** PR `main → develop` con título `chore(release): back-merge vX.Y.Z a develop` y merge commit. Si no se hace, la próxima promoción pisa el fix.

## Limpieza de ramas

- Las ramas de trabajo las borra el workflow `cleanup-branches.yml` en GitHub apenas se mergea su PR. Nunca toca `main`, `testing` ni `develop`.
- **No se usa** la opción de GitHub "Automatically delete head branches": sin protección de ramas borraría `testing` al mergear `testing → main`, o `main` en un back-merge.
- Para limpiar ramas viejas que ya están completamente incluidas en `main` o `develop` (por ejemplo, después de instalar el flujo): `bash .claude/skills/flujo-github/scripts/prune-merged-branches.sh --dry-run`, mostrarle la lista al usuario y, con su OK, correrlo sin `--dry-run`. Borra en GitHub y en local, y nunca toca las tres ramas permanentes ni ramas con commits propios.

## Si algo sale mal

- **Rechazo del push por reglas del repo** (`GH013`, `protected branch`): estabas pusheando a una rama protegida. Mové tus commits a una rama de trabajo (`git switch -c fix/…`) y abrí un PR. Nunca pidas desactivar las reglas.
- **El hook `pre-push` bloqueó**: lo mismo. Está ahí a propósito.
- **El check `pr-title` falló**: editá el título (`gh pr edit N --title "…"`).
- **El check `branch-policy` falló**: el PR viene de una rama que no corresponde (ej. una rama de trabajo directo a `testing`, o un prefijo inválido). Cerralo y abrilo desde/hacia la rama correcta.
- **Conflictos en una promoción**: no los resuelvas en `testing` ni en `main`. Resolvelos en una rama `chore/resolver-conflictos-…` desde `develop` y mergeala a `develop` por PR; después promové.

## Instalar este flujo en un repositorio

Cuando el usuario pida "instalá / configurá / ordená el flujo de GitHub en este repo", seguí `references/instalacion.md` paso a paso. Resumen:

1. Diagnóstico sin tocar nada: plan de GitHub y visibilidad (los rulesets en repos privados requieren Pro/Team), ramas existentes, workflows actuales, PRs abiertos, `CLAUDE.md`.
2. Mostrar el plan y pedir confirmación.
3. `scripts/bootstrap.sh`: crea `develop` y `testing` desde `main` (sin tocar `main`), pone `develop` como rama por defecto, ajusta los métodos de merge y crea las etiquetas.
4. Issue + rama `chore/N-configurar-flujo-github` con workflows adaptados, hooks, plantillas, bloque en `CLAUDE.md`, permisos de Claude Code y esta skill. PR a `develop`.
5. `scripts/apply-rulesets.sh`: protege las tres ramas y los tags `v*`.
6. `scripts/prune-merged-branches.sh`: limpia las ramas viejas ya mergeadas, con OK del usuario.
7. Lista de pasos manuales que quedan, por ejemplo cambiar la imagen de staging a `:testing` en el servidor de deploy.

## Referencias

- `references/conventional-commits.md`: tipos, scopes, ejemplos buenos y malos, SemVer.
- `references/instalacion.md`: instalación en un repo nuevo o existente.
- `references/ci.md`: workflows de Actions y cómo adaptar los que ya existen.
- `templates/`: archivos que se copian al repo durante la instalación.
- `scripts/`: `bootstrap.sh`, `apply-rulesets.sh`, `install-files.sh`, `next-version.sh`, `prune-merged-branches.sh`.
