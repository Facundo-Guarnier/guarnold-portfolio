# Supabase MCP Wrapper — setup & usage

Single source for setting up & using the Supabase MCP in this project.
Wrapper pins the PRODUCTION project from `.env` (`SUPABASE_PROD_REF`) and is read-only (Postgres enforces it: `25006`).

> 🔴 **Rule since 2026-12-13: prod is read-only through the MCP and an agent ⊥ writes to it.** No cloud dev project
> exists (every cloud Supabase project is PRODUCTION), so the old «dev mode» of this wrapper is **RETIRED**: without
> `--mode=prod` the wrapper refuses to start. The only supported server is `supabase-wrapper-prod-readonly`
> (`--mode=prod`). Dev and tests run on the local stack in Docker on the server (`supa`); changes reach prod through
> the CI deploy. The write path (`apply_migration` draft → rename, in the wrapper source) is unreachable legacy code:
> `apply_migration`, `deploy_edge_function` and branches are pruned and cut in prod mode. A repo with no MCP
> configured yet ⊥ touches prod; migrations stay as files.

## Files
- Wrapper: `tools/mcp/supabase/supabase-mcp-wrapper.cjs`.
- Guard: `tools/mcp/supabase/supabase-mcp-sql-guard.cjs` — **the wrapper `require`s it.** Copy BOTH:
  w/o the guard the wrapper dies on start (`Cannot find module`) and the server just ⊥ appears.

> History: an older, unanchored guard (`/create/` → rejected `SELECT ... WHERE motivo = 'create'`)
> that nothing `require`d was deleted 2026-08-28. The current one was rebuilt and IS wired in.
> This section said "no separate guard any more" until 2026-09-29 — an install that followed it
> copied the wrapper alone and the server ⊥ started.

## Why
- Pin the Supabase project from `.env` → agents/IDEs ⊥ hit another project by accident.
- Read-only: the official server runs with `--read-only` (Postgres rejects writes) and the wrapper prunes the write tools.
  DDL never goes through here: it is a migration file, tested with `supa`, deployed by CI. 🔗 `MIGRATIONS.md`.

## Setup
1. `.env` (see `.env.example`):
   ```env
   SUPABASE_PROD_REF=<project-ref>       # the production project (subdomain of VITE_SUPABASE_URL)
   SUPABASE_ACCESS_TOKEN=sbp_<token>     # https://supabase.com/dashboard/account/tokens — ⊥ commit real value
   ```
   `MCP_PROJECT_DIR` optional (defaults to repo root).
2. Registered in `.mcp.json` as server `supabase-wrapper-prod-readonly`:
   ```json
   {
     "mcpServers": {
       "supabase-wrapper-prod-readonly": {
         "command": "node",
         "args": ["tools/mcp/supabase/supabase-mcp-wrapper.cjs", "--mode=prod"]
       }
     }
   }
   ```
3. First run: approve w/ `/mcp` in Claude Code.

⚠️ **One Supabase project can host SEVERAL apps** (one schema each). The migration history is ONE per
project, shared by every app in it: name migration drafts with the app prefix, and say in that repo's
`AGENTS.md` that every table is qualified by schema.

## Usage (MCP tools)
- `mcp__supabase-wrapper-prod-readonly__list_migrations` — list applied migrations (read).
- `mcp__supabase-wrapper-prod-readonly__execute_sql(query)` — `SELECT` only; Postgres rejects the rest. **Every call asks the owner for confirmation**
  (`permissions.ask`).
- `mcp__supabase-wrapper-prod-readonly__list_tables` — current columns of a table (the source of truth, ⊥ the `.sql` files).

Writing a migration → skill `db-new-migrations` + `MIGRATIONS.md` (draft → `supa db reset` → `promover-migracion.mjs` → CI).

## The 23 tools — what exists, what's exposed, what's allowed

**23 tools exist. The server exposes 20** — the `storage` group is OFF by default.
Asking the server `tools/list` answers *"what do I have"*, ⊥ *"what exists"*: for the second
question you have to look at the package. Feature groups the server accepts:
`docs, account, database, debugging, development, functions, branching, storage` — the default set
is all of them **minus `storage`**.

| Tool | prod-ro | Kind |
|---|---|---|
| `execute_sql` | ✅ read-only (`25006`), asks the owner each time | read/data |
| `list_tables` | ✅ | read — **the** tool for "what columns does `t` have" |
| `list_migrations` · `list_extensions` · `get_advisors` | ✅ | read |
| `list_edge_functions` · `get_edge_function` | ✅ | read |
| `search_docs` · `get_project_url` · `get_publishable_keys` · `list_branches` | ✅ | read |
| `generate_typescript_types` | ✅ | read — **regenerates `types.ts` from the live schema** |
| `query_logs` | ✅ | read — postgres/api/auth/edge logs |
| `apply_migration` | ⛔ pruned | write |
| `deploy_edge_function` | ⛔ pruned | write |
| `create_branch` · `delete_branch` · `merge_branch` · `reset_branch` · `rebase_branch` | ⛔ pruned | write |
| `list_storage_buckets` · `get_storage_config` | ⊥ exposed | read (`storage` group) |
| `update_storage_config` | ⊥ exposed | write (`storage` group) |

