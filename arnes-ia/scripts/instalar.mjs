#!/usr/bin/env node
// Instala el arnés en un proyecto: node scripts/instalar.mjs <destino> [--stack express] [--con-referencia] [--forzar]
// No sobrescribe archivos existentes salvo con --forzar. Solo usa módulos de Node (sin dependencias).
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '0.2.0';
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const destinoArg = args.find((a) => !a.startsWith('--'));
const opcion = (nombre) => args.includes(`--${nombre}`);
const valor = (nombre, porDefecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : porDefecto;
};

if (!destinoArg) {
  console.error(
    'Uso: node scripts/instalar.mjs <destino> [--stack express] [--con-referencia] [--forzar]',
  );
  process.exit(1);
}
const destino = resolve(destinoArg);
const stack = valor('stack', 'express');
const forzar = opcion('forzar');
const dirStack = join(raiz, 'stacks', stack);
if (!existsSync(dirStack)) {
  console.error(
    `Stack desconocido: ${stack}. Disponibles: ${readdirSync(join(raiz, 'stacks')).join(', ')}`,
  );
  process.exit(1);
}
mkdirSync(destino, { recursive: true });

const copiados = [];
const omitidos = [];

function copiar(origen, rel) {
  const final = join(destino, rel);
  if (existsSync(final) && !forzar) {
    omitidos.push(rel);
    return;
  }
  mkdirSync(dirname(final), { recursive: true });
  copyFileSync(origen, final);
  copiados.push(rel);
}

function escribir(rel, contenido) {
  const final = join(destino, rel);
  if (existsSync(final) && !forzar) {
    omitidos.push(rel);
    return;
  }
  mkdirSync(dirname(final), { recursive: true });
  writeFileSync(final, contenido);
  copiados.push(rel);
}

function archivosDe(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    return statSync(ruta).isDirectory() ? archivosDe(ruta) : [ruta];
  });
}

// 1. Contexto para la IA (genérico) + archivo que lee Claude Code
const agentes = readFileSync(join(raiz, 'core', 'AGENTS.base.md'), 'utf8');
escribir('AGENTS.md', agentes.replace('(ver su versión en `CHANGELOG.md`)', `v${VERSION}`));
escribir('CLAUDE.md', '# Claude Code\n\n@AGENTS.md\n@PROYECTO.md\n');
copiar(join(raiz, 'plantilla-proyecto', 'PROYECTO.md'), 'PROYECTO.md');

// 2. Documentación: arquitectura, plantilla de ADR y checklists
copiar(join(raiz, 'core', 'arquitectura', 'ARCHITECTURE.base.md'), 'docs/ARCHITECTURE.md');
copiar(join(raiz, 'core', 'adr', 'plantilla.md'), 'docs/adr/0000-plantilla.md');
for (const f of archivosDe(join(raiz, 'core', 'checklists')))
  copiar(f, `docs/checklists/${basename(f)}`);

// 3. Plantillas de prompts como comandos de Claude Code (/nuevo-modulo, /revision…)
for (const f of archivosDe(join(raiz, 'core', 'prompts')))
  copiar(f, `.claude/commands/${basename(f)}`);

// 4. Verificaciones del stack
for (const f of archivosDe(dirStack)) {
  const rel = relative(dirStack, f).replaceAll('\\', '/');
  if (rel.startsWith('referencia/') || rel === 'package.fragment.json' || rel === 'README.md')
    continue;
  copiar(f, rel);
}

// 5. package.json: agrega scripts y dependencias sin quitar los existentes
const fragmento = JSON.parse(readFileSync(join(dirStack, 'package.fragment.json'), 'utf8'));
const rutaPkg = join(destino, 'package.json');
const pkg = existsSync(rutaPkg)
  ? JSON.parse(readFileSync(rutaPkg, 'utf8'))
  : { name: basename(destino), version: '0.1.0', private: true };
for (const clave of ['type', 'engines']) pkg[clave] ??= fragmento[clave];
for (const seccion of ['scripts', 'dependencies', 'devDependencies']) {
  pkg[seccion] ??= {};
  for (const [k, v] of Object.entries(fragmento[seccion])) {
    if (pkg[seccion][k] === undefined || forzar) pkg[seccion][k] = v;
  }
}
writeFileSync(rutaPkg, `${JSON.stringify(pkg, null, 2)}\n`);
copiados.push('package.json (fusionado)');

// 6. Módulo de referencia (opcional): el ejemplo que la IA debe imitar
if (opcion('con-referencia')) {
  const dirRef = join(dirStack, 'referencia');
  for (const f of archivosDe(dirRef)) copiar(f, relative(dirRef, f).replaceAll('\\', '/'));
}

// 7. Registro de la instalación
escribir(
  '.arnes.json',
  `${JSON.stringify({ arnes: 'arnes-ia', version: VERSION, stack, instalado: new Date().toISOString() }, null, 2)}\n`,
);
for (const archivo of ['.gitattributes']) {
  if (!existsSync(join(destino, archivo))) {
    cpSync(join(raiz, archivo), join(destino, archivo));
    copiados.push(archivo);
  }
}
// .gitignore: si ya existe, se agregan las líneas que falten (p. ej. src/generated/), sin quitar ninguna
const lineasDe = (texto) => texto.split(/\r?\n/).map((l) => l.trim());
const rutaIgnorar = join(destino, '.gitignore');
if (!existsSync(rutaIgnorar)) {
  cpSync(join(raiz, '.gitignore'), rutaIgnorar);
  copiados.push('.gitignore');
} else {
  const actual = readFileSync(rutaIgnorar, 'utf8');
  const presentes = new Set(lineasDe(actual));
  const faltan = lineasDe(readFileSync(join(raiz, '.gitignore'), 'utf8')).filter(
    (l) => l && !presentes.has(l),
  );
  if (faltan.length) {
    const separador = actual.endsWith('\n') ? '' : '\n';
    writeFileSync(rutaIgnorar, `${actual}${separador}${faltan.join('\n')}\n`);
    copiados.push(`.gitignore (+${faltan.join(', ')})`);
  }
}

console.log(`arnes-ia v${VERSION} (${stack}) instalado en ${destino}`);
console.log(`  copiados: ${copiados.length}`);
if (omitidos.length)
  console.log(`  omitidos (ya existían; usa --forzar para reemplazar): ${omitidos.join(', ')}`);
console.log(`
Siguientes pasos:
  1. Llena PROYECTO.md (dominio, entidades, reglas y módulo de referencia).
  2. npm install            # instala dependencias, genera Prisma y activa el hook de pre-commit
  3. cp .env.example .env    # y ajusta DATABASE_URL y JWT_SECRETO
  4. npm run verificar       # lint, formato, tipos, arquitectura, trazabilidad y pruebas
  5. Ajusta docs/ARCHITECTURE.md («Módulos de este proyecto») y escribe los ADR.
  6. Copia el caso del cliente en docs/caso.md, un párrafo por línea con su clave («**IG-1.** …»),
     para que la trazabilidad revise los orígenes de docs/requerimientos.md.`);
