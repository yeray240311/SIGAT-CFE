import { Route, Routes } from 'react-router-dom';
import BarraNavegacion, { navegacion } from './componentes/BarraNavegacion';
import PanelPrincipal from './paginas/PanelPrincipal';
import InventarioActivos from './paginas/InventarioActivos';
import DetalleActivo from './paginas/DetalleActivo';
import RegistrarActivo from './paginas/RegistrarActivo';
import EditarActivo from './paginas/EditarActivo';
import ServiciosTecnicos from './paginas/ServiciosTecnicos';
import RegistrarServicio from './paginas/RegistrarServicio';
import DetalleServicio from './paginas/DetalleServicio';
import Documentos from './paginas/Documentos';
import CargarDocumento from './paginas/CargarDocumento';
import Reportes from './paginas/Reportes';
import Usuarios from './paginas/Usuarios';
import ModuloPendiente from './paginas/ModuloPendiente';

function Aplicacion() {
  return (
    <Routes>
      <Route element={<BarraNavegacion />}>
        <Route path="/" element={<PanelPrincipal />} />

        <Route path="/inventario" element={<InventarioActivos />} />
        <Route path="/inventario/nuevo" element={<RegistrarActivo />} />

        <Route
          path="/inventario/:id/editar"
          element={<EditarActivo />}
        />

        <Route
          path="/inventario/:id"
          element={<DetalleActivo />}
        />

        <Route path="/servicios" element={<ServiciosTecnicos />} />
        <Route
          path="/servicios/nuevo"
          element={<RegistrarServicio />}
        />
        <Route
          path="/servicios/:id"
          element={<DetalleServicio />}
        />

        {/* Documentos */}
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/documentos/nuevo" element={<CargarDocumento />} />

        <Route path="/reportes" element={<Reportes />} />
        <Route path="/usuarios" element={<Usuarios />} />

        {navegacion
          .filter(
            ({ ruta }) =>
              ![
                '/',
                '/inventario',
                '/servicios',
                '/documentos',
                '/reportes',
                '/usuarios',
              ].includes(ruta),
          )
          .map(({ etiqueta, ruta }) => (
            <Route
              key={ruta}
              path={ruta}
              element={<ModuloPendiente titulo={etiqueta} />}
            />
          ))}

        <Route
          path="*"
          element={
            <ModuloPendiente titulo="Página no encontrada" />
          }
        />
      </Route>
    </Routes>
  );
}

export default Aplicacion;