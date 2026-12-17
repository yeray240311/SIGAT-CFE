export interface DatosOficina { nombreUnidad: string; zona: string; prefijoInventario: string; correoNotificaciones: string }
export interface ElementoCatalogo { nombre: string; detalle: string; tono?: 'verde' | 'azul' | 'ambar' | 'rojo' | 'gris'; inactivo?: boolean }
export type ClaveCatalogo = 'tiposActivo' | 'estadosOperativos' | 'situaciones' | 'tiposServicio' | 'ubicaciones' | 'prioridades';
export interface DefinicionCatalogo { clave: ClaveCatalogo; titulo: string; placeholder: string; detalleNuevo: string; alternable: boolean }
export interface Preferencias { alertarMantenimientos: boolean; confirmarBaja: boolean }
export interface Configuracion {
  oficina: DatosOficina;
  catalogos: Record<ClaveCatalogo, ElementoCatalogo[]>;
  preferencias: Preferencias;
  ultimoRespaldo: string;
}

export const DEFINICIONES: DefinicionCatalogo[] = [
  { clave: 'tiposActivo', titulo: 'Tipos de activos', placeholder: 'Nuevo tipo…', detalleNuevo: 'Activo', alternable: true },
  { clave: 'estadosOperativos', titulo: 'Estados operativos', placeholder: 'Nuevo estado…', detalleNuevo: 'Gris', alternable: false },
  { clave: 'situaciones', titulo: 'Situaciones administrativas', placeholder: 'Nueva situación…', detalleNuevo: 'Vigente', alternable: false },
  { clave: 'tiposServicio', titulo: 'Tipos de servicios', placeholder: 'Nuevo servicio…', detalleNuevo: 'Activo', alternable: true },
  { clave: 'ubicaciones', titulo: 'Ubicaciones', placeholder: 'Nueva ubicación…', detalleNuevo: 'Foránea', alternable: false },
  { clave: 'prioridades', titulo: 'Prioridades', placeholder: 'Nueva prioridad…', detalleNuevo: '48 hrs', alternable: false },
];

const inicial = (): Configuracion => ({
  oficina: {
    nombreUnidad: 'Oficina de TIC Demo',
    zona: 'CFE Zona Campeche (Entorno Demo)',
    prefijoInventario: 'DEMO-INV-',
    correoNotificaciones: 'notificaciones.demo@sigat.ejemplo',
  },
  catalogos: {
    tiposActivo: ['Laptop', 'Escritorio', 'Impresora', 'Switch / Red', 'UPS / Respaldo'].map((nombre) => ({ nombre, detalle: 'Activo' })),
    estadosOperativos: [
      { nombre: 'Disponible', detalle: 'Verde', tono: 'verde' }, { nombre: 'Asignado', detalle: 'Azul', tono: 'azul' },
      { nombre: 'En mantenimiento', detalle: 'Ámbar', tono: 'ambar' }, { nombre: 'En reparación', detalle: 'Rojo', tono: 'rojo' },
    ],
    situaciones: [
      { nombre: 'Activo', detalle: 'Vigente', tono: 'verde' }, { nombre: 'Baja', detalle: 'Cerrado' }, { nombre: 'Extraviado', detalle: 'Alerta', tono: 'rojo' },
    ],
    tiposServicio: ['Mantenimiento preventivo', 'Mantenimiento correctivo', 'Revisión técnica', 'Reparación'].map((nombre) => ({ nombre, detalle: 'Activo' })),
    ubicaciones: [
      { nombre: 'Sede Demo Central', detalle: 'Principal' }, { nombre: 'Almacén TIC Demo', detalle: 'Resguardo' },
      { nombre: 'Unidad Demo Norte', detalle: 'Foránea' }, { nombre: 'Unidad Demo Sur', detalle: 'Foránea' },
    ],
    prioridades: [
      { nombre: 'Baja', detalle: '72 hrs' }, { nombre: 'Media', detalle: '48 hrs' },
      { nombre: 'Alta', detalle: '24 hrs', tono: 'ambar' }, { nombre: 'Urgente', detalle: '4 hrs', tono: 'rojo' },
    ],
  },
  preferencias: { alertarMantenimientos: true, confirmarBaja: true },
  ultimoRespaldo: '26/11/2026 a las 03:00 hrs.',
});

/** Estado en memoria: se pierde al recargar (aún no hay endpoints de configuración). */
let guardada = inicial();
const copiar = (c: Configuracion): Configuracion => structuredClone(c);

export const obtenerConfiguracion = (): Configuracion => copiar(guardada);

export function guardarConfiguracion(c: Configuracion): void {
  const { nombreUnidad, zona, prefijoInventario, correoNotificaciones } = c.oficina;
  if (!nombreUnidad.trim() || !zona.trim() || !prefijoInventario.trim()) throw new Error('Completa nombre de la unidad, zona y prefijo de inventario.');
  if (!/^\S+@\S+\.\S+$/.test(correoNotificaciones.trim())) throw new Error('El correo de notificaciones no es válido.');
  guardada = copiar({ ...c, oficina: { nombreUnidad: nombreUnidad.trim(), zona: zona.trim(), prefijoInventario: prefijoInventario.trim(), correoNotificaciones: correoNotificaciones.trim() } });
}

/** Simula un respaldo manual y devuelve la fecha registrada. */
export function generarRespaldoManual(): string {
  const f = new Date(), d = (n: number) => String(n).padStart(2, '0');
  guardada.ultimoRespaldo = `${d(f.getDate())}/${d(f.getMonth() + 1)}/${f.getFullYear()} a las ${d(f.getHours())}:${d(f.getMinutes())} hrs.`;
  return guardada.ultimoRespaldo;
}
