import type { EstadoServicio, PrioridadServicio } from '../tipos';

const neutro = 'bg-slate-100 text-slate-600 ring-slate-500/20';
const base = 'inline-flex w-fit whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset';

const colorEstado: Record<EstadoServicio, string> = {
  Pendiente: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'En proceso': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Finalizado: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Cancelado: neutro,
};

const colorPrioridad: Record<PrioridadServicio, string> = {
  Alta: 'bg-red-50 text-red-700 ring-red-600/20',
  Media: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Baja: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export function EstadoServicioBadge({ valor }: { valor: EstadoServicio }) {
  return <span className={`${base} ${colorEstado[valor] ?? neutro}`}>{valor}</span>;
}

export function PrioridadBadge({ valor, conPrefijo = false }: { valor: PrioridadServicio; conPrefijo?: boolean }) {
  return <span className={`${base} ${colorPrioridad[valor] ?? neutro}`}>{conPrefijo ? `Prioridad ${valor}` : valor}</span>;
}
