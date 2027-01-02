/**
 * Constantes del stack LOCAL de cv-formatter (Docker en el server, por `supa`). Las leen el preparador, los tests de
 * integración y el E2E. ⊥ son credenciales reales: son cuentas de prueba de la base local, y el
 * stack ⊥ es accesible desde afuera de la máquina.
 *
 * 🔗 AGENTS.md («Desarrollo local»).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { entornoSupabase } from '../scripts/stack-local.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Nombre del contenedor de Postgres: lo fija `project_id` de supabase/config.toml. */
export const CONTENEDOR_DB = 'supabase_db_cv-formatter';

/** Puerto del dev server (`vite.config.ts`). El modo local lo usa igual. */
export const PUERTO_APP = 5177;
export const URL_APP = `http://localhost:${PUERTO_APP}`;

/** Con acceso a cv-formatter: puede editar el CV. */
export const USUARIO_CON_ACCESO = {
  email: 'con-acceso@ejemplo.com',
  clave: 'cv-local-1234',
};

/** Tiene cuenta, pero ⊥ acceso a cv-formatter: las policies le niegan toda escritura. */
export const USUARIO_SIN_ACCESO = {
  email: 'sin-acceso@ejemplo.com',
  clave: 'cv-local-1234',
};

/**
 * Secreto TOTP (base32) del factor de USUARIO_CON_ACCESO: escribir el CV exige aal2. Fijo y
 * público a propósito, solo para la base local. Código actual: `npm run totp:local`.
 */
export const SECRETO_TOTP_LOCAL = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';

/**
 * Lee las URLs y claves del stack levantado (`status -o env`, por `supa` en la PC o `supabase` en CI).
 * ⊥ se hardcodean: el puerto sale de config.toml y la clave de la instancia local. Tira si el stack
 * ⊥ está corriendo.
 */
export function leerStack() {
  let env;
  try {
    env = entornoSupabase();
  } catch (e) {
    throw new Error(
      'El stack local de cv-formatter ⊥ está corriendo. Levantalo con: npm run db:local',
      { cause: e },
    );
  }
  const apiUrl = env.API_URL;
  const anonKey = env.ANON_KEY;
  const serviceKey = env.SERVICE_ROLE_KEY;
  const dbUrl = env.DB_URL;
  if (!apiUrl || !anonKey || !serviceKey || !dbUrl) {
    throw new Error('`status -o env` ⊥ devolvió API_URL / ANON_KEY / SERVICE_ROLE_KEY / DB_URL.');
  }
  return { apiUrl, anonKey, serviceKey, dbUrl };
}
