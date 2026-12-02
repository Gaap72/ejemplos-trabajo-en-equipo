import { beforeEach, describe, expect, it } from 'vitest';
import { ErrorApp } from '../src/lib/errores';
import { crearNotasService } from '../src/modules/notas';
import { crearNotasRepositorioMemoria } from './dobles/notas.repositorio.memoria';

// El servicio se prueba sin BD: repositorio en memoria y reloj fijo inyectados
const HOY = new Date('2026-11-10T12:00:00.000Z');
let repositorio: ReturnType<typeof crearNotasRepositorioMemoria>;
let servicio: ReturnType<typeof crearNotasService>;

beforeEach(() => {
  repositorio = crearNotasRepositorioMemoria();
  servicio = crearNotasService(repositorio, () => HOY);
});

const errorDe = async (promesa: Promise<unknown>) => {
  try {
    await promesa;
  } catch (e) {
    return e as ErrorApp;
  }
  throw new Error('Se esperaba un error');
};

describe('notasService', () => {
  it('crea una nota con el título normalizado y su urgencia (RN-01, RN-02)', async () => {
    const nota = await servicio.crear({
      titulo: '  Pagar   renta ',
      contenido: '',
      fechaLimite: '2026-11-11T12:00:00.000Z',
    });
    expect(nota).toMatchObject({ titulo: 'Pagar renta', urgencia: 'URGENTE', archivada: false });
  });

  it('RN-01: título duplicado (sin distinguir mayúsculas) → 409 CONFLICT', async () => {
    await servicio.crear({ titulo: 'Compras', contenido: '' });
    const error = await errorDe(servicio.crear({ titulo: 'COMPRAS', contenido: '' }));
    expect(error).toMatchObject({ status: 409, code: 'CONFLICT' });
  });

  it('RN-01: al editar se permite conservar el propio título', async () => {
    const nota = await servicio.crear({ titulo: 'Compras', contenido: '' });
    await expect(servicio.editar(nota.id, { titulo: 'compras' })).resolves.toMatchObject({
      titulo: 'compras',
    });
  });

  it('RN-03: una nota archivada no se edita ni se vuelve a archivar → 422', async () => {
    const nota = await servicio.crear({ titulo: 'Vieja', contenido: '' });
    await servicio.archivar(nota.id);
    expect(await errorDe(servicio.editar(nota.id, { contenido: 'x' }))).toMatchObject({
      status: 422,
    });
    expect(await errorDe(servicio.archivar(nota.id))).toMatchObject({ status: 422 });
  });

  it('una nota inexistente → 404', async () => {
    const error = await errorDe(servicio.obtener('00000000-0000-4000-8000-000000000000'));
    expect(error).toBeInstanceOf(ErrorApp);
    expect(error.status).toBe(404);
  });

  it('lista paginado y filtra por archivadas', async () => {
    for (let i = 1; i <= 3; i++) await servicio.crear({ titulo: `Nota ${i}`, contenido: '' });
    const primera = await servicio.listar({ page: 1, limit: 2 });
    expect(primera.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect((await servicio.listar({ page: 1, limit: 20, archivadas: true })).datos).toHaveLength(0);
  });

  it('editar puede quitar la fecha límite', async () => {
    const nota = await servicio.crear({
      titulo: 'Con fecha',
      contenido: '',
      fechaLimite: '2026-12-01T00:00:00.000Z',
    });
    const editada = await servicio.editar(nota.id, { fechaLimite: null });
    expect(editada).toMatchObject({ fechaLimite: null, urgencia: 'SIN_FECHA' });
  });
});
