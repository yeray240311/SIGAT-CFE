import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import type { Activo } from '../modulos/inventario/tipos';
import { EstadoOperativoBadge, SituacionBadge } from './EstadoActivo';

const POR_PAGINA = 8;

const columnas = [
  'Número de inventario',
  'Tipo',
  'Marca y modelo',
  'Número de serie',
  'Responsable',
  'Ubicación',
  'Estado operativo',
  'Situación administrativa',
  'Acciones',
];

export default function TablaActivos({ activos }: { activos: Activo[] }) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(activos.length / POR_PAGINA));

  // Si cambian los filtros y la página queda fuera de rango, regresa a la primera.
  useEffect(() => {
    if (pagina > totalPaginas) setPagina(1);
  }, [pagina, totalPaginas]);

  const inicio = (pagina - 1) * POR_PAGINA;
  const visibles = activos.slice(inicio, inicio + POR_PAGINA);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columnas.map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibles.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-[#003b5c]">{a.numeroInventario}</td>
                <td className="px-4 py-3">{a.tipo}</td>
                <td className="px-4 py-3">{a.marca} {a.modelo}</td>
                <td className="px-4 py-3 font-mono text-xs">{a.numeroSerie}</td>
                <td className="px-4 py-3">{a.responsable}</td>
                <td className="px-4 py-3">{a.ubicacion}</td>
                <td className="px-4 py-3"><EstadoOperativoBadge valor={a.estadoOperativo} /></td>
                <td className="px-4 py-3"><SituacionBadge valor={a.situacionAdministrativa} /></td>
                <td className="px-4 py-3">
                  <Link to={`/inventario/${a.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Eye size={14} /> Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500 sm:flex-row">
        <p>
          Mostrando {inicio + 1}–{Math.min(inicio + POR_PAGINA, activos.length)} de {activos.length} activos
        </p>
        <div className="flex items-center gap-2">
          <button onClick={() => setPagina((p) => p - 1)} disabled={pagina === 1} aria-label="Página anterior" className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronLeft size={16} />
          </button>
          <span className="px-2 font-medium text-slate-700">Página {pagina} de {totalPaginas}</span>
          <button onClick={() => setPagina((p) => p + 1)} disabled={pagina === totalPaginas} aria-label="Página siguiente" className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
