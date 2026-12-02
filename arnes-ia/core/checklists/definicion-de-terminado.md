# Definición de terminado

Una tarea está **terminada** solo si se cumple todo lo siguiente. Si algo no aplica, anota por qué en el PR o en la bitácora.

## Requerimiento

- [ ] Cumple los criterios de aceptación del RF/RN en `docs/requerimientos.md`.
- [ ] No agrega funciones, campos ni endpoints que no estén en los requerimientos.
- [ ] La matriz de trazabilidad tiene el código y la prueba de este requerimiento.

## Código

- [ ] Respeta las capas de `docs/ARCHITECTURE.md` (sin reglas en controladores; acceso a datos solo en repositorios).
- [ ] Toda entrada se valida con su esquema; los campos desconocidos se rechazan.
- [ ] Los errores usan el formato común (código, mensaje y detalles).
- [ ] Los listados están paginados.
- [ ] No hay secretos, datos personales reales, `console.log` olvidados ni código comentado.

## Pruebas y verificaciones

- [ ] Cada regla de negocio nueva tiene al menos una prueba unitaria.
- [ ] Cada endpoint nuevo tiene pruebas de integración: caso feliz, validación y permisos.
- [ ] `npm run verificar` pasa: lint, formato, tipos, reglas de dependencias, trazabilidad y pruebas.
- [ ] La cobertura de dominio y servicios sigue en 70 % o más (`npm run cobertura`).

## Documentación e IA

- [ ] `openapi.yaml` está actualizado con las rutas nuevas o cambiadas, y cada operación cita sus requerimientos en `x-requerimientos`.
- [ ] Si hubo una decisión importante, tiene su ADR.
- [ ] La bitácora de IA tiene la entrada de esta tarea (qué propuso la IA, qué se aceptó o cambió y por qué).
- [ ] El commit es pequeño, descriptivo y termina con `Asistido-por: <herramienta>`.
- [ ] **Puedo explicar cada línea sin ayuda de la IA.**
