import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Bell, Boxes, FileText, LayoutDashboard, Settings, ShieldCheck, Users, Wrench } from 'lucide-react';

export const navegacion = [
  { etiqueta: 'Panel principal', ruta: '/', icono: LayoutDashboard },
  { etiqueta: 'Inventario de activos', ruta: '/inventario', icono: Boxes },
  { etiqueta: 'Servicios técnicos', ruta: '/servicios', icono: Wrench },
  { etiqueta: 'Documentos', ruta: '/documentos', icono: FileText },
  { etiqueta: 'Reportes', ruta: '/reportes', icono: BarChart3 },
  { etiqueta: 'Usuarios y roles', ruta: '/usuarios', icono: Users },
  { etiqueta: 'Configuración', ruta: '/configuracion', icono: Settings },
];

export default function BarraNavegacion() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col bg-[#003b5c] text-white lg:flex print:hidden">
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

      <main className="lg:pl-64 print:pl-0">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 lg:px-10 print:hidden">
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
          <Outlet />
        </div>
      </main>
    </div>
  );
}
