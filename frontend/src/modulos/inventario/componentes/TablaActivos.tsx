import { Link } from 'react-router-dom';
import { Eye, MoreVertical } from 'lucide-react';
import Tabla, { type ColumnaTabla } from '../../../componentes/Tabla';
import type { Activo } from '../tipos';
import { EstadoOperativoBadge, SituacionBadge } from './EstadoActivo';

export type AccionActivo = 'Editar' | 'Cambiar estado' | 'Dar de baja';

interface Props {
  activos: Activo[];
  onAccion: (accion: AccionActivo, activo: Activo) => void;
}

const acciones: AccionActivo[] = ['Editar', 'Cambiar estado', 'Dar de baja'];

export default function TablaActivos({ activos, onAccion }: Props) {
  const columnas: ColumnaTabla<Activo>[] = [
    { encabezado: 'Número de inventario', render: (a) => <span className="font-semibold text-[#003b5c]">{a.numeroInventario}</span> },
    { encabezado: 'Tipo de activo', render: (a) => a.tipoActivo },
    { encabezado: 'Marca y modelo', render: (a) => `${a.marca} ${a.modelo}` },
    { encabezado: 'Número de serie', render: (a) => <span className="font-mono text-xs">{a.numeroSerie}</span> },
    { encabezado: 'Responsable', render: (a) => a.usuarioResponsable ?? 'Sin asignar' },
    { encabezado: 'Ubicación', render: (a) => a.ubicacion },
    { encabezado: 'Estado operativo', render: (a) => <EstadoOperativoBadge valor={a.estadoOperativo} /> },
    { encabezado: 'Situación administrativa', render: (a) => <SituacionBadge valor={a.situacionAdministrativa} /> },
    {
      encabezado: 'Acciones',
      render: (a) => (
        <div className="flex items-center gap-2">
          <Link to={`/inventario/${a.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
            <Eye size={14} /> Ver detalle
          </Link>
          <details className="relative">
            <summary className="cursor-pointer list-none rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Más acciones">
              <MoreVertical size={14} />
            </summary>
            <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              {acciones.map((accion) => (
                <button
                  key={accion}
                  type="button"
                  onClick={(e) => { onAccion(accion, a); e.currentTarget.closest('details')?.removeAttribute('open'); }}
                  className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${accion === 'Dar de baja' ? 'text-red-600' : 'text-slate-700'}`}
                >
                  {accion}
                </button>
              ))}
            </div>
          </details>
        </div>
      ),
    },
  ];

  return <Tabla columnas={columnas} filas={activos} clave={(a) => a.id} porPagina={8} nombreElementos="activos" />;
}
