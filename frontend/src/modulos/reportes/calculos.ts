import { UBICACIONES, ubicacionOficial, type Ubicacion } from '../inventario/ubicaciones';
import type { Activo } from '../inventario/tipos';
import type { ServicioTecnico } from '../servicios/tipos';

export interface FiltrosReporte {
  fechaInicio: string;
  fechaFin: string;
  tipoActivo: string;
  estadoOperativo: string;
  situacionAdministrativa: string;
  ubicacion: string;
}

export function hoyLocal() {
  const d = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export const filtrosIniciales = (): FiltrosReporte => ({
  fechaInicio: '2026-06-01',
  fechaFin: hoyLocal(),
  tipoActivo: '',
  estadoOperativo: '',
  situacionAdministrativa: '',
  ubicacion: '',
});

/** Ubicación oficial del activo según el catálogo, o null si su ubicación no es una de las seis. */
export const ubicacionDeReporte = (a: Activo): Ubicacion | null => ubicacionOficial(a.ubicacion);

/** El reporte solo incluye activos cuya ubicación pertenece al catálogo. */
export const activosConUbicacionOficial = (activos: Activo[]) => activos.filter((a) => ubicacionDeReporte(a) !== null);

/** Los filtros de tipo, estado, situación y ubicación se aplican a los activos del catálogo de ubicaciones. */
export function filtrarActivos(activos: Activo[], f: FiltrosReporte): Activo[] {
  return activosConUbicacionOficial(activos).filter(
    (a) =>
      (!f.tipoActivo || a.tipoActivo === f.tipoActivo) &&
      (!f.estadoOperativo || a.estadoOperativo === f.estadoOperativo) &&
      (!f.situacionAdministrativa || a.situacionAdministrativa === f.situacionAdministrativa) &&
      (!f.ubicacion || ubicacionDeReporte(a) === f.ubicacion),
  );
}

/** El periodo se aplica a la fecha de solicitud de los servicios, solo de los activos que entran en el reporte. */
export function filtrarServicios(servicios: ServicioTecnico[], activosEnReporte: Activo[], f: FiltrosReporte): ServicioTecnico[] {
  const inventarios = new Set(activosEnReporte.map((a) => a.numeroInventario));
  return servicios.filter((s) => {
    const fecha = s.fechaSolicitud.slice(0, 10);
    return inventarios.has(s.activoNumeroInventario) && fecha >= f.fechaInicio && fecha <= f.fechaFin;
  });
}

export interface Indicadores {
  activos: number;
  servicios: number;
  /** % de mantenimientos preventivos finalizados (sin contar cancelados). null si no hubo preventivos. */
  cumplimientoPreventivo: number | null;
  valorInventario: number;
}

export function calcularIndicadores(activos: Activo[], servicios: ServicioTecnico[]): Indicadores {
  const preventivos = servicios.filter((s) => s.tipoServicio === 'Mantenimiento preventivo' && s.estado !== 'Cancelado');
  const finalizados = preventivos.filter((s) => s.estado === 'Finalizado').length;
  return {
    activos: activos.length,
    servicios: servicios.length,
    cumplimientoPreventivo: preventivos.length === 0 ? null : (finalizados / preventivos.length) * 100,
    valorInventario: activos.reduce((suma, a) => suma + (a.costo ?? 0), 0),
  };
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MAX_MESES = 12;

export interface BarraMes {
  clave: string;
  etiqueta: string;
  total: number;
}

export function serviciosPorMes(servicios: ServicioTecnico[], f: FiltrosReporte): BarraMes[] {
  const meses: BarraMes[] = [];
  let anio = Number(f.fechaInicio.slice(0, 4));
  let mes = Number(f.fechaInicio.slice(5, 7));
  const anioFin = Number(f.fechaFin.slice(0, 4));
  const mesFin = Number(f.fechaFin.slice(5, 7));
  while (anio < anioFin || (anio === anioFin && mes <= mesFin)) {
    const clave = `${anio}-${String(mes).padStart(2, '0')}`;
    meses.push({ clave, etiqueta: MESES[mes - 1], total: servicios.filter((s) => s.fechaSolicitud.startsWith(clave)).length });
    mes += 1;
    if (mes > 12) { mes = 1; anio += 1; }
  }
  return meses.slice(-MAX_MESES);
}

export interface FilaUbicacion {
  ubicacion: string;
  activos: number;
  disponibles: number;
  asignados: number;
  enMantenimiento: number; // en mantenimiento + en reparación
  servicios: number;
  valor: number;
}

/** Una fila por cada ubicación del catálogo (aunque no tenga activos). */
export function resumenPorUbicacion(activos: Activo[], servicios: ServicioTecnico[]): FilaUbicacion[] {
  const porInventario = new Map(activos.map((a) => [a.numeroInventario, ubicacionDeReporte(a)]));
  const filas = new Map<string, FilaUbicacion>(
    UBICACIONES.map((u) => [u, { ubicacion: u, activos: 0, disponibles: 0, asignados: 0, enMantenimiento: 0, servicios: 0, valor: 0 }]),
  );
  for (const a of activos) {
    const fila = filas.get(ubicacionDeReporte(a) ?? '');
    if (!fila) continue;
    fila.activos += 1;
    fila.valor += a.costo ?? 0;
    if (a.estadoOperativo === 'Disponible') fila.disponibles += 1;
    else if (a.estadoOperativo === 'Asignado') fila.asignados += 1;
    else fila.enMantenimiento += 1;
  }
  for (const s of servicios) {
    const u = porInventario.get(s.activoNumeroInventario);
    if (u) filas.get(u)!.servicios += 1;
  }
  return [...filas.values()];
}

/** 144 600 -> "$144.6 mil"; 18 400 000 -> "$18.4 M". */
export function dineroCompacto(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)} M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)} mil`;
  return `$${n.toLocaleString('es-MX')}`;
}

export const dineroCompleto = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export const formatoFecha = (iso: string) => iso.split('-').reverse().join('/');
