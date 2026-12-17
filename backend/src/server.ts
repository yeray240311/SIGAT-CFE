import cors from 'cors';
import express from 'express';
import { prisma } from './prisma.js';

const aplicacion = express();
const puerto = Number(process.env.PORT ?? 3000);

aplicacion.use(cors());
aplicacion.use(express.json());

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

aplicacion.post('/api/activos', async (solicitud, respuesta) => {
  try {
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

    if (
      !numeroInventario ||
      !numeroSerie ||
      !tipoActivo ||
      !marca ||
      !modelo ||
      !area ||
      !ubicacion ||
      !estadoOperativo ||
      !situacionAdministrativa
    ) {
      respuesta.status(400).json({
        mensaje: 'Faltan campos obligatorios para registrar el activo',
      });

      return;
    }

    const activo = await prisma.activo.create({
      data: {
        numeroInventario,
        numeroSerie,
        tipoActivo,
        marca,
        modelo,
        numeroActivoInstitucional,
        area,
        ubicacion,
        usuarioResponsable,
        fechaAdquisicion: fechaAdquisicion
          ? new Date(fechaAdquisicion)
          : undefined,
        proveedor,
        costo,
        garantia,
        estadoOperativo,
        situacionAdministrativa,
        observaciones,
      },
    });

    respuesta.status(201).json(activo);
  } catch (error) {
    console.error('Error al registrar activo:', error);

    respuesta.status(500).json({
      mensaje: 'No se pudo registrar el activo',
    });
  }
});

aplicacion.listen(puerto, () => {
  console.log(`Backend de SIGAT disponible en http://localhost:${puerto}`);
});