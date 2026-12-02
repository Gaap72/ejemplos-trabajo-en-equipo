# AGENTS.md — Instrucciones para la IA

> Generado por el arnés `arnes-ia` (ver su versión en `CHANGELOG.md`). Las secciones de este archivo son genéricas; lo propio del proyecto está en **PROYECTO.md**, que tiene prioridad si hay conflicto.

Antes de cualquier tarea, lee en este orden:

1. `PROYECTO.md`: dominio, entidades, reglas de negocio y comandos de este proyecto.
2. `docs/ARCHITECTURE.md`: capas y dependencias permitidas.
3. `docs/requerimientos.md`: el requerimiento (RF/RN) que te pidieron implementar.
4. El **módulo de referencia** que indica `PROYECTO.md`: es el ejemplo que debes imitar.

## Flujo obligatorio de cada tarea

1. **Plan primero.** Muestra los archivos a crear o modificar, las validaciones y las pruebas. **No escribas código hasta que el humano apruebe el plan.**
2. **Implementa solo lo aprobado**, imitando el módulo de referencia.
3. **Prueba:** cada regla de negocio con al menos una prueba unitaria y cada endpoint nuevo con pruebas de integración.
4. **Verifica:** `npm run verificar` (lint, formato, tipos, reglas de dependencias, trazabilidad y pruebas) debe pasar.
5. **Reporta:** archivos cambiados, comandos ejecutados y su resultado, criterios cubiertos y lo que quedó pendiente.

## Siempre

- Sigue las capas de `docs/ARCHITECTURE.md`: `routes → controller → service → repositorio`, con las reglas puras en `*.dominio.ts`.
- Valida **toda** entrada (body, params y query) con un esquema Zod en `*.schemas.ts`. Rechaza los campos desconocidos.
- Lanza los errores de negocio con `ErrorApp` (código, mensaje y detalles) y deja que el middleware de errores responda.
- Pagina los listados (`page`, `limit`, máximo 100) y responde `{ data, meta }`.
- Escribe las reglas de negocio como funciones puras, sin acceso a datos ni a HTTP, y pruébalas.
- Usa montos de dinero como decimal exacto (string en la API), nunca `number` para sumas.
- Cita el ID del requerimiento (RF-xx, RN-xx) en el nombre de la prueba que lo cubre.
- Actualiza `openapi.yaml` en el mismo cambio que cada endpoint, con sus requerimientos en `x-requerimientos`.
- Escribe nombres de dominio, mensajes y comentarios en español, sin acentos en identificadores.
- Termina cada commit con código generado por IA con la línea `Asistido-por: <herramienta>`.
- Si una tarea es ambigua o contradice un requerimiento, **detente y pregunta**.

## Nunca

- Nunca pongas reglas de negocio ni acceso a datos en un controlador o en una ruta.
- Nunca importes el cliente de base de datos fuera de un `*.repositorio.*.ts`.
- Nunca importes los archivos internos de otro módulo: usa solo su `index.ts`.
- Nunca concatenes SQL con datos del usuario; usa el ORM o consultas parametrizadas.
- Nunca guardes contraseñas sin bcrypt/argon2 ni emitas JWT sin expiración.
- Nunca escribas secretos en el código ni en el repositorio; van en `.env` (solo se versiona `.env.example`).
- Nunca desactives una regla de lint, una prueba o una regla de dependencias para que el código pase.
- Nunca generes el sistema completo en una sola respuesta, ni entregues código que no se haya probado.
- Nunca inventes requerimientos, campos ni endpoints que no estén en `docs/requerimientos.md`.
- Nunca uses datos personales reales, contraseñas ni llaves en ejemplos, seeds o pruebas.

## Cuando te equivoques

Si el humano corrige un error que ya habías cometido antes, propón la regla, plantilla o verificación que lo evitaría, para agregarla al arnés y anotarla en su `CHANGELOG.md`.
