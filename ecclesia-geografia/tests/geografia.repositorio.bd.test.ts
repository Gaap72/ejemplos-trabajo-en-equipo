import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearPrisma } from '../src/lib/prisma';
import { crearGeografiaRepositorioPrisma } from '../src/modules/geografia';

/**
 * Integración con PostgreSQL real (`npm run test:bd`): prueba lo que un doble en memoria no puede,
 * el SQL escrito a mano (`sin_acentos`, `strpos`) y las llaves foráneas de RN-01.
 * Usa DATABASE_URL_PRUEBA, con las migraciones aplicadas, y vacía las tablas de geografía:
 * por eso exige que el nombre de la base termine en `_prueba`.
 */
const url = process.env.DATABASE_URL_PRUEBA ?? '';
if (!/\/[^/?]+_prueba(\?|$)/.test(url))
  throw new Error('DATABASE_URL_PRUEBA debe apuntar a una base cuyo nombre termine en _prueba.');

const prisma = crearPrisma(url);
const repositorio = crearGeografiaRepositorioPrisma(prisma);
const pagina = { skip: 0, take: 20 };

beforeAll(async () => {
  await prisma.$executeRaw`TRUNCATE localidad, municipio, estado RESTART IDENTITY CASCADE`;
  await prisma.estado.createMany({
    data: [
      { clave: '31', nombre: 'Yucatán', zonaHorariaSugerida: 'America/Merida' },
      { clave: '21', nombre: 'Puebla', zonaHorariaSugerida: 'America/Mexico_City' },
    ],
  });
  await prisma.municipio.createMany({
    data: [
      { id: 1, estadoClave: '31', clave: '050', nombre: 'Mérida' },
      { id: 2, estadoClave: '31', clave: '102', nombre: 'Valladolid' },
      { id: 3, estadoClave: '21', clave: '114', nombre: 'Puebla' },
      { id: 4, estadoClave: '31', clave: '001', nombre: 'Ákil' },
      { id: 5, estadoClave: '31', clave: '002', nombre: 'Abalá' },
    ],
  });
  await prisma.localidad.createMany({
    data: [{ id: 1, municipioId: 1, clave: '0001', nombre: 'Mérida' }],
  });
});

afterAll(() => prisma.$disconnect());

describe('geografía en PostgreSQL', () => {
  it('RF-07: «MERIDA» encuentra «Mérida» (sin_acentos) y cuenta el total', async () => {
    const { filas, total } = await repositorio.listarMunicipios('31', { ...pagina, q: 'MERIDA' });
    expect(filas).toEqual([{ id: 1, clave: '050', nombre: 'Mérida' }]);
    expect(total).toBe(1);
  });

  it('RF-07: sin q lista todo el estado por nombre; % y _ no son comodines', async () => {
    const todos = await repositorio.listarMunicipios('31', pagina);
    // Los acentos no cambian el orden: «Ákil» va junto a «Abalá», no al final
    expect(todos.filas.map((m) => m.nombre)).toEqual(['Abalá', 'Ákil', 'Mérida', 'Valladolid']);
    expect((await repositorio.listarMunicipios('31', { ...pagina, q: '%' })).total).toBe(0);
    expect((await repositorio.listarMunicipios('31', { ...pagina, q: '_' })).total).toBe(0);
  });

  it('RF-07: paginación con total de todas las páginas', async () => {
    const { filas, total } = await repositorio.listarMunicipios('31', { skip: 1, take: 1 });
    expect(filas.map((m) => m.nombre)).toEqual(['Ákil']);
    expect(total).toBe(4);
  });

  it('RN-01: la ubicación sale de las llaves foráneas', async () => {
    expect(await repositorio.obtenerUbicacion(1)).toEqual({
      estado: { clave: '31', nombre: 'Yucatán', zonaHorariaSugerida: 'America/Merida' },
      municipio: { id: 1, clave: '050', nombre: 'Mérida' },
      localidad: { id: 1, clave: '0001', nombre: 'Mérida' },
    });
    expect(await repositorio.obtenerUbicacion(999)).toBeNull();
  });

  it('RN-01: la base rechaza un municipio de un estado inexistente y claves repetidas', async () => {
    await expect(
      prisma.municipio.create({ data: { estadoClave: '99', clave: '001', nombre: 'X' } }),
    ).rejects.toThrow();
    await expect(
      prisma.municipio.create({ data: { estadoClave: '31', clave: '050', nombre: 'Otra' } }),
    ).rejects.toThrow();
  });
});
