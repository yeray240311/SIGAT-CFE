import type { Activo, MovimientoActivo, NuevoActivo, ServicioActivo } from './tipos';
import { activosDemostracion, movimientosDemostracion, serviciosDemostracion } from './datosDemostracion';

const URL_API = 'http://localhost:3000/api';

/**
 * Mientras el backend termina se usan los datos de demostración.
 * Para conectar la API real, cambiar a `false`.
 */
const USAR_DEMOSTRACION = false;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Para probar estados visuales: /inventario?demo=error  o  /inventario?demo=vacio */
const modoPrueba = () => new URLSearchParams(window.location.search).get('demo');

const registros: Activo[] = [...activosDemostracion];

export async function obtenerActivos(): Promise<Activo[]> {
  if (USAR_DEMOSTRACION) {
    await esperar(700);
    if (modoPrueba() === 'error') throw new Error('No se pudieron obtener los activos');
    if (modoPrueba() === 'vacio') return [];
    return [...registros];
  }

  const respuesta = await fetch(`${URL_API}/activos`);

  if (!respuesta.ok) {
    throw new Error('No se pudieron obtener los activos');
  }

  return respuesta.json();
}

export async function obtenerActivo(id: number): Promise<Activo | undefined> {
  if (USAR_DEMOSTRACION) {
    await esperar(400);
    if (modoPrueba() === 'error') throw new Error('No se pudo obtener el activo');
    return registros.find((a) => a.id === id);
  }

  const respuesta = await fetch(`${URL_API}/activos/${id}`);
  if (respuesta.status === 404) return undefined;
  if (!respuesta.ok) throw new Error('No se pudo obtener el activo');
  return respuesta.json();
}

export async function registrarActivo(datos: NuevoActivo): Promise<Activo> {
  if (USAR_DEMOSTRACION) {
    await esperar(600);
    const ahora = new Date().toISOString();
    const nuevo: Activo = { ...datos, id: Math.max(0, ...registros.map((a) => a.id)) + 1, fechaCreacion: ahora, fechaActualizacion: ahora };
    registros.unshift(nuevo);
    return nuevo;
  }

  const respuesta = await fetch(`${URL_API}/activos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  if (!respuesta.ok) throw new Error('No se pudo registrar el activo');
  return respuesta.json();
}

export async function actualizarActivo(
  id: number,
  datos: NuevoActivo,
): Promise<Activo> {
  if (USAR_DEMOSTRACION) {
    await esperar(600);

    const indice = registros.findIndex((activo) => activo.id === id);

    if (indice === -1) {
      throw new Error('No se encontró el activo');
    }

    const fechaActualizacion = new Date().toISOString();

    const activoActualizado: Activo = {
      ...registros[indice],
      ...datos,
      id,
      fechaActualizacion,
    };

    registros[indice] = activoActualizado;

    return activoActualizado;
  }

  const respuesta = await fetch(`${URL_API}/activos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    throw new Error('No se pudo actualizar el activo');
  }

  return respuesta.json();
}

export async function existeNumeroInventario(numero: string): Promise<boolean> {
  if (USAR_DEMOSTRACION) {
    return registros.some((a) => a.numeroInventario.toLowerCase() === numero.trim().toLowerCase());
  }
  return false; // Lo validará el backend al registrar.
}

export async function obtenerMovimientos(_idActivo: number): Promise<MovimientoActivo[]> {
  await esperar(200);
  return movimientosDemostracion;
}

export async function obtenerServicios(_idActivo: number): Promise<ServicioActivo[]> {
  await esperar(200);
  return serviciosDemostracion;
}
