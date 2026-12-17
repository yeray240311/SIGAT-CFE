import { dineroCompleto, formatoFecha, type FilaUbicacion, type FiltrosReporte, type Indicadores, type BarraMes } from './calculos';

const celda = (valor: string | number) => `"${String(valor).replace(/"/g, '""')}"`;

/** Genera un CSV (con BOM para que Excel respete los acentos) y lo descarga. */
export function descargarExcel(datos: { filtros: FiltrosReporte; indicadores: Indicadores; meses: BarraMes[]; ubicaciones: FilaUbicacion[] }) {
  const { filtros: f, indicadores: i, meses, ubicaciones } = datos;
  const filas: (string | number)[][] = [
    ['SIGAT - Reportes operativos y de inventario'],
    ['Periodo', `${formatoFecha(f.fechaInicio)} al ${formatoFecha(f.fechaFin)}`],
    ['Tipo de activo', f.tipoActivo || 'Todos'],
    ['Estado operativo', f.estadoOperativo || 'Todos'],
    ['Situación administrativa', f.situacionAdministrativa || 'Todas'],
    ['Ubicación', f.ubicacion || 'Todas'],
    [],
    ['Indicadores'],
    ['Activos en reporte', i.activos],
    ['Servicios técnicos (periodo)', i.servicios],
    ['Cumplimiento preventivo', i.cumplimientoPreventivo === null ? 'Sin preventivos' : `${i.cumplimientoPreventivo.toFixed(1)}%`],
    ['Valor estimado inventario', dineroCompleto(i.valorInventario)],
    [],
    ['Detalle por ubicación'],
    ['Ubicación', 'Activos', 'Disponibles', 'Asignados', 'En mantenimiento o reparación', 'Servicios (periodo)', 'Valor estimado'],
    ...ubicaciones.map((u) => [u.ubicacion, u.activos, u.disponibles, u.asignados, u.enMantenimiento, u.servicios, dineroCompleto(u.valor)]),
    [],
    ['Servicios técnicos por mes'],
    ['Mes', 'Servicios'],
    ...meses.map((m) => [m.clave, m.total]),
  ];

  const csv = '\uFEFF' + filas.map((fila) => fila.map(celda).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `reporte-sigat-${f.fechaInicio}_a_${f.fechaFin}.csv`;
  enlace.click();
  URL.revokeObjectURL(url);
}
