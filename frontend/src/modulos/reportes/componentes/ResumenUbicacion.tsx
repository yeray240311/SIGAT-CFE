import type { FilaUbicacion } from '../calculos';

export default function ResumenUbicacion({ filas }: { filas: FilaUbicacion[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-bold text-slate-900">Resumen por ubicación</h2>
      <ul className="mt-5 space-y-3">
        {filas.map((f) => (
          <li key={f.ubicacion} className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-slate-800">{f.ubicacion}</span>
            <span className="whitespace-nowrap font-mono text-slate-700">{f.activos.toLocaleString('es-MX')} activos</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
