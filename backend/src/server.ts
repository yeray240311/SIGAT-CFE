import cors from 'cors';
import express from 'express';
import { prisma } from './prisma.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const aplicacion = express();
const puerto = Number(process.env.PORT ?? 3000);

const nombreArchivoActual = fileURLToPath(import.meta.url);
const carpetaActual = path.dirname(nombreArchivoActual);

const carpetaDocumentos = path.resolve(
  carpetaActual,
  '../uploads/documentos',
);

fs.mkdirSync(carpetaDocumentos, { recursive: true });

const extensionesPermitidas = new Set([
  'pdf',
  'jpg',
  'jpeg',
  'png',
  'doc',
  'docx',
  'xls',
  'xlsx',
]);

const almacenamientoDocumentos = multer.diskStorage({
  destination: (_solicitud, _archivo, callback) => {
    callback(null, carpetaDocumentos);
  },

  filename: (_solicitud, archivo, callback) => {
  const nombreOriginal = Buffer
    .from(archivo.originalname, 'latin1')
    .toString('utf8');

  const extension = path
    .extname(nombreOriginal)
    .toLowerCase();

  const nombre = path
    .basename(nombreOriginal, extension)
    .replace(/[^a-zA-Z0-9-_]/g, '_');

  callback(
    null,
    `${Date.now()}-${nombre}${extension}`,
  );
    },
});

const subirDocumento = multer({
  storage: almacenamientoDocumentos,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_solicitud, archivo, callback) => {
    const extension = path
      .extname(archivo.originalname)
      .slice(1)
      .toLowerCase();

    if (!extensionesPermitidas.has(extension)) {
      callback(
        new Error(
          'Tipo de archivo no permitido.',
        ),
      );
      return;
    }

    callback(null, true);
  },
});

aplicacion.use(cors());
aplicacion.use(express.json());
aplicacion.use(
  '/uploads/documentos',
  express.static(carpetaDocumentos),
);

aplicacion.get('/api/health', (_solicitud, respuesta) => {
  respuesta.json({
    estado: 'ok',
    servicio: 'backend-sigat',
  });
});

aplicacion.get('/api/activos', async (_solicitud, respuesta) => {
  try {
    const activos = await prisma.activo.findMany({
      orderBy: {
        fechaCreacion: 'desc',
      },
    });

    respuesta.json(activos);
  } catch (error) {
    console.error('Error al consultar activos:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudieron consultar los activos',
    });
  }
});

aplicacion.get('/api/activos/:id', async (solicitud, respuesta) => {
  const id = Number(solicitud.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    respuesta.status(400).json({
      mensaje: 'El identificador del activo no es válido',
    });

    return;
  }

  try {
    const activo = await prisma.activo.findUnique({
      where: {
        id,
      },
    });

    if (!activo) {
      respuesta.status(404).json({
        mensaje: 'No se encontró el activo solicitado',
      });

      return;
    }

    respuesta.json(activo);
  } catch (error) {
    console.error('Error al consultar el activo:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudo consultar el activo',
    });
  }
});
aplicacion.put('/api/activos/:id', async (solicitud, respuesta) => {
  const id = Number(solicitud.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    respuesta.status(400).json({
      mensaje: 'El identificador del activo no es válido',
    });

    return;
  }

  try {
    const activoExistente = await prisma.activo.findUnique({
      where: {
        id,
      },
    });

    if (!activoExistente) {
      respuesta.status(404).json({
        mensaje: 'No se encontró el activo que se desea actualizar',
      });

      return;
    }

    const {
      numeroInventario,
      numeroSerie,
      tipoActivo,
      marca,
      modelo,
      numeroActivoInstitucional,
      area,
      ubicacion,
      usuarioResponsable,
      fechaAdquisicion,
      proveedor,
      costo,
      garantia,
      estadoOperativo,
      situacionAdministrativa,
      observaciones,
    } = solicitud.body;

    const activoActualizado = await prisma.activo.update({
      where: {
        id,
      },
      data: {
        numeroInventario:
          numeroInventario ?? activoExistente.numeroInventario,

        numeroSerie:
          numeroSerie ?? activoExistente.numeroSerie,

        tipoActivo:
          tipoActivo ?? activoExistente.tipoActivo,

        marca:
          marca ?? activoExistente.marca,

        modelo:
          modelo ?? activoExistente.modelo,

        numeroActivoInstitucional:
          numeroActivoInstitucional ??
          activoExistente.numeroActivoInstitucional,

        area:
          area ?? activoExistente.area,

        ubicacion:
          ubicacion ?? activoExistente.ubicacion,

        usuarioResponsable:
          usuarioResponsable ??
          activoExistente.usuarioResponsable,

        fechaAdquisicion:
          fechaAdquisicion === undefined
            ? activoExistente.fechaAdquisicion
            : fechaAdquisicion
              ? new Date(fechaAdquisicion)
              : null,

        proveedor:
          proveedor ?? activoExistente.proveedor,

        costo:
          costo ?? activoExistente.costo,

        garantia:
          garantia ?? activoExistente.garantia,

        estadoOperativo:
          estadoOperativo ?? activoExistente.estadoOperativo,

        situacionAdministrativa:
          situacionAdministrativa ??
          activoExistente.situacionAdministrativa,

        observaciones:
          observaciones ?? activoExistente.observaciones,
      },
    });

    respuesta.json(activoActualizado);
  } catch (error) {
    console.error('Error al actualizar el activo:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudo actualizar el activo',
    });
  }
});

