import type { Estado, GeografiaRepositorio, Lugar } from '../../src/modules/geografia';

export interface MunicipioMemoria extends Lugar {
  estadoClave: string;
}
export interface LocalidadMemoria extends Lugar {
  municipioId: number;
}

export interface DatosGeografia {
  estados: Estado[];
  municipios: MunicipioMemoria[];
  localidades: LocalidadMemoria[];
}

// Imita `sin_acentos` de PostgreSQL: sin acentos y en minúsculas
const sinAcentos = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function paginaDe<T extends Lugar>(lugares: T[], skip: number, take: number, q?: string) {
  const filtrados = lugares
    .filter((l) => !q || sinAcentos(l.nombre).includes(sinAcentos(q)))
    .sort((a, b) => a.nombre.localeCompare(b.nombre) || a.clave.localeCompare(b.clave))
    .map(({ id, clave, nombre }) => ({ id, clave, nombre }));
  return { filas: filtrados.slice(skip, skip + take), total: filtrados.length };
}

/** Doble de pruebas: implementa la misma interfaz que el repositorio de Prisma, en memoria. */
export function crearGeografiaRepositorioMemoria(
  datos: DatosGeografia = { estados: [], municipios: [], localidades: [] },
): GeografiaRepositorio {
  const { estados, municipios, localidades } = datos;
  return {
    async listarEstados() {
      return [...estados].sort((a, b) => a.clave.localeCompare(b.clave));
    },
    async existeEstado(clave) {
      return estados.some((e) => e.clave === clave);
    },
    async listarMunicipios(estadoClave, { skip, take, q }) {
      return paginaDe(
        municipios.filter((m) => m.estadoClave === estadoClave),
        skip,
        take,
        q,
      );
    },
    async existeMunicipio(id) {
      return municipios.some((m) => m.id === id);
    },
    async listarLocalidades(municipioId, { skip, take, q }) {
      return paginaDe(
        localidades.filter((l) => l.municipioId === municipioId),
        skip,
        take,
        q,
      );
    },
    async obtenerUbicacion(localidadId) {
      const localidad = localidades.find((l) => l.id === localidadId);
      const municipio = municipios.find((m) => m.id === localidad?.municipioId);
      const estado = estados.find((e) => e.clave === municipio?.estadoClave);
      if (!localidad || !municipio || !estado) return null;
      return {
        estado,
        municipio: { id: municipio.id, clave: municipio.clave, nombre: municipio.nombre },
        localidad: { id: localidad.id, clave: localidad.clave, nombre: localidad.nombre },
      };
    },
  };
}

/**
 * Datos ficticios de prueba con claves con forma del INEGI. Puebla tiene más municipios que el
 * límite usado en las pruebas de paginación, y nombres con y sin acentos para la búsqueda.
 */
export const geografiaDePrueba = (): DatosGeografia => ({
  estados: [
    { clave: '21', nombre: 'Puebla', zonaHorariaSugerida: 'America/Mexico_City' },
    { clave: '02', nombre: 'Baja California', zonaHorariaSugerida: 'America/Tijuana' },
    { clave: '23', nombre: 'Quintana Roo', zonaHorariaSugerida: 'America/Cancun' },
  ],
  municipios: [
    { id: 1, estadoClave: '21', clave: '114', nombre: 'Puebla' },
    { id: 2, estadoClave: '21', clave: '041', nombre: 'Cholula de Rivadavia' },
    { id: 3, estadoClave: '21', clave: '015', nombre: 'Atlixco' },
    { id: 4, estadoClave: '21', clave: '208', nombre: 'Zacatlán' },
    { id: 5, estadoClave: '02', clave: '004', nombre: 'Tijuana' },
  ],
  localidades: [
    { id: 10, municipioId: 1, clave: '0001', nombre: 'Heroica Puebla de Zaragoza' },
    { id: 11, municipioId: 4, clave: '0001', nombre: 'Zacatlán' },
    { id: 12, municipioId: 4, clave: '0002', nombre: 'Jicolapa' },
  ],
});
