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