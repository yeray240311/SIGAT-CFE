import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface ColumnaTabla<T> {
  encabezado: string;
  render: (fila: T) => ReactNode;
}

interface Props<T> {
  columnas: ColumnaTabla<T>[];
  filas: T[];
  clave: (fila: T) => string | number;
  porPagina?: number;
  nombreElementos?: string;
}

/** Tabla genérica con paginación visual. */
export default function Tabla<T>({ columnas, filas, clave, porPagina = 10, nombreElementos = 'registros' }: Props<T>) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(filas.length / porPagina));

  useEffect(() => {
    if (pagina > totalPaginas) setPagina(1);
  }, [pagina, totalPaginas]);

  const inicio = (pagina - 1) * porPagina;
  const visibles = filas.slice(inicio, inicio + porPagina);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>{columnas.map((c) => <th key={c.encabezado} scope="col" className="px-4 py-3 font-semibold">{c.encabezado}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibles.map((fila) => (
              <tr key={clave(fila)} className="hover:bg-slate-50">
                {columnas.map((c) => <td key={c.encabezado} className="px-4 py-3">{c.render(fila)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500 sm:flex-row">
        <p>Mostrando {filas.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + porPagina, filas.length)} de {filas.length} {nombreElementos}</p>
        <div className="flex items-center gap-2">
          <button onClick={() => setPagina((p) => p - 1)} disabled={pagina === 1} aria-label="Página anterior" className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={16} /></button>
          <span className="px-2 font-medium text-slate-700">Página {pagina} de {totalPaginas}</span>
          <button onClick={() => setPagina((p) => p + 1)} disabled={pagina === totalPaginas} aria-label="Página siguiente" className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
