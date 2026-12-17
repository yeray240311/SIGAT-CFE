import type { ReactNode } from 'react';
import { ESTADOS_OPERATIVOS, SITUACIONES_ADMINISTRATIVAS } from '../../inventario/tipos';
import type { FiltrosReporte as Filtros } from '../calculos';

interface Props {
  filtros: Filtros;
  tiposActivo: string[];
  ubicaciones: string[];
  onChange: (filtros: Filtros) => void;
}

const claseControl =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20';

function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{etiqueta}</span>
      {children}
    </label>
  );
}

export default function FiltrosReporte({ filtros, tiposActivo, ubicaciones, onChange }: Props) {
  const cambiar = (campo: keyof Filtros) => (e: { target: { value: string } }) => onChange({ ...filtros, [campo]: e.target.value });
  const opciones = (lista: string[]) => lista.map((o) => <option key={o}>{o}</option>);

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3 print:hidden">
      <Campo etiqueta="Fecha inicio"><input type="date" value={filtros.fechaInicio} max={filtros.fechaFin || undefined} onChange={cambiar('fechaInicio')} className={claseControl} /></Campo>
      <Campo etiqueta="Fecha fin"><input type="date" value={filtros.fechaFin} min={filtros.fechaInicio || undefined} onChange={cambiar('fechaFin')} className={claseControl} /></Campo>
      <Campo etiqueta="Tipo de activo">
        <select value={filtros.tipoActivo} onChange={cambiar('tipoActivo')} className={claseControl}><option value="">Todos</option>{opciones(tiposActivo)}</select>
      </Campo>
      <Campo etiqueta="Estado operativo">
        <select value={filtros.estadoOperativo} onChange={cambiar('estadoOperativo')} className={claseControl}><option value="">Todos</option>{opciones(ESTADOS_OPERATIVOS)}</select>
      </Campo>
      <Campo etiqueta="Situación administrativa">
        <select value={filtros.situacionAdministrativa} onChange={cambiar('situacionAdministrativa')} className={claseControl}><option value="">Todas</option>{opciones(SITUACIONES_ADMINISTRATIVAS)}</select>
      </Campo>
      <Campo etiqueta="Ubicación">
        <select value={filtros.ubicacion} onChange={cambiar('ubicacion')} className={claseControl}><option value="">Todas</option>{opciones(ubicaciones)}</select>
      </Campo>
    </div>
  );
}
