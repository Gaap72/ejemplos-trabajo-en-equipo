import { randomUUID } from 'node:crypto';
import type { Nota, NotasRepositorio } from '../../src/modules/notas';

/** Doble de pruebas: implementa la misma interfaz que el repositorio de Prisma, en memoria. */
export function crearNotasRepositorioMemoria(iniciales: Nota[] = []): NotasRepositorio & {
  notas: Nota[];
} {
  const notas = [...iniciales];
  return {
    notas,
    async listar({ skip, take, q, archivadas }) {
      const filtradas = notas
        .filter((n) => !q || n.titulo.toLowerCase().includes(q.toLowerCase()))
        .filter((n) => archivadas === undefined || n.archivada === archivadas)
        .sort((a, b) => b.creadaEn.getTime() - a.creadaEn.getTime());
      return { filas: filtradas.slice(skip, skip + take), total: filtradas.length };
    },
    async obtener(id) {
      return notas.find((n) => n.id === id) ?? null;
    },
    async buscarPorTitulo(titulo) {
      return notas.find((n) => n.titulo.toLowerCase() === titulo.toLowerCase()) ?? null;
    },
    async crear(datos) {
      const ahora = new Date();
      const nota: Nota = {
        id: randomUUID(),
        archivada: false,
        creadaEn: ahora,
        actualizadaEn: ahora,
        ...datos,
      };
      notas.push(nota);
      return nota;
    },
    async actualizar(id, datos) {
      const nota = notas.find((n) => n.id === id);
      if (!nota) throw new Error(`No existe la nota ${id}`);
      Object.assign(nota, datos, { actualizadaEn: new Date() });
      return nota;
    },
  };
}
