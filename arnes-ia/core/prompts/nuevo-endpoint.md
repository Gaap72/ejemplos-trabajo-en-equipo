---
description: Agrega un endpoint a un módulo existente (plan primero)
argument-hint: <METODO /ruta> <RF-xx>
---

Tarea: agregar el endpoint **$ARGUMENTS**.

1. Lee `AGENTS.md`, `docs/ARCHITECTURE.md`, el requerimiento en `docs/requerimientos.md` y las reglas de negocio que cita.
2. Revisa el módulo donde va el endpoint y el módulo de referencia.
3. **Muestra un plan y espera mi aprobación.** El plan incluye:
   - ruta, método, rol requerido y en qué capa va cada cosa;
   - esquema Zod de params, query y body (campos, tipos, límites y campos desconocidos rechazados);
   - respuestas de éxito (`{ data, meta? }`) y de error, con su código (400, 401, 403, 404, 409 o 422) y el caso que las provoca;
   - reglas de negocio nuevas en `*.dominio.ts`, si las hay;
   - pruebas: caso feliz, validación (400), permisos (401/403) y cada regla de negocio.
4. Implementa lo aprobado, documenta la ruta en `openapi.yaml` y ejecuta `npm run verificar`.
5. Repórtame los archivos cambiados y el resultado de las verificaciones.
