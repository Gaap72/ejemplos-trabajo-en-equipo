---
description: Crea un módulo de dominio completo imitando el módulo de referencia (plan primero)
argument-hint: <modulo> <RF-xx [RF-yy ...]>
---

Tarea: crear el módulo **$ARGUMENTS**.

1. Lee `AGENTS.md`, `PROYECTO.md`, `docs/ARCHITECTURE.md` y, en `docs/requerimientos.md`, los requerimientos indicados y las reglas de negocio que citan.
2. Abre el **módulo de referencia** que indica `PROYECTO.md` y úsalo como plantilla: mismos archivos, mismos nombres de capa, mismo estilo de errores, validación y paginación.
3. **Muestra un plan y espera mi aprobación** antes de escribir código. El plan incluye:
   - archivos a crear (`routes`, `controller`, `schemas`, `service`, `dominio`, `repositorio`, `repositorio.prisma`, `index.ts`) y archivos compartidos a modificar (registro de rutas, `schema.prisma`, `openapi.yaml`);
   - endpoints, con método, ruta, rol requerido, validaciones y respuesta;
   - reglas de negocio que van en `*.dominio.ts`, cada una con su RN;
   - pruebas: unitarias del dominio, del servicio con repositorio en memoria y de integración con Supertest (caso feliz, validación 400 y permisos 401/403);
   - si hace falta una migración (en ese caso, usa también `/migracion`).
4. Con el plan aprobado, implementa **solo** lo aprobado.
5. Ejecuta `npm run verificar` y repórtame: archivos cambiados, resultado de cada verificación, requerimientos cubiertos y pendientes.
