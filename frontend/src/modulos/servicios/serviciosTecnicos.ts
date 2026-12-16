import { extrasDemostracion, serviciosDemostracion } from './datosDemostracion';
import type { DetalleServicioTecnico, ExtrasServicio, NuevoServicioTecnico, ServicioTecnico } from './tipos';

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Para probar los estados visuales: /servicios?demo=error  o  /servicios?demo=vacio */
const modoPrueba = () => new URLSearchParams(window.location.search).get('demo');

/** Registros en memoria: se pierden al recargar la página (aún no hay base de datos de servicios). */
const registros: ServicioTecnico[] = [...serviciosDemostracion];
const extras = new Map<number, ExtrasServicio>(Object.entries(extrasDemostracion).map(([id, e]) => [Number(id), structuredClone(e)]));

const ahoraLocal = () => {
  const d = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`;
};

function extrasPorDefecto(s: ServicioTecnico): ExtrasServicio {
  return {
    motivo: s.descripcion ?? 'Sin motivo registrado.',
    diagnostico: '',
    actividadesRealizadas: [],
    fechaProgramada: null,
    fechaFinalizacion: s.estado === 'Finalizado' ? s.fechaSolicitud : null,
    resguardante: null,
    sede: null,
    historial: [{ fecha: s.fechaSolicitud, descripcion: 'Solicitud registrada.' }],
    documentos: [],
  };
}

/**
 * Por ahora solo hay datos de demostración (aún no existen modelo ni endpoints de servicios).
 * Cuando exista la API, reemplazar el cuerpo de estas funciones por fetch a /api/servicios.
 */
export async function obtenerServiciosTecnicos(): Promise<ServicioTecnico[]> {
  await esperar(600);
  if (modoPrueba() === 'error') throw new Error('No se pudieron obtener los servicios técnicos');
  if (modoPrueba() === 'vacio') return [];
  return [...registros];
}

export async function registrarServicioTecnico(datos: NuevoServicioTecnico): Promise<ServicioTecnico> {
  await esperar(600);
  const id = Math.max(0, ...registros.map((s) => s.id)) + 1;
  const nuevo: ServicioTecnico = { ...datos, id, folio: `SRV-DEMO-${String(id).padStart(4, '0')}` };
  registros.unshift(nuevo);
  return nuevo;
}

export async function obtenerServicioTecnico(id: number): Promise<DetalleServicioTecnico | undefined> {
  await esperar(400);
  if (modoPrueba() === 'error') throw new Error('No se pudo obtener el servicio técnico');
  const servicio = registros.find((s) => s.id === id);
  if (!servicio) return undefined;
  return { ...servicio, ...(extras.get(id) ?? extrasPorDefecto(servicio)) };
}

export async function marcarComoFinalizado(id: number): Promise<DetalleServicioTecnico> {
  await esperar(500);
  const indice = registros.findIndex((s) => s.id === id);
  if (indice === -1) throw new Error('El servicio ya no existe');
  const actual = registros[indice];
  registros[indice] = { ...actual, estado: 'Finalizado' };
  const previos = extras.get(id) ?? extrasPorDefecto(actual);
  const ahora = ahoraLocal();
  extras.set(id, {
    ...previos,
    fechaFinalizacion: ahora.slice(0, 10),
    historial: [{ fecha: ahora, descripcion: `Cambio de estado a **Finalizado** por ${actual.tecnicoResponsable}.` }, ...previos.historial],
  });
  return (await obtenerServicioTecnico(id))!;
}
