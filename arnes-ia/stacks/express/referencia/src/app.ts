import express from 'express';
import { manejarErrores, rutaNoEncontrada } from './lib/errores';
import { crearNotasRouter, crearNotasService, type NotasRepositorio } from './modules/notas';

/** Dependencias de la app: en producción las arma server.ts; en pruebas se inyectan dobles. */
export interface Dependencias {
  notasRepositorio: NotasRepositorio;
  reloj?: () => Date;
}

export function crearApp({ notasRepositorio, reloj }: Dependencias) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  const api = express.Router();
  api.use('/notas', crearNotasRouter(crearNotasService(notasRepositorio, reloj)));
  app.use('/api/v1', api);

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
