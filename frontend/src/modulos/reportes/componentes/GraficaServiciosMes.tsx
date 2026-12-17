import type { BarraMes } from '../calculos';

export default function GraficaServiciosMes({ meses, titulo }: { meses: BarraMes[]; titulo: string }) {
  const maximo = Math.max(...meses.map((m) => m.total), 0);
  const resumen = meses.map((m) => `${m.etiqueta}: ${m.total}`).join(', ');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-bold text-slate-900">{titulo}</h2>
      {maximo === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">No hay servicios técnicos en el periodo seleccionado.</p>
      ) : (
        <div role="img" aria-label={`Servicios técnicos por mes. ${resumen}`} className="mt-6 flex h-52 items-end justify-center gap-4 border-b border-slate-200 px-2 sm:gap-6">
          {meses.map((m) => (
            <div key={m.clave} className="flex h-full w-12 flex-col items-center justify-end">
              <span className="mb-1 text-xs font-medium text-slate-700">{m.total}</span>
              <div
                className={`w-full rounded-t-md ${m.total === maximo ? 'bg-[#002a45]' : 'bg-[#0f3d63]'}`}
                style={{ height: `${Math.max((m.total / maximo) * 85, m.total > 0 ? 3 : 0.5)}%` }}
              />
            </div>
          ))}
        </div>
      )}
      {maximo > 0 && (
        <div className="flex justify-center gap-4 px-2 pt-2 text-xs text-slate-500 sm:gap-6" aria-hidden>
          {meses.map((m) => <span key={m.clave} className="w-12 text-center">{m.etiqueta}</span>)}
        </div>
      )}
    </div>
  );
}
