# Tareas en GuarNote (por MCP)

Las tareas viven en **GuarNote**: los pendientes, su estado, su spec ejecutable y su historial. Ya no
se crean archivos en `.agents/tasks/` ni listas de pendientes en `TODO.md`. El agente las lee y las
escribe con el MCP de GuarNote. Así cada tarea tiene un número único asignado por la base (dos ramas
o dos agentes en paralelo ya no pueden crear el mismo ID) y se puede filtrar por estado, prioridad,
texto y fecha.

`plans/` y `SPEC.md` siguen en el repo: el plan (el qué y el porqué) y los invariantes globales son
documentación del proyecto y viajan con el código. Lo que se movió es la tarea.

## Configuración (una vez por máquina)

El MCP se registra a nivel **usuario**, no por repo, para que esté disponible en todos:

```bash
claude mcp add --transport http --scope user guarnote https://brzuaxeuqqqipkaennre.supabase.co/functions/v1/gn-mcp-server/mcp
```

Después, en Claude Code: `/mcp` → `guarnote` → **Authenticate**. Se abre el navegador, se entra con
Guarnold ID (hace falta la verificación en dos pasos activa) y se autoriza. El token se puede
revocar desde GuarNote → Ajustes → Asistentes de IA.

Otros clientes (Codex, Gemini, Cursor) tienen su propio archivo de servers MCP: misma URL, tipo
HTTP, sin headers.

⚠️ No se agrega `guarnote` al `.mcp.json` de un repo: quedaría duplicado con el global.

**Si el MCP no responde o no autentica**, el agente no frena: anota lo que habría cargado en `.borrador-guarnote.md` (en la raíz del repo, excluido en `.git/info/exclude`), sigue trabajando y avisa al owner. Cuando el MCP vuelve, se cargan las tareas con `create_task` / `add_task_comment` y se borra el archivo. Es una sola regla para todos los repos; no hay otro archivo de pendientes.

## A qué proyecto pertenece este repo

El token del MCP cubre toda la cuenta del owner, no un solo proyecto. Por eso **`project_id` es obligatorio en cada llamada** de tareas (`list_tasks`, `get_task`, `create_task`, `update_task`, `add_task_comment`): sin él la llamada falla. Medido en una auditoría: la gran mayoría de los errores del MCP fueron llamadas sin `project_id`.

El `project_id` sale de la sección «Tareas → GuarNote» del `AGENTS.md` del repo:

```markdown
Proyecto en GuarNote: <TÍTULO EXACTO>
`project_id`: `<UUID>`
```

Respaldo: si el id no sirve o falta, `list_projects` y buscar el título exacto. Si no aparece, se le pregunta al owner. El agente no crea proyectos por su cuenta: `create_project` existe, pero crear un proyecto lo decide el owner.

Regla: un repo = un proyecto de GuarNote. Las excepciones se escriben en el `AGENTS.md` de cada repo (por ejemplo, un repo auxiliar que usa el proyecto de su dominio, o dos repos que comparten un mismo proyecto).

## El ID de una tarea

La app muestra cada tarea como `#AAAA-XXXX`: el año de creación y el `task_number` con cuatro
dígitos. `#2026-0123` es `task_number: 123`. Es el mismo formato de ID que tenían los archivos de
`.agents/tasks/`, pero ahora lo asigna la base: **el agente no inventa ni pide un ID para crear**, lo
recibe de `create_task`.

Para trabajar sobre una tarea existente el ID sí tiene que venir del owner (o de una tarea que se
acaba de crear en la misma sesión). Si falta, se listan las pendientes y se pregunta cuál; no se
elige una por inferencia.

Los archivos viejos de `.agents/tasks/` quedan como **historial de solo lectura**. Sus IDs se citan
como archivo (`.agents/tasks/2026-0045.md`) para no confundirlos con un número de GuarNote.

## Tools

El MCP expone 18 tools. Todas las de tareas piden `project_id`.

| Grupo | Tools | Para qué | Uso del agente |
|---|---|---|---|
| Tareas | `list_tasks`, `get_task`, `create_task`, `update_task`, `add_task_comment` | Pendientes, spec, estado e historial | Día a día |
| Proyectos | `list_projects`, `create_project`, `update_project` | Encontrar el `project_id`; crear o editar proyectos | `list_projects` como respaldo. Crear o editar lo decide el owner |
| Notas | `list_notes`, `create_note` | Notas de un proyecto | Ocasional |
| Inbox global | `list_inbox`, `create_inbox_note`, `delete_inbox_note` | Notas sueltas sin proyecto | Casi nunca |
| Inbox de proyecto | `list_project_inbox`, `create_project_inbox_note` | Notas sueltas dentro de un proyecto | Ocasional |
| Docs | `list_docs`, `get_doc` | Leer documentos de GuarNote | Ocasional |
| Tokens | `list_tokens` | Ver los tokens de acceso | Casi nunca |

Detalle de las de tareas:

| Tool | Para qué |
|---|---|
| `list_tasks` | Buscar. Filtros: `status` (uno o varios), `priority`, `kind`, `query` (texto), `created_after/before`, `updated_after/before`, `order`, `limit`/`offset`. Devuelve filas livianas con el avance de criterios (`criteria_done/criteria_total`) |
| `get_task` | Una tarea completa por `task_id` o `task_number`: descripción, detalle y comentarios |
| `create_task` | Crear. El número lo pone la base. `kind`: `human` o `technical` (por defecto `technical`) |
| `update_task` | Cambiar estado, texto o detalle, por `task_id` o `task_number`. `details` se fusiona por sección; una sección en `null` se borra |
| `add_task_comment` | Agregar al registro de avance (solo agrega: no se editan ni borran comentarios) |

