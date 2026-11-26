import type { Activo, NuevoActivo } from './tipos';

/** Datos ficticios tipados mientras el backend termina. */
const activosDemo: Activo[] = [
  { id: '1', numeroInventario: 'INV-0001', tipo: 'Equipo portátil', marca: 'Dell', modelo: 'Latitude 5440', numeroSerie: 'DL5440-8841', responsable: 'María Hernández', ubicacion: 'Oficina de TIC', estadoOperativo: 'En mantenimiento', situacionAdministrativa: 'Asignado' },
  { id: '2', numeroInventario: 'INV-0002', tipo: 'Impresora', marca: 'HP', modelo: 'LaserJet Pro M404', numeroSerie: 'HPM404-2210', responsable: 'Luis Canul', ubicacion: 'Administración', estadoOperativo: 'Dañado', situacionAdministrativa: 'Asignado' },
  { id: '3', numeroInventario: 'INV-0003', tipo: 'Switch', marca: 'Cisco', modelo: 'Catalyst 2960', numeroSerie: 'CSC2960-0457', responsable: 'Oficina de TIC', ubicacion: 'Sala de servidores', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '4', numeroInventario: 'INV-0004', tipo: 'Computadora de escritorio', marca: 'Lenovo', modelo: 'ThinkCentre M70s', numeroSerie: 'LNM70-5532', responsable: 'Sin asignar', ubicacion: 'Almacén general', estadoOperativo: 'Operativo', situacionAdministrativa: 'Disponible' },
  { id: '5', numeroInventario: 'INV-0005', tipo: 'UPS', marca: 'APC', modelo: 'Smart-UPS 1500', numeroSerie: 'APC1500-9013', responsable: 'Carlos Pech', ubicacion: 'Atención a clientes', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '6', numeroInventario: 'INV-0006', tipo: 'Monitor', marca: 'Dell', modelo: 'P2422H', numeroSerie: 'DLP2422-3376', responsable: 'Ana Dzul', ubicacion: 'Administración', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '7', numeroInventario: 'INV-0007', tipo: 'Equipo portátil', marca: 'HP', modelo: 'ProBook 450 G9', numeroSerie: 'HP450G9-7720', responsable: 'Sin asignar', ubicacion: 'Almacén general', estadoOperativo: 'Operativo', situacionAdministrativa: 'En resguardo' },
  { id: '8', numeroInventario: 'INV-0008', tipo: 'Computadora de escritorio', marca: 'HP', modelo: 'EliteDesk 800 G6', numeroSerie: 'HP800G6-1184', responsable: 'Jorge May', ubicacion: 'Subestación Campeche', estadoOperativo: 'Fuera de servicio', situacionAdministrativa: 'En baja' },
  { id: '9', numeroInventario: 'INV-0009', tipo: 'Impresora', marca: 'Epson', modelo: 'L6270', numeroSerie: 'EPL6270-6609', responsable: 'Rosa Ek', ubicacion: 'Atención a clientes', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '10', numeroInventario: 'INV-0010', tipo: 'Switch', marca: 'TP-Link', modelo: 'TL-SG1024', numeroSerie: 'TPL1024-4471', responsable: 'Sin asignar', ubicacion: 'Almacén general', estadoOperativo: 'Operativo', situacionAdministrativa: 'Disponible' },
  { id: '11', numeroInventario: 'INV-0011', tipo: 'Equipo portátil', marca: 'Lenovo', modelo: 'ThinkPad T14', numeroSerie: 'LNT14-9902', responsable: 'Pedro Chan', ubicacion: 'Oficina de TIC', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '12', numeroInventario: 'INV-0012', tipo: 'UPS', marca: 'Forza', modelo: 'NT-1012', numeroSerie: 'FZ1012-2845', responsable: 'Sin asignar', ubicacion: 'Almacén general', estadoOperativo: 'Dañado', situacionAdministrativa: 'En resguardo' },
  { id: '13', numeroInventario: 'INV-0013', tipo: 'Monitor', marca: 'LG', modelo: '24MK430H', numeroSerie: 'LG24MK-5518', responsable: 'Sofía Tun', ubicacion: 'Oficina de TIC', estadoOperativo: 'Operativo', situacionAdministrativa: 'Asignado' },
  { id: '14', numeroInventario: 'INV-0014', tipo: 'Computadora de escritorio', marca: 'Dell', modelo: 'OptiPlex 7090', numeroSerie: 'DL7090-3120', responsable: 'Miguel Poot', ubicacion: 'Administración', estadoOperativo: 'En mantenimiento', situacionAdministrativa: 'Asignado' },
  { id: '15', numeroInventario: 'INV-0015', tipo: 'Impresora', marca: 'Brother', modelo: 'HL-L5100DN', numeroSerie: 'BRL5100-7731', responsable: 'Sin asignar', ubicacion: 'Almacén general', estadoOperativo: 'Operativo', situacionAdministrativa: 'Disponible' },
  { id: '16', numeroInventario: 'INV-0016', tipo: 'Equipo portátil', marca: 'Dell', modelo: 'Inspiron 15', numeroSerie: 'DLI15-0098', responsable: 'Laura Uc', ubicacion: 'Atención a clientes', estadoOperativo: 'Dañado', situacionAdministrativa: 'Asignado' },
];

const retardo = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Capa de acceso a datos simulada. Cuando el backend esté listo,
 * solo hay que reemplazar el cuerpo de estas funciones por llamadas a /api/activos.
 * Truco para probar estados: abrir /inventario?demo=error o ?demo=vacio
 */
function modoDemo(): string | null {
  return new URLSearchParams(window.location.search).get('demo');
}

export async function obtenerActivos(): Promise<Activo[]> {
  await retardo(700);
  const modo = modoDemo();
  if (modo === 'error') throw new Error('No se pudo conectar con el servidor.');
  if (modo === 'vacio') return [];
  return [...activosDemo];
}

export async function obtenerActivo(id: string): Promise<Activo | undefined> {
  await retardo(400);
  if (modoDemo() === 'error') throw new Error('No se pudo conectar con el servidor.');
  return activosDemo.find((a) => a.id === id);
}

export async function registrarActivo(datos: NuevoActivo): Promise<Activo> {
  await retardo(600);
  const nuevo: Activo = { ...datos, id: String(Date.now()) };
  activosDemo.unshift(nuevo);
  return nuevo;
}

export async function existeNumeroInventario(numero: string): Promise<boolean> {
  return activosDemo.some((a) => a.numeroInventario.toLowerCase() === numero.trim().toLowerCase());
}
