/** Interfaz de acceso al catálogo del INEGI. El servicio solo conoce esto, no la BD. */

export interface Estado {
  clave: string;
  nombre: string;
  zonaHorariaSugerida: string;
}

/** Municipio o localidad: id interno, clave oficial del INEGI y nombre. */
export interface Lugar {
  id: number;
  clave: string;
  nombre: string;
}

/** RN-01: estado, municipio y localidad coherentes, obtenidos por las llaves foráneas. */
export interface Ubicacion {
  estado: Estado;
  municipio: Lugar;
  localidad: Lugar;
}

export interface FiltroLugares {
  skip: number;
  take: number;
  /** Búsqueda parcial por nombre, sin distinguir acentos ni mayúsculas. */
  q?: string;
}

export interface GeografiaRepositorio {
  listarEstados(): Promise<Estado[]>;
  existeEstado(clave: string): Promise<boolean>;
  listarMunicipios(
    estadoClave: string,
    filtro: FiltroLugares,
  ): Promise<{ filas: Lugar[]; total: number }>;
  existeMunicipio(id: number): Promise<boolean>;
  listarLocalidades(
    municipioId: number,
    filtro: FiltroLugares,
  ): Promise<{ filas: Lugar[]; total: number }>;
  obtenerUbicacion(localidadId: number): Promise<Ubicacion | null>;
}
