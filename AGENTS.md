# Agent Context — guarnold-portfolio

Sitio personal de Guarnold en **una sola app**: el portfolio (`/`), el CV público (`/cv`) y el editor
del CV (`/admin`). Lo que antes era `cv-formatter` vive acá, en `src/cv/`.

**Stack:** React 19 + Vite + TypeScript + Tailwind (compilado) + Supabase
**Owner:** Personal

> La metodología está instalada en parte: hay skills en `.claude/skills/` y `.agents/skills/` y guías en `docs/`.
> Plantilla completa: `guarnold-hub/base-proyectos/`. Este archivo y `README.md` son el contexto propio del repo.

## Hard rules (non-negotiable)

- El agente commitea en `dev` con pathspec y **no** pushea (ni `main` ni `dev`) salvo que el owner lo pida o el flujo lo necesite; el owner pushea por su cuenta: no se le recuerda, y antes de afirmar `ahead`/`behind` se hace `git fetch`. `main` está protegido: entra por PR desde `dev`.
- El PR de `dev` a `main` se abre solo cuando el owner pide el merge y lo siguiente es mergearlo. Un PR abierto corre GitHub Actions en cada push a `dev` y los minutos son limitados: un PR que queda esperando los gasta sin motivo. No se abre «para ir adelantando» ni «para que quede listo». El merge lo autoriza el owner para ese PR puntual; la autorización no se extiende al siguiente. Detalle: docs/reglas-de-trabajo.md.
- Branches: `main` = stable/prod · `dev` = daily work (default). ⊥ commit straight to `main`.
- **Done = all 3, actually run (⊥ assumed):** build clean · lint clean (where configured) · tests green (where they exist).
  Fails → report the real output. ⊥ `--no-verify` to dodge a hook.
- **Supabase project is SHARED** ("Guarnold Main": guarnote, pivot, este repo, ONE `auth.users`).
  Account ≠ app access. Write policies = `plataforma.has_app_access('cv-formatter')` **+ sesión aal2**
  (2FA; migración `cv_formatter_escritura_con_2fa`). anon = solo SELECT. Local: la cuenta con acceso de `db:local` tiene
  TOTP (`npm run totp:local`); en la base compartida de guarnold-id, solo el superadmin de demo lo tiene.
  🔴 ⊥ `auth.role() = 'authenticated'` as a write gate: it means "any account of ANY app" — that bug
  let every account edit the public CV. Model + playbook: `guarnold-hub/docs/acceso-por-app.md`.
- **El esquema y el id de app se llaman `cv-formatter`** (`src/lib/supabase.ts`, `tengo_acceso()`, las
  policies). ⊥ renombrar: la base es compartida y el nombre quedó en prod. El nombre del repo es el único
  que cambió.
