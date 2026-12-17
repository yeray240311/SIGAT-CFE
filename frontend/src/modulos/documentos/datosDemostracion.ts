import type { Documento } from './tipos';

export const documentosDemostracion: Documento[] = [
  { id: 1, nombre: 'Acta_Entrega_DEMO-INV-00101.pdf', tipo: 'Acta de entrega', activoNumeroInventario: 'DEMO-INV-00101', servicioFolio: null, fechaCarga: '2024-03-18', usuario: 'Usuario Demo TIC' },
  { id: 2, nombre: 'Evidencia_Limpieza_DEMO-INV-00101.jpg', tipo: 'Evidencia fotográfica', activoNumeroInventario: 'DEMO-INV-00101', servicioFolio: 'SRV-DEMO-0001', fechaCarga: '2026-10-18', usuario: 'Técnico Demo 1' },
  { id: 3, nombre: 'Formato_Mantenimiento_SRV-DEMO-0003.pdf', tipo: 'Formato de mantenimiento', activoNumeroInventario: 'DEMO-INV-00103', servicioFolio: 'SRV-DEMO-0003', fechaCarga: '2026-11-12', usuario: 'Técnico Demo 1' },
  { id: 4, nombre: 'Dictamen_Baja_DEMO-INV-00105.pdf', tipo: 'Documento de baja', activoNumeroInventario: 'DEMO-INV-00105', servicioFolio: null, fechaCarga: '2026-07-10', usuario: 'Usuario Demo TIC' },
];
