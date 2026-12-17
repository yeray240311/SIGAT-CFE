import { dineroCompacto, dineroCompleto, type Indicadores } from '../calculos';

function Tarjeta({ etiqueta, valor, titulo, color = 'text-slate-900' }: { etiqueta: string; valor: string; titulo?: string; color?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{etiqueta}</p>
      <p title={titulo} className={`mt-1 font-mono text-3xl font-bold tracking-tight ${color}`}>{valor}</p>
    </div>
  );
}

export default function TarjetasIndicadores({ indicadores: i }: { indicadores: Indicadores }) {
  const cumplimiento = i.cumplimientoPreventivo;
  const colorCumplimiento = cumplimiento === null ? 'text-slate-400' : cumplimiento >= 90 ? 'text-emerald-700' : cumplimiento >= 70 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tarjeta etiqueta="Activos en reporte" valor={i.activos.toLocaleString('es-MX')} />
      <Tarjeta etiqueta="Servicios técnicos (periodo)" valor={i.servicios.toLocaleString('es-MX')} />
      <Tarjeta etiqueta="Cumplimiento preventivo" valor={cumplimiento === null ? 'N/D' : `${cumplimiento.toFixed(1)}%`} titulo={cumplimiento === null ? 'No hubo mantenimientos preventivos en el periodo' : 'Preventivos finalizados / preventivos programados (sin cancelados)'} color={colorCumplimiento} />
      <Tarjeta etiqueta="Valor estimado inventario" valor={dineroCompacto(i.valorInventario)} titulo={dineroCompleto(i.valorInventario)} />
    </div>
  );
}
