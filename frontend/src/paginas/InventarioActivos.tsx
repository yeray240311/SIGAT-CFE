import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { obtenerActivos } from '../modulos/inventario/serviciosInventario';
import { FILTROS_VACIOS, type Activo, type EstadoCarga, type FiltrosInventario as Filtros } from '../modulos/inventario/tipos';
import FiltrosInventario from '../modulos/inventario/componentes/FiltrosInventario';
import TablaActivos, { type AccionActivo } from '../modulos/inventario/componentes/TablaActivos';
import TarjetaEstado from '../componentes/TarjetaEstado';
import { Cargando, ErrorAlCargar, RegistroExitoso, SinRegistros } from '../componentes/EstadosVisuales';

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const unicos = (valores: string[]) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, 'es'));

export default function InventarioActivos() {
  const registrado = (useLocation().state as { registrado?: string } | null)?.registrado;

  const [activos, setActivos] = useState<Activo[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(() => {
    setEstado('cargando');
    obtenerActivos()
      .then((datos) => { setActivos(datos); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, []);

  useEffect(cargar, [cargar]);

  const tiposActivo = useMemo(() => unicos(activos.map((a) => a.tipoActivo)), [activos]);
  const ubicaciones = useMemo(() => unicos(activos.map((a) => a.ubicacion)), [activos]);

  const filtrados = useMemo(() => {
    const q = normalizar(filtros.texto.trim());
    return activos.filter((a) => {
      if (filtros.tipoActivo && a.tipoActivo !== filtros.tipoActivo) return false;
      if (filtros.estadoOperativo && a.estadoOperativo !== filtros.estadoOperativo) return false;
      if (filtros.situacionAdministrativa && a.situacionAdministrativa !== filtros.situacionAdministrativa) return false;
      if (filtros.ubicacion && a.ubicacion !== filtros.ubicacion) return false;
      if (!q) return true;
      return normalizar([a.numeroInventario, a.numeroSerie, a.numeroActivoInstitucional ?? '', a.tipoActivo, a.marca, a.modelo, a.area, a.ubicacion, a.usuarioResponsable].join(' ')).includes(q);
    });
  }, [activos, filtros]);

  const contar = (f: (a: Activo) => boolean) => activos.filter(f).length;

  function manejarAccion(accion: AccionActivo, activo: Activo) {
    setAviso(`La acción «${accion}» para ${activo.numeroInventario} estará disponible cuando se conecte el backend.`);
  }

  const caja = 'rounded-xl border border-slate-200 bg-white shadow-sm';

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700">Inventario</p>
          <h1 className="text-3xl font-bold tracking-tight">Inventario de activos</h1>
          <p className="mt-2 text-slate-500">Consulta, filtra y da seguimiento a los activos tecnológicos.</p>
        </div>
        <Link to="/inventario/nuevo" className="inline-flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]"><Plus size={16} /> Registrar activo</Link>
      </div>

      {registrado && <RegistroExitoso mensaje={`El activo ${registrado} se registró correctamente.`} />}
      {aviso && <div role="status" className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800">{aviso}</div>}

      {estado === 'cargando' && <div className={caja}><Cargando texto="Cargando inventario…" /></div>}
      {estado === 'error' && <div className={caja}><ErrorAlCargar mensaje={error} onReintentar={cargar} /></div>}
      {estado === 'listo' && activos.length === 0 && (
        <div className={caja}><SinRegistros titulo="Aún no hay activos registrados" descripcion="Registra el primer activo para comenzar el inventario." accion={<Link to="/inventario/nuevo" className="rounded-lg bg-[#003b5c] px-4 py-2 text-sm font-semibold text-white">Registrar activo</Link>} /></div>
      )}

      {estado === 'listo' && activos.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TarjetaEstado etiqueta="Total de activos" valor={activos.length} />
            <TarjetaEstado etiqueta="Disponibles" valor={contar((a) => a.estadoOperativo === 'Disponible')} />
            <TarjetaEstado etiqueta="Asignados" valor={contar((a) => a.estadoOperativo === 'Asignado')} />
            <TarjetaEstado etiqueta="En mantenimiento o reparación" valor={contar((a) => a.estadoOperativo === 'En mantenimiento' || a.estadoOperativo === 'En reparación')} />
          </div>
          <FiltrosInventario filtros={filtros} tiposActivo={tiposActivo} ubicaciones={ubicaciones} onChange={setFiltros} />
          {filtrados.length === 0 ? (
            <div className={caja}><SinRegistros titulo="Sin resultados" descripcion="Ningún activo coincide con la búsqueda o los filtros aplicados." accion={<button onClick={() => setFiltros(FILTROS_VACIOS)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Limpiar filtros</button>} /></div>
          ) : (
            <TablaActivos activos={filtrados} onAccion={manejarAccion} />
          )}
        </>
      )}
    </section>
  );
}
