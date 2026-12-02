import type { ClientePrisma } from '../../lib/prisma';
import type { Prisma } from '../../generated/prisma/client';
import type { NotasRepositorio } from './notas.repositorio';

/** Implementación con Prisma: el ÚNICO archivo del módulo que toca la BD. */
export function crearNotasRepositorioPrisma(prisma: ClientePrisma): NotasRepositorio {
  return {
    async listar({ skip, take, q, archivadas }) {
      const where: Prisma.NotaWhereInput = {
        ...(q && { titulo: { contains: q, mode: 'insensitive' } }),
        ...(archivadas !== undefined && { archivada: archivadas }),
      };
      const [filas, total] = await Promise.all([
        prisma.nota.findMany({ where, skip, take, orderBy: { creadaEn: 'desc' } }),
        prisma.nota.count({ where }),
      ]);
      return { filas, total };
    },
    obtener: (id) => prisma.nota.findUnique({ where: { id } }),
    buscarPorTitulo: (titulo) =>
      prisma.nota.findFirst({ where: { titulo: { equals: titulo, mode: 'insensitive' } } }),
    crear: (datos) => prisma.nota.create({ data: datos }),
    actualizar: (id, datos) => prisma.nota.update({ where: { id }, data: datos }),
  };
}
