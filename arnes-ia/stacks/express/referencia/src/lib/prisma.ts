import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

// Único cliente de la BD. Solo lo importan los *.repositorio.prisma.ts y src/server.ts (regla bd-solo-en-repositorio).
export function crearPrisma(urlBaseDeDatos = process.env.DATABASE_URL) {
  if (!urlBaseDeDatos) throw new Error('Falta DATABASE_URL en el .env');
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: urlBaseDeDatos }) });
}

export type ClientePrisma = ReturnType<typeof crearPrisma>;
