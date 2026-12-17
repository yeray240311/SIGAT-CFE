/** Áreas disponibles al registrar o editar un usuario. */
export const AREAS = [
  'Zona Campeche Comercial',
  'Zona Campeche Agencia',
  'Agencia Plaza Mar',
  'Agencia Santa Lucía',
  'CAC Santa Lucía',
  'CAC Plaza de Mar',
] as const;

export interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
  area: string;
  puesto: string;
  activo: boolean;
  ultimoAcceso?: string;
}
export type DatosUsuario = Pick<Usuario, 'nombre' | 'usuario' | 'area' | 'puesto' | 'activo'>;

/** Cuentas de administrador: conservan su usuario y estado. */
const ADMINISTRADORES = ['abdias.haas@sigat.ejemplo', 'adm.usuario@sigat.ejemplo'];
export const esAdministradorFijo = (usuario: string) => ADMINISTRADORES.includes(usuario.trim().toLowerCase());

/** Registros en memoria: se pierden al recargar (aún no existen modelo ni endpoints de usuarios). */
const registros: Usuario[] = [
  { id: 1, nombre: 'Abdias Haas Yam', usuario: ADMINISTRADORES[0], area: 'Zona Campeche Comercial', puesto: 'Administrador', activo: true },
  { id: 2, nombre: 'ADM-usuario', usuario: ADMINISTRADORES[1], area: 'Zona Campeche Comercial', puesto: 'Administrador', activo: true },
  { id: 3, nombre: 'Usuario Demo TIC', usuario: 'usuario.demo@sigat.ejemplo', area: 'Zona Campeche Comercial', puesto: 'Responsable de TIC', activo: true, ultimoAcceso: '26/11/2026 08:12' },
  { id: 4, nombre: 'Técnico Demo 1', usuario: 'tecnico1.demo@sigat.ejemplo', area: 'Zona Campeche Agencia', puesto: 'Técnico', activo: true, ultimoAcceso: '26/11/2026 07:55' },
  { id: 5, nombre: 'Personal Consulta Demo', usuario: 'consulta.demo@sigat.ejemplo', area: 'CAC Plaza de Mar', puesto: 'Personal de consulta', activo: true, ultimoAcceso: '25/11/2026 16:30' },
];

export const obtenerUsuarios = (): Usuario[] => [...registros];

/** Crea (sin id) o actualiza un usuario. Las reglas de administrador se validan aquí. */
export function guardarUsuario(datos: DatosUsuario, id?: number): void {
  const actual = registros.find((u) => u.id === id);
  const limpio = { ...datos, nombre: datos.nombre.trim(), area: datos.area.trim(), puesto: datos.puesto.trim(), usuario: datos.usuario.trim().toLowerCase() };

  if (!limpio.nombre || !limpio.area || !limpio.usuario || !limpio.puesto) throw new Error('Completa nombre, usuario, área y puesto.');
  if (registros.some((u) => u.id !== id && u.usuario === limpio.usuario)) throw new Error('Ese usuario ya existe.');

  if (actual && esAdministradorFijo(actual.usuario)) {
    // Los administradores fijos conservan usuario y estado.
    Object.assign(actual, { nombre: limpio.nombre, area: limpio.area, puesto: limpio.puesto });
    return;
  }
  if (esAdministradorFijo(limpio.usuario)) throw new Error('Ese usuario está reservado para un administrador autorizado.');

  if (actual) Object.assign(actual, limpio);
  else registros.push({ ...limpio, id: Math.max(0, ...registros.map((u) => u.id)) + 1 });
}
