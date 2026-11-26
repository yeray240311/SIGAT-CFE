import { NavLink, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  FileText,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';

const navegacion = [
  { etiqueta: 'Panel principal', ruta: '/', icono: LayoutDashboard },
  { etiqueta: 'Inventario de activos', ruta: '/inventario', icono: Boxes },
  { etiqueta: 'Servicios técnicos', ruta: '/servicios', icono: Wrench },
  { etiqueta: 'Documentos', ruta: '/documentos', icono: FileText },
  { etiqueta: 'Reportes', ruta: '/reportes', icono: BarChart3 },
  { etiqueta: 'Usuarios y roles', ruta: '/usuarios', icono: Users },
  { etiqueta: 'Configuración', ruta: '/configuracion', icono: Settings },
];

function Aplicacion() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col bg-[#003b5c] text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="grid size-10 place-items-center rounded-lg bg-white/10">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="font-bold tracking-wide">SIGAT</p>
            <p className="text-xs text-slate-300">CFE Zona Campeche</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {navegacion.map(({ etiqueta, ruta, icono: Icono }) => (
            <NavLink
              key={ruta}
              to={ruta}
              end={ruta === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive ? 'bg-white/15 font-semibold' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icono size={18} />
              {etiqueta}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-5 text-xs text-slate-300">Oficina de TIC · Primera versión</div>
      </aside>

      <main className="lg:pl-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">SIGAT</p>
            <p className="text-sm text-slate-500">Sistema de Gestión de Activos Tecnológicos</p>
          </div>
          <div className="flex items-center gap-5">
            <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Notificaciones">
              <Bell size={20} />
              <span className="absolute right-1 top-1 size-2 rounded-full bg-red-500" />
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
              <div className="grid size-9 place-items-center rounded-full bg-[#003b5c] text-sm font-bold text-white">CM</div>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">Usuario de demostración</p>
                <p className="text-xs text-slate-500">Responsable de TIC</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-10">
          <Routes>
            <Route path="/" element={<PanelPrincipal />} />
            {navegacion.slice(1).map(({ etiqueta, ruta }) => (
              <Route key={ruta} path={ruta} element={<ModuloPendiente titulo={etiqueta} />} />
            ))}
          </Routes>
        </div>
      </main>
    </div>
  );
}

function PanelPrincipal() {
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
          <button className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Registrar servicio</button>
          <button className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e]">+ Registrar activo</button>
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

function ModuloPendiente({ titulo }: { titulo: string }) {
  return <section><p className="mb-2 text-sm font-medium text-sky-700">Módulo</p><h1 className="text-3xl font-bold">{titulo}</h1><div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">Módulo preparado para la siguiente tarea de desarrollo.</div></section>;
}

export default Aplicacion;
