import type { RequestHandler } from 'express';
import type { GeografiaService } from './geografia.service';
import type { ConsultaLugares } from './geografia.schemas';

/** El controlador solo lee `req`, llama al servicio y responde { data, meta? }. Sin reglas. */
export function crearGeografiaController(servicio: GeografiaService) {
  const listarEstados: RequestHandler = async (_req, res) => {
    res.json({ data: await servicio.listarEstados() });
  };

  const listarMunicipios: RequestHandler<{ clave: string }> = async (req, res) => {
    const consulta = req.query as unknown as ConsultaLugares;
    const { datos, meta } = await servicio.listarMunicipios(req.params.clave, consulta);
    res.json({ data: datos, meta });
  };

  const listarLocalidades: RequestHandler = async (req, res) => {
    // `validar` ya convirtió el id a número
    const id = req.params.id as unknown as number;
    const consulta = req.query as unknown as ConsultaLugares;
    const { datos, meta } = await servicio.listarLocalidades(id, consulta);
    res.json({ data: datos, meta });
  };

  return { listarEstados, listarMunicipios, listarLocalidades };
}
