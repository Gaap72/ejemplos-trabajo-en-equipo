# Checklist de revisión de código

Se aplica a todo cambio, lo haya escrito una persona o la IA. Cada punto que falla es un hallazgo con su archivo y línea.

## Arquitectura

- [ ] Cada archivo está en la capa que le corresponde según su nombre (`routes`, `controller`, `schemas`, `service`, `dominio`, `repositorio`).
- [ ] El controlador solo lee `req`, llama al servicio y responde.
- [ ] Las reglas de negocio están en `*.dominio.ts` como funciones puras (sin BD, sin HTTP, sin fecha actual oculta: la fecha llega como parámetro).
- [ ] El cliente de BD solo se usa en `*.repositorio.prisma.ts`.
- [ ] Otros módulos se usan solo a través de su `index.ts`.

## Corrección

- [ ] Los casos límite del requerimiento están contemplados (valores frontera, listas vacías, nulos).
- [ ] Los errores de negocio responden el código correcto (404 no existe, 409 duplicado, 422 regla de negocio).
- [ ] Las operaciones con varias escrituras van en una transacción.
- [ ] Los montos de dinero usan decimal exacto.
- [ ] Las fechas y horas consideran la zona horaria que define el dominio.
- [ ] Cada ejemplo numérico de un documento o comentario (resultados, errores de redondeo, conversiones de hora) se comprobó ejecutándolo, no de memoria.

## Seguridad

- [ ] Cada ruta no pública exige autenticación y el rol correcto.
- [ ] El usuario solo puede leer o modificar los datos a los que tiene alcance (por ejemplo, su propia iglesia).
- [ ] No se devuelven contraseñas, tokens ni datos privados en respuestas o logs.
- [ ] Las consultas usan el ORM o parámetros (sin SQL concatenado).

## Pruebas

- [ ] Las pruebas fallarían si se rompe la regla (no solo cubren líneas).
- [ ] Los nombres de las pruebas citan el RF/RN que cubren.
- [ ] Las pruebas no dependen del orden ni de la hora del sistema.

## Estilo

- [ ] Los nombres son claros y en español; las funciones son cortas y hacen una sola cosa.
- [ ] No hay duplicación evidente ni código muerto.
- [ ] Los comentarios explican el porqué, no el qué.
