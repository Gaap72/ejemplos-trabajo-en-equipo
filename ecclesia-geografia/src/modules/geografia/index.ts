// API pública del módulo: lo único que otros módulos y la composición pueden importar.
export { crearGeografiaRouter } from './geografia.routes';
export { crearGeografiaService, type GeografiaService } from './geografia.service';
export { crearGeografiaRepositorioPrisma } from './geografia.repositorio.prisma';
export type { Estado, GeografiaRepositorio, Lugar, Ubicacion } from './geografia.repositorio';
