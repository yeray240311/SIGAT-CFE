import { BarChart3, Boxes, FileText, LayoutDashboard, Settings, Users, Wrench } from 'lucide-react';

export const navegacion = [
  { etiqueta: 'Panel principal', ruta: '/', icono: LayoutDashboard },
  { etiqueta: 'Inventario de activos', ruta: '/inventario', icono: Boxes },
  { etiqueta: 'Servicios técnicos', ruta: '/servicios', icono: Wrench },
  { etiqueta: 'Documentos', ruta: '/documentos', icono: FileText },
  { etiqueta: 'Reportes', ruta: '/reportes', icono: BarChart3 },
  { etiqueta: 'Usuarios y roles', ruta: '/usuarios', icono: Users },
  { etiqueta: 'Configuración', ruta: '/configuracion', icono: Settings },
];
