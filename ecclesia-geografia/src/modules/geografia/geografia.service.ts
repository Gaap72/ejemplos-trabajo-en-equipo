import { ErrorApp } from '../../lib/errores';
import { crearMeta, paginar } from '../../lib/paginacion';
import type { GeografiaRepositorio, Ubicacion } from './geografia.repositorio';
import type { ConsultaLugares } from './geografia.schemas';

/**
 * Casos de uso del catálogo del INEGI (RF-07). Solo lectura: el catálogo lo carga el seed.
 * No hay reglas puras propias: RN-01 la garantizan las llaves foráneas y se expone con
 * `obtenerUbicacion` para que `iglesias` valide la localidad de cada iglesia.
 */
export function crearGeografiaService(repositorio: GeografiaRepositorio) {
  return {
    /** Los 32 estados, sin paginar (es un catálogo fijo y corto). */
    async listarEstados() {
      return repositorio.listarEstados();
    },

    async listarMunicipios(estadoClave: string, consulta: ConsultaLugares) {
      if (!(await repositorio.existeEstado(estadoClave)))
        throw ErrorApp.noEncontrado('El estado no existe en el catálogo del INEGI.');
      const { filas, total } = await repositorio.listarMunicipios(estadoClave, {
        ...paginar(consulta),
        q: consulta.q,
      });
      return { datos: filas, meta: crearMeta(total, consulta.page, consulta.limit) };
    },

    async listarLocalidades(municipioId: number, consulta: ConsultaLugares) {
      if (!(await repositorio.existeMunicipio(municipioId)))
        throw ErrorApp.noEncontrado('El municipio no existe en el catálogo del INEGI.');
      const { filas, total } = await repositorio.listarLocalidades(municipioId, {
        ...paginar(consulta),
        q: consulta.q,
      });
      return { datos: filas, meta: crearMeta(total, consulta.page, consulta.limit) };
    },

    /**
     * RN-01: estado, municipio y localidad coherentes a partir de la localidad. Una localidad que
     * no está en el catálogo responde 422 en el campo `localidadId`.
     */
    async obtenerUbicacion(localidadId: number): Promise<Ubicacion> {
      const ubicacion = await repositorio.obtenerUbicacion(localidadId);
      if (!ubicacion) {
        const mensaje = 'La localidad no existe en el catálogo del INEGI.';
        throw ErrorApp.reglaNegocio(mensaje, [{ campo: 'localidadId', mensaje }]);
      }
      return ubicacion;
    },
  };
}

export type GeografiaService = ReturnType<typeof crearGeografiaService>;
