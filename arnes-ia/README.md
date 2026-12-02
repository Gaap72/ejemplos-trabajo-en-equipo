# arnes-ia — Arnés para desarrollar con IA dentro de una arquitectura propia

Conjunto de instrucciones, plantillas, ejemplos y verificaciones automáticas que rodean a la herramienta de IA (**Claude Code**) para que genere código **dentro de la arquitectura que yo defino**, y que puedo reutilizar en proyectos futuros.

- **Autor:** Genaro Aurelio Antonio Pacheco
- **Versión:** 0.2.0 (ver [CHANGELOG.md](CHANGELOG.md))
- **Primer proyecto que lo usa:** [Proyecto Ecclesia](https://github.com/Gaap72/proyecto-iglesias) (Sistema Nacional de Gestión de Iglesias)

## Qué incluye

| Componente obligatorio                                            | Dónde                                                                                                                                                     |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Archivo de contexto para la IA, con apartados «Siempre» y «Nunca» | [core/AGENTS.base.md](core/AGENTS.base.md) → se instala como `AGENTS.md` (y un `CLAUDE.md` que lo importa)                                                |
| Documento de arquitectura con diagrama y carpetas                 | [core/arquitectura/ARCHITECTURE.base.md](core/arquitectura/ARCHITECTURE.base.md)                                                                          |
| Plantilla de ADR (y lista de los 5 mínimos)                       | [core/adr/plantilla.md](core/adr/plantilla.md)                                                                                                            |
| 5 plantillas de prompts                                           | [core/prompts/](core/prompts/): `nuevo-modulo`, `nuevo-endpoint`, `migracion`, `pruebas`, `revision` (se instalan como comandos `/…` de Claude Code)      |
| Módulo de referencia completo                                     | [stacks/express/referencia/](stacks/express/referencia/): módulo `notas` con validación, servicio, dominio puro, repositorio con Prisma y pruebas         |
| Verificaciones automáticas                                        | [stacks/express/](stacks/express/): ESLint, Prettier, TypeScript, dependency-cruiser, trazabilidad con Redocly, Vitest con cobertura y hook de pre-commit |
| Definición de terminado y checklist de revisión                   | [core/checklists/](core/checklists/)                                                                                                                      |
| Guía de instalación y CHANGELOG                                   | este README y [CHANGELOG.md](CHANGELOG.md)                                                                                                                |

## Estructura

```
arnes-ia/
├── README.md              # este archivo: qué es y cómo instalarlo
├── CHANGELOG.md           # versiones y por qué cambió
├── core/                  # genérico: sirve en cualquier proyecto
│   ├── AGENTS.base.md
│   ├── arquitectura/      # capas y reglas de dependencias
│   ├── adr/               # plantilla de ADR
│   ├── prompts/           # nuevo-modulo, nuevo-endpoint, migracion, pruebas, revision
│   └── checklists/        # definicion-de-terminado, revision-de-codigo
├── stacks/
│   └── express/           # configuración de verificaciones + módulo de referencia
├── plantilla-proyecto/
│   └── PROYECTO.md        # dominio, entidades y reglas del proyecto en turno
└── scripts/
    └── instalar.mjs       # instalador sin dependencias
```

Lo genérico (`core/`), lo propio del stack (`stacks/`) y lo propio del proyecto (`PROYECTO.md`) están separados. Al reutilizar el arnés, solo cambia `PROYECTO.md`.

## Instalación en un proyecto nuevo

Requisitos: Node.js 22 o superior, Git y PostgreSQL (o Docker).

```bash
git clone https://github.com/Gaap72/arnes-ia.git
```

```bash
node arnes-ia/scripts/instalar.mjs ../mi-proyecto --stack express --con-referencia
```

El instalador:

1. Copia `AGENTS.md`, `CLAUDE.md`, `PROYECTO.md`, `docs/ARCHITECTURE.md`, `docs/adr/0000-plantilla.md`, `docs/checklists/` y los comandos de `.claude/commands/`.
2. Copia la configuración del stack (`tsconfig.json`, `eslint.config.js`, `.prettierrc.json`, `vitest.config.ts`, `.dependency-cruiser.cjs`, `redocly.yaml`, `githooks/pre-commit` y `scripts/verificar-trazabilidad.mjs`).
3. Agrega a `package.json` los scripts y las dependencias, sin quitar los que ya existían.
4. Con `--con-referencia`, copia el módulo `notas` como ejemplo a imitar.
5. **No sobrescribe archivos existentes**, salvo con `--forzar`, y registra la versión en `.arnes.json`.

Después:

```bash
cd ../mi-proyecto && npm install
```

```bash
cp .env.example .env
```

```bash
npm run verificar
```

> **npm 11** avisa que bloqueó los scripts de instalación de algunas dependencias (bcrypt, prisma, esbuild). Es esperado: el arnés funciona sin ellos y su propio `postinstall` genera el cliente de Prisma.

`npm install` también genera el cliente de Prisma y activa el hook de pre-commit (`git config core.hooksPath githooks`). Desde ese momento, **un commit no se completa si falla cualquier verificación**.

## Verificaciones (`npm run verificar`)

| Script            | Herramienta                                    | Qué detecta                                                                                                                                                                                                  |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `lint`            | ESLint + typescript-eslint                     | `any`, `console.log`, variables sin usar, `==`                                                                                                                                                               |
| `formato:revisar` | Prettier                                       | Formato inconsistente                                                                                                                                                                                        |
| `tipos`           | TypeScript `strict`                            | Errores de tipos                                                                                                                                                                                             |
| `arquitectura`    | dependency-cruiser                             | Ciclos, reglas en controladores, BD fuera del repositorio, servicios con Express, importar el interior de otro módulo                                                                                        |
| `trazabilidad`    | `scripts/verificar-trazabilidad.mjs` + Redocly | Orígenes y citas que no existen en `docs/caso.md`, párrafos del caso sin requerimiento, operaciones sin `x-requerimientos` o con IDs inexistentes, RF obligatorios sin operación y errores de `openapi.yaml` |
| `test`            | Vitest + Supertest                             | Pruebas unitarias, de servicio e integración                                                                                                                                                                 |
| `cobertura`       | Vitest (v8)                                    | Cobertura de 70 % o más en `*.dominio.ts` y `*.service.ts`                                                                                                                                                   |

## Cómo se trabaja con el arnés

1. Pide la tarea con un comando, por ejemplo `/nuevo-modulo iglesias RF-01 RF-02`.
2. La IA lee el contexto, imita el módulo de referencia y **muestra un plan antes de escribir código**.
3. Apruebas o corriges el plan.
4. La IA implementa, prueba y corre `npm run verificar`.
5. Revisas con `/revision` y la checklist; el hook impide el commit si algo falla.
6. Si la IA repite un error, se convierte en una regla, plantilla o verificación nueva, anotada en el CHANGELOG.
