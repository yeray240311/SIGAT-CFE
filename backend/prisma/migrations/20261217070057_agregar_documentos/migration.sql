-- CreateTable
CREATE TABLE "documentos" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "activo_numero_inventario" TEXT NOT NULL,
    "servicio_folio" TEXT,
    "fecha_carga" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" TEXT NOT NULL,
    "nombre_archivo" TEXT,
    "ruta_archivo" TEXT,
    "tipo_mime" TEXT,
    "tamano_bytes" INTEGER,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documentos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "documentos_activo_numero_inventario_idx" ON "documentos"("activo_numero_inventario");
