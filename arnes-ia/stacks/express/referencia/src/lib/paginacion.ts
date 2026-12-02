import { z } from 'zod';

export const LIMITE_POR_DEFECTO = 20;
export const LIMITE_MAXIMO = 100;

/** Campos comunes de los listados: ?page=1&limit=20&q= */
export const esquemaPaginacion = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(LIMITE_MAXIMO).default(LIMITE_POR_DEFECTO),
  q: z.string().trim().min(1).optional(),
});

export type ConsultaPaginada = z.infer<typeof esquemaPaginacion>;

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function paginar({ page, limit }: Pick<ConsultaPaginada, 'page' | 'limit'>) {
  return { skip: (page - 1) * limit, take: limit };
}

export function crearMeta(total: number, page: number, limit: number): Meta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}
