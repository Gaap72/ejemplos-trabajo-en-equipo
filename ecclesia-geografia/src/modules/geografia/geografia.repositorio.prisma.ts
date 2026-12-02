import type { ClientePrisma } from '../../lib/prisma';
import type { GeografiaRepositorio, Lugar } from './geografia.repositorio';

type FilaLugar = Lugar & { total: bigint };

const pagina = (filas: FilaLugar[]) => ({
  filas: filas.map(({ id, clave, nombre }) => ({ id, clave, nombre })),
  total: Number(filas[0]?.total ?? 0),
});

/**
 * Implementación con Prisma: el ÚNICO archivo del módulo que toca la BD.
 * Los listados usan `$queryRaw` parametrizado porque la búsqueda sin acentos necesita la función
 * `sin_acentos` de la migración inicial, que Prisma no expone. `strpos` (y no `LIKE`) evita que un
 * `%` o `_` escrito por el usuario funcione como comodín; sin `q`, `strpos(x, '')` siempre es 1.
 * Se ordena por `sin_acentos(nombre)` porque el orden de la base depende de su colación (en la
 * imagen Alpine de PostgreSQL, «Álamo» quedaría después de «Zongolica»).
 */
export function crearGeografiaRepositorioPrisma(prisma: ClientePrisma): GeografiaRepositorio {
  return {
    listarEstados: () =>
      prisma.estado.findMany({
        select: { clave: true, nombre: true, zonaHorariaSugerida: true },
        orderBy: { clave: 'asc' },
      }),

    existeEstado: async (clave) => (await prisma.estado.count({ where: { clave } })) > 0,

    listarMunicipios: async (estadoClave, { skip, take, q = '' }) =>
      pagina(
        await prisma.$queryRaw<FilaLugar[]>`
          SELECT id, clave, nombre, count(*) OVER () AS total
          FROM municipio
          WHERE estado_clave = ${estadoClave}
            AND strpos(sin_acentos(nombre), sin_acentos(${q})) > 0
          ORDER BY sin_acentos(nombre), nombre, clave
          LIMIT ${take} OFFSET ${skip}`,
      ),

    existeMunicipio: async (id) => (await prisma.municipio.count({ where: { id } })) > 0,

    listarLocalidades: async (municipioId, { skip, take, q = '' }) =>
      pagina(
        await prisma.$queryRaw<FilaLugar[]>`
          SELECT id, clave, nombre, count(*) OVER () AS total
          FROM localidad
          WHERE municipio_id = ${municipioId}
            AND strpos(sin_acentos(nombre), sin_acentos(${q})) > 0
          ORDER BY sin_acentos(nombre), nombre, clave
          LIMIT ${take} OFFSET ${skip}`,
      ),

    async obtenerUbicacion(localidadId) {
      const fila = await prisma.localidad.findUnique({
        where: { id: localidadId },
        include: { municipio: { include: { estado: true } } },
      });
      if (!fila) return null;
      const { municipio } = fila;
      return {
        estado: {
          clave: municipio.estado.clave,
          nombre: municipio.estado.nombre,
          zonaHorariaSugerida: municipio.estado.zonaHorariaSugerida,
        },
        municipio: { id: municipio.id, clave: municipio.clave, nombre: municipio.nombre },
        localidad: { id: fila.id, clave: fila.clave, nombre: fila.nombre },
      };
    },
  };
}
