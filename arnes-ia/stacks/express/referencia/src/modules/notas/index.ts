// API pública del módulo: lo único que otros módulos y la composición pueden importar.
export { crearNotasRouter } from './notas.routes';
export { crearNotasService, type NotasService } from './notas.service';
export { crearNotasRepositorioPrisma } from './notas.repositorio.prisma';
export type { Nota, NotasRepositorio } from './notas.repositorio';
