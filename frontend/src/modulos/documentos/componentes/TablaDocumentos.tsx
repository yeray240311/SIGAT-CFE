import { Download, Eye, Trash2 } from 'lucide-react';
import Tabla, { type ColumnaTabla } from '../../../componentes/Tabla';
import type { Documento } from '../tipos';

export type AccionDocumento = 'ver' | 'descargar' | 'eliminar';

interface Props {
  documentos: Documento[];
  onAccion: (accion: AccionDocumento, documento: Documento) => void;
}

/** AAAA-MM-DD -> DD/MM/AAAA, sin pasar por Date para evitar desfases de zona horaria. */
function formatearFecha(fecha: string): string {
  const fechaCorta = fecha.slice(0, 10);
  const [año, mes, dia] = fechaCorta.split('-');

  return `${dia}/${mes}/${año}`;
}
const botonIcono = 'rounded-lg p-2 text-slate-500 hover:bg-slate-100';

export default function TablaDocumentos({ documentos, onAccion }: Props) {
  const columnas: ColumnaTabla<Documento>[] = [
    { encabezado: 'Nombre del documento', render: (d) => <span className="break-all font-semibold text-slate-800">{d.nombre}</span> },
    { encabezado: 'Tipo', render: (d) => d.tipo },
    { encabezado: 'Activo relacionado', render: (d) => <span className="font-mono text-xs text-slate-700">{d.activoNumeroInventario}</span> },
    { encabezado: 'Servicio', render: (d) => (d.servicioFolio ? <span className="font-mono text-xs text-slate-700">{d.servicioFolio}</span> : <span className="text-slate-400">—</span>) },
    { encabezado: 'Fecha de carga', render: (d) => <span className="whitespace-nowrap text-slate-600">{formatearFecha(d.fechaCarga)}</span> },
    { encabezado: 'Usuario', render: (d) => d.usuario },
    {
      encabezado: 'Acciones',
      render: (d) => (
        <div className="flex gap-0.5">
          <button type="button" onClick={() => onAccion('ver', d)} title="Ver" aria-label={`Ver ${d.nombre}`} className={`${botonIcono} hover:text-sky-700`}><Eye size={18} /></button>
          <button type="button" onClick={() => {const enlace = document.createElement('a'); enlace.href =`http://localhost:3000/api/documentos/${d.id}/descargar`;enlace.download = d.nombre;document.body.appendChild(enlace);enlace.click();document.body.removeChild(enlace);}} title="Descargar" aria-label={`Descargar ${d.nombre}`} className={`${botonIcono} hover:text-sky-700`}> <Download size={18} /></button>         
          <button type="button" onClick={() => onAccion('eliminar', d)} title="Eliminar" aria-label={`Eliminar ${d.nombre}`} className={`${botonIcono} hover:text-red-600`}><Trash2 size={18} /></button>
        </div>
      ),
    },
  ];

  return <Tabla columnas={columnas} filas={documentos} clave={(d) => d.id} porPagina={8} nombreElementos="documentos" />;
}