Detalles que evitan errores:

- Los resultados traen un campo `code` con el formato `#AAAA-XXXX`.
- `status` válido: `planning`, `todo`, `doing`, `qa`, `done`, `canceled`. Un valor inválido (por ejemplo `in_progress`) da error.
- `kind`: `human` (la hace el owner) o `technical` (la hace el agente).
- `order` define el orden de `list_tasks`. La paginación usa `limit` y `offset`: si la respuesta trae `has_more`, se repite la llamada con el `offset` siguiente.
- «Lo pendiente» es `status: ["planning", "todo", "doing", "qa"]`.

## Formato de una tarea

Las secciones de la spec de una tarea siguen siendo las mismas; cambia dónde vive cada una:

| Sección | Dónde va en GuarNote |
|---|---|
| ID `#AAAA-XXXX` | Lo asigna la base (`task_number`) |
| Título | `title` |
| §R requisito (el qué, en bullets) | `content`, bajo `## §R` |
| §V invariantes citados (de `SPEC.md`, aprendizajes) | `content`, bajo `## §V` |
| §P proceso (pasos: migración, servicio, UI, tipos, verificación) | `content`, bajo `## §P` |
| §A criterios de aceptación | `details.acceptance_criteria`: `[{ text, done }]`, uno por condición verificable |
| §B bugs (`id\|date\|cause\|fix`) | `details.errors`, como tabla Markdown con esas columnas |
| Notas: alcance, fuera de alcance, decisiones | `details.considerations` |
| Plan que implementa, commits, PRs, archivos | `details.references` |
| §S estado | `status` (el estado vivo) + **un comentario por transición** (el historial) |

El `content` usa la gramática comprimida de `cavekit-spec-encoding`, igual que antes en el archivo.
La forma de `details` la impone la base (un CHECK): una clave desconocida o un tipo equivocado se
rechaza.

### Estados y prefijos de comentario

El `status` es uno de los seis valores reales. `in_progress`, `partial` y `blocked` **no son estados**: son el prefijo del comentario que se agrega en cada transición.

| Situación | `status` | Comentario que se agrega |
|---|---|---|
| Creada | `todo` (o `planning` si todavía se está definiendo) | `todo — creada` |
| Se empieza | `doing` | `in_progress — empieza <qué>` |
| Avance parcial | queda en `doing` | `partial — hecho: <X>; falta: <Y>` |
| Trabada | queda en `doing` o `todo` | `blocked — <por qué y qué lo destraba>` |
| Lista para que el owner la pruebe | `qa` | `qa — <qué probar>` |
| Terminada | `done` | `done — cerró <qué>`, con el commit o PR |
| Descartada | `canceled` | `canceled — <por qué>` |

Una tarea con criterios sin tildar no está `done`: o se tildan con evidencia, o queda `partial` y se
dice qué falta.

## Las tareas son inmutables (como las migraciones)

Igual que con los archivos, el historial no se reescribe:

- El registro de avance son los comentarios, y **solo se agregan**. Una corrección es un comentario
  nuevo que dice qué estaba mal.
- Una tarea cerrada (`done` o `canceled`) no se edita: ni título, ni `content`, ni criterios. Se le
  pueden agregar comentarios y referencias.
- Un cambio de alcance o una corrección de algo cerrado es una **tarea nueva**, que cita a la anterior
  en `references`; en la anterior se agrega un comentario que apunta a la nueva.
- Lo que se descubrió vale más que lo que se hizo: un ítem que resultó ya hecho o mal diagnosticado
  queda anotado como tal (en `errors` o en un comentario), para no volver a investigarlo.

## Flujo

1. **Al empezar**: `list_tasks` (con `project_id`) con lo pendiente del proyecto, o `get_task` si el owner nombró una.
2. **Al tomarla**: `update_task` (con `project_id`) → `status: "doing"` + comentario `in_progress — …`.
3. **Mientras se trabaja**: los bugs con causa van a `errors`; las decisiones que no se ven en el
   código, a `considerations` o a un comentario.
4. **Al cerrar**: criterios tildados, commit o PR en `references`, `status: "done"` (o `"qa"`) y el
   comentario de cierre.
5. **Algo nuevo que aparece y no se va a hacer ahora**: `create_task` con `acceptance_criteria`, en
   vez de anotarlo en un markdown.

El commit que cierra una tarea la cita: `#AAAA-XXXX — <objetivo>`.

## Quién carga las tareas

La sesión principal. Un subagente no carga tareas por su cuenta: devuelve los pendientes en su informe y la sesión principal los carga. Solo lo hace si el pedido se lo indica y trae el título y el `project_id` del proyecto. Al delegar, el prompt incluye esos datos únicamente en ese caso.

El CI y los agentes en la nube que no tienen el MCP configurado no ven las tareas: si un flujo automático necesita una, se la pasa en el pedido.

## Al cerrar un trabajo

Los pendientes importantes que quedan al terminar (decisiones del owner, pases a `main`, revisiones
manuales en paneles, arreglos propuestos que no se aprobaron) se cargan con `create_task` en el
proyecto que corresponde, **sin preguntar**, y se avisan los números. Si solo quedan en el chat, se
pierden. Las que hace el owner llevan `kind: human`.
