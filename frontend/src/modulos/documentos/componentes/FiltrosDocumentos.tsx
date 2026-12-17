import { FILTROS_DOCUMENTOS_VACIOS, TIPOS_DOCUMENTO, type FiltrosDocumentos as Filtros } from '../tipos';

interface Props {
  filtros: Filtros;
  onChange: (filtros: Filtros) => void;
}

const claseControl =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20';

export default function FiltrosDocumentos({ filtros, onChange }: Props) {
  const cambiar = (campo: keyof Filtros) => (valor: string) => onChange({ ...filtros, [campo]: valor });
  const hayFiltros = Object.values(filtros).some(Boolean);

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Tipo de documento</span>
        <select value={filtros.tipo} onChange={(e) => cambiar('tipo')(e.target.value)} className={claseControl}>
          <option value="">Todos</option>
          {TIPOS_DOCUMENTO.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Activo relacionado</span>
        <input type="search" value={filtros.activo} onChange={(e) => cambiar('activo')(e.target.value)} placeholder="Ej. DEMO-INV-00101" className={claseControl} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Fecha de carga</span>
        <input type="date" value={filtros.fecha} onChange={(e) => cambiar('fecha')(e.target.value)} className={claseControl} />
      </label>
      <div className="flex items-end">
        <button
          type="button"
          onClick={() => onChange(FILTROS_DOCUMENTOS_VACIOS)}
          disabled={!hayFiltros}
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}
