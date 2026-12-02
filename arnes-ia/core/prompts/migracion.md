---
description: Diseña y crea una migración de base de datos (plan primero)
argument-hint: <descripcion_corta> <RF-xx>
---

Tarea: migración **$ARGUMENTS**.

1. Lee `AGENTS.md`, `docs/modelo-datos.md` y el requerimiento. Revisa el esquema actual (`prisma/schema.prisma`) y las migraciones ya aplicadas.
2. **Muestra un plan y espera mi aprobación.** El plan incluye:
   - modelos, campos, tipos, nulos, valores por defecto, llaves foráneas, índices y restricciones únicas;
   - dinero en `Decimal`, fechas en UTC y bajas lógicas (`activo`, `fechaBaja`) donde el caso pida conservar el historial;
   - qué pasa con los datos existentes y cómo se actualizan los seeds;
   - cambios que debe reflejar `docs/modelo-datos.md`.
3. **Nunca** edites una migración ya aplicada: crea una nueva con `npx prisma migrate dev --name <descripcion_corta>`.
4. **Nunca** ejecutes `migrate reset`, `DROP` ni borres datos sin mi confirmación explícita.
5. Si la migración lleva SQL escrito a mano (restricciones `CHECK` o de exclusión, índices parciales o con funciones, extensiones), **pruébalo en PostgreSQL real** antes de reportar: aplica la migración en una base de prueba y ejecuta un caso que la restricción debe aceptar y otro que debe rechazar. Prisma no valida ese SQL; un índice con una función que no es `IMMUTABLE` solo falla al aplicarlo.
6. Actualiza los seeds si hace falta, ejecuta `npm run verificar` y repórtame la migración generada (SQL), los casos probados en PostgreSQL y el resultado.
