import type { ExtrasServicio, ServicioTecnico } from './tipos';

export const serviciosDemostracion: ServicioTecnico[] = [
  { id: 1, folio: 'SRV-DEMO-0001', activoNumeroInventario: 'DEMO-INV-0001', activoDescripcion: 'Laptop Dell Latitude 5440', tipoServicio: 'Mantenimiento preventivo', fechaSolicitud: '2026-10-16', tecnicoResponsable: 'Técnico Demo 1', prioridad: 'Media', estado: 'En proceso' },
  { id: 2, folio: 'SRV-DEMO-0002', activoNumeroInventario: 'DEMO-INV-0002', activoDescripcion: 'Impresora HP LaserJet Pro M404', tipoServicio: 'Reparación', fechaSolicitud: '2026-11-05', tecnicoResponsable: 'Luis Canul', prioridad: 'Alta', estado: 'Pendiente' },
  { id: 3, folio: 'SRV-DEMO-0003', activoNumeroInventario: 'DEMO-INV-0003', activoDescripcion: 'Switch Cisco Catalyst 2960', tipoServicio: 'Revisión técnica', fechaSolicitud: '2026-11-07', tecnicoResponsable: 'María Hernández', prioridad: 'Baja', estado: 'Finalizado' },
  { id: 4, folio: 'SRV-DEMO-0004', activoNumeroInventario: 'DEMO-INV-0005', activoDescripcion: 'UPS APC Smart-UPS 1500', tipoServicio: 'Mantenimiento correctivo', fechaSolicitud: '2026-11-10', tecnicoResponsable: 'Carlos Pech', prioridad: 'Alta', estado: 'En proceso' },
  { id: 5, folio: 'SRV-DEMO-0005', activoNumeroInventario: 'DEMO-INV-0004', activoDescripcion: 'PC Lenovo ThinkCentre M70s', tipoServicio: 'Instalación', fechaSolicitud: '2026-11-12', tecnicoResponsable: 'Técnico de demostración', prioridad: 'Media', estado: 'Finalizado' },
  { id: 6, folio: 'SRV-DEMO-0006', activoNumeroInventario: 'DEMO-INV-0006', activoDescripcion: 'Monitor Dell P2422H', tipoServicio: 'Revisión técnica', fechaSolicitud: '2026-11-14', tecnicoResponsable: 'Ana Dzul', prioridad: 'Baja', estado: 'Cancelado' },
  { id: 7, folio: 'SRV-DEMO-0007', activoNumeroInventario: 'DEMO-INV-0008', activoDescripcion: 'Laptop Lenovo ThinkPad T14', tipoServicio: 'Configuración', fechaSolicitud: '2026-11-18', tecnicoResponsable: 'Jorge May', prioridad: 'Media', estado: 'Pendiente' },
  { id: 8, folio: 'SRV-DEMO-0008', activoNumeroInventario: 'DEMO-INV-0001', activoDescripcion: 'Laptop Dell Latitude 5440', tipoServicio: 'Mantenimiento correctivo', fechaSolicitud: '2026-11-20', tecnicoResponsable: 'María Hernández', prioridad: 'Alta', estado: 'Pendiente' },
  { id: 9, folio: 'SRV-DEMO-0009', activoNumeroInventario: 'DEMO-INV-0007', activoDescripcion: 'Laptop HP ProBook 450 G9', tipoServicio: 'Mantenimiento preventivo', fechaSolicitud: '2026-11-23', tecnicoResponsable: 'Carlos Pech', prioridad: 'Baja', estado: 'Finalizado' },
  { id: 10, folio: 'SRV-DEMO-0010', activoNumeroInventario: 'DEMO-INV-0002', activoDescripcion: 'Impresora HP LaserJet Pro M404', tipoServicio: 'Reparación', fechaSolicitud: '2026-11-25', tecnicoResponsable: 'Luis Canul', prioridad: 'Media', estado: 'En proceso' },
];

/** Información adicional para la pantalla de detalle (solo algunos servicios de demostración la tienen). */
export const extrasDemostracion: Record<number, ExtrasServicio> = {
  1: {
    motivo: 'Mantenimiento preventivo semestral programado conforme al calendario anual de TIC.',
    diagnostico: 'Acumulación moderada de polvo en ventilador y disipador térmico. Estado de batería al 89% de capacidad nominal sin alertas SMART en SSD.',
    actividadesRealizadas: [
      'Limpieza interna de ventilador, disipador y placa base.',
      'Sustitución de pasta térmica en procesador.',
      'Actualización de BIOS v1.14 y controladores de red.',
      'Verificación de respaldo de usuario y pruebas de estrés térmico.',
    ],
    fechaProgramada: '2026-10-18',
    fechaFinalizacion: null,
    resguardante: 'Resguardante Demo 1',
    sede: 'Sede Demo Central',
    historial: [
      { fecha: '2026-10-18T10:15', descripcion: 'Cambio de estado a **En proceso** por Técnico Demo 1.' },
      { fecha: '2026-10-16T14:40', descripcion: 'Solicitud registrada por Usuario Demo TIC.' },
    ],
    documentos: [{ nombre: 'Evidencia_Limpieza_DEMO-INV-0001.jpg', tipo: 'Evidencia fotográfica', fecha: '2026-10-18' }],
  },
  3: {
    motivo: 'Revisión técnica de rutina del switch principal.',
    diagnostico: 'Puertos operando con normalidad. Sin errores de CRC ni pérdida de paquetes.',
    actividadesRealizadas: ['Revisión de estado de puertos y enlaces.', 'Respaldo de la configuración del equipo.'],
    fechaProgramada: '2026-11-08',
    fechaFinalizacion: '2026-11-08',
    resguardante: 'María Hernández',
    sede: 'Sala de servidores',
    historial: [
      { fecha: '2026-11-08T12:30', descripcion: 'Cambio de estado a **Finalizado** por María Hernández.' },
      { fecha: '2026-11-07T09:05', descripcion: 'Solicitud registrada por Usuario Demo TIC.' },
    ],
    documentos: [],
  },
};
