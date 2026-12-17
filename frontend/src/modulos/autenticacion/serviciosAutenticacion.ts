/**
 * Autenticación SOLO de frontend (demostración).
 * Las credenciales viajan en el código del navegador, por lo que NO ofrece seguridad real:
 * cuando exista backend, la validación debe hacerse en el servidor.
 */
export interface Sesion { nombre: string; usuario: string; puesto: string }

interface Cuenta extends Sesion { identificadores: string[]; contrasena: string }

const CUENTAS: Cuenta[] = [
  {
    nombre: 'Abdias Haas Yam', usuario: 'abdias.haas@sigat.ejemplo', puesto: 'Administrador',
    identificadores: ['abdias haas yam', 'abadias haas yam', 'abdias.haas@sigat.ejemplo'], contrasena: '000Ga8anac0!',
  },
  {
    nombre: 'ADM-usuario', usuario: 'adm.usuario@sigat.ejemplo', puesto: 'Administrador',
    identificadores: ['adm-usuario', 'adm.usuario@sigat.ejemplo'], contrasena: 'ADM-Pa$$w0rd!',
  },
];

const CLAVE_SESION = 'sigat.sesion';
const CLAVE_RECORDADO = 'sigat.usuarioRecordado';
const normalizar = (t: string) => t.trim().replace(/\s+/g, ' ').toLowerCase();

function leer(almacen: 'sessionStorage' | 'localStorage', clave: string): string | null {
  try { return window[almacen].getItem(clave); } catch { return null; }
}
function escribir(almacen: 'sessionStorage' | 'localStorage', clave: string, valor: string | null) {
  try { valor === null ? window[almacen].removeItem(clave) : window[almacen].setItem(clave, valor); } catch { /* sin almacenamiento */ }
}

export function iniciarSesion(identificador: string, contrasena: string, recordar: boolean): Sesion {
  if (!identificador.trim() || !contrasena) throw new Error('Escribe tu usuario y tu contraseña.');
  const cuenta = CUENTAS.find((c) => c.identificadores.includes(normalizar(identificador)));
  if (!cuenta || cuenta.contrasena !== contrasena) throw new Error('Usuario o contraseña incorrectos.');
  const sesion: Sesion = { nombre: cuenta.nombre, usuario: cuenta.usuario, puesto: cuenta.puesto };
  escribir('sessionStorage', CLAVE_SESION, JSON.stringify(sesion));
  escribir('localStorage', CLAVE_RECORDADO, recordar ? identificador.trim() : null);
  return sesion;
}

export function obtenerSesion(): Sesion | null {
  try {
    const crudo = leer('sessionStorage', CLAVE_SESION);
    return crudo ? (JSON.parse(crudo) as Sesion) : null;
  } catch { return null; }
}

export const cerrarSesion = () => escribir('sessionStorage', CLAVE_SESION, null);
export const obtenerUsuarioRecordado = () => leer('localStorage', CLAVE_RECORDADO) ?? '';
