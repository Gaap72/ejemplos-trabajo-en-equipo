import { beforeEach, describe, expect, it } from 'vitest';
import { crearGeografiaService, type GeografiaService } from '../src/modules/geografia';
import { ErrorApp } from '../src/lib/errores';
import {
  crearGeografiaRepositorioMemoria,
  geografiaDePrueba,
} from './dobles/geografia.repositorio.memoria';

// Servicio con el repositorio en memoria: sin BD
let servicio: GeografiaService;
const consulta = { page: 1, limit: 20 };

beforeEach(() => {
  servicio = crearGeografiaService(crearGeografiaRepositorioMemoria(geografiaDePrueba()));
});

describe('RF-07: catálogo del INEGI', () => {
  it('lista los estados ordenados por clave', async () => {
    const estados = await servicio.listarEstados();
    expect(estados.map((e) => e.clave)).toEqual(['02', '21', '23']);
  });

  it('lista los municipios de un estado por nombre, paginados', async () => {
    const { datos, meta } = await servicio.listarMunicipios('21', { page: 2, limit: 3 });
    expect(datos.map((m) => m.nombre)).toEqual(['Zacatlán']);
    expect(meta).toEqual({ page: 2, limit: 3, total: 4, totalPages: 2 });
  });

  it('busca municipios sin distinguir acentos ni mayúsculas', async () => {
    const { datos } = await servicio.listarMunicipios('21', { ...consulta, q: 'ZACATLAN' });
    expect(datos).toEqual([{ id: 4, clave: '208', nombre: 'Zacatlán' }]);
  });

  it('un estado que no existe → 404', async () => {
    await expect(servicio.listarMunicipios('99', consulta)).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
  });

  it('lista las localidades de un municipio; uno que no existe → 404', async () => {
    const { datos } = await servicio.listarLocalidades(4, consulta);
    expect(datos.map((l) => l.nombre)).toEqual(['Jicolapa', 'Zacatlán']);
    await expect(servicio.listarLocalidades(999, consulta)).rejects.toBeInstanceOf(ErrorApp);
  });
});

describe('RN-01: ubicación coherente con el catálogo del INEGI', () => {
  it('a partir de la localidad devuelve su municipio y su estado', async () => {
    expect(await servicio.obtenerUbicacion(11)).toEqual({
      estado: { clave: '21', nombre: 'Puebla', zonaHorariaSugerida: 'America/Mexico_City' },
      municipio: { id: 4, clave: '208', nombre: 'Zacatlán' },
      localidad: { id: 11, clave: '0001', nombre: 'Zacatlán' },
    });
  });

  it('una localidad que no está en el catálogo → 422 en el campo localidadId', async () => {
    await expect(servicio.obtenerUbicacion(999)).rejects.toMatchObject({
      status: 422,
      code: 'BUSINESS_RULE',
      details: [{ campo: 'localidadId' }],
    });
  });
});