aplicacion.post(
  '/api/documentos',
  subirDocumento.single('archivo'),
  async (solicitud, respuesta) => {
    const archivo = solicitud.file;

    try {
      const {
        tipo,
        activoNumeroInventario,
        servicioFolio,
        usuario,
      } = solicitud.body;

      if (!archivo || !tipo || !activoNumeroInventario) {
        if (archivo && fs.existsSync(archivo.path)) {
          fs.unlinkSync(archivo.path);
        }

        respuesta.status(400).json({
          mensaje:
            'El archivo, el tipo y el activo relacionado son obligatorios',
        });
        return;
      }

      const documento = await prisma.documento.create({
        data: {
          nombre: archivo.originalname,
          tipo,
          activoNumeroInventario,
          servicioFolio: servicioFolio || null,
          usuario: usuario || 'Usuario de demostración',
          nombreArchivo: archivo.originalname,
          rutaArchivo: `/uploads/documentos/${archivo.filename}`,
          tipoMime: archivo.mimetype,
          tamanoBytes: archivo.size,
        },
      });

      respuesta.status(201).json(documento);
    } catch (error) {
      if (archivo && fs.existsSync(archivo.path)) {
        fs.unlinkSync(archivo.path);
      }

      console.error('Error al registrar documento:', error);

      respuesta.status(500).json({
        mensaje: 'No se pudo registrar el documento',
      });
    }
  },
);

aplicacion.get('/api/documentos', async (_solicitud, respuesta) => {
  try {
    const documentos = await prisma.documento.findMany({
      orderBy: {
        fechaCarga: 'desc',
      },
    });

    respuesta.json(documentos);
  } catch (error) {
    console.error('Error al consultar documentos:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudieron consultar los documentos',
    });
  }
});

aplicacion.get('/api/documentos/:id', async (solicitud, respuesta) => {
  try {
    const id = Number(solicitud.params.id);

    if (!Number.isInteger(id)) {
      respuesta.status(400).json({
        mensaje: 'El identificador del documento no es válido',
      });
      return;
    }

    const documento = await prisma.documento.findUnique({
      where: { id },
    });

    if (!documento) {
      respuesta.status(404).json({
        mensaje: 'No se encontró el documento',
      });
      return;
    }

    respuesta.json(documento);
  } catch (error) {
    console.error('Error al consultar documento:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudo consultar el documento',
    });
  }
});


aplicacion.delete('/api/documentos/:id', async (solicitud, respuesta) => {
  try {
    const id = Number(solicitud.params.id);

    if (!Number.isInteger(id)) {
      respuesta.status(400).json({
        mensaje: 'El identificador del documento no es válido',
      });
      return;
    }

    const documento = await prisma.documento.findUnique({
      where: { id },
    });

    if (!documento) {
      respuesta.status(404).json({
        mensaje: 'No se encontró el documento',
      });
      return;
    }

    await prisma.documento.delete({
      where: { id },
    });

    respuesta.status(204).send();
  } catch (error) {
    console.error('Error al eliminar documento:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudo eliminar el documento',
    });
  }
});

aplicacion.get(
  '/api/documentos/:id/descargar',
  async (solicitud, respuesta) => {
    try {
      const id = Number(solicitud.params.id);

      const documento = await prisma.documento.findUnique({
        where: { id },
      });

      if (!documento || !documento.rutaArchivo) {
        respuesta.status(404).json({
          mensaje: 'No se encontró el archivo del documento',
        });
        return;
      }

      const nombreGuardado = path.basename(
        documento.rutaArchivo,
      );

      const rutaCompleta = path.join(
        carpetaDocumentos,
        nombreGuardado,
      );

      if (!fs.existsSync(rutaCompleta)) {
        respuesta.status(404).json({
          mensaje: 'El archivo no existe en el servidor',
        });
        return;
      }

      respuesta.download(
        rutaCompleta,
        documento.nombreArchivo ?? documento.nombre,
      );
    } catch (error) {
      console.error('Error al descargar documento:', error);

      respuesta.status(500).json({
        mensaje: 'No se pudo descargar el documento',
      });
    }
  },
);

aplicacion.listen(puerto, () => {
  console.log(`Backend de SIGAT disponible en http://localhost:${puerto}`);
});