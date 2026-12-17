import type { EstadoOperativo, SituacionAdministrativa } from '../tipos';

const colorOperativo: Record<EstadoOperativo, string> = {
  Disponible: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Asignado: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'En mantenimiento': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'En reparación': 'bg-red-50 text-red-700 ring-red-600/20',
};

const colorAdministrativa: Record<SituacionAdministrativa, string> = {
  Activo: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Baja: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  Extraviado: 'bg-red-50 text-red-700 ring-red-600/20',
};

const neutro = 'bg-slate-100 text-slate-600 ring-slate-500/20';
const base = 'inline-flex w-fit whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset';

export function EstadoOperativoBadge({ valor }: { valor: EstadoOperativo }) {
  return <span className={`${base} ${colorOperativo[valor] ?? neutro}`}>{valor}</span>;
}

export function SituacionBadge({ valor }: { valor: SituacionAdministrativa }) {
  return <span className={`${base} ${colorAdministrativa[valor] ?? neutro}`}>{valor}</span>;
}
