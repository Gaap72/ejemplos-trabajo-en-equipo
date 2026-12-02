import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Vacío solo permite comandos sin BD (generate); migrate falla con un mensaje claro de Prisma
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
