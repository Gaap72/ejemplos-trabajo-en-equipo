import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../src/app';
import { firmarToken } from '../src/lib/auth';
import { crearNotasRepositorioMemoria } from './dobles/notas.repositorio.memoria';

// Integración HTTP con Supertest: rutas, validación, permisos y formato de errores
let app: ReturnType<typeof crearApp>;
const admin = `Bearer ${firmarToken({ id: 'u-admin', rol: 'ADMIN' })}`;

beforeEach(() => {
  app = crearApp({
    notasRepositorio: crearNotasRepositorioMemoria(),
    reloj: () => new Date('2026-11-10T12:00:00.000Z'),
  });
});

const crear = (body: object, auth = admin) =>
  request(app).post('/api/v1/notas').set('Authorization', auth).send(body);

describe('POST /api/v1/notas', () => {
  it('caso feliz → 201 con { data }', async () => {
    const res = await crear({ titulo: 'Junta', contenido: 'Sala 2' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ titulo: 'Junta', urgencia: 'SIN_FECHA' });
  });

  it('validación: título vacío o campo desconocido → 400 con detalles', async () => {
    const vacio = await crear({ titulo: '' });
    expect(vacio.status).toBe(400);
    expect(vacio.body.error).toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(vacio.body.error.details[0].campo).toBe('titulo');
    expect((await crear({ titulo: 'X', archivada: true })).status).toBe(400);
  });

  it('permisos: sin token → 401; rol sin permiso → 403', async () => {
    expect((await request(app).post('/api/v1/notas').send({ titulo: 'X' })).status).toBe(401);
    // Un token con un rol fuera de la lista permitida
    const intruso = `Bearer ${firmarToken({ id: 'u-x', rol: 'LECTOR' as 'EDITOR' })}`;
    expect((await crear({ titulo: 'X' }, intruso)).status).toBe(403);
  });

  it('RN-01: título duplicado → 409 en el campo titulo', async () => {
    await crear({ titulo: 'Junta' });
    const res = await crear({ titulo: 'junta' });
    expect(res.status).toBe(409);
    expect(res.body.error.details).toEqual([
      { campo: 'titulo', mensaje: 'Ya existe una nota con ese título.' },
    ]);
  });
});

describe('GET /api/v1/notas', () => {
  it('lista paginada pública con { data, meta }', async () => {
    await crear({ titulo: 'A' });
    await crear({ titulo: 'B' });
    const res = await request(app).get('/api/v1/notas?limit=1');
    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ page: 1, limit: 1, total: 2, totalPages: 2 });
  });

  it('limit fuera de rango → 400; id no válido → 400; inexistente → 404', async () => {
    expect((await request(app).get('/api/v1/notas?limit=500')).status).toBe(400);
    expect((await request(app).get('/api/v1/notas/abc')).status).toBe(400);
    expect(
      (await request(app).get('/api/v1/notas/00000000-0000-4000-8000-000000000000')).status,
    ).toBe(404);
  });
});

describe('PATCH /api/v1/notas/:id/archivar', () => {
  it('RN-03: archivar dos veces → 422 BUSINESS_RULE', async () => {
    const { body } = await crear({ titulo: 'Archivable' });
    const url = `/api/v1/notas/${body.data.id}/archivar`;
    expect((await request(app).patch(url).set('Authorization', admin)).status).toBe(200);
    const otra = await request(app).patch(url).set('Authorization', admin);
    expect(otra.status).toBe(422);
    expect(otra.body.error.code).toBe('BUSINESS_RULE');
  });
});

it('ruta inexistente → 404 con el formato común', async () => {
  const res = await request(app).get('/api/v1/nada');
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('NOT_FOUND');
});
