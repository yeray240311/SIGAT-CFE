import cors from 'cors';
import express from 'express';

const app = express();
const puerto = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_solicitud, respuesta) => {
  respuesta.json({ estado: 'ok', servicio: 'sigat-backend' });
});

app.listen(puerto, () => {
  console.log(`Backend de SIGAT disponible en http://localhost:${puerto}`);
});
