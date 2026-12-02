import 'dotenv/config';
import { crearApp } from './app';
import { crearPrisma } from './lib/prisma';
import { crearNotasRepositorioPrisma } from './modules/notas';

// Raíz de composición: el único lugar (fuera de los repositorios) que crea el cliente de la BD.
const prisma = crearPrisma();
const app = crearApp({ notasRepositorio: crearNotasRepositorioPrisma(prisma) });

const puerto = Number(process.env.PORT ?? 3000);
// Express 5 pasa el error de arranque (p. ej. puerto ocupado) al callback: sin revisarlo, se anunciaría un servidor que no existe
app.listen(puerto, (error?: Error) => {
  if (error) {
    console.error(`No se pudo iniciar la API en el puerto ${puerto}: ${error.message}`);
    process.exit(1);
  }
  console.warn(`API en http://localhost:${puerto}/api/v1`);
});
