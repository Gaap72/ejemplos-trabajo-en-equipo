import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export type CodigoError =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BUSINESS_RULE'
  | 'INTERNAL_ERROR';

export interface DetalleError {
  campo?: string;
  mensaje: string;
}

/** Error de dominio: los servicios lo lanzan y `manejarErrores` lo convierte en respuesta HTTP. */
export class ErrorApp extends Error {
  constructor(
    readonly code: CodigoError,
    message: string,
    readonly status: number,
    readonly details?: DetalleError[],
  ) {
    super(message);
    this.name = 'ErrorApp';
  }

  static validacion(message: string, details?: DetalleError[]) {
    return new ErrorApp('VALIDATION_ERROR', message, 400, details);
  }
  static noAutenticado(message = 'Debes iniciar sesión.') {
    return new ErrorApp('UNAUTHENTICATED', message, 401);
  }
  static prohibido(message = 'No tienes permiso para esta acción.') {
    return new ErrorApp('FORBIDDEN', message, 403);
  }
  static noEncontrado(message = 'El recurso no existe.') {
    return new ErrorApp('NOT_FOUND', message, 404);
  }
  static conflicto(message: string, details?: DetalleError[]) {
    return new ErrorApp('CONFLICT', message, 409, details);
  }
  static reglaNegocio(message: string) {
    return new ErrorApp('BUSINESS_RULE', message, 422);
  }
}

const cuerpo = (code: CodigoError, message: string, details?: DetalleError[]) => ({
  error: { code, message, ...(details && { details }) },
});

export const rutaNoEncontrada: RequestHandler = (req, res) => {
  res.status(404).json(cuerpo('NOT_FOUND', `La ruta ${req.method} ${req.path} no existe.`));
};

/** Único lugar donde un error se convierte en respuesta: formato común { error: { code, message, details } }. */
export const manejarErrores: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ErrorApp) {
    res.status(err.status).json(cuerpo(err.code, err.message, err.details));
    return;
  }
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      campo: i.path.join('.') || undefined,
      mensaje: i.message,
    }));
    res.status(400).json(cuerpo('VALIDATION_ERROR', 'Los datos enviados no son válidos.', details));
    return;
  }
  console.error(err);
  res.status(500).json(cuerpo('INTERNAL_ERROR', 'Ocurrió un error inesperado.'));
};
