import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import { eliminarDocumento, obtenerDocumentos } from '../modulos/documentos/serviciosDocumentos';
import { FILTROS_DOCUMENTOS_VACIOS, type Documento, type FiltrosDocumentos as Filtros } from '../modulos/documentos/tipos';
import type { EstadoCarga } from '../modulos/inventario/tipos';
import FiltrosDocumentos from '../modulos/documentos/componentes/FiltrosDocumentos';
import TablaDocumentos, { type AccionDocumento } from '../modulos/documentos/componentes/TablaDocumentos';
import { Cargando, ErrorAlCargar, RegistroExitoso, SinRegistros } from '../componentes/EstadosVisuales';

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type VistaDemo = 'registros' | 'cargando' | 'vacio' | 'error';

const vistas: { valor: VistaDemo; etiqueta: string }[] = [
  { valor: 'registros', etiqueta: 'Con registros' },
  { valor: 'cargando', etiqueta: 'Cargando' },
  { valor: 'vacio', etiqueta: 'Sin registros' },
  { valor: 'error', etiqueta: 'Error de carga' },
];

export default function Documentos() {
  const registrado = (useLocation().state as { registrado?: string } | null)?.registrado;

  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [estadoReal, setEstadoReal] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_DOCUMENTOS_VACIOS);
  const [aviso, setAviso] = useState('');
  const [vista, setVista] = useState<VistaDemo>('registros');

  const cargar = useCallback(() => {
    setEstadoReal('cargando');
    obtenerDocumentos()
      .then((datos) => { setDocumentos(datos); setEstadoReal('listo'); })
      .catch((e: Error) => { setError(e.message); setEstadoReal('error'); });
  }, []);

  useEffect(cargar, [cargar]);

  // El selector "Estado de vista" permite previsualizar los estados visuales con datos de demostración.
  const estado: EstadoCarga | 'vacio' =
    vista === 'registros' ? estadoReal : vista === 'cargando' ? 'cargando' : vista === 'error' ? 'error' : 'vacio';
  const mensajeError = vista === 'error' ? 'No se pudieron obtener los documentos (simulación).' : error;
  const lista = estado === 'vacio' ? [] : documentos;

  const filtrados = useMemo(() => {
    const q = normalizar(filtros.activo.trim());
    return lista.filter((d) => {
      if (filtros.tipo && d.tipo !== filtros.tipo) return false;
      if (filtros.fecha && d.fechaCarga !== filtros.fecha) return false;
      if (q && !normalizar(d.activoNumeroInventario).includes(q)) return false;
      return true;
    });
  }, [lista, filtros]);

  async function accion(tipo: AccionDocumento, d: Documento) {
    setAviso('');
    if (tipo === 'ver') {
      if (d.urlLocal) window.open(d.urlLocal, '_blank', 'noopener');
      else setAviso(`La vista previa de «${d.nombre}» no está disponible en la demostración.`);
    } else if (tipo === 'descargar') {
      if (d.urlLocal) {
        const enlace = document.createElement('a');
        enlace.href = d.urlLocal;
        enlace.download = d.nombre;
        enlace.click();
      } else setAviso(`La descarga de «${d.nombre}» no está disponible en la demostración.`);
    } else if (window.confirm(`¿Eliminar el documento «${d.nombre}»? Esta acción no se puede deshacer.`)) {
      try {
        await eliminarDocumento(d.id);
        setDocumentos((actuales) => actuales.filter((x) => x.id !== d.id));
        setAviso(`El documento «${d.nombre}» se eliminó.`);
      } catch (e) {
        setAviso(e instanceof Error ? e.message : 'No se pudo eliminar el documento.');
      }
    }
  }

  const caja = 'rounded-xl border border-slate-200 bg-white shadow-sm';

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700">Documentos</p>
          <h1 className="text-3xl font-bold tracking-tight">Repositorio documental</h1>
          <p className="mt-2 text-slate-500">Consulta actas de entrega, formatos de mantenimiento, diagnósticos, evidencias y documentos de baja.</p>
        </div>
        <Link to="/documentos/nuevo" className="inline-flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]">
          <FilePlus2 size={16} /> Cargar documento
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">Estado de vista (demostración):</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Estado de vista de demostración">
          {vistas.map((o) => (
            <button
              key={o.valor}
              type="button"
              aria-pressed={vista === o.valor}
              onClick={() => setVista(o.valor)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${vista === o.valor ? 'border-[#003b5c] bg-[#003b5c] text-white' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
            >
              {o.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {registrado && <RegistroExitoso mensaje={`El documento «${registrado}» se cargó correctamente.`} />}
      {aviso && <div role="status" className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800">{aviso}</div>}

      {estado === 'cargando' && <div className={caja}><Cargando texto="Cargando documentos…" /></div>}
      {estado === 'error' && <div className={caja}><ErrorAlCargar mensaje={mensajeError} onReintentar={() => { setVista('registros'); cargar(); }} /></div>}
      {estado === 'vacio' || (estado === 'listo' && documentos.length === 0) ? (
        <div className={caja}>
          <SinRegistros titulo="Aún no hay documentos cargados" descripcion="Carga el primer documento para comenzar el repositorio." accion={<Link to="/documentos/nuevo" className="rounded-lg bg-[#003b5c] px-4 py-2 text-sm font-semibold text-white">Cargar documento</Link>} />
        </div>
      ) : null}

      {estado === 'listo' && documentos.length > 0 && (
        <>
          <FiltrosDocumentos filtros={filtros} onChange={setFiltros} />
          {filtrados.length === 0 ? (
            <div className={caja}>
              <SinRegistros titulo="Sin resultados" descripcion="Ningún documento coincide con los filtros aplicados." accion={<button onClick={() => setFiltros(FILTROS_DOCUMENTOS_VACIOS)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Limpiar filtros</button>} />
            </div>
          ) : (
            <TablaDocumentos documentos={filtrados} onAccion={accion} />
          )}
        </>
      )}
    </section>
  );
}
