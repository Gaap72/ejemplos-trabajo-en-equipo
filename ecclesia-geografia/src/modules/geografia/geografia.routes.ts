import { Router } from 'express';
import { validar } from '../../lib/validar';
import { crearGeografiaController } from './geografia.controller';
import { esquemaClaveEstado, esquemaIdMunicipio, esquemaListarLugares } from './geografia.schemas';
import type { GeografiaService } from './geografia.service';

/** Catálogo del INEGI: todas las rutas son públicas y de solo lectura (RF-07). */
export function crearGeografiaRouter(servicio: GeografiaService) {
  const c = crearGeografiaController(servicio);
  const lugares = validar({ query: esquemaListarLugares });

  const router = Router();
  router.get('/estados', c.listarEstados);
  router.get(
    '/estados/:clave/municipios',
    validar({ params: esquemaClaveEstado }),
    lugares,
    c.listarMunicipios,
  );
  router.get(
    '/municipios/:id/localidades',
    validar({ params: esquemaIdMunicipio }),
    lugares,
    c.listarLocalidades,
  );
  return router;
}
