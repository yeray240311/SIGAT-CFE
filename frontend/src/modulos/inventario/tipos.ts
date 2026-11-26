export const TIPOS_ACTIVO = [
  'Computadora de escritorio',
  'Equipo portátil',
  'Impresora',
  'Switch',
  'UPS',
  'Monitor',
] as const;

export const ESTADOS_OPERATIVOS = ['Operativo', 'En mantenimiento', 'Dañado', 'Fuera de servicio'] as const;

export const SITUACIONES_ADMINISTRATIVAS = ['Asignado', 'Disponible', 'En resguardo', 'En baja'] as const;

export const UBICACIONES = [
  'Oficina de TIC',
  'Almacén general',
  'Atención a clientes',
  'Administración',
  'Sala de servidores',
  'Subestación Campeche',
] as const;

export type TipoActivo = (typeof TIPOS_ACTIVO)[number];
export type EstadoOperativo = (typeof ESTADOS_OPERATIVOS)[number];
export type SituacionAdministrativa = (typeof SITUACIONES_ADMINISTRATIVAS)[number];
export type Ubicacion = (typeof UBICACIONES)[number];

export interface Activo {
  id: string;
  numeroInventario: string;
  tipo: TipoActivo;
  marca: string;
  modelo: string;
  numeroSerie: string;
  responsable: string;
  ubicacion: Ubicacion;
  estadoOperativo: EstadoOperativo;
  situacionAdministrativa: SituacionAdministrativa;
}

export type NuevoActivo = Omit<Activo, 'id'>;

export interface FiltrosInventario {
  busqueda: string;
  tipo: string;
  estadoOperativo: string;
  situacionAdministrativa: string;
  ubicacion: string;
}

export const FILTROS_VACIOS: FiltrosInventario = {
  busqueda: '',
  tipo: '',
  estadoOperativo: '',
  situacionAdministrativa: '',
  ubicacion: '',
};

/** Estado de una consulta asíncrona; se usará igual cuando exista el backend. */
export type EstadoCarga = 'cargando' | 'listo' | 'error';