**Every read tool that IS exposed is in the allowlist, except `execute_sql`, which is in `ask` on purpose: the
owner confirms every query. That's the point, ⊥ a detail.** A tool
missing from the allowlist raises no error — it just asks for permission every time, which reads as
normal friction, ⊥ as broken config. Measured: `list_tables` was allowed on one server and NOT on the other for
months, so answering "what columns does `t` have" cost a prompt while reading
`supabase/migrations/*.sql` cost nothing — and the agent took the free path, to the WRONG source.
**Make the correct path the one with LESS friction, or the wrong one wins.**

Write tools are ⊥ exposed in prod mode and ⊥ allowlisted: the migration flow ⊥ goes through this server.

### Keeping it honest
`node tools/scripts/auditar-mcp.mjs` asks every wrapper server registered in `.mcp.json` what it exposes, diffs it against the
allowlist, and exits 1 if a read tool is exposed and is in neither `allow` nor `ask`. It also flags *dead* permissions
(allowed but ⊥ exposed) and reminds you which feature groups are off. Run it after touching
`.claude/settings.json` or bumping `MCP_SERVER_VERSION`.

### Turning `storage` on
Only if the repo actually uses Supabase Storage. Add to the wrapper's server args:
`--features=docs,account,database,debugging,development,functions,branching,storage`.
`update_storage_config` is a WRITE: it's already in `WRITE_TOOLS` (pruned on prod) — keep it out of
the allowlist.

## Installing this into an existing repo

Checklist. Skipping a step ⊥ produce a clear error — see what each one breaks.

1. **Wrapper → `tools/mcp/supabase/`.** The root is deduced by counting 3 folders up from the
   file. Old copies lived in `.vscode/` w/ `".."` ∴ dropping this one there resolves OUTSIDE the
   repo. **⊥ "fix" that w/ `MCP_PROJECT_DIR: "${workspaceFolder}"` in `.mcp.json`** — Claude Code
   ⊥ expand that (it is VS Code syntax), the wrapper gets the literal string and dies. Move the
   file, or set an ABSOLUTE path. The wrapper now refuses to start on an unexpanded `${…}`.
2. **`supabase/migrations-draft/`** ! exist: it is where the `db-new-migrations` flow starts.
3. **Skill `db-new-migrations`.** Without it the flow works but the agent ⊥ know it exists.
4. **Env**: `SUPABASE_PROD_REF` + `SUPABASE_ACCESS_TOKEN` (the server ⊥ starts without them).
5. **Allowlist in `.claude/settings.json`.** `execute_sql` ! go in `permissions.ask`, ⊥ in `allow`. Every other READ tool the server exposes ! be allowed —
   a missing one just prompts, which reads as normal friction, ⊥ as broken config, and the agent
   takes the cheaper wrong path instead (that is how `list_tables` sat unallowed for months).
   Run `node tools/scripts/auditar-mcp.mjs` — it exits 1 when a read tool is exposed & in neither list.
   Renaming a server renames its tools ∴ follow the rename in `permissions.allow` and
   `enabledMcpjsonServers`, or they point at a server that ⊥ exists.
6. **Both hooks** in `.claude/settings.json`: `Write|Edit` → `migration-review.cjs`,
   `Read|Grep|Glob` → `lectura-migraciones.cjs`.
7. **`AGENTS.md` §1 + §1b + §1c** — prod is read-only through the MCP, ⊥ writable, and that current
   state comes from the DB and ⊥ from reading migrations.
8. **Existing migrations w/ hand-written timestamps: leave them.** The flow applies going forward.

Then run `node tools/scripts/auditar-mcp.mjs` and confirm the server starts and every exposed read tool is in `allow` (`execute_sql`, in `ask`).


## Server version & access token
- The wrapper **pins** the official server (`MCP_SERVER_VERSION`), ⊥ `@latest`: `@latest` runs third-party code resolved
  at run time **with the access token available**, and the package is 0.x (a minor bump may change behaviour).
  At start the wrapper checks the registry (cached 24 h, non-blocking) and warns on stderr when a newer one exists.
- To upgrade: raise `MCP_SERVER_VERSION`, start the server, run `node tools/scripts/auditar-mcp.mjs` and check that
  prod mode still answers read-only (`25006` on a write) and still prunes the write tools.
- The access token goes to the child process by **environment variable**, ⊥ as an argument (an argument is visible in the
  machine's process list).
