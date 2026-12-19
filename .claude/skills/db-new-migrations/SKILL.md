---
name: db-new-migrations
description: "Crea migraciones atómicas de Supabase: escribe el borrador, lo prueba en la base local del server (supa) y lo promueve a migrations/ con timestamp (o, si el repo no tiene el flujo de borradores, la crea directo con supa migration new); el CI lo aplica a producción al mergear a main. Usala cuando haya que cambiar el esquema. NO usarla para cambiar datos (eso no es DDL), ni para editar una migración ya promovida. Un agente nunca aplica migraciones contra la nube."
---

# db-new-migrations — Atomic DDL

Cambios de esquema seguros. El guard del MCP (`tools/mcp/supabase/supabase-mcp-sql-guard.cjs`) y el
CI hacen cumplir casi todo esto por código, ⊥ por disciplina (si el repo trae el guard).

## 🔴 Un solo camino a la nube

El agente **⊥ escribe en la nube**: producción se lee por el MCP de solo lectura y los cambios llegan
por el despliegue (CI al mergear a `main`). Desarrollo y tests corren contra la base local en el Docker
del server, con `supa`. Si el repo todavía no tiene el MCP configurado, prod ⊥ se toca: la migración
queda como archivo.

## Paso 0: ¿qué flujo tiene este repo?

Comprobar si existe `tools/deploy/promover-migracion.mjs`.

- **Existe** → flujo de borradores (abajo, «Flujo con borradores»).
- **No existe** → flujo directo (abajo, «Flujo directo»). No se inventan carpetas ni scripts: el repo
  documenta `supa migration new` y eso es lo que vale.

## Flujo con borradores (el repo tiene `promover-migracion.mjs`)

| Carpeta | Significa |
|---|---|
| `supabase/migrations-draft/<desc>.sql` | escrita, **⊥ promovida** |
| `supabase/migrations/<version>_<desc>.sql` | **promovida**. El nombre ES el `version` real |

Un borrador que quedó ahí = un cambio que se creyó entregado y ⊥ lo está. Visible por construcción.

1. **Escribir** `supabase/migrations-draft/<desc>.sql`.
   `<desc>` = snake_case, empieza con letra: `add_user_settings`, `fix_rls_projects`.
   **⊥ timestamp**: lo asigna el script de promoción.
2. **Probar en local**: `supa db reset` (levanta todo con la migración) y `supa test db` si hay tests de base.
3. **Promover**: `node tools/deploy/promover-migracion.mjs <desc>` → pasa a `migrations/` con la hora UTC,
   siempre posterior a la última local.
4. **Commit**. Al llegar a `main`, la aplica el CI (`desplegar-supabase.yml`).

**Si falla, el borrador queda INTACTO.** Corregir solo eso en el mismo archivo y volver a probar con el
**mismo** `<desc>`. ⊥ crear un archivo nuevo, ⊥ reescribir la migración entera, ⊥ cambiar el nombre.
Ese es el motivo de que el archivo se escriba antes de promover: para tener dónde corregir.

## Flujo directo (el repo NO tiene `promover-migracion.mjs`)

1. **Crear** el archivo con `supa migration new <desc>`: genera `supabase/migrations/<timestamp>_<desc>.sql`
   (`<desc>` = snake_case, empieza con letra). El timestamp lo pone el CLI: ⊥ escribirlo a mano.
2. **Escribir** el SQL en ese archivo.
3. **Probar en local**: `supa db reset` y `supa test db` si hay tests de base.
4. **Commit**. Al llegar a `main`, la aplica el despliegue que el repo tenga configurado.

**Si falla**: mientras la migración ⊥ esté commiteada ni desplegada, se corrige el mismo archivo y se
vuelve a probar. Una vez commiteada, el cambio va en una migración nueva (`supa migration new`).

## Documentos de referencia

Los lee quien los tenga; viven en el hub (`guarnold-hub/base-proyectos/…`) y ⊥ siempre se copiaron
al repo: `MIGRATIONS.md` §One road, `guarnold-hub/base-proyectos/docs/guides/despliegue-supabase.md`,
`guarnold-hub/base-proyectos/docs/guides/supabase-local-dev.md`. Si el repo tiene su propia copia, esa manda.

## Reglas

- **⊥ DDL por `execute_sql`.** Solo migración. `execute_sql` = datos y lectura.
- **Idempotente**: `IF EXISTS` / `IF NOT EXISTS`. Función → `CREATE OR REPLACE`.
- Tabla nueva → `ENABLE ROW LEVEL SECURITY`.
- **⊥ esquemas reservados**: `auth`, `storage`, `realtime`, `supabase_functions`, `vault`.
- **⊥ editar una migración ya promovida o commiteada** (ya está en `migrations/`). Cambio → borrador
  nuevo (flujo con borradores) o migración nueva (flujo directo). Excepción: una migración vieja que
  impide levantar un entorno limpio — ver `guarnold-hub/base-proyectos/docs/guides/supabase-local-dev.md`.
- **⊥ inventar timestamps.** Con ambos flujos es imposible: nunca escribís uno.
- Sin `BEGIN`/`COMMIT` en el archivo: el CI aplica archivo + registro en una sola transacción.

## Trigger

Hace falta un cambio de esquema (build o pedido manual).
