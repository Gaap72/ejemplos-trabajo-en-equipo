// Reglas de arquitectura del arnés (ver docs/ARCHITECTURE.md). `npm run arquitectura` falla si se rompen.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'sin-ciclos',
      severity: 'error',
      comment: 'Las dependencias circulares impiden razonar sobre las capas.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'dominio-puro',
      severity: 'error',
      comment:
        'Las reglas de negocio (*.dominio.ts) son funciones puras: solo pueden importar otro dominio o decimal.js.',
      from: { path: '\\.dominio\\.ts$' },
      to: { pathNot: ['\\.dominio\\.ts$', '^node_modules/decimal\\.js'] },
    },
    {
      name: 'controlador-sin-datos',
      severity: 'error',
      comment: 'Rutas y controladores no acceden a datos: llaman al servicio.',
      from: { path: '\\.(controller|routes)\\.ts$' },
      to: {
        path: [
          '\\.repositorio',
          '^src/lib/prisma\\.ts$',
          '^src/generated/',
          '^node_modules/@prisma/',
        ],
      },
    },
    {
      name: 'bd-solo-en-repositorio',
      severity: 'error',
      comment:
        'El cliente de la BD solo se usa en *.repositorio.prisma.ts, en src/lib/prisma.ts y en la composición (src/server.ts).',
      from: {
        pathNot: [
          '\\.repositorio\\.prisma\\.ts$',
          '^src/lib/prisma\\.ts$',
          '^src/server\\.ts$',
          '^prisma/',
        ],
      },
      to: { path: ['^src/generated/', '^node_modules/@prisma/', '^src/lib/prisma\\.ts$'] },
    },
    {
      name: 'servicio-sin-http',
      severity: 'error',
      comment: 'Servicios y dominio no conocen Express: reciben datos y lanzan ErrorApp.',
      from: { path: '\\.(service|dominio)\\.ts$' },
      to: { path: '^node_modules/express/' },
    },
    {
      name: 'modulos-por-index',
      severity: 'error',
      comment: 'Otro módulo solo se usa a través de su index.ts.',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.ts$'],
      },
    },
  ],
  options: {
    // src/generated (cliente de Prisma) se ve como destino, pero no se analiza por dentro
    doNotFollow: { path: ['node_modules', '^src/generated/'] },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
