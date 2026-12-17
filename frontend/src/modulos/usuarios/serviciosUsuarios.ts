export const ROLES = ['Consulta', 'Técnico', 'Responsable de TIC', 'Administrador'] as const;
export type Rol = (typeof ROLES)[number];

export interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
  area: string;
  rol: Rol;
  activo: boolean;
  ultimoAcceso?: string;
}
export type DatosUsuario = Pick<Usuario, 'nombre' | 'usuario' | 'area' | 'rol' | 'activo'>;

/** Únicas cuentas con rol Administrador. */
const ADMINISTRADORES = ['abadias.haas@sigat.ejemplo', 'adm.usuario@sigat.ejemplo'];
export const esAdministradorFijo = (usuario: string) => ADMINISTRADORES.includes(usuario.trim().toLowerCase());

/** Registros en memoria: se pierden al recargar (aún no existen modelo ni endpoints de usuarios). */
const registros: Usuario[] = [
  { id: 1, nombre: 'Abadias Haas Yam', usuario: ADMINISTRADORES[0], area: 'Oficina de TIC', rol: 'Administrador', activo: true },
  { id: 2, nombre: 'ADM-usuario', usuario: ADMINISTRADORES[1], area: 'Oficina de TIC', rol: 'Administrador', activo: true },
  { id: 3, nombre: 'Usuario Demo TIC', usuario: 'usuario.demo@sigat.ejemplo', area: 'Área TIC Demo', rol: 'Responsable de TIC', activo: true, ultimoAcceso: '26/11/2026 08:12' },
  { id: 4, nombre: 'Técnico Demo 1', usuario: 'tecnico1.demo@sigat.ejemplo', area: 'Soporte Demo', rol: 'Técnico', activo: true, ultimoAcceso: '26/11/2026 07:55' },
  { id: 5, nombre: 'Personal Consulta Demo', usuario: 'consulta.demo@sigat.ejemplo', area: 'Control Demo', rol: 'Consulta', activo: true, ultimoAcceso: '25/11/2026 16:30' },
];

export const obtenerUsuarios = (): Usuario[] => [...registros];

/** Crea (sin id) o actualiza un usuario. Las reglas de administrador se validan aquí. */
export function guardarUsuario(datos: DatosUsuario, id?: number): void {
  const actual = registros.find((u) => u.id === id);
  const limpio = { ...datos, nombre: datos.nombre.trim(), area: datos.area.trim(), usuario: datos.usuario.trim().toLowerCase() };

  if (!limpio.nombre || !limpio.area || !limpio.usuario) throw new Error('Completa nombre, usuario y área.');
  if (registros.some((u) => u.id !== id && u.usuario === limpio.usuario)) throw new Error('Ese usuario ya existe.');

  if (actual && esAdministradorFijo(actual.usuario)) {
    // Los administradores fijos conservan usuario, rol y estado.
    Object.assign(actual, { nombre: limpio.nombre, area: limpio.area });
    return;
  }
  if (limpio.rol === 'Administrador' || esAdministradorFijo(limpio.usuario))
    throw new Error('El rol Administrador está reservado para las dos cuentas autorizadas.');

  if (actual) Object.assign(actual, limpio);
  else registros.push({ ...limpio, id: Math.max(0, ...registros.map((u) => u.id)) + 1 });
}
