#!/usr/bin/env node
/**
 * Pruebas SQL de cv-formatter contra el stack LOCAL (Docker en el server). Corre cada `supabase/tests/*.sql`
 * en su propia transacción y la deshace al final: ⊥ deja nada en la base.
 *
 *   npm run test:sql            (requiere `npm run db:local` antes)
 *
 * Las migraciones ⊥ se re-aplican acá: ya están en el stack (las pone `preparar-stack.mjs`) y
 * varias crean policies sin `IF NOT EXISTS`. Las pruebas sí asumen el esquema actual.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ejecutarPsql } from '../scripts/stack-local.mjs';
import { RAIZ, leerStack } from './entorno.mjs';

const CARPETA = path.join(RAIZ, 'supabase', 'tests');
const archivos = readdirSync(CARPETA).filter((f) => f.endsWith('.sql')).sort();

// El psql va por el túnel de `supa` si hay psql local; si no, DENTRO del contenedor del server (ssh).
let dbUrl;
try {
  dbUrl = leerStack().dbUrl;
} catch {
  console.error('[test:sql] ❌ El stack local ⊥ está corriendo (o ⊥ hay acceso al server). Corré: npm run db:local');
  process.exit(1);
}
const existe = ejecutarPsql(dbUrl, {
  usuario: 'postgres',
  args: ['-tAc', `SELECT to_regclass('"cv-formatter".profiles') IS NOT NULL`],
});
if (existe.status !== 0 || existe.stdout.trim() !== 't') {
  console.error('[test:sql] ❌ El esquema cv-formatter ⊥ está en el stack local. Corré: npm run db:local');
  process.exit(1);
}

// Hijos primero: `profiles` ⊥ se borra con datos colgando (social_links no tiene ON DELETE CASCADE).
const VACIAR = [
  'social_links',
  'experiences',
  'education',
  'skills',
  'projects',
  'perfil_items',
]
  .map((t) => `DELETE FROM "cv-formatter".${t};`)
  .concat('DELETE FROM "cv-formatter".profiles;')
  .join('\n');

let fallos = 0;
for (const f of archivos) {
  const cuerpo = readFileSync(path.join(CARPETA, f), 'utf8');
  // Cada archivo ⊥ es uniforme: algunos abren BEGIN, otros no. El BEGIN extra es un WARNING, y el
  // ROLLBACK final cierra lo que quede abierto. Lo que importa: NADA persiste.
  // Las pruebas asumen UN solo perfil (la RPC toma el primero): se vacía dentro de la transacción y el
  // ROLLBACK devuelve el perfil que dejó `db:local`. Los hijos caen por ON DELETE CASCADE.
  const script = `\\set ON_ERROR_STOP 1\nBEGIN;\n${VACIAR}\n${cuerpo}\nROLLBACK;\n`;
  const r = ejecutarPsql(dbUrl, {
    usuario: 'postgres',
    args: ['-q', '-v', 'ON_ERROR_STOP=1', '-f', '-'],
    input: script,
  });
  const salida = `${r.stdout}${r.stderr}`;
  const ok = r.status === 0 && salida.includes('OK:');
  console.log(`${ok ? '✓' : '✗'} ${f}`);
  if (!ok) {
    fallos++;
    console.log(salida.split('\n').filter((l) => /ERROR|FALLÓ|DETAIL|HINT|OK:/.test(l)).join('\n') || salida);
  }
}

if (fallos) {
  console.error(`\n[test:sql] ❌ ${fallos} de ${archivos.length} fallaron.`);
  process.exit(1);
}
console.log(`\n[test:sql] ✓ ${archivos.length} archivos, todos OK.`);
