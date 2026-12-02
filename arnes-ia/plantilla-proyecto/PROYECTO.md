# PROYECTO.md — Lo propio de este proyecto

> Es la única parte del arnés que cambia entre proyectos. La IA la lee después de `AGENTS.md` y, si hay conflicto, **gana este archivo**.

## Proyecto

- **Nombre:**
- **Qué resuelve (2–3 líneas):**
- **Cliente / caso:** (enlace al caso o al documento de requerimientos)

## Stack y comandos

| Qué            | Comando                                     |
| -------------- | ------------------------------------------- |
| Instalar       | `npm install`                               |
| Desarrollo     | `npm run dev`                               |
| Verificar todo | `npm run verificar`                         |
| Cobertura      | `npm run cobertura`                         |
| Migración      | `npm run db:migrar -- --name <descripcion>` |
| Datos semilla  | `npm run db:seed`                           |

## Dominio

### Entidades

| Entidad | Descripción | Módulo |
| ------- | ----------- | ------ |
|         |             |        |

### Reglas de negocio clave

Enlaza cada una a su RN en `docs/requerimientos.md`. Las reglas puras van en `*.dominio.ts`.

- RN-xx:

### Roles

| Rol | Puede |
| --- | ----- |
|     |       |

## Módulo de referencia

- **Imitar:** `src/modules/<modulo>/` (por defecto el módulo `notas` del arnés hasta tener uno propio).

## Convenciones propias

- Idioma de identificadores y mensajes:
- Zona horaria y formato de fechas:
- Dinero (moneda, decimales):

## Lo que la IA NO debe hacer en este proyecto

-
