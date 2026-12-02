import { ErrorApp } from '../../lib/errores';
import { crearMeta, paginar } from '../../lib/paginacion';
import { calcularUrgencia, normalizarTitulo, puedeModificarse } from './notas.dominio';
import type { Nota, NotasRepositorio } from './notas.repositorio';
import type { ConsultaNotas, CrearNota, EditarNota } from './notas.schemas';

const NO_EXISTE = 'La nota no existe.';

/**
 * Casos de uso de las notas. Recibe sus dependencias (repositorio y reloj) para poder probarlo
 * sin BD y con una fecha fija. No conoce Express.
 */
export function crearNotasService(
  repositorio: NotasRepositorio,
  reloj: () => Date = () => new Date(),
) {
  const formatear = (nota: Nota) => ({
    ...nota,
    urgencia: calcularUrgencia(nota.fechaLimite, reloj()),
  });

  async function obtenerOFallar(id: string) {
    const nota = await repositorio.obtener(id);
    if (!nota) throw ErrorApp.noEncontrado(NO_EXISTE);
    return nota;
  }

  /** RN-01: el título es único sin distinguir mayúsculas ni espacios sobrantes → 409. */
  async function verificarTituloLibre(titulo: string, exceptoId?: string) {
    const otra = await repositorio.buscarPorTitulo(titulo);
    if (otra && otra.id !== exceptoId) {
      const mensaje = 'Ya existe una nota con ese título.';
      throw ErrorApp.conflicto(mensaje, [{ campo: 'titulo', mensaje }]);
    }
  }

  /** RN-03: una nota archivada no se modifica → 422. */
  function verificarModificable(nota: Nota) {
    if (!puedeModificarse(nota))
      throw ErrorApp.reglaNegocio('Una nota archivada no se puede modificar.');
  }

  return {
    async listar(consulta: ConsultaNotas) {
      const { filas, total } = await repositorio.listar({
        ...paginar(consulta),
        q: consulta.q,
        archivadas: consulta.archivadas,
      });
      return { datos: filas.map(formatear), meta: crearMeta(total, consulta.page, consulta.limit) };
    },

    async obtener(id: string) {
      return formatear(await obtenerOFallar(id));
    },

    async crear(datos: CrearNota) {
      const titulo = normalizarTitulo(datos.titulo);
      await verificarTituloLibre(titulo);
      const nota = await repositorio.crear({
        titulo,
        contenido: datos.contenido,
        fechaLimite: datos.fechaLimite ? new Date(datos.fechaLimite) : null,
      });
      return formatear(nota);
    },

    async editar(id: string, datos: EditarNota) {
      const actual = await obtenerOFallar(id);
      verificarModificable(actual);
      const titulo = datos.titulo === undefined ? undefined : normalizarTitulo(datos.titulo);
      if (titulo) await verificarTituloLibre(titulo, id);
      const nota = await repositorio.actualizar(id, {
        ...(titulo !== undefined && { titulo }),
        ...(datos.contenido !== undefined && { contenido: datos.contenido }),
        ...(datos.fechaLimite !== undefined && {
          fechaLimite: datos.fechaLimite ? new Date(datos.fechaLimite) : null,
        }),
      });
      return formatear(nota);
    },

    async archivar(id: string) {
      verificarModificable(await obtenerOFallar(id));
      return formatear(await repositorio.actualizar(id, { archivada: true }));
    },
  };
}

export type NotasService = ReturnType<typeof crearNotasService>;
