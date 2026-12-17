import { dineroCompleto, type FilaUbicacion } from '../calculos';

const num = 'px-4 py-3 text-right font-mono';

export default function TablaDetalleUbicacion({ filas }: { filas: FilaUbicacion[] }) {
  const total = filas.reduce(
    (t, f) => ({ activos: t.activos + f.activos, disponibles: t.disponibles + f.disponibles, asignados: t.asignados + f.asignados, enMantenimiento: t.enMantenimiento + f.enMantenimiento, servicios: t.servicios + f.servicios, valor: t.valor + f.valor }),
    { activos: 0, disponibles: 0, asignados: 0, enMantenimiento: 0, servicios: 0, valor: 0 },
  );
  const encabezados = ['Ubicación', 'Activos', 'Disponibles', 'Asignados', 'En mantenimiento / reparación', 'Servicios (periodo)', 'Valor estimado'];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="px-6 pt-5 text-base font-bold text-slate-900">Detalle por ubicación</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>{encabezados.map((e, i) => <th key={e} scope="col" className={`px-4 py-3 font-semibold ${i > 0 ? 'text-right' : ''}`}>{e}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filas.map((f) => (
              <tr key={f.ubicacion} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{f.ubicacion}</td>
                <td className={num}>{f.activos}</td>
                <td className={num}>{f.disponibles}</td>
                <td className={num}>{f.asignados}</td>
                <td className={num}>{f.enMantenimiento}</td>
                <td className={num}>{f.servicios}</td>
                <td className={num}>{dineroCompleto(f.valor)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900">
            <tr>
              <td className="px-4 py-3">Total</td>
              <td className={num}>{total.activos}</td>
              <td className={num}>{total.disponibles}</td>
              <td className={num}>{total.asignados}</td>
              <td className={num}>{total.enMantenimiento}</td>
              <td className={num}>{total.servicios}</td>
              <td className={num}>{dineroCompleto(total.valor)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
