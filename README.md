# Ejemplos de mi trabajo en proyectos de equipo

Este repositorio reúne **solo las partes que yo programé** en proyectos hechos con compañeros. El resto de cada proyecto es de mis compañeros y aquí no está.

*Code samples of **my own contributions** to team projects. The rest of each project belongs to my teammates and is not included.*

| Carpeta | Proyecto (en equipo) | Mi parte | Stack |
|---|---|---|---|
| [`appiglesia/`](appiglesia/) | **AppIglesia**: administración interna de una iglesia ([repo del equipo](https://github.com/Asahel-Pech20/Iglesy-App-C)) | Módulos de **eventos y calendario, asistencia (pase de lista e historial), anuncios y cartelera pública**: backend y frontend con sus pruebas | Express · TypeScript · Zod · Vitest · React · MSW |
| [`ecclesia-geografia/`](ecclesia-geografia/) | **Ecclesia**: sistema nacional de gestión de iglesias | Módulo **geografía**: catálogo de estados, municipios y localidades del INEGI, repositorio con Prisma, migración y pruebas (unitarias, de API y de base de datos) | Express · TypeScript · Prisma · PostgreSQL · Vitest |
| [`arnes-ia/`](arnes-ia/) | **arnes-ia**: arnés para desarrollar con Claude Code dentro de una arquitectura propia | Plantillas de contexto y prompts, ADR, módulo de referencia y verificaciones automáticas | TypeScript · Claude Code · ESLint · dependency-cruiser · Vitest |

## Qué muestran

- **Arquitectura por capas en cada módulo:** rutas → controlador → servicio → repositorio, con validación de entrada (esquemas) y dominio separado del acceso a datos.
- **Pruebas en todos los niveles:** servicios con dobles en memoria, API con Supertest, repositorio contra base de datos real y componentes del frontend.
- **Trabajo con IA bajo reglas:** el arnés define qué puede y qué no puede generar la IA, y las verificaciones automáticas lo hacen cumplir.

Los archivos están tal como quedaron en mis entregas. Por ser fragmentos, no se ejecutan solos: dependen del resto de cada proyecto.

— Genaro Aurelio Antonio Pacheco · [github.com/Gaap72](https://github.com/Gaap72)
