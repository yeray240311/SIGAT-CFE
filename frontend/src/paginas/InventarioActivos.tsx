import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { obtenerActivos } from '../modulos/inventario/datos';
import { FILTROS_VACIOS, type Activo, type EstadoCarga, type FiltrosInventario as Filtros } from '../modulos/inventario/tipos';
import FiltrosInventario from '../componentes/FiltrosInventario';
import TablaActivos from '../componentes/TablaActivos';
import { Cargando, ErrorAlCargar, RegistroExitoso, SinRegistros } from '../componentes/EstadosVisuales';

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function InventarioActivos() {
  const location = useLocation();
  const registrado = (location.state as { registrado?: string } | null)?.registrado;

  const [activos, setActivos] = useState<Activo[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);

  const cargar = useCallback(() => {
    setEstado('cargando');
    obtenerActivos()
      .then((datos) => { setActivos(datos); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, []);

  useEffect(cargar, [cargar]);

  const filtrados = useMemo(() => {
    const q = normalizar(filtros.busqueda.trim());
    return activos.filter((a) => {
      if (filtros.tipo && a.tipo !== filtros.tipo) return false;
      if (filtros.estadoOperativo && a.estadoOperativo !== filtros.estadoOperativo) return false;
      if (filtros.situacionAdministrativa && a.situacionAdministrativa !== filtros.situacionAdministrativa) return false;
      if (filtros.ubicacion && a.ubicacion !== filtros.ubicacion) return false;
      if (!q) return true;
      return normalizar([a.numeroInventario, a.marca, a.modelo, a.numeroSerie, a.responsable].join(' ')).includes(q);
    });
  }, [activos, filtros]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700">Inventario</p>
          <h1 className="text-3xl font-bold tracking-tight">Inventario de activos</h1>
          <p className="mt-2 text-slate-500">Consulta, filtra y da seguimiento a los activos tecnológicos.</p>
        </div>
        <Link to="/inventario/nuevo" className="inline-flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]">
          <Plus size={16} /> Registrar activo
        </Link>
      </div>

      {registrado && <RegistroExitoso mensaje={`El activo ${registrado} se registró correctamente.`} />}

      {estado === 'cargando' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><Cargando texto="Cargando inventario…" /></div>}

      {estado === 'error' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><ErrorAlCargar mensaje={error} onReintentar={cargar} /></div>}

      {estado === 'listo' && activos.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <SinRegistros titulo="Aún no hay activos registrados" descripcion="Registra el primer activo para comenzar el inventario." accion={<Link to="/inventario/nuevo" className="rounded-lg bg-[#003b5c] px-4 py-2 text-sm font-semibold text-white">Registrar activo</Link>} />
        </div>
      )}

      {estado === 'listo' && activos.length > 0 && (
        <>
          <FiltrosInventario filtros={filtros} onChange={setFiltros} />
          {filtrados.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <SinRegistros titulo="Sin resultados" descripcion="Ningún activo coincide con la búsqueda o los filtros aplicados." accion={<button onClick={() => setFiltros(FILTROS_VACIOS)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Limpiar filtros</button>} />
            </div>
          ) : (
            <TablaActivos activos={filtrados} />
          )}
        </>
      )}
    </section>
  );
}
