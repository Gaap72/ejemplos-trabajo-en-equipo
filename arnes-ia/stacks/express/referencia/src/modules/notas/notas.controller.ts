import type { RequestHandler } from 'express';
import type { NotasService } from './notas.service';
import type { ConsultaNotas } from './notas.schemas';

type ConId = { id: string };

/** El controlador solo lee `req`, llama al servicio y responde { data, meta? }. Sin reglas. */
export function crearNotasController(servicio: NotasService) {
  const listar: RequestHandler = async (req, res) => {
    const { datos, meta } = await servicio.listar(req.query as unknown as ConsultaNotas);
    res.json({ data: datos, meta });
  };

  const obtener: RequestHandler<ConId> = async (req, res) => {
    res.json({ data: await servicio.obtener(req.params.id) });
  };

  const crear: RequestHandler = async (req, res) => {
    res.status(201).json({ data: await servicio.crear(req.body) });
  };

  const editar: RequestHandler<ConId> = async (req, res) => {
    res.json({ data: await servicio.editar(req.params.id, req.body) });
  };

  const archivar: RequestHandler<ConId> = async (req, res) => {
    res.json({ data: await servicio.archivar(req.params.id) });
  };

  return { listar, obtener, crear, editar, archivar };
}
