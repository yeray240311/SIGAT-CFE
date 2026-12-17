export type EstadoOperativo = 'Disponible' | 'Asignado' | 'En mantenimiento' | 'En reparación';

export type SituacionAdministrativa = 'Activo' | 'Baja' | 'Extraviado';

export const ESTADOS_OPERATIVOS: EstadoOperativo[] = ['Disponible', 'Asignado', 'En mantenimiento', 'En reparación'];

export const SITUACIONES_ADMINISTRATIVAS: SituacionAdministrativa[] = ['Activo', 'Baja', 'Extraviado'];

export const TIPOS_ACTIVO_SUGERIDOS = [
  'Laptop',
  'Computadora de escritorio',
  'Impresora',
  'Switch',
  'UPS',
  'Monitor',
  'Equipo de red',
  'Newlands',
  'Componentes',
  'Teléfono IP',
];

/** Los nombres deben coincidir con la respuesta que entregará el backend. */
export interface Activo {
  id: number;
  numeroInventario: string;
  numeroSerie: string;
  tipoActivo: string;
  marca: string;
  modelo: string;
  numeroActivoInstitucional: string | null;
  area: string;
  ubicacion: string;
  usuarioResponsable: string | null;
  fechaAdquisicion: string | null;
  proveedor: string | null;
  costo: number | null;
  garantia: string | null;
  estadoOperativo: EstadoOperativo;
  situacionAdministrativa: SituacionAdministrativa;
  observaciones: string | null;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export type NuevoActivo = Omit<Activo, 'id' | 'fechaCreacion' | 'fechaActualizacion'>;

export interface MovimientoActivo {
  id: number;
  fecha: string;
  tipo: string;
  descripcion: string;
  responsable: string;
}

export interface ServicioActivo {
  id: number;
  folio: string;
  fecha: string;
  tipo: string;
  descripcion: string;
  estado: 'Pendiente' | 'En proceso' | 'Finalizado';
}

export interface FiltrosInventario {
  texto: string;
  tipoActivo: string;
  estadoOperativo: string;
  situacionAdministrativa: string;
  ubicacion: string;
}

export const FILTROS_VACIOS: FiltrosInventario = {
  texto: '',
  tipoActivo: '',
  estadoOperativo: '',
  situacionAdministrativa: '',
  ubicacion: '',
};

export type EstadoCarga = 'cargando' | 'listo' | 'error';
