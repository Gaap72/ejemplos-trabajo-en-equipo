/** Interfaz de acceso a datos de las notas. El servicio solo conoce esto, no la BD. */

export interface Nota {
  id: string;
  titulo: string;
  contenido: string;
  fechaLimite: Date | null;
  archivada: boolean;
  creadaEn: Date;
  actualizadaEn: Date;
}

export interface DatosNota {
  titulo: string;
  contenido: string;
  fechaLimite: Date | null;
}

export interface FiltroNotas {
  skip: number;
  take: number;
  q?: string;
  archivadas?: boolean;
}

export interface NotasRepositorio {
  listar(filtro: FiltroNotas): Promise<{ filas: Nota[]; total: number }>;
  obtener(id: string): Promise<Nota | null>;
  /** Búsqueda exacta sin distinguir mayúsculas, para la regla de título único. */
  buscarPorTitulo(titulo: string): Promise<Nota | null>;
  crear(datos: DatosNota): Promise<Nota>;
  actualizar(id: string, datos: Partial<DatosNota> & { archivada?: boolean }): Promise<Nota>;
}
