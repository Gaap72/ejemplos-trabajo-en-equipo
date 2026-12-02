# Stack Express (TypeScript)

| Archivo                               | Para qué                                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| `package.fragment.json`               | Scripts y dependencias que el instalador fusiona en el `package.json` del proyecto |
| `tsconfig.json`                       | TypeScript en modo `strict` (con `noUncheckedIndexedAccess`)                       |
| `eslint.config.js`                    | ESLint 10 + typescript-eslint, compatible con Prettier                             |
| `.prettierrc.json`, `.prettierignore` | Formato                                                                            |
| `vitest.config.ts`                    | Pruebas y umbral de cobertura del 70 % en dominio y servicios                      |
| `.dependency-cruiser.cjs`             | Reglas de arquitectura (ver `docs/ARCHITECTURE.md`)                                |
| `githooks/pre-commit`                 | Ejecuta `npm run verificar` antes de cada commit                                   |
| `scripts/verificar-trazabilidad.mjs`  | Cruza el caso, los requerimientos y `openapi.yaml`, y corre `redocly lint`         |
| `redocly.yaml`                        | Reglas del linter de OpenAPI; `apis` apunta a `openapi.yaml`                       |
| `referencia/`                         | Módulo de referencia `notas`, que la IA imita                                      |

Versiones fijadas: TypeScript `~6.0`, Prisma `~7.10`, Express `5`, Zod `4` y Vitest `5`.
