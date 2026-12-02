import { z } from 'zod';
import { esquemaPaginacion } from '../../lib/paginacion';

const titulo = z.string().trim().min(1, 'Escribe el título.').max(120, 'Máximo 120 caracteres.');
const contenido = z.string().trim().max(5000, 'Máximo 5 000 caracteres.');
// Vacío o null borra la fecha límite
const fechaLimite = z.preprocess(
  (v) => (v === '' ? null : v),
  z.iso.datetime({ offset: true, message: 'Fecha no válida (ISO 8601).' }).nullable().optional(),
);

export const esquemaIdNota = z.object({ id: z.uuid('Identificador no válido.') });

export const esquemaListarNotas = esquemaPaginacion.extend({
  archivadas: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

// strictObject: rechaza campos desconocidos (por ejemplo "archivada" en el body)
export const esquemaCrearNota = z.strictObject({
  titulo,
  contenido: contenido.default(''),
  fechaLimite,
});

export const esquemaEditarNota = z
  .strictObject({ titulo: titulo.optional(), contenido: contenido.optional(), fechaLimite })
  .refine((d) => Object.keys(d).length > 0, 'No hay cambios para guardar.');

export type ConsultaNotas = z.infer<typeof esquemaListarNotas>;
export type CrearNota = z.infer<typeof esquemaCrearNota>;
export type EditarNota = z.infer<typeof esquemaEditarNota>;
