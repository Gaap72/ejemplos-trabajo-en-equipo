import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    env: { JWT_SECRETO: 'secreto-solo-para-pruebas', NODE_ENV: 'test' },
    coverage: {
      provider: 'v8',
      // El curso pide 70 % en dominio y servicios
      include: ['src/modules/**/*.dominio.ts', 'src/modules/**/*.service.ts'],
      thresholds: { lines: 70, functions: 70, branches: 70, statements: 70 },
    },
  },
});
