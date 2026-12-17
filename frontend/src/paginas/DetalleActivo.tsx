import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { obtenerActivo, obtenerMovimientos, obtenerServicios } from '../modulos/inventario/serviciosInventario';
import type { Activo, EstadoCarga, MovimientoActivo, ServicioActivo } from '../modulos/inventario/tipos';
import { EstadoOperativoBadge, SituacionBadge } from '../modulos/inventario/componentes/EstadoActivo';
import { Cargando, ErrorAlCargar, SinRegistros } from '../componentes/EstadosVisuales';

const formatoFecha: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'long', year: 'numeric' };
/** soloDia: la fecha se guarda a medianoche UTC; se toma el día tal cual para evitar el desfase de zona horaria. */
const fecha = (iso: string | null, soloDia = false) => {
  if (!iso) return '—';
  const f = soloDia ? new Date(`${iso.slice(0, 10)}T12:00:00`) : new Date(iso);
  return f.toLocaleDateString('es-MX', formatoFecha);
};
const moneda = (n: number | null) => (n === null ? '—' : n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }));

function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold">{titulo}</h2>
      <div className="mt-4">{children}</div>
    </article>
  );
}

function Datos({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      {items.map(([etiqueta, valor]) => (
        <div key={etiqueta}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etiqueta}</dt>
          <dd className="mt-1 text-sm text-slate-900">{valor || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function DetalleActivo() {
  const { id } = useParams();
  const idActivo = Number(id);
  const [activo, setActivo] = useState<Activo | undefined>();
  const [movimientos, setMovimientos] = useState<MovimientoActivo[]>([]);
  const [servicios, setServicios] = useState<ServicioActivo[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');

  useEffect(() => {
    setEstado('cargando');
    Promise.all([obtenerActivo(idActivo), obtenerMovimientos(idActivo), obtenerServicios(idActivo)])
      .then(([a, m, s]) => { setActivo(a); setMovimientos(m); setServicios(s); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, [idActivo]);

  return (
    <section className="space-y-6">
      <Link to="/inventario" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"><ArrowLeft size={16} /> Volver al inventario</Link>

      {estado === 'cargando' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><Cargando texto="Cargando activo…" /></div>}
      {estado === 'error' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><ErrorAlCargar mensaje={error} /></div>}
      {estado === 'listo' && !activo && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><SinRegistros titulo="Activo no encontrado" descripcion={`No existe un activo con el identificador ${id}.`} /></div>}

      {estado === 'listo' && activo && (
        <>
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-sky-700">Detalle del activo</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">{activo.numeroInventario}</h1>
              <p className="mt-1 text-slate-500">{activo.tipoActivo} · {activo.marca} {activo.modelo}</p>
            </div>
            <div className="flex gap-2"><EstadoOperativoBadge valor={activo.estadoOperativo} /><SituacionBadge valor={activo.situacionAdministrativa} /></div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Tarjeta titulo="Información general">
              <Datos items={[['Número de inventario', activo.numeroInventario], ['Número de serie', <span className="font-mono">{activo.numeroSerie}</span>], ['Tipo de activo', activo.tipoActivo], ['Marca', activo.marca], ['Modelo', activo.modelo], ['Activo institucional', activo.numeroActivoInstitucional ?? 'No asignado']]} />
            </Tarjeta>
            <Tarjeta titulo="Datos administrativos">
              <Datos items={[['Fecha de adquisición', fecha(activo.fechaAdquisicion, true)], ['Proveedor', activo.proveedor], ['Costo', moneda(activo.costo)], ['Garantía', activo.garantia], ['Fecha de registro', fecha(activo.fechaCreacion)], ['Última actualización', fecha(activo.fechaActualizacion)]]} />
            </Tarjeta>
            <Tarjeta titulo="Responsable">
              <Datos items={[['Usuario responsable', activo.usuarioResponsable ?? 'Sin asignar'], ['Área', activo.area]]} />
            </Tarjeta>
            <Tarjeta titulo="Ubicación y estado">
              <Datos items={[['Ubicación', activo.ubicacion], ['Estado operativo', <EstadoOperativoBadge valor={activo.estadoOperativo} />], ['Situación administrativa', <SituacionBadge valor={activo.situacionAdministrativa} />]]} />
            </Tarjeta>
          </div>

          <Tarjeta titulo="Observaciones">
            <p className="text-sm text-slate-700">{activo.observaciones || 'Sin observaciones.'}</p>
          </Tarjeta>

          <div className="grid gap-6 xl:grid-cols-2">
            <Tarjeta titulo="Historial de movimientos">
              <ol className="space-y-5 border-l-2 border-slate-200 pl-5">
                {movimientos.map((m) => (
                  <li key={m.id} className="relative">
                    <span className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-sky-700 ring-4 ring-white" />
                    <p className="text-sm font-semibold">{m.tipo} <span className="font-normal text-slate-500">· {fecha(m.fecha)}</span></p>
                    <p className="text-sm text-slate-600">{m.descripcion}</p>
                    <p className="text-xs text-slate-400">{m.responsable}</p>
                  </li>
                ))}
              </ol>
            </Tarjeta>
            <Tarjeta titulo="Historial de servicios">
              <div className="divide-y divide-slate-100">
                {servicios.map((s) => (
                  <div key={s.id} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                    <div>
                      <p className="text-sm font-semibold">{s.tipo}</p>
                      <p className="text-sm text-slate-600">{s.descripcion}</p>
                      <p className="text-xs text-slate-400">{s.folio} · {fecha(s.fecha)}</p>
                    </div>
                    <span className="w-fit shrink-0 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">{s.estado}</span>
                  </div>
                ))}
              </div>
            </Tarjeta>
          </div>
        </>
      )}
    </section>
  );
}
