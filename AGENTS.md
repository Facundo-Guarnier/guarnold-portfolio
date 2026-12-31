# Agent Context — guarnold-portfolio

Sitio personal de Guarnold en **una sola app**: el portfolio (`/`), el CV público (`/cv`) y el editor
del CV (`/admin`). Lo que antes era `cv-formatter` vive acá, en `src/cv/`.

**Stack:** React 19 + Vite + TypeScript + Tailwind (compilado) + Supabase
**Owner:** Personal

> La metodología está instalada en parte: hay skills en `.claude/skills/` y guías en `docs/`.
> Plantilla completa: `guarnold-hub/base-proyectos/`. Este archivo y `README.md` son el contexto propio del repo.

<!-- flujo-comun:inicio -->
## Flujo de trabajo común

Este bloque es idéntico en todos los repos del owner: se copia literal desde la plantilla del hub y `tools/verificar-agentes.mjs` lo compara. Lo propio de cada proyecto va fuera de él.

### Git

- Los commits van en `dev`, con staging explícito (`git add <archivo>`, nunca `git add -A` ni `git add .`) y solo cuando la tarea está completa y verificada.
- `main` es producción: entra solo por PR desde `dev`, con todos los tests en verde, y el merge lo autoriza el owner para ese PR puntual. Nunca un commit ni un push directo a `main`, ni un merge con algo en rojo, salteado o sin correr. Si una protección traba, se arregla la causa: no se afloja.
- Con la tarea completa y verificada, el agente commitea y pushea a `dev` (o a la rama de trabajo que corresponda) sin esperar que se lo pidan; nunca a `main`.
- El PR se abre solo cuando el owner pide el merge y lo siguiente es mergearlo: no se abre «para ir adelantando».
- Un push a `dev` no corre nada en GitHub Actions: los minutos son limitados y ningún workflow se dispara con un push a una rama que no sea `main`. El CI corre en el PR a `main`, y cada push con el PR abierto lo repite entero. Por eso todo se prueba en la PC antes de abrirlo, y las correcciones se juntan en un solo push.
- Antes de commitear se verifica en qué rama está el checkout, y antes de afirmar que un repo está al día o atrasado se hace `git fetch`.
- Nunca `--no-verify` para esquivar un hook.

### Supabase

- **Producción** se lee por el MCP de solo lectura y un agente nunca escribe en ella: los cambios llegan por el despliegue (CI al mergear a `main`).
- **Desarrollo y tests** corren contra la base local, en el Docker del server, con `supa <cmd>` (mismos argumentos que `supabase`; usarlo no requiere permiso).
- Nunca `supabase start`, `npx supabase <cmd>`, `docker exec` local ni Docker Desktop. En CI sí se usa `supabase`: ahí Docker es el del runner.
- Si el repo todavía no tiene el MCP configurado, no se toca prod y las migraciones quedan como archivo.

### Tareas

- Las tareas viven en GuarNote, por el MCP `guarnote`, con el `project_id` del repo en cada llamada (sección «Tareas → GuarNote»). Las carga la sesión principal; un subagente devuelve los pendientes en su informe.
- Si el MCP falla, se anota en `.borrador-guarnote.md`, se sigue trabajando y se avisa al owner.

### Estilo de trabajo

- Se termina el trabajo sin pedir permiso para lo básico: nada de «¿sigo?».
- Las decisiones reales se le preguntan al owner como opción múltiple en el chat, con la opción recomendada primero.
- Se cuestiona el pedido antes de ejecutarlo cuando hay un problema, una contradicción con lo ya decidido o una alternativa claramente mejor.
- Plan primero para todo cambio no trivial: toca la base, permisos, varios archivos o cambia comportamiento.
- Se reportan salidas reales de lo ejecutado, nunca «debería andar».

### Listo

Una tarea está lista cuando compila, el lint pasa (donde esté configurado) y los tests pasan (donde existan), los tres ejecutados de verdad. Si algo falla, se reporta la salida real.

### Diseño

