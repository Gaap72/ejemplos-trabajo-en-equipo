// Verifica la trazabilidad entre el caso, los requerimientos y la API. Solo usa módulos de Node.
// Uso: node scripts/verificar-trazabilidad.mjs   (lo corre `npm run verificar`)
//
// Revisa lo que exista de esto:
//   docs/caso.md            párrafos del caso, cada uno como «**IG-1.** texto»
//   docs/requerimientos.md  tablas con filas «| RF-01 | … | Origen |» (también RNF y RN)
//   openapi.yaml            cada operación con `x-requerimientos: [RF-01, RN-02]`
//
// Reglas:
//   1. Ningún RF, RNF ni RN se define dos veces.
//   2. Cada origen citado (IG-2, «IR-1 … IR-5») existe en el caso, y cada cita «…» del origen
//      aparece literal en el párrafo del caso (un «…» dentro de la cita marca texto omitido).
//   3. Cada párrafo del caso lo cita al menos un requerimiento.
//   4. Cada operación de la API tiene `x-requerimientos`, cada ID citado existe y cada RF
//      obligatorio tiene al menos una operación.
//   5. openapi.yaml pasa `redocly lint`.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const errores = [];
const leer = (ruta) => (existsSync(ruta) ? readFileSync(ruta, 'utf8') : null);
const normalizar = (t) =>
  t
    .replace(/\*\*|_/g, '')
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** «IR-1 … IR-5» → IR-1, IR-2, …, IR-5; «IG-2» → IG-2. */
function expandirIds(texto, prefijos) {
  const ids = new Set();
  const p = prefijos.join('|');
  const rango = new RegExp(`\\b(${p})-(\\d+)\\s*(?:…|\\.\\.\\.)\\s*\\1-(\\d+)`, 'g');
  for (const [, pre, ini, fin] of texto.matchAll(rango))
    for (let n = Number(ini); n <= Number(fin); n++) ids.add(`${pre}-${n}`);
  for (const [id] of texto.matchAll(new RegExp(`\\b(?:${p})-\\d+\\b`, 'g'))) ids.add(id);
  return ids;
}

const caso = leer('docs/caso.md');
const requerimientos = leer('docs/requerimientos.md');
const api = leer('openapi.yaml');

// Párrafos del caso: «**IG-1.** texto»
const parrafos = new Map();
for (const [, id, texto] of (caso ?? '').matchAll(/^\*\*([A-Z]{2,3}-\d+)\.\*\*\s+(.+)$/gm))
  parrafos.set(id, normalizar(texto));
const prefijosCaso = [...new Set([...parrafos.keys()].map((id) => id.split('-')[0]))];

// Requerimientos: filas de tabla que empiezan con su ID
const definidos = new Map(); // ID → { prioridad, origen }
if (requerimientos) {
  let enMatriz = false; // la matriz de trazabilidad también empieza cada fila con el ID: no define nada
  for (const linea of requerimientos.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(linea)) enMatriz = /trazabilidad/i.test(linea);
    const m = linea.match(/^\|\s*((?:RF|RNF|RN)-\d+)\s*\|/);
    if (!m || enMatriz) continue;
    const celdas = linea
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (celdas.length < 3) continue;
    const id = m[1];
    if (definidos.has(id)) errores.push(`${id} está definido dos veces en docs/requerimientos.md`);
    const prioridad = celdas.find((c) => /^(Obligatorio|Deseable)$/i.test(c)) ?? null;
    definidos.set(id, { prioridad, origen: celdas.at(-1) });
  }
}

if (caso && requerimientos) {
  for (const [id, { origen }] of definidos) {
    for (const ref of expandirIds(origen, prefijosCaso))
      if (!parrafos.has(ref)) errores.push(`${id}: el origen ${ref} no existe en docs/caso.md`);
    const citados = [...expandirIds(origen, prefijosCaso)].filter((r) => parrafos.has(r));
    for (const [, cita] of origen.matchAll(/«([^»]+)»/g)) {
      const partes = cita
        .split(/…|\.\.\./)
        .map(normalizar)
        .filter(Boolean);
      const donde = citados.length ? citados : [...parrafos.keys()];
      const aparece = donde.some((r) => partes.every((p) => parrafos.get(r).includes(p)));
      if (!aparece) errores.push(`${id}: la cita «${cita}» no aparece en ${donde.join(', ')}`);
    }
  }
  const citadosEnTodo = expandirIds(requerimientos, prefijosCaso);
  for (const id of parrafos.keys())
    if (!citadosEnTodo.has(id))
      errores.push(`El párrafo ${id} del caso no lo cita ningún requerimiento`);
}

if (api) {
  // Operaciones de `paths` (YAML con sangría de 2 espacios): de «    get:» a la siguiente operación o ruta
  const operaciones = [];
  let actual = null;
  for (const linea of api.split(/\r?\n/)) {
    const metodo = /^ {4}(get|post|put|patch|delete):/.test(linea);
    if (metodo || /^ {0,2}\S/.test(linea)) actual = null;
    if (metodo) operaciones.push((actual = []));
    if (actual) actual.push(linea);
  }
  const enApi = new Set();
  for (const lineas of operaciones) {
    const bloque = lineas.join('\n');
    const operacion = bloque.match(/operationId:\s*(\S+)/)?.[1] ?? lineas[0].trim();
    const m = bloque.match(/x-requerimientos:\s*\[([^\]]*)\]/);
    if (!m) {
      errores.push(`openapi.yaml: la operación ${operacion} no tiene x-requerimientos`);
      continue;
    }
    for (const id of m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)) {
      enApi.add(id);
      if (requerimientos && !definidos.has(id))
        errores.push(
          `openapi.yaml: ${operacion} cita ${id}, que no existe en docs/requerimientos.md`,
        );
    }
  }
  for (const [id, { prioridad }] of definidos)
    if (id.startsWith('RF-') && /obligatorio/i.test(prioridad ?? '') && !enApi.has(id))
      errores.push(`${id} es obligatorio y ninguna operación de openapi.yaml lo cita`);

  // Comando fijo, sin datos de entrada: el shell resuelve npx también en Windows
  const lint = spawnSync('npx --no-install @redocly/cli lint --format summary', {
    stdio: 'inherit',
    shell: true,
  });
  if (lint.status !== 0) errores.push('openapi.yaml no pasa `redocly lint`');
}

const revisado = [caso && 'caso', requerimientos && 'requerimientos', api && 'API'].filter(Boolean);
if (errores.length) {
  console.error(`Trazabilidad: ${errores.length} problema(s)\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
console.warn(`Trazabilidad en orden (${revisado.join(', ') || 'sin documentos que revisar'}).`);
