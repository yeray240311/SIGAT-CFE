import { Link } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';
import Tabla, { type ColumnaTabla } from '../../../componentes/Tabla';
import type { ServicioTecnico } from '../tipos';
import { EstadoServicioBadge, PrioridadBadge } from './EstadoServicio';

export type AccionServicio = 'Ver detalle' | 'Editar' | 'Cambiar estado';

interface Props {
  servicios: ServicioTecnico[];
  onAccion: (accion: AccionServicio, servicio: ServicioTecnico) => void;
}

const acciones: AccionServicio[] = ['Ver detalle', 'Editar', 'Cambiar estado'];

/** AAAA-MM-DD -> DD/MM/AAAA, sin pasar por Date para evitar desfases de zona horaria. */
const formatoFecha = (iso: string) => iso.split('-').reverse().join('/');

export default function TablaServicios({ servicios, onAccion }: Props) {
  const columnas: ColumnaTabla<ServicioTecnico>[] = [
    { encabezado: 'Folio', render: (s) => <Link to={`/servicios/${s.id}`} className="font-semibold text-[#003b5c] hover:underline">{s.folio}</Link> },
    {
      encabezado: 'Activo relacionado',
      render: (s) => (
        <div>
          <p className="font-medium text-slate-800">{s.activoDescripcion}</p>
          <p className="text-xs text-slate-500">{s.activoNumeroInventario}</p>
        </div>
      ),
    },
    { encabezado: 'Tipo de servicio', render: (s) => s.tipoServicio },
    { encabezado: 'Fecha de solicitud', render: (s) => formatoFecha(s.fechaSolicitud) },
    { encabezado: 'Técnico responsable', render: (s) => s.tecnicoResponsable },
    { encabezado: 'Prioridad', render: (s) => <PrioridadBadge valor={s.prioridad} /> },
    { encabezado: 'Estado', render: (s) => <EstadoServicioBadge valor={s.estado} /> },
    {
      encabezado: 'Acciones',
      render: (s) => (
        <details className="relative">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100" aria-label="Acciones">
            Acciones <MoreVertical size={14} />
          </summary>
          <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {acciones.map((accion) => (
              <button
                key={accion}
                type="button"
                onClick={(e) => { onAccion(accion, s); e.currentTarget.closest('details')?.removeAttribute('open'); }}
                className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                {accion}
              </button>
            ))}
          </div>
        </details>
      ),
    },
  ];

  return <Tabla columnas={columnas} filas={servicios} clave={(s) => s.id} porPagina={8} nombreElementos="servicios" />;
}
