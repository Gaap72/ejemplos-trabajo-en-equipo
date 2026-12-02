import { Router } from 'express';
import { autenticar, autorizar } from '../../lib/auth';
import { validar } from '../../lib/validar';
import { crearNotasController } from './notas.controller';
import {
  esquemaCrearNota,
  esquemaEditarNota,
  esquemaIdNota,
  esquemaListarNotas,
} from './notas.schemas';
import type { NotasService } from './notas.service';

/**
 * Cada ruta declara: autenticación y rol (si no es pública), validación y controlador.
 * Lectura pública; escritura solo ADMIN o EDITOR.
 */
export function crearNotasRouter(servicio: NotasService) {
  const c = crearNotasController(servicio);
  const porId = validar({ params: esquemaIdNota });
  const puedeEscribir = [autenticar, autorizar('ADMIN', 'EDITOR')];

  const router = Router();
  router.get('/', validar({ query: esquemaListarNotas }), c.listar);
  router.get('/:id', porId, c.obtener);
  router.post('/', ...puedeEscribir, validar({ body: esquemaCrearNota }), c.crear);
  router.patch('/:id', ...puedeEscribir, porId, validar({ body: esquemaEditarNota }), c.editar);
  router.patch('/:id/archivar', ...puedeEscribir, porId, c.archivar);
  return router;
}
