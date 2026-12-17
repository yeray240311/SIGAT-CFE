import { Search, X } from 'lucide-react';
import { ESTADOS_SERVICIO, FILTROS_SERVICIOS_VACIOS, TIPOS_SERVICIO, type FiltrosServicios as Filtros } from '../tipos';

interface Props {
  filtros: Filtros;
  onChange: (filtros: Filtros) => void;
}

const claseControl =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20';

function Selector({ etiqueta, valor, opciones, onChange }: { etiqueta: string; valor: string; opciones: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{etiqueta}</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)} className={claseControl}>
        <option value="">Todos</option>
        {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export default function FiltrosServicios({ filtros, onChange }: Props) {
  const cambiar = (campo: keyof Filtros) => (valor: string) => onChange({ ...filtros, [campo]: valor });
  const hayFiltros = Object.values(filtros).some(Boolean);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <label className="relative block">
        <span className="sr-only">Buscar servicio</span>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="search"
          value={filtros.busqueda}
          onChange={(e) => cambiar('busqueda')(e.target.value)}
          placeholder="Buscar por folio o por activo…"
          className={`${claseControl} pl-10`}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <Selector etiqueta="Tipo de servicio" valor={filtros.tipoServicio} opciones={TIPOS_SERVICIO} onChange={cambiar('tipoServicio')} />
        <Selector etiqueta="Estado" valor={filtros.estado} opciones={ESTADOS_SERVICIO} onChange={cambiar('estado')} />
        <div className="flex items-end">
          <button type="button" onClick={() => onChange(FILTROS_SERVICIOS_VACIOS)} disabled={!hayFiltros} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
            <X size={16} /> Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
}
