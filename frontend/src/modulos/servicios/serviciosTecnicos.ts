import { serviciosDemostracion } from './datosDemostracion';
import type { NuevoServicioTecnico, ServicioTecnico } from './tipos';

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Para probar los estados visuales: /servicios?demo=error  o  /servicios?demo=vacio */
const modoPrueba = () => new URLSearchParams(window.location.search).get('demo');

/** Servicios registrados durante la sesión (en memoria) mientras no exista la API. Se pierden al recargar la página. */
const serviciosRegistrados: ServicioTecnico[] = [];

/**
 * Por ahora solo hay datos de demostración (aún no existen modelo ni endpoints de servicios).
 * Cuando exista la API, reemplazar el cuerpo por un fetch a /api/servicios.
 */
export async function obtenerServiciosTecnicos(): Promise<ServicioTecnico[]> {
  await esperar(600);
  if (modoPrueba() === 'error') throw new Error('No se pudieron obtener los servicios técnicos');
  if (modoPrueba() === 'vacio') return [...serviciosRegistrados];
  return [...serviciosRegistrados, ...serviciosDemostracion];
}

/**
 * Registra un servicio técnico. Por ahora se guarda en memoria con folio consecutivo SRV-DEMO-####.
 * Cuando exista la API, reemplazar el cuerpo por un POST a /api/servicios.
 */
export async function registrarServicioTecnico(datos: NuevoServicioTecnico): Promise<ServicioTecnico> {
  await esperar(500);
  const todos = [...serviciosRegistrados, ...serviciosDemostracion];
  const id = todos.reduce((max, s) => Math.max(max, s.id), 0) + 1;
  const nuevo: ServicioTecnico = { ...datos, id, folio: `SRV-DEMO-${String(id).padStart(4, '0')}` };
  serviciosRegistrados.unshift(nuevo);
  return nuevo;
}
