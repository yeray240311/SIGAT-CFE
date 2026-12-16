export type TipoServicio =
  | 'Mantenimiento preventivo'
  | 'Mantenimiento correctivo'
  | 'Reparación'
  | 'Revisión técnica'
  | 'Instalación'
  | 'Configuración';

export type EstadoServicio = 'Pendiente' | 'En proceso' | 'Finalizado' | 'Cancelado';

export type PrioridadServicio = 'Alta' | 'Media' | 'Baja';

export const PRIORIDADES_SERVICIO: PrioridadServicio[] = ['Alta', 'Media', 'Baja'];

export const TIPOS_SERVICIO: TipoServicio[] = [
  'Mantenimiento preventivo',
  'Mantenimiento correctivo',
  'Reparación',
  'Revisión técnica',
  'Instalación',
  'Configuración',
];

export const ESTADOS_SERVICIO: EstadoServicio[] = ['Pendiente', 'En proceso', 'Finalizado', 'Cancelado'];

/** Modelo provisional: se ajustará cuando existan el modelo y los endpoints de servicios en el backend. */
export interface ServicioTecnico {
  id: number;
  folio: string;
  activoNumeroInventario: string;
  activoDescripcion: string;
  tipoServicio: TipoServicio;
  /** Formato AAAA-MM-DD */
  fechaSolicitud: string;
  tecnicoResponsable: string;
  prioridad: PrioridadServicio;
  estado: EstadoServicio;
  descripcion?: string;
}

export type NuevoServicioTecnico = Omit<ServicioTecnico, 'id' | 'folio'>;

export interface HistorialServicio {
  /** AAAA-MM-DD o AAAA-MM-DDTHH:mm */
  fecha: string;
  /** Texto plano; lo que vaya entre ** ** se muestra en negritas. */
  descripcion: string;
}

export interface DocumentoServicio {
  nombre: string;
  tipo: string;
  fecha: string;
}

/** Datos que solo se ven en la pantalla de detalle. */
export interface ExtrasServicio {
  motivo: string;
  diagnostico: string;
  actividadesRealizadas: string[];
  fechaProgramada: string | null;
  fechaFinalizacion: string | null;
  resguardante: string | null;
  sede: string | null;
  historial: HistorialServicio[];
  documentos: DocumentoServicio[];
}

export type DetalleServicioTecnico = ServicioTecnico & ExtrasServicio;

export interface FiltrosServicios {
  busqueda: string;
  tipoServicio: string;
  estado: string;
}

export const FILTROS_SERVICIOS_VACIOS: FiltrosServicios = { busqueda: '', tipoServicio: '', estado: '' };
