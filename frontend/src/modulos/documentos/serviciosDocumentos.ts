import type { Documento, NuevoDocumento } from './tipos';

const URL_SERVIDOR = 'http://localhost:3000';
const URL_API = `${URL_SERVIDOR}/api`;

const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.';

type DocumentoApi = Documento & {
  rutaArchivo?: string | null;
};

function repararTextoMojibake(texto: string): string {
  if (!/[ÃÂ]/.test(texto)) {
    return texto;
  }

  try {
    const bytes = Uint8Array.from(
      texto,
      (caracter) => caracter.charCodeAt(0),
    );

    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return texto;
  }
}

function normalizarDocumento
(
  documento: DocumentoApi,): Documento {
  return {
    ...documento,
    nombre: repararTextoMojibake(documento.nombre),
    urlLocal: documento.rutaArchivo
      ? `${URL_SERVIDOR}${documento.rutaArchivo}`
      : documento.urlLocal,
         };
}

async function solicitar(
  ruta: string,
  opciones?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(`${URL_API}${ruta}`, opciones);
  } catch {
    throw new Error(MENSAJE_SIN_CONEXION);
  }
}

async function mensajeDeError(
  respuesta: Response,
  mensajePredeterminado: string,
): Promise<string> {
  try {
    const cuerpo = (await respuesta.json()) as {
      mensaje?: string;
    };

    return cuerpo.mensaje ?? mensajePredeterminado;
  } catch {
    return mensajePredeterminado;
  }
}

export async function obtenerDocumentos(): Promise<Documento[]> {
  const respuesta = await solicitar('/documentos');

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudieron obtener los documentos.',
      ),
    );
  }

  const documentos = (await respuesta.json()) as DocumentoApi[];

  return documentos.map(normalizarDocumento);
}

export async function registrarDocumento(
  datos: NuevoDocumento,
): Promise<Documento> {
  const formulario = new FormData();

  formulario.append('archivo', datos.archivo);
  formulario.append('tipo', datos.tipo);
  formulario.append(
    'activoNumeroInventario',
    datos.activoNumeroInventario,
  );
  formulario.append(
    'servicioFolio',
    datos.servicioFolio ?? '',
  );
  formulario.append(
    'usuario',
    'Usuario de demostración',
  );

  const respuesta = await solicitar('/documentos', {
    method: 'POST',
    body: formulario,
  });

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudo registrar el documento.',
      ),
    );
  }

  const documento = (await respuesta.json()) as DocumentoApi;

  return normalizarDocumento(documento);
}

export async function eliminarDocumento(id: number): Promise<void> {
  const respuesta = await solicitar(`/documentos/${id}`, {
    method: 'DELETE',
  });

  if (!respuesta.ok) {
    throw new Error(
      await mensajeDeError(
        respuesta,
        'No se pudo eliminar el documento.',
      ),
    );
  }
}