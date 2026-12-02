# CHANGELOG

Cada versión anota qué cambió y **por qué** (sobre todo cuando el cambio viene de un error que la IA repitió).

## [0.2.0] — 2026-11-18

Convierte en verificaciones los errores que la IA cometió al preparar el Proyecto Ecclesia y que la bitácora tenía como «pendiente de cambiar el arnés».

### Agregado

- `stacks/express/scripts/verificar-trazabilidad.mjs` (`npm run trazabilidad`, dentro de `verificar` y del hook). Sin dependencias. Revisa:
  - que cada origen citado en `docs/requerimientos.md` exista en `docs/caso.md` y que cada cita «…» aparezca literal. Antes, la IA numeró mal los párrafos de una sección del caso y nada lo detectó;
  - que cada párrafo del caso lo cite al menos un requerimiento, como pide el enunciado;
  - que cada operación de `openapi.yaml` tenga `x-requerimientos` con IDs que existan, y que cada RF obligatorio tenga al menos una operación;
  - que `openapi.yaml` pase `redocly lint`.
- `stacks/express/redocly.yaml` con `apis`: el comando que la IA había documentado (`npx @redocly/cli lint`, sin argumentos) fallaba con «No APIs were provided».
- `@redocly/cli` 2.73.0 como dependencia de desarrollo, para no descargarlo con `npx` en cada verificación.
- Checklist de revisión: comprobar ejecutándolos los ejemplos numéricos de documentos y comentarios. Un ADR justificaba una decisión con un resultado de coma flotante falso.
- `/migracion`: probar en PostgreSQL real el SQL escrito a mano (restricciones, índices, extensiones). Un índice con `unaccent` parecía correcto y solo falló al aplicarlo.

### Cambiado

- `AGENTS.base.md` y la definición de terminado: `openapi.yaml` se actualiza en el mismo cambio que cada endpoint, con `x-requerimientos`; `verificar` incluye la trazabilidad.
- El instalador agrega el paso de copiar el caso del cliente en `docs/caso.md`.

## [0.1.2] — 2026-11-07

### Corregido

- `referencia/src/server.ts`: con el puerto ocupado, Express 5 pasa el error al callback de `listen`. El arnés no lo revisaba: imprimía «API en http://localhost:…» y el proceso terminaba sin avisar, de modo que las peticiones llegaban a **otro** servidor que ocupaba el puerto. Ahora muestra el error y sale con código 1. Se detectó al probar el arranque del Proyecto Ecclesia desde un clon limpio.

### Agregado

- `.prettierrc.json` en la raíz del arnés (igual al del stack), para que formatear los archivos del arnés use siempre su estilo. Antes, Prettier sin configuración reescribió 109 líneas del instalador con otro estilo.

## [0.1.1] — 2026-11-07

### Corregido

- `scripts/instalar.mjs`: si el proyecto ya tenía `.gitignore`, no se tocaba, y el cliente generado por Prisma (`src/generated/`) quedaba fuera de lo ignorado y podía subirse al repositorio. Ahora agrega las líneas del arnés que falten, sin quitar ninguna. Se detectó al instalar el arnés en el Proyecto Ecclesia, que ya tenía su propio `.gitignore`.

## [0.1.0] — 2026-11-07

Primera versión, para iniciar el Proyecto Ecclesia.

### Agregado

- `core/AGENTS.base.md`: contexto genérico con el flujo «plan primero» y los apartados «Siempre» y «Nunca».
- `core/arquitectura/ARCHITECTURE.base.md`: arquitectura modular por dominio con capas (`routes → controller → service → dominio/repositorio`), con diagrama, tabla de capas y estructura de carpetas.
- `core/adr/plantilla.md`, con la lista de los 5 ADR mínimos del curso.
- `core/prompts/`: `nuevo-modulo`, `nuevo-endpoint`, `migracion`, `pruebas` y `revision`, con formato de comandos de Claude Code.
- `core/checklists/`: definición de terminado y checklist de revisión.
- `stacks/express/`: ESLint, Prettier, TypeScript estricto, Vitest con cobertura del 70 % en dominio y servicios, dependency-cruiser con 6 reglas y hook de pre-commit sin dependencias (`core.hooksPath`).
- `stacks/express/referencia/`: módulo `notas` completo, con reglas puras que reciben la fecha como parámetro, repositorio en interfaz con implementación de Prisma y doble en memoria, autenticación con JWT que expira, y pruebas de dominio, de servicio y de API.
- `plantilla-proyecto/PROYECTO.md` y `scripts/instalar.mjs` (no sobrescribe archivos sin `--forzar`).

### Corregido durante la prueba de instalación

- `.dependency-cruiser.cjs`: el cliente que genera Prisma (`src/generated/`) se analizaba como código propio y daba 27 falsas violaciones (ciclos e importaciones de `@prisma`). Ahora está en `doNotFollow`: se sigue detectando quién lo importa, pero no se analiza por dentro.
- `.gitattributes` con `eol=lf` (y el instalador lo copia al proyecto): con `core.autocrlf=true` en Windows, el hook de pre-commit quedaba con CRLF y `sh` no lo ejecutaba.
- Archivos del arnés formateados con su propio Prettier, porque recién instalado `npm run verificar` fallaba en `formato:revisar`.

### Verificado (2026-11-07, proyecto temporal con `--con-referencia`)

- `npm install` genera el cliente de Prisma y activa el hook (`core.hooksPath = githooks`).
- `npm run verificar` en verde: lint, formato, tipos, arquitectura (28 módulos) y 22 pruebas.
- `npm run cobertura`: 97 % de líneas en dominio y servicio (umbral 70 %).
- Cada regla de dependency-cruiser detecta su violación intencional (7 de 7, incluido un ciclo).
- El hook bloquea un commit con `console.log` y deja pasar uno limpio.
- Contra PostgreSQL real: `prisma migrate dev`, arranque del servidor, `POST` con el título normalizado, 409 por duplicado y `GET ?q=`.
- npm 11 bloquea los scripts de instalación de las dependencias (bcrypt, prisma, esbuild), pero todo funciona sin ellos: bcrypt carga su binario precompilado y el `postinstall` del proyecto genera Prisma.

### Por qué así

- **Repositorio en interfaz:** el servicio se prueba sin base de datos y la regla `bd-solo-en-repositorio` es fácil de verificar.
- **Fecha como parámetro en el dominio:** las reglas que dependen del tiempo (antigüedad de objetos, vencimiento de cotizaciones) quedan deterministas en las pruebas.
- **Hook sin Husky:** una dependencia menos y funciona igual en Windows con Git Bash.
- **TypeScript ~6.0 y Prisma ~7.10:** typescript-eslint todavía no admite TypeScript 7, y en npm la etiqueta `latest` de Prisma apunta a una versión candidata (8.0.0-rc).
