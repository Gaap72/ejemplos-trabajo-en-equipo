import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearAppDePrueba } from './dobles/app';
import {
  crearGeografiaRepositorioMemoria,
  geografiaDePrueba,
} from './dobles/geografia.repositorio.memoria';

// Integración HTTP con Supertest: rutas públicas, validación y formato de errores
let app: ReturnType<typeof crearAppDePrueba>;

beforeEach(() => {
  app = crearAppDePrueba({
    geografiaRepositorio: crearGeografiaRepositorioMemoria(geografiaDePrueba()),
  });
});

describe('GET /api/v1/estados', () => {
  it('RF-07: público, sin token → 200 con { data } y sin paginar', async () => {
    const res = await request(app).get('/api/v1/estados');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.data[0]).toEqual({
      clave: '02',
      nombre: 'Baja California',
      zonaHorariaSugerida: 'America/Tijuana',
    });
    expect(res.body.meta).toBeUndefined();
  });
});

describe('GET /api/v1/estados/:clave/municipios', () => {
  it('RF-07: lista paginada con { data, meta } y búsqueda sin acentos', async () => {
    const res = await request(app).get('/api/v1/estados/21/municipios?q=cholula&limit=5');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: [{ id: 2, clave: '041', nombre: 'Cholula de Rivadavia' }],
      meta: { page: 1, limit: 5, total: 1, totalPages: 1 },
    });
  });

  it('validación: clave que no son 2 dígitos o limit fuera de rango → 400', async () => {
    const clave = await request(app).get('/api/v1/estados/2A/municipios');
    expect(clave.status).toBe(400);
    expect(clave.body.error).toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(clave.body.error.details[0].campo).toBe('clave');
    expect((await request(app).get('/api/v1/estados/21/municipios?limit=500')).status).toBe(400);
    expect(
      (await request(app).get(`/api/v1/estados/21/municipios?q=${'a'.repeat(101)}`)).status,
    ).toBe(400);
  });

  it('estado que no existe → 404 con el formato común', async () => {
    const res = await request(app).get('/api/v1/estados/99/municipios');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/v1/municipios/:id/localidades', () => {
  it('RF-07: localidades del municipio ordenadas por nombre', async () => {
    const res = await request(app).get('/api/v1/municipios/4/localidades');
    expect(res.status).toBe(200);
    expect(res.body.data.map((l: { nombre: string }) => l.nombre)).toEqual([
      'Jicolapa',
      'Zacatlán',
    ]);
    expect(res.body.meta.total).toBe(2);
  });

  it('id no válido → 400; municipio que no existe → 404', async () => {
    expect((await request(app).get('/api/v1/municipios/abc/localidades')).status).toBe(400);
    expect((await request(app).get('/api/v1/municipios/0/localidades')).status).toBe(400);
    expect((await request(app).get('/api/v1/municipios/999/localidades')).status).toBe(404);
  });
});