- **Prod deploy = the CI** (`.github/workflows/desplegar-supabase.yml`, on merge to `main`): ⊥ `supabase db push`, ⊥ by hand.
  Config: `supabase/despliegue.json`. El modo de prueba contra una base local (`SUPABASE_DEPLOY_DB=docker:<contenedor>`) hace el `docker exec` por ssh al server (anfitrión de `STACK_SSH`/`SUPA_HOST` o el alias de `supa`; en CI, `docker` local). Planear el despliegue real se hace en CI.
  Migrations = `<14 digits>_<name>.sql`. The first one is `20260115000436_…`: that is the version prod has it
  registered under (⊥ compared against prod's SQL — no access).
- Access per app: `"cv-formatter".estado_editor()` (`si` | `sin_acceso` | `sin_2fa`) + `SinAcceso` / `Sin2FA`
  screens (UX only; policies are the rule). `tengo_acceso()` sigue existiendo (solo acceso, sin 2FA).
  SQL test: `npm run test:sql` (corre cada `supabase/tests/*.sql` en su transacción con ROLLBACK).
- **Sesión:** Guarnold ID mode turns on by DOMAIN: `guarnold.com.ar` (apex) **y** `*.guarnold.com.ar`
  (`src/lib/sesionCentral.ts`, `esDominioGuarnold`). Elsewhere, login propio en `/login`.
  ⊥ use `supabase.auth` outside `src/cv/lib/auth.ts`.
- **Un solo cliente Supabase** (`src/lib/supabase.ts`) para todo. ⊥ crear un segundo `createClient` con sesión:
  dos GoTrue con la misma `storageKey` se pisan (supabase-js avisa «Multiple GoTrueClient instances»).
- **Token de la cuenta central solo en las rutas del editor** (`/admin`, `/editor`, `/login`). En el resto
  (portfolio, `/cv`) el cliente va como anónimo: si no, cada visita pegaría a `id.guarnold.com.ar`.
- Tailwind is COMPILED (⊥ CDN): the CSP in `public/_headers` forbids third-party scripts. `npm run verificar:headers`.
- Non-trivial change → plan first. Touches DB, permissions, several files, or changes behavior → always.
- Verification agents (gap/contradiction hunting): a normal review is launched without asking; **ask the owner only before a big or expensive sweep** (many agents, Ultracode, a large workflow).
- Autonomía: terminar el trabajo hasta que quede bien; ⊥ "¿sigo?" ni pedir permiso para lo básico (commits en `dev`, archivos locales). Preguntar solo decisiones reales. Delegar: otro agente revisa y mergea a la rama de trabajo, el owner no lee diffs; `model` fijado, `sonnet` por defecto y `haiku` para lo mecánico. Resto de reglas (no descargar herramientas externas, Docker Desktop de la PC ⊥ prender, Docker del server con `supa` sin pedir permiso, documentar errores, pendientes a GuarNote, prioridad de escritura en seguridad): `docs/reglas-de-trabajo.md` §5, §7 y §8.

Detalle de la forma de trabajo, en el hub (repo hermano `guarnold-hub`; si no está en esta máquina, alcanzan las reglas de este archivo): `guarnold-hub/base-proyectos/docs/reglas-de-trabajo.md`, `guarnold-hub/base-proyectos/docs/guides/tareas-en-guarnote.md`, `guarnold-hub/base-proyectos/docs/principles/trabajo-con-varios-agentes.md` y `guarnold-hub/docs/docker-en-el-server.md`.

## Estructura

| Dónde | Qué |
|---|---|
| `src/` | El portfolio (Material You, `ThemeContext`; enrutado con `BrowserRouter`, antes `HashRouter`) |
| `src/cv/` | El CV: `pages/` (Home = `/cv`, Admin, Login), `components/`, `hooks/`, `lib/`, `types/`, `CvShell.tsx` |
| `src/lib/` | Lo compartido: cliente Supabase único, sesión central (`sesion-compartida.mjs`), enlaces `#/` viejos |
| `src/data/content.yml` | Respaldo del portfolio, y **también** lo importa el editor («Usar el portfolio de este sitio») |
| `supabase/` | Migraciones, `config.toml` (stack local), `roles.sql`, `tests/*.sql`, `despliegue.json` |
| `tools/` | `deploy/` (CI de Supabase), `headers/` (verificador de CSP), `local/` (stack Docker), `mcp/`, `scripts/` |
| `tests/integracion/` | PostgREST + RLS contra el stack local (`npm run test:integracion`) |
| `e2e/` | `portfolio-*.spec.ts` (puerto 3001, Supabase falso) · `cv-*.spec.ts` (puerto 5177, stack local) |
| `public/_headers`, `public/_redirects` | CSP/cabeceras de Netlify · SPA fallback `/* /index.html 200` |

**Alias:** `@/` = `src/`. Los módulos del CV importan `@/cv/...` y lo compartido `@/lib/...`.

## Rutas

- `/` `/trajectory` `/projects`: portfolio. `/cv`: CV público. `/admin` y `/editor`: editor. `/login`: login propio.
- Enlaces viejos `…/#/projects` se reescriben a `/projects` antes de montar (`index.tsx`, `src/lib/hashLegado.ts`).
- Ruta desconocida → `/` (catch-all del portfolio).
- El CV y el editor se cargan en diferido (`React.lazy` en `src/App.tsx`).
- `CvShell` pone `cv-activo` en `<body>`: los estilos globales de impresión/fondo del CV (`src/cv/cv.css`) van
  acotados a esa clase. ⊥ agregar un selector global (`body`, `html`, `*`, `section`) sin ese prefijo.
- Volver del login central: `volver` = `${origin}/admin`. El apex `https://guarnold.com.ar` **tiene que estar** en
  los orígenes permitidos de Guarnold ID (`plataforma.configuracion`, «Ajustes»).

## Context

- Lives in `D:/Repositorios_GitHub/personal/guarnold-portfolio` — a container of independent repos.
  The `AGENTS.md` at that root explains the whole setup.
- Owner's generic rules: `D:/Repositorios_GitHub/guarnold-hub/.claude/memory/` → start at `MEMORY.md`.
  Path ⊥ exists (other machine / external dev) → skip it, this file stands alone.
- What this project does → `README.md` here.
- Tareas y pendientes: ver la sección «Tareas → GuarNote» más abajo.

## Convenciones verificadas

- Clases condicionales de Tailwind con `cn()` (`src/utils.ts`: `clsx` + `tailwind-merge`).
- Lo de diseño, UI y UX del portfolio (paleta, tokens, estética, mobile/desktop) lo decide el owner y no se fija acá.

## Tareas → GuarNote

Proyecto en GuarNote: Portafolio
`project_id`: `29e84736-1d5d-4f7a-a2dc-3cbe68ba39a2`

Las tareas, los pendientes y su estado viven en GuarNote y se leen y escriben con su MCP (`mcp__guarnote__*`). No se crean `TODO.md` de pendientes ni archivos en `.agents/tasks/` (los que haya son historial de solo lectura).

Cómo se usa:
1. El `project_id` de arriba se pasa en **cada** llamada (`list_tasks`, `get_task`, `create_task`, `update_task`, `add_task_comment`). El token cubre toda la cuenta: sin `project_id` la llamada falla. Si el id no sirve, `list_projects` y buscar el título exacto.
2. Los estados son `planning`, `todo`, `doing`, `qa`, `done` y `canceled`. `in_progress`, `partial` y `blocked` no son estados: son el prefijo del comentario que se agrega en cada transición.
3. El número lo asigna la base. `#2026-0123` es `task_number: 123`.

Quién carga: la sesión principal. Un subagente no carga tareas por su cuenta: devuelve los pendientes en su informe. Solo lo hace si el pedido se lo indica y trae el `project_id`.

Si el MCP no responde: anotar en `.borrador-guarnote.md` (excluido en `.git/info/exclude`), seguir trabajando y avisar al owner. Cuando vuelve, se cargan las tareas y se borra el archivo.

Al cerrar un trabajo, los pendientes importantes se cargan con `create_task` sin preguntar y se avisan los números.

Formato, estados y flujo completos: `guarnold-hub/base-proyectos/docs/guides/tareas-en-guarnote.md` (solo en el hub, no se copia al repo).

## Desarrollo local

### Base local: Docker corre en el server, no en esta PC

Docker Desktop no se usa ni se prende. Todo lo local de Supabase se corre con `supa`, que acepta los mismos argumentos que `supabase`:

```
supa start        supa status        supa db reset
supa test db      supa migration new <nombre>      supa stop
```

`supa` copia `supabase/` al server, corre el CLI allá y abre túneles, así que `127.0.0.1` y los `.env` siguen igual. Elige solo el acceso SSH. Usarlo no requiere permiso.

- Nunca `supabase start`, `npx supabase <cmd>` ni `docker exec` en esta PC: fallan o le hablan a un Docker que no existe. En CI sí se usa `supabase`: ahí Docker es el del runner.
- `Permission denied (publickey)` no es el server caído: es la clave. No se tocan claves; se avisa al owner.
- Un stack sin uso se apaga solo a las 2 h y conserva los datos: `supa start` de nuevo.
- Docker que no es Supabase, accesos y límites del server: `docs/docker-en-el-server.md` del hub (cómo encontrar el hub: sección «Context»).
- Sin acceso al server: no hay base local. Un agente nunca usa un Docker local ni `supabase start`.
- `supabase/config.toml` tiene `project_id = "cv-formatter"`: es el nombre de la carpeta del stack en el server. No se cambia.
- Los scripts `npm run db:local*`, `test:sql` y `test:integracion` ya andan con el Docker del server: usan `tools/scripts/stack-local.mjs` (copia de la plantilla), que elige `supa` en la PC y `supabase` en CI, y corre `psql` dentro del contenedor por ssh si no hay `psql` local. El anfitrión sale de `STACK_SSH`, `SUPA_HOST` o del alias que `supa` ya eligió.


| Qué | Dónde / cómo |
|---|---|
| Puertos del portfolio (dev) | **3001** (`npm run dev`) — el default vive en `vite.config.ts` |
| Base compartida (dev, lo local ⊥ apunta a prod) | `npm run dev` (3001) lee `.env.development`: base de guarnold-id (`127.0.0.1:54391`, esquema `cv-formatter`). Previo: `npm run db:compartido` en `../guarnold-id` |
| Cuenta local (Guarnold ID en `localhost:5170`) | `npm run dev:cuenta` (modo `cuentalocal`, `.env.cuentalocal`) + `npm run dev` en `../guarnold-id` |
| Puerto de la app con stack local | **5177** (`npm run dev:docker` → `vite --mode docker`) |
| E2E del portfolio | **3001**, con Supabase falso por variables de entorno (sin base local) |
| E2E del CV | **5177**, `vite --mode docker` contra el stack local (necesita `db:local`) |
| Stack Supabase local (bloque 54380-54389, `guarnold-hub/PUERTOS.md`) | API **54381** · DB **54382** · shadow **54380** · Studio **54383** · SMTP (inbucket) **54384** · pooler **54389** (apagado) · analytics **54387** (apagado) |
| Levantar + migrar | `npm run db:local` (usa `supa` por debajo). Con base limpia: `npm run db:local:reset` o `supa db reset` |
| Parar el stack | `supa stop` |
| Config de la app | `.env.docker.local`, **generado** por `db:local` (gitignoreado). Plantilla: `.env.docker.local.example` |
| Cuenta CON acceso | `con-acceso@ejemplo.com` / `cv-local-1234` (`tools/local/entorno.mjs`) |
| Cuenta SIN acceso | `sin-acceso@ejemplo.com` / `cv-local-1234` |
| Unitarios (portfolio + CV + tools) | `npm test` (⊥ necesita base local) |
| Pruebas SQL | `npm run test:sql` |
| Integración (PostgREST + RLS real) | `npm run test:integracion` |
| E2E (Playwright, dos servidores) | `npm run test:e2e` |
| Typecheck | `npm run typecheck` |

Notas:

- **`--mode local` ⊥ existe**: Vite lo rechaza (choca con el postfijo `.local` de los `.env`). El modo
  es `docker` (el que lee `vite --mode docker`).
- **`db.migrations` está apagado** en `supabase/config.toml`: `plataforma` (`has_app_access`) vive en el
  repo de guarnold-id (cuenta central) y tiene que existir **antes** de las migraciones de acá.
  `tools/local/preparar-stack.mjs` lee todas las `../guarnold-id/supabase/migrations/*_plataforma_*.sql`
  en orden de versión (⊥ copia: dos copias divergen). Otro lugar: `GUARNOLD_ID_REPO=/ruta`.
- **`supabase/roles.sql`** crea el esquema `cv-formatter` vacío al arrancar: PostgREST ⊥ arranca si
  un esquema de `api.schemas` ⊥ existe (503), y las migraciones corren después de la API.
- Las migraciones se registran en `supabase_migrations.schema_migrations` (la tabla del CLI), así que
  `db:local` aplica solo las nuevas.
- Las pruebas SQL vacían `profiles` dentro de su transacción (la RPC toma el primer perfil); el ROLLBACK
  devuelve el perfil del `db:local`.
- `dist/` y `test-results/` son artefactos: ⊥ se versionan.

### Importar el portfolio al editor

«Importar desde portfolio» (`src/cv/components/editor/ImportarPortfolio.tsx`) toma un `content.yml`
y lo **mezcla en el estado sin guardar**: el owner revisa el resumen y aprieta «Guardar». Hay dos fuentes:
«Usar el portfolio de este sitio» (el `src/data/content.yml` empaquetado, con `?raw`) y «Elegir content.yml».
La lógica es pura (`src/cv/lib/importarPortfolio.ts`, con tests en `src/cv/lib/__tests__/`). Fixture:
`tests/fixtures/content.yml`.

- Lo que trae el YAML pisa; lo que ⊥ existe se agrega con `enCv: false`. Los ítems se emparejan por
  nombre normalizado (sin paréntesis, sin tildes) o por `slug` en proyectos.
- **Foto**: `identity.avatar_url` es `/assets/profile.jpg`, un archivo de ESTE sitio (`public/assets/`): se ve en
  el CV sin aviso.
- `location.background_image` ⊥ tiene destino en la base: se omite con aviso.

### Portfolio: fuentes de datos

`src/services/dataService.ts`: la RPC `"cv-formatter".portfolio_publico()` con el cliente anónimo; si falla
o ⊥ hay configuración (`supabaseConfigurado`), usa `src/data/content.yml`. ⊥ se mezclan: o una o la otra.

## Mails transaccionales (Resend)

Si la app manda mails (de Auth o propios), seguir las guías copiadas de la plantilla del hub: `docs/guides/secretos-y-configuracion.md` (dos claves: #1 para el SMTP de Supabase, #2 para el servidor propio), `docs/guides/dns-email-dominio.md` (dominio y DNS) y `docs/guides/transactional-emails.md` (Edge Function o Netlify).

## Learnings

- Una CSP con `img-src https:` a secas es un canal de exfiltración: los orígenes de imagen se listan a mano
  (hoy: `images.unsplash.com` y el Storage de Supabase). `verificar-headers.mjs` lo rechaza.
- Las cabeceras de `public/_headers` solo se sirven en `vite preview` (ver `tools/headers/preview-headers.ts`):
  el dev server necesita scripts inline del HMR.
- Un test de la RPC que hace `goto` por cada página cuenta una llamada por página (cada `goto` recarga el
  documento y el servicio cachea por documento). Navegar dentro de la app.
- El entorno de jsdom da `import.meta.url` con esquema `http:`: los tests que leen archivos con
  `fileURLToPath` van con `// @vitest-environment node`.
- Learning specific to THIS repo → document it HERE, versioned with the code.
  Useful in ANY project → belongs in the hub, ⊥ here.
