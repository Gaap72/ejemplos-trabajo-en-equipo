# Arquitectura

> Plantilla del arnés: **modular por dominio con capas dentro de cada módulo**. Al instalarla, ajusta la sección «Módulos de este proyecto».

## Decisión

Cada módulo de dominio (por ejemplo `iglesias`, `misas`) es una carpeta con sus propias capas. Las dependencias solo van **hacia adentro**: HTTP → aplicación → dominio. El acceso a datos queda detrás de una interfaz (repositorio), así que el servicio se prueba sin base de datos. El porqué de la decisión se registra en su ADR.

```mermaid
flowchart LR
    cliente([Cliente HTTP]) --> routes
    subgraph modulo["src/modules/&lt;modulo&gt;/"]
        routes["*.routes.ts<br/>ruta + middlewares"] --> controller["*.controller.ts<br/>lee req y responde"]
        controller --> service["*.service.ts<br/>casos de uso"]
        service --> dominio["*.dominio.ts<br/>reglas puras"]
        service --> repo["*.repositorio.ts<br/>interfaz"]
        prisma["*.repositorio.prisma.ts<br/>implementación"] -. implementa .-> repo
    end
    routes --> schemas["*.schemas.ts<br/>Zod"]
    prisma --> db[(PostgreSQL)]
```

## Capas y responsabilidades

| Capa           | Archivo                   | Hace                                                           | No hace                                 |
| -------------- | ------------------------- | -------------------------------------------------------------- | --------------------------------------- |
| Rutas          | `*.routes.ts`             | Declara método, ruta, autenticación, autorización y validación | Lógica, acceso a datos                  |
| Controlador    | `*.controller.ts`         | Lee `req`, llama al servicio y responde `{ data, meta? }`      | Reglas de negocio, acceso a datos       |
| Esquemas       | `*.schemas.ts`            | Valida y normaliza la entrada con Zod                          | Consultar la base de datos              |
| Servicio       | `*.service.ts`            | Orquesta casos de uso, transacciones y errores de negocio      | Conocer Express o SQL                   |
| Dominio        | `*.dominio.ts`            | Reglas de negocio como **funciones puras**                     | Importar Express, la BD u otro servicio |
| Repositorio    | `*.repositorio.ts`        | Interfaz de acceso a datos del módulo                          | —                                       |
| Implementación | `*.repositorio.prisma.ts` | Único lugar que usa el cliente de la BD                        | Reglas de negocio                       |
| Público        | `index.ts`                | Lo que el módulo expone a otros módulos                        | —                                       |

## Dependencias permitidas (las hace cumplir dependency-cruiser)

| Regla                    | Qué prohíbe                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `sin-ciclos`             | Dependencias circulares                                                               |
| `dominio-puro`           | Que `*.dominio.ts` importe algo que no sea otro archivo de dominio                    |
| `controlador-sin-datos`  | Que un controlador o una ruta importe un repositorio o el cliente de la BD            |
| `bd-solo-en-repositorio` | Importar el cliente de la BD fuera de `*.repositorio.prisma.ts` y `src/lib/prisma.ts` |
| `servicio-sin-http`      | Que un servicio o el dominio importe `express`                                        |
| `modulos-por-index`      | Importar los archivos internos de otro módulo (solo su `index.ts`)                    |

## Estructura de carpetas

```
src/
├── app.ts                 # crea la app con sus dependencias (inyectables en pruebas)
├── server.ts              # arranca el servidor
├── lib/                   # errores, validación, paginación, cliente de BD
└── modules/
    └── <modulo>/
        ├── <modulo>.routes.ts
        ├── <modulo>.controller.ts
        ├── <modulo>.schemas.ts
        ├── <modulo>.service.ts
        ├── <modulo>.dominio.ts
        ├── <modulo>.repositorio.ts
        ├── <modulo>.repositorio.prisma.ts
        └── index.ts
tests/
├── <modulo>.dominio.test.ts   # unitarias de las reglas
├── <modulo>.service.test.ts   # servicio con repositorio en memoria
└── <modulo>.api.test.ts       # integración con Supertest
```

## Módulos de este proyecto

Por completar al instalar el arnés (nombre, responsabilidad y requerimientos que cubre cada módulo).
