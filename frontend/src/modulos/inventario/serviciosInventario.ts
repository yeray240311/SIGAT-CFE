import type {
  Activo,
  MovimientoActivo,
  NuevoActivo,
  ServicioActivo,
} from './tipos';

import {
  movimientosDemostracion,
  serviciosDemostracion,
} from './datosDemostracion';

const URL_API = 'http://localhost:3000/api';

const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución en http://localhost:3000.';

/**
 * Prisma serializa los campos Decimal como texto.
 * Esta interfaz permite convertir costo a número.
 */
type ActivoApi = Omit<Activo, 'costo'> & {
  costo: string | number | null;
};

const normalizarActivo = (activo: ActivoApi): Activo => ({
  ...activo,
  costo:
    activo.costo === null || activo.costo === undefined
      ? null
      : Number(activo.costo),
});

/**
 * Realiza solicitudes a la API y distingue los errores de conexión.
 */
async function solicitar(
  ruta: string,
  opciones?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(URL_API + ruta, opciones);
  } catch {
    throw new Error(MENSAJE_SIN_CONEXION);
  }
}

/**
 * El backend responde los errores con la propiedad mensaje.
 */
async function mensajeDeError(
  respuesta: Response,
  porDefecto: string,
): Promise<string> {
  try {
    const cuerpo = (await respuesta.json()) as {
      mensaje?: string;
    };

    return cuerpo.mensaje ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

/**
 * Obtiene todos los activos.
 */
export async function obtenerActivos(): Promise<Activo[]> {
  const respuesta = await solicitar('/activos');

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudieron obtener los activos',
      ),
    );
  }

  const activos = (await respuesta.json()) as ActivoApi[];

  return activos.map(normalizarActivo);
}

/**
 * Obtiene un activo específico mediante su identificador.
 */
export async function obtenerActivo(
  id: number,
): Promise<Activo | undefined> {
  const respuesta = await solicitar(`/activos/${id}`);

  if (respuesta.status === 404) {
    return undefined;
  }

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudo obtener el activo',
      ),
    );
  }

  const activo = (await respuesta.json()) as ActivoApi;

  return normalizarActivo(activo);
}

/**
 * Registra un activo nuevo.
 */
export async function registrarActivo(
  activo: NuevoActivo,
): Promise<Activo> {
  const respuesta = await solicitar('/activos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(activo),
  });

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudo registrar el activo',
      ),
    );
  }

  const activoCreado = (await respuesta.json()) as ActivoApi;

  return normalizarActivo(activoCreado);
}

/**
 * Actualiza un activo existente.
 */
export async function actualizarActivo(
  id: number,
  datos: NuevoActivo,
): Promise<Activo> {
  const respuesta = await solicitar(`/activos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudo actualizar el activo',
      ),
    );
  }

  const activoActualizado =
    (await respuesta.json()) as ActivoApi;

  return normalizarActivo(activoActualizado);
}

/**
 * Revisa si ya existen números de inventario o de serie iguales.
 */
export async function buscarDuplicados(
  numeroInventario: string,
  numeroSerie: string,
) {
  try {
    const activos = await obtenerActivos();

    const iguales = (a: string, b: string) =>
      a.trim().toLowerCase() === b.trim().toLowerCase();

    return {
      numeroInventario: activos.some((activo) =>
        iguales(activo.numeroInventario, numeroInventario),
      ),
      numeroSerie: activos.some((activo) =>
        iguales(activo.numeroSerie, numeroSerie),
      ),
    };
  } catch {
    return {
      numeroInventario: false,
      numeroSerie: false,
    };
  }
}

/**
 * Todavía utilizan datos de demostración porque esos endpoints
 * aún no existen en el backend.
 */
export async function obtenerMovimientos(
  _idActivo: number,
): Promise<MovimientoActivo[]> {
  return movimientosDemostracion;
}

export async function obtenerServicios(
  _idActivo: number,
): Promise<ServicioActivo[]> {
  return serviciosDemostracion;
}