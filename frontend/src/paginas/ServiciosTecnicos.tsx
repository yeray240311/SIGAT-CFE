import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { obtenerServiciosTecnicos } from '../modulos/servicios/serviciosTecnicos';
import { FILTROS_SERVICIOS_VACIOS, type FiltrosServicios as Filtros, type ServicioTecnico } from '../modulos/servicios/tipos';
import type { EstadoCarga } from '../modulos/inventario/tipos';
import FiltrosServicios from '../modulos/servicios/componentes/FiltrosServicios';
import TablaServicios, { type AccionServicio } from '../modulos/servicios/componentes/TablaServicios';
import { Cargando, ErrorAlCargar, RegistroExitoso, SinRegistros } from '../componentes/EstadosVisuales';

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function ServiciosTecnicos() {
  const registrado = (useLocation().state as { registrado?: string } | null)?.registrado;
  const [servicios, setServicios] = useState<ServicioTecnico[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_SERVICIOS_VACIOS);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(() => {
    setEstado('cargando');
    obtenerServiciosTecnicos()
      .then((datos) => { setServicios(datos); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, []);

  useEffect(cargar, [cargar]);

  const filtrados = useMemo(() => {
    const q = normalizar(filtros.busqueda.trim());
    return servicios.filter((s) => {
      if (filtros.tipoServicio && s.tipoServicio !== filtros.tipoServicio) return false;
      if (filtros.estado && s.estado !== filtros.estado) return false;
      if (!q) return true;
      return normalizar([s.folio, s.activoNumeroInventario, s.activoDescripcion].join(' ')).includes(q);
    });
  }, [servicios, filtros]);

  const caja = 'rounded-xl border border-slate-200 bg-white shadow-sm';

  function mostrarAviso(texto: string) {
    setAviso(texto);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700">Servicios</p>
          <h1 className="text-3xl font-bold tracking-tight">Servicios técnicos</h1>
          <p className="mt-2 text-slate-500">Mantenimientos, revisiones y reparaciones de los activos tecnológicos.</p>
        </div>
        <Link
          to="/servicios/nuevo"
          className="inline-flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]"
        >
          <Plus size={16} /> Registrar servicio
        </Link>
      </div>

      {registrado && <RegistroExitoso mensaje={`El servicio ${registrado} se registró correctamente.`} />}
      {aviso && <div role="status" className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800">{aviso}</div>}

      {estado === 'cargando' && <div className={caja}><Cargando texto="Cargando servicios técnicos…" /></div>}
      {estado === 'error' && <div className={caja}><ErrorAlCargar mensaje={error} onReintentar={cargar} /></div>}
      {estado === 'listo' && servicios.length === 0 && (
        <div className={caja}><SinRegistros titulo="Aún no hay servicios registrados" descripcion="Cuando se registre un servicio técnico aparecerá en esta lista." accion={<Link to="/servicios/nuevo" className="rounded-lg bg-[#003b5c] px-4 py-2 text-sm font-semibold text-white">Registrar servicio</Link>} /></div>
      )}

      {estado === 'listo' && servicios.length > 0 && (
        <>
          <FiltrosServicios filtros={filtros} onChange={setFiltros} />
          {filtrados.length === 0 ? (
            <div className={caja}><SinRegistros titulo="Sin resultados" descripcion="Ningún servicio coincide con la búsqueda o los filtros aplicados." accion={<button onClick={() => setFiltros(FILTROS_SERVICIOS_VACIOS)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Limpiar filtros</button>} /></div>
          ) : (
            <TablaServicios servicios={filtrados} onAccion={(accion: AccionServicio, s) => mostrarAviso(`La acción «${accion}» para ${s.folio} todavía no está disponible.`)} />
          )}
        </>
      )}
    </section>
  );
}
