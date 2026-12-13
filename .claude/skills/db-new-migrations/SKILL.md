---
name: db-new-migrations
description: "Crea migraciones atómicas de Supabase: escribe el borrador, lo prueba en la base local del server (supa) y lo promueve a migrations/ con timestamp; el CI lo aplica a producción al mergear a main. Usala cuando haya que cambiar el esquema. NO usarla para cambiar datos (eso no es DDL), ni para editar una migración ya promovida. Un agente nunca aplica migraciones contra la nube."
---

# db-new-migrations — Atomic DDL

Cambios de esquema seguros. El guard del MCP (`tools/mcp/supabase/supabase-mcp-sql-guard.cjs`) y el
CI hacen cumplir casi todo esto por código, ⊥ por disciplina.

## 🔴 Un solo camino a la nube

El agente **⊥ escribe en la nube**: producción se lee por el MCP de solo lectura y los cambios llegan
por el despliegue (CI al mergear a `main`). Desarrollo y tests corren contra la base local en el Docker
del server, con `supa`. Si el repo todavía no tiene el MCP configurado, prod ⊥ se toca: la migración
queda como archivo.

## Las 2 carpetas

| Carpeta | Significa |
|---|---|
| `supabase/migrations-draft/<desc>.sql` | escrita, **⊥ promovida** |
| `supabase/migrations/<version>_<desc>.sql` | **promovida**. El nombre ES el `version` real |

Un borrador que quedó ahí = un cambio que se creyó entregado y ⊥ lo está. Visible por construcción.

## Workflow

1. **Escribir** `supabase/migrations-draft/<desc>.sql`.
   `<desc>` = snake_case, empieza con letra: `add_user_settings`, `fix_rls_projects`.
   **⊥ timestamp**: lo asigna el script de promoción.
2. **Probar en local**: `supa db reset` (levanta todo con la migración) y `supa test db` si hay tests de base.
3. **Promover**: `node tools/deploy/promover-migracion.mjs <desc>` → pasa a `migrations/` con la hora UTC,
   siempre posterior a la última local.
4. **Commit**. Al llegar a `main`, la aplica el CI (`desplegar-supabase.yml`).

🔗 `MIGRATIONS.md` §One road · `docs/guides/despliegue-supabase.md`.

## Si falla

**El borrador queda INTACTO.**

- ✅ Corregir **solo eso** en el mismo archivo y volver a probar con el **mismo** `<desc>`.
- ⊥ crear un archivo nuevo. ⊥ reescribir la migración entera. ⊥ cambiar el nombre.

Ese es el motivo de que el archivo se escriba antes de promover: para tener dónde corregir.

## Reglas

- **⊥ DDL por `execute_sql`.** Solo migración. `execute_sql` = datos y lectura.
- **Idempotente**: `IF EXISTS` / `IF NOT EXISTS`. Función → `CREATE OR REPLACE`.
- Tabla nueva → `ENABLE ROW LEVEL SECURITY`.
- **⊥ esquemas reservados**: `auth`, `storage`, `realtime`, `supabase_functions`, `vault`.
- **⊥ editar una migración ya promovida** (ya está en `migrations/`). Cambio → borrador nuevo.
  Excepción: una migración vieja que impide levantar un entorno limpio — ver
  `docs/guides/supabase-local-dev.md`.
- **⊥ inventar timestamps.** Con este flujo es imposible: nunca escribís uno.
- Sin `BEGIN`/`COMMIT` en el archivo: el CI aplica archivo + registro en una sola transacción.

## Trigger

Hace falta un cambio de esquema (build o pedido manual).
