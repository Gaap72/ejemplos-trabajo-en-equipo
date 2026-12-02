---
description: Escribe las pruebas que faltan para un requerimiento o regla (plan primero)
argument-hint: <RF-xx | RN-xx | modulo>
---

Tarea: pruebas para **$ARGUMENTS**.

1. Lee el requerimiento o la regla en `docs/requerimientos.md`, sus criterios de aceptación y el código que lo implementa.
2. **Muestra un plan y espera mi aprobación**: una lista de casos con entrada, resultado esperado y tipo de prueba:
   - **unitaria** para reglas puras (`*.dominio.ts`), con valores límite (por ejemplo 49, 50, 99 y 100);
   - **servicio** con el repositorio en memoria;
   - **integración** con Supertest: caso feliz, validación (400), permisos (401/403), no encontrado (404) y reglas de negocio (409/422).
3. Nombra cada prueba con el ID que cubre, por ejemplo `it('RN-04: 300 años o más valen 10 puntos', …)`.
4. No cambies el código de producción para que una prueba pase sin avisarme: si la prueba descubre un error, repórtalo.
5. Ejecuta `npm run verificar` y la cobertura (`npm run cobertura`), y repórtame el resultado y lo que sigue sin cubrir.
