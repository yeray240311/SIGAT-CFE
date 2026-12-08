import { Route, Routes } from 'react-router-dom';
import BarraNavegacion, { navegacion } from './componentes/BarraNavegacion';
import PanelPrincipal from './paginas/PanelPrincipal';
import InventarioActivos from './paginas/InventarioActivos';
import DetalleActivo from './paginas/DetalleActivo';
import RegistrarActivo from './paginas/RegistrarActivo';
import ModuloPendiente from './paginas/ModuloPendiente';

function Aplicacion() {
  return (
    <Routes>
      <Route element={<BarraNavegacion />}>
        <Route path="/" element={<PanelPrincipal />} />

        <Route path="/inventario" element={<InventarioActivos />} />
        <Route path="/inventario/nuevo" element={<RegistrarActivo />} />
        <Route path="/inventario/:id" element={<DetalleActivo />} />

        {navegacion
          .filter(({ ruta }) => ruta !== '/' && ruta !== '/inventario')
          .map(({ etiqueta, ruta }) => (
            <Route key={ruta} path={ruta} element={<ModuloPendiente titulo={etiqueta} />} />
          ))}

        <Route path="*" element={<ModuloPendiente titulo="Página no encontrada" />} />
      </Route>
    </Routes>
  );
}

export default Aplicacion;
