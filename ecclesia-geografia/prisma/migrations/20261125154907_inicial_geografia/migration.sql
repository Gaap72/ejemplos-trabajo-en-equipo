-- Búsqueda sin acentos ni mayúsculas (RF-02, RF-07). Escrito a mano: Prisma no modela extensiones
-- ni funciones. `unaccent` no es IMMUTABLE y no sirve en un índice; `sin_acentos` fija el
-- diccionario para poder indexarla (docs/modelo-datos.md §6). Probado en PostgreSQL 16.
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE FUNCTION sin_acentos(t text) RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE
  AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, lower(t)) $$;

-- CreateTable
CREATE TABLE "notas" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL DEFAULT '',
    "fechaLimite" TIMESTAMP(3),
    "archivada" BOOLEAN NOT NULL DEFAULT false,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadaEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estado" (
    "clave" CHAR(2) NOT NULL,
    "nombre" TEXT NOT NULL,
    "zona_horaria_sugerida" TEXT NOT NULL,

    CONSTRAINT "estado_pkey" PRIMARY KEY ("clave")
);

-- CreateTable
CREATE TABLE "municipio" (
    "id" SERIAL NOT NULL,
    "estado_clave" CHAR(2) NOT NULL,
    "clave" CHAR(3) NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "municipio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "localidad" (
    "id" SERIAL NOT NULL,
    "municipio_id" INTEGER NOT NULL,
    "clave" CHAR(4) NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "localidad_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "notas_titulo_key" ON "notas"("titulo");

-- CreateIndex
CREATE UNIQUE INDEX "municipio_estado_clave_clave_key" ON "municipio"("estado_clave", "clave");

-- CreateIndex
CREATE UNIQUE INDEX "localidad_municipio_id_clave_key" ON "localidad"("municipio_id", "clave");

-- AddForeignKey
ALTER TABLE "municipio" ADD CONSTRAINT "municipio_estado_clave_fkey" FOREIGN KEY ("estado_clave") REFERENCES "estado"("clave") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "localidad" ADD CONSTRAINT "localidad_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
