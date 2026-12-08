-- CreateTable
CREATE TABLE "activos" (
    "id" SERIAL NOT NULL,
    "numero_inventario" TEXT NOT NULL,
    "numero_serie" TEXT NOT NULL,
    "tipo_activo" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "numero_activo_institucional" TEXT,
    "area" TEXT NOT NULL,
    "ubicacion" TEXT NOT NULL,
    "usuario_responsable" TEXT,
    "fecha_adquisicion" TIMESTAMP(3),
    "proveedor" TEXT,
    "costo" DECIMAL(12,2),
    "garantia" TEXT,
    "estado_operativo" TEXT NOT NULL,
    "situacion_administrativa" TEXT NOT NULL,
    "observaciones" TEXT,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "activos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "activos_numero_inventario_key" ON "activos"("numero_inventario");

-- CreateIndex
CREATE UNIQUE INDEX "activos_numero_serie_key" ON "activos"("numero_serie");