Cada app tiene su propio diseño, definido en `docs/diseno.md` del repo. No se impone uno común ni se toca la estética sin que el owner lo pida.
<!-- flujo-comun:fin -->

## Reglas duras del repo

Git, PR, Supabase, tareas, «listo» y estilo de trabajo están en el bloque común de arriba. Lo propio de este repo:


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
  Config: `supabase/despliegue.json`. El modo de prueba contra una base local (`SUPABASE_DEPLOY_DB=docker:<contenedor>`) hace el `docker exec` por ssh al server (anfitrión de `STACK_SSH`/`SUPA_HOST` o el alias de `supa`; en CI, `docker` del runner; fuera de CI sin anfitrión falla, sin caer a Docker local). Planear el despliegue real se hace en CI.
  Migrations = `<14 digits>_<name>.sql`. The first one is `20260115000436_…`: that is the version prod has it
  registered under (⊥ compared against prod's SQL — no access).
- **MCP de Supabase = solo lectura contra prod**: `.mcp.json` registra únicamente `supabase-wrapper-prod-readonly` (`--mode=prod`; no hay proyecto de dev en la nube, todo proyecto de la nube es producción). Sirve para consultar (`list_tables`, `execute_sql` con `SELECT`, logs, advisors), nunca para escribir. Cada `execute_sql` contra producción pide confirmación del owner (`permissions.ask`). Necesita `SUPABASE_PROD_REF` y `SUPABASE_ACCESS_TOKEN` en `.env` (ver `.env.example`). Una migración nueva es un archivo `<14 dígitos>_<nombre>.sql` en `supabase/migrations/`, probado con `supa db reset` / `npm run test:sql`, y llega a prod solo por el CI de arriba.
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
- Verification agents (gap/contradiction hunting): a normal review is launched without asking; **ask the owner only before a big or expensive sweep** (many agents, Ultracode, a large workflow).
- Delegar: otro agente revisa y mergea a la rama de trabajo, el owner no lee diffs; `model` fijado, `sonnet` por defecto y `haiku` para lo mecánico.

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
- Diseño (Material You, tema, tokens, estética, mobile/desktop): `docs/diseno.md`.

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

### Base local: comandos y límites

Las reglas de Supabase (qué se toca y qué no) están en el bloque común. Los comandos, con los mismos argumentos que `supabase`:

```
supa start        supa status        supa db reset
supa test db      supa migration new <nombre>      supa stop
```

`supa` copia `supabase/` al server, corre el CLI allá y abre túneles, así que `127.0.0.1` y los `.env` siguen igual. Elige solo el acceso SSH.

- `Permission denied (publickey)` no es el server caído: es la clave. No se tocan claves; se avisa al owner.
- Un stack sin uso se apaga solo a las 2 h y conserva los datos: `supa start` de nuevo.
- Docker que no es Supabase, accesos y límites del server: `docs/docker-en-el-server.md` del hub (cómo encontrar el hub: sección «Context»).
- Sin acceso al server: no hay base local.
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
- **CI**: un push a `dev` no corre nada. El PR a `main` lo corre `update-metadata.yml` (secretos y versión, `ci.yml`, CodeQL y plan de la base) y solo se mergea con «Listo para main» en verde (una alerta nueva de CodeQL `high` o `critical` en archivos que el PR cambia lo pone en rojo). `ci.yml` = typecheck + tests + build, y en otro job `db:local` (Supabase
  del runner, CLI 2.115.0) + `test:sql` + `test:integracion` + `test:e2e`. El job pesado clona guarnold-id (privado)
  con el secret `GUARNOLD_ID_TOKEN` y apunta `GUARNOLD_ID_REPO` a ese checkout.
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

Si la app manda mails (de Auth o propios), seguir las guías del hub: `guarnold-hub/base-proyectos/docs/guides/secretos-y-configuracion.md` (dos claves: #1 para el SMTP de Supabase, #2 para el servidor propio), `guarnold-hub/base-proyectos/docs/guides/dns-email-dominio.md` (dominio y DNS) y `guarnold-hub/base-proyectos/docs/guides/transactional-emails.md` (Edge Function o Netlify).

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
