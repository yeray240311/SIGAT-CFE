import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronRight, FileText, Image as IconoImagen, Printer } from 'lucide-react';
import { marcarComoFinalizado, obtenerServicioTecnico } from '../modulos/servicios/serviciosTecnicos';
import type { DetalleServicioTecnico } from '../modulos/servicios/tipos';
import type { EstadoCarga } from '../modulos/inventario/tipos';
import { EstadoServicioBadge, PrioridadBadge } from '../modulos/servicios/componentes/EstadoServicio';
import { Cargando, ErrorAlCargar, ErrorValidacion, SinRegistros } from '../componentes/EstadosVisuales';

/** AAAA-MM-DD[THH:mm] -> DD/MM/AAAA[ HH:mm], sin pasar por Date para evitar desfases de zona horaria. */
function formatoFecha(valor: string | null) {
  if (!valor) return 'Pendiente';
  const [dia, hora] = valor.split('T');
  const texto = dia.split('-').reverse().join('/');
  return hora ? `${texto} ${hora}` : texto;
}

/** Muestra en negritas lo que esté entre ** **. */
function ConNegritas({ texto }: { texto: string }) {
  return (
    <>
      {texto.split('**').map((parte, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-800">{parte}</strong> : <Fragment key={i}>{parte}</Fragment>))}
    </>
  );
}

function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="border-b border-slate-200 pb-2 text-lg font-bold">{titulo}</h2>
      <div className="mt-4">{children}</div>
    </article>
  );
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

export default function DetalleServicio() {
  const idServicio = Number(useParams().id);
  const [servicio, setServicio] = useState<DetalleServicioTecnico | undefined>();
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [finalizando, setFinalizando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');

  useEffect(() => {
    setEstado('cargando');
    obtenerServicioTecnico(idServicio)
      .then((s) => { setServicio(s); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, [idServicio]);

  async function finalizar() {
    setFinalizando(true);
    setErrorAccion('');
    try {
      setServicio(await marcarComoFinalizado(idServicio));
    } catch (e) {
      setErrorAccion(e instanceof Error ? e.message : 'No se pudo actualizar el servicio.');
    } finally {
      setFinalizando(false);
    }
  }

  const caja = 'rounded-xl border border-slate-200 bg-white shadow-sm';
  const puedeFinalizar = servicio && servicio.estado !== 'Finalizado' && servicio.estado !== 'Cancelado';

  return (
    <section className="space-y-6">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-sm text-slate-500 print:hidden">
        <span className="font-semibold text-slate-700">SIGAT</span>
        <ChevronRight size={14} />
        <Link to="/servicios" className="font-semibold text-slate-700 hover:underline">Servicios técnicos</Link>
        <ChevronRight size={14} />
        <span>{servicio?.folio ?? '…'}</span>
      </nav>

      {estado === 'cargando' && <div className={caja}><Cargando texto="Cargando servicio…" /></div>}
      {estado === 'error' && <div className={caja}><ErrorAlCargar mensaje={error} /></div>}
      {estado === 'listo' && !servicio && <div className={caja}><SinRegistros titulo="Servicio no encontrado" descripcion="No existe un servicio con ese identificador." accion={<Link to="/servicios" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Volver a servicios técnicos</Link>} /></div>}

      {estado === 'listo' && servicio && (
        <>
          <div className={`${caja} flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center`}>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-mono text-2xl font-bold tracking-tight">{servicio.folio}</h1>
                <EstadoServicioBadge valor={servicio.estado} />
                <PrioridadBadge valor={servicio.prioridad} conPrefijo />
              </div>
              <p className="mt-2 text-sm text-slate-500">{servicio.tipoServicio} · Responsable: {servicio.tecnicoResponsable}</p>
            </div>
            <div className="flex flex-wrap gap-3 print:hidden">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Printer size={16} /> Generar formato de servicio
              </button>
              {puedeFinalizar && (
                <button type="button" onClick={finalizar} disabled={finalizando} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
                  <CheckCircle2 size={16} /> {finalizando ? 'Guardando…' : 'Marcar como finalizado'}
                </button>
              )}
            </div>
          </div>

          {errorAccion && <ErrorValidacion mensaje={errorAccion} />}

          <div className="grid gap-6 xl:grid-cols-5">
            <div className="space-y-6 xl:col-span-2">
              <Tarjeta titulo="Información del activo">
                <p className="text-sm font-semibold text-slate-900">{servicio.activoDescripcion}</p>
                <p className="mt-3 font-mono text-xs text-slate-700">{servicio.activoNumeroInventario}</p>
                {(servicio.resguardante || servicio.sede) && (
                  <p className="mt-3 text-xs text-slate-500">
                    {servicio.resguardante && <>Resguardante: {servicio.resguardante}</>}
                    {servicio.resguardante && servicio.sede && ' · '}
                    {servicio.sede}
                  </p>
                )}
              </Tarjeta>

              <Tarjeta titulo="Fechas importantes">
                <dl className="grid grid-cols-2 gap-5">
                  <Dato etiqueta="Solicitud">{formatoFecha(servicio.fechaSolicitud)}</Dato>
                  <Dato etiqueta="Programada">{formatoFecha(servicio.fechaProgramada)}</Dato>
                  <Dato etiqueta="Finalización">{formatoFecha(servicio.fechaFinalizacion)}</Dato>
                  <Dato etiqueta="Técnico asignado">{servicio.tecnicoResponsable}</Dato>
                </dl>
              </Tarjeta>

              <Tarjeta titulo="Historial de cambios">
                <ul className="space-y-3 text-xs text-slate-600">
                  {servicio.historial.map((h, i) => (
                    <li key={i}>{formatoFecha(h.fecha)} — <ConNegritas texto={h.descripcion} /></li>
                  ))}
                </ul>
              </Tarjeta>
            </div>

            <div className="space-y-6 xl:col-span-3">
              <Tarjeta titulo="Descripción y diagnóstico técnico">
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Motivo del servicio</p>
                    <p className="mt-0.5 text-slate-800">{servicio.motivo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Diagnóstico</p>
                    <p className="mt-0.5 text-slate-800">{servicio.diagnostico || 'Pendiente de diagnóstico.'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Actividades realizadas</p>
                    {servicio.actividadesRealizadas.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-800">
                        {servicio.actividadesRealizadas.map((a) => <li key={a}>{a}</li>)}
                      </ul>
                    ) : (
                      <p className="mt-0.5 text-slate-800">Aún no hay actividades registradas.</p>
                    )}
                  </div>
                </div>
              </Tarjeta>

              <Tarjeta titulo="Documentos adjuntos">
                {servicio.documentos.length === 0 ? (
                  <p className="text-sm text-slate-500">Este servicio no tiene documentos adjuntos.</p>
                ) : (
                  <ul className="space-y-2">
                    {servicio.documentos.map((d) => (
                      <li key={d.nombre} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          {d.nombre.match(/\.(jpe?g|png)$/i) ? <IconoImagen size={18} className="text-slate-500" /> : <FileText size={18} className="text-slate-500" />}
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{d.nombre}</p>
                            <p className="text-xs text-slate-500">{d.tipo} · {formatoFecha(d.fecha)}</p>
                          </div>
                        </div>
                        <Link to="/documentos" className="text-xs font-medium text-slate-600 hover:underline print:hidden">Ver en documentos</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Tarjeta>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
