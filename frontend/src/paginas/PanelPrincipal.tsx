import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';

export default function PanelPrincipal() {
  const metricas = [
    ['Activos registrados', '1,248', 'Inventario demo'],
    ['Activos asignados', '964', '77.2% del inventario'],
    ['Activos disponibles', '182', 'Listos para asignación'],
    ['En mantenimiento', '46', 'Requieren seguimiento'],
    ['Servicios pendientes', '28', '6 de prioridad alta'],
  ];

  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700">Panel principal</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Activos tecnológicos</h1>
          <p className="mt-2 text-slate-500">Resumen operativo del inventario de la Oficina de TIC.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/servicios" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Registrar servicio</Link>
          <Link to="/inventario/nuevo" className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]">+ Registrar activo</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {metricas.map(([etiqueta, valor, ayuda]) => (
          <article key={etiqueta} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{etiqueta}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{valor}</p>
            <p className="mt-2 text-xs text-slate-500">{ayuda}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Activos por tipo</h2>
          <p className="mt-1 text-sm text-slate-500">Distribución actual del inventario tecnológico</p>
          <div className="mt-6 space-y-5">
            {[
              ['Computadoras de escritorio', 412, 'w-[86%]'],
              ['Equipos portátiles', 318, 'w-[68%]'],
              ['Impresoras y multifuncionales', 196, 'w-[42%]'],
              ['Switches y equipos de red', 148, 'w-[32%]'],
              ['UPS y respaldo eléctrico', 114, 'w-[25%]'],
            ].map(([etiqueta, cantidad, ancho]) => (
              <div key={String(etiqueta)}>
                <div className="mb-2 flex justify-between text-sm"><span>{etiqueta}</span><span className="font-semibold">{cantidad}</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full bg-sky-800 ${ancho}`} /></div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between"><div><h2 className="text-lg font-bold">Servicios recientes</h2><p className="mt-1 text-sm text-slate-500">Últimas órdenes registradas</p></div><Wrench className="text-sky-700" size={22} /></div>
          <div className="mt-5 divide-y divide-slate-100">
            {[['SRV-DEMO-0001', 'Laptop Dell Latitude 5440', 'Mantenimiento preventivo', 'En proceso'], ['SRV-DEMO-0002', 'Impresora HP LaserJet', 'Reparación', 'Pendiente'], ['SRV-DEMO-0003', 'Switch Cisco Catalyst', 'Revisión técnica', 'Finalizado']].map(([folio, activo, tipo, estado]) => (
              <div key={folio} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold text-slate-800">{activo}</p><p className="text-xs text-slate-500">{folio} · {tipo}</p></div><span className="w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">{estado}</span></div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
