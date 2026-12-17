export type TipoDocumento =
  | 'Acta de entrega'
  | 'Formato de mantenimiento'
  | 'Diagnóstico'
  | 'Evidencia fotográfica'
  | 'Documento de baja';

export const TIPOS_DOCUMENTO: TipoDocumento[] = [
  'Acta de entrega',
  'Formato de mantenimiento',
  'Diagnóstico',
  'Evidencia fotográfica',
  'Documento de baja',
];

/** Modelo provisional: se ajustará cuando existan el modelo y los endpoints de documentos en el backend. */
export interface Documento {
  id: number;
  nombre: string;
  tipo: TipoDocumento;
  activoNumeroInventario: string;
  /** Folio del servicio relacionado; null si el documento no pertenece a un servicio. */
  servicioFolio: string | null;
  /** Formato AAAA-MM-DD */
  fechaCarga: string;
  usuario: string;
  /** Solo existe para archivos cargados durante la sesión (URL temporal del navegador). */
  urlLocal?: string;
}

export interface NuevoDocumento {
  archivo: File;
  tipo: TipoDocumento;
  activoNumeroInventario: string;
  servicioFolio: string | null;
}

export interface FiltrosDocumentos {
  tipo: string;
  activo: string;
  fecha: string;
}

export const FILTROS_DOCUMENTOS_VACIOS: FiltrosDocumentos = { tipo: '', activo: '', fecha: '' };

/** Formatos y tamaño máximo aceptados al cargar (validación del lado del cliente). */
export const EXTENSIONES_PERMITIDAS = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
export const TAMANO_MAXIMO_MB = 10;
