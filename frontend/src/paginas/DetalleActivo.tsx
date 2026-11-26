import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { obtenerActivo } from '../modulos/inventario/datos';
import type { Activo, EstadoCarga } from '../modulos/inventario/tipos';
import { EstadoOperativoBadge, SituacionBadge } from '../componentes/EstadoActivo';
import { Cargando, ErrorAlCargar, SinRegistros } from '../componentes/EstadosVisuales';

export default function DetalleActivo() {
  const { id = '' } = useParams();
  const [activo, setActivo] = useState<Activo | undefined>();
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');

  useEffect(() => {
    setEstado('cargando');
    obtenerActivo(id)
      .then((a) => { setActivo(a); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, [id]);

  const datos: [string, React.ReactNode][] = activo
    ? [
        ['Número de inventario', activo.numeroInventario],
        ['Tipo', activo.tipo],
        ['Marca', activo.marca],
        ['Modelo', activo.modelo],
        ['Número de serie', <span className="font-mono">{activo.numeroSerie}</span>],
        ['Responsable', activo.responsable],
        ['Ubicación', activo.ubicacion],
        ['Estado operativo', <EstadoOperativoBadge valor={activo.estadoOperativo} />],
        ['Situación administrativa', <SituacionBadge valor={activo.situacionAdministrativa} />],
      ]
    : [];

  return (
    <section className="space-y-6">
      <Link to="/inventario" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
        <ArrowLeft size={16} /> Volver al inventario
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {estado === 'cargando' && <Cargando texto="Cargando activo…" />}
        {estado === 'error' && <ErrorAlCargar mensaje={error} />}
        {estado === 'listo' && !activo && <SinRegistros titulo="Activo no encontrado" descripcion={`No existe un activo con el identificador ${id}.`} />}
        {estado === 'listo' && activo && (
          <div className="p-6">
            <p className="text-sm font-medium text-sky-700">Detalle del activo</p>
            <h1 className="mt-1 text-2xl font-bold">{activo.numeroInventario} · {activo.marca} {activo.modelo}</h1>
            <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {datos.map(([etiqueta, valor]) => (
                <div key={etiqueta}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etiqueta}</dt>
                  <dd className="mt-1 text-sm text-slate-900">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
