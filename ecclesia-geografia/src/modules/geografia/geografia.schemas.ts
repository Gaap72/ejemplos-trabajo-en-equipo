import { z } from 'zod';
import { esquemaPaginacion } from '../../lib/paginacion';

export const esquemaClaveEstado = z.object({
  clave: z.string().regex(/^\d{2}$/, 'La clave del estado son 2 dígitos (por ejemplo 21).'),
});

export const esquemaIdMunicipio = z.object({
  id: z.coerce.number().int('Identificador no válido.').min(1, 'Identificador no válido.'),
});

export const esquemaListarLugares = esquemaPaginacion.extend({
  q: z.string().trim().min(1).max(100, 'Máximo 100 caracteres.').optional(),
});

export type ConsultaLugares = z.infer<typeof esquemaListarLugares>;
