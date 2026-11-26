import { Search, X } from 'lucide-react';
import {
  ESTADOS_OPERATIVOS,
  FILTROS_VACIOS,
  SITUACIONES_ADMINISTRATIVAS,
  TIPOS_ACTIVO,
  UBICACIONES,
  type FiltrosInventario as Filtros,
} from '../modulos/inventario/tipos';

interface Props {
  filtros: Filtros;
  onChange: (filtros: Filtros) => void;
}

const claseSelect =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20';

function Selector({ etiqueta, valor, opciones, onChange }: { etiqueta: string; valor: string; opciones: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{etiqueta}</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)} className={claseSelect}>
        <option value="">Todos</option>
        {opciones.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export default function FiltrosInventario({ filtros, onChange }: Props) {
  const cambiar = (campo: keyof Filtros) => (valor: string) => onChange({ ...filtros, [campo]: valor });
  const hayFiltros = Object.values(filtros).some(Boolean);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <label className="relative block">
        <span className="sr-only">Buscar activo</span>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="search"
          value={filtros.busqueda}
          onChange={(e) => cambiar('busqueda')(e.target.value)}
          placeholder="Buscar por número de inventario, marca, modelo, serie o responsable…"
          className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Selector etiqueta="Tipo" valor={filtros.tipo} opciones={TIPOS_ACTIVO} onChange={cambiar('tipo')} />
        <Selector etiqueta="Estado operativo" valor={filtros.estadoOperativo} opciones={ESTADOS_OPERATIVOS} onChange={cambiar('estadoOperativo')} />
        <Selector etiqueta="Situación administrativa" valor={filtros.situacionAdministrativa} opciones={SITUACIONES_ADMINISTRATIVAS} onChange={cambiar('situacionAdministrativa')} />
        <Selector etiqueta="Ubicación" valor={filtros.ubicacion} opciones={UBICACIONES} onChange={cambiar('ubicacion')} />
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => onChange(FILTROS_VACIOS)}
            disabled={!hayFiltros}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={16} /> Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
}
