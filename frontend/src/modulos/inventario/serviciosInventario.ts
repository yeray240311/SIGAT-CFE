import type { Activo, MovimientoActivo, NuevoActivo, ServicioActivo } from './tipos';
import { movimientosDemostracion, serviciosDemostracion } from './datosDemostracion';

const URL_API = 'http://localhost:3000/api';

const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución en http://localhost:3000.';

/** Lo que realmente responde la API: Prisma serializa los campos Decimal como texto. */
type ActivoApi = Omit<Activo, 'costo'> & { costo: string | number | null };

const normalizarActivo = (a: ActivoApi): Activo => ({
  ...a,
  costo: a.costo === null || a.costo === undefined ? null : Number(a.costo),
});

/** fetch que distingue "la API no responde" de "la API respondió con error". */
async function solicitar(ruta: string, opciones?: RequestInit): Promise<Response> {
  try {
    return await fetch(URL_API + ruta, opciones);
  } catch {
    throw new Error(MENSAJE_SIN_CONEXION);
  }
}

/** El backend responde los errores como { mensaje }. */
async function mensajeDeError(respuesta: Response, porDefecto: string): Promise<string> {
  try {
    const cuerpo = (await respuesta.json()) as { mensaje?: string };
    return cuerpo.mensaje ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

export async function obtenerActivos(): Promise<Activo[]> {
  const respuesta = await solicitar('/activos');

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta, 'No se pudieron obtener los activos'));
  }

  const activos = (await respuesta.json()) as ActivoApi[];
  return activos.map(normalizarActivo);
}

/** La API aún no tiene GET /activos/:id, así que se busca en la lista. */
export async function obtenerActivo(id: number): Promise<Activo | undefined> {
  const activos = await obtenerActivos();
  return activos.find((a) => a.id === id);
}

export async function registrarActivo(activo: NuevoActivo): Promise<Activo> {
  const respuesta = await solicitar('/activos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(activo),
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta, 'No se pudo registrar el activo'));
  }

  return normalizarActivo((await respuesta.json()) as ActivoApi);
}

/** Revisa en la lista actual si ya existen el número de inventario o de serie (ambos son únicos en la base). */
export async function buscarDuplicados(numeroInventario: string, numeroSerie: string) {
  try {
    const activos = await obtenerActivos();
    const igual = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
    return {
      numeroInventario: activos.some((a) => igual(a.numeroInventario, numeroInventario)),
      numeroSerie: activos.some((a) => igual(a.numeroSerie, numeroSerie)),
    };
  } catch {
    // Si la API no responde, el error se mostrará al intentar guardar.
    return { numeroInventario: false, numeroSerie: false };
  }
}

// La API todavía no expone historial de movimientos ni de servicios: se mantienen datos de demostración.
export async function obtenerMovimientos(_idActivo: number): Promise<MovimientoActivo[]> {
  return movimientosDemostracion;
}

export async function obtenerServicios(_idActivo: number): Promise<ServicioActivo[]> {
  return serviciosDemostracion;
}
