import { documentosDemostracion } from './datosDemostracion';
import type { Documento, NuevoDocumento } from './tipos';

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

const USUARIO_ACTUAL = 'Usuario Demo TIC';

/** Registros en memoria: se pierden al recargar la página (aún no existen modelo ni endpoints de documentos). */
const registros: Documento[] = [...documentosDemostracion];

const hoyLocal = () => {
  const d = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
};

/**
 * Cuando exista la API, reemplazar el cuerpo de estas funciones por fetch a /api/documentos
 * (la carga real del archivo se enviará como multipart/form-data).
 */
export async function obtenerDocumentos(): Promise<Documento[]> {
  await esperar(600);
  return [...registros];
}

export async function registrarDocumento(datos: NuevoDocumento): Promise<Documento> {
  await esperar(600);
  const id = registros.reduce((max, d) => Math.max(max, d.id), 0) + 1;
  const nuevo: Documento = {
    id,
    nombre: datos.archivo.name,
    tipo: datos.tipo,
    activoNumeroInventario: datos.activoNumeroInventario,
    servicioFolio: datos.servicioFolio,
    fechaCarga: hoyLocal(),
    usuario: USUARIO_ACTUAL,
    urlLocal: URL.createObjectURL(datos.archivo),
  };
  registros.unshift(nuevo);
  return nuevo;
}

export async function eliminarDocumento(id: number): Promise<void> {
  await esperar(300);
  const i = registros.findIndex((d) => d.id === id);
  if (i === -1) throw new Error('El documento ya no existe.');
  const [quitado] = registros.splice(i, 1);
  if (quitado.urlLocal) URL.revokeObjectURL(quitado.urlLocal);
}
