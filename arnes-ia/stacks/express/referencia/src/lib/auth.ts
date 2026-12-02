import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { ErrorApp } from './errores';

/** Roles del proyecto: ajústalos en PROYECTO.md y aquí. */
export type Rol = 'ADMIN' | 'EDITOR';

export interface UsuarioToken {
  id: string;
  rol: Rol;
}

const EXPIRACION = '15m';

function secreto() {
  const valor = process.env.JWT_SECRETO;
  if (!valor) throw new Error('Falta JWT_SECRETO en el .env');
  return valor;
}

/** El token siempre expira (RNF del curso). */
export function firmarToken(usuario: UsuarioToken) {
  return jwt.sign({ rol: usuario.rol }, secreto(), { subject: usuario.id, expiresIn: EXPIRACION });
}

/** Exige un Bearer válido y deja el usuario en `res.locals.usuario`. */
export const autenticar: RequestHandler = (req, res, next) => {
  const cabecera = req.headers.authorization;
  if (!cabecera?.startsWith('Bearer ')) throw ErrorApp.noAutenticado();
  try {
    const datos = jwt.verify(cabecera.slice(7), secreto()) as jwt.JwtPayload & { rol: Rol };
    res.locals.usuario = { id: datos.sub, rol: datos.rol } satisfies Partial<UsuarioToken>;
  } catch {
    throw ErrorApp.noAutenticado('La sesión no es válida o expiró.');
  }
  next();
};

/** Exige uno de los roles indicados (después de `autenticar`). */
export function autorizar(...roles: Rol[]): RequestHandler {
  return (_req, res, next) => {
    const usuario = res.locals.usuario as UsuarioToken | undefined;
    if (!usuario || !roles.includes(usuario.rol)) throw ErrorApp.prohibido();
    next();
  };
}

/** Usuario autenticado de la petición, para los controladores. */
export function usuarioDe(res: { locals: Record<string, unknown> }): UsuarioToken {
  const usuario = res.locals.usuario as UsuarioToken | undefined;
  if (!usuario) throw ErrorApp.noAutenticado();
  return usuario;
}
