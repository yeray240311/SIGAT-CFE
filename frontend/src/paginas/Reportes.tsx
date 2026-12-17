import { useCallback, useEffect, useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { obtenerActivos } from '../modulos/inventario/serviciosInventario';
import { UBICACIONES } from '../modulos/inventario/ubicaciones';
import { TIPOS_ACTIVO_SUGERIDOS, type Activo, type EstadoCarga } from '../modulos/inventario/tipos';
import { obtenerServiciosTecnicos } from '../modulos/servicios/serviciosTecnicos';
import type { ServicioTecnico } from '../modulos/servicios/tipos';
import {
  activosConUbicacionOficial, calcularIndicadores, filtrarActivos, filtrarServicios, filtrosIniciales, formatoFecha,
  resumenPorUbicacion, serviciosPorMes, type FiltrosReporte as Filtros,
} from '../modulos/reportes/calculos';
import { descargarExcel } from '../modulos/reportes/exportar';
import FiltrosReporte from '../modulos/reportes/componentes/FiltrosReporte';
import TarjetasIndicadores from '../modulos/reportes/componentes/TarjetasIndicadores';
import GraficaServiciosMes from '../modulos/reportes/componentes/GraficaServiciosMes';
import ResumenUbicacion from '../modulos/reportes/componentes/ResumenUbicacion';
import TablaDetalleUbicacion from '../modulos/reportes/componentes/TablaDetalleUbicacion';
import { Cargando, ErrorAlCargar } from '../componentes/EstadosVisuales';

const botonSecundario = 'inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';

export default function Reportes() {
  const [activos, setActivos] = useState<Activo[]>([]);
  const [servicios, setServicios] = useState<ServicioTecnico[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciales);

  const cargar = useCallback(() => {
    setEstado('cargando');
    Promise.all([obtenerActivos(), obtenerServiciosTecnicos()])
      .then(([a, s]) => { setActivos(a); setServicios(s); setEstado('listo'); })
      .catch((e: Error) => { setError(e.message); setEstado('error'); });
  }, []);

  useEffect(cargar, [cargar]);

  // Catálogo de tipos más cualquier tipo que ya exista en los datos.
  const tiposActivo = useMemo(
    () => [...new Set([...TIPOS_ACTIVO_SUGERIDOS, ...activos.map((a) => a.tipoActivo)])].sort((a, b) => a.localeCompare(b, 'es')),
    [activos],
  );
  const excluidos = activos.length - activosConUbicacionOficial(activos).length;

  const periodoValido = Boolean(filtros.fechaInicio && filtros.fechaFin && filtros.fechaInicio <= filtros.fechaFin);

  const reporte = useMemo(() => {
    const activosEnReporte = filtrarActivos(activos, filtros);
    const serviciosEnReporte = periodoValido ? filtrarServicios(servicios, activosEnReporte, filtros) : [];
    return {
      indicadores: calcularIndicadores(activosEnReporte, serviciosEnReporte),
      meses: periodoValido ? serviciosPorMes(serviciosEnReporte, filtros) : [],
      ubicaciones: resumenPorUbicacion(activosEnReporte, serviciosEnReporte),
    };
  }, [activos, servicios, filtros, periodoValido]);

  const anios = [...new Set(reporte.meses.map((m) => m.clave.slice(0, 4)))];
  const tituloGrafica = `Servicios técnicos por mes${anios.length ? ` (${anios.length === 1 ? anios[0] : `${anios[0]}–${anios[anios.length - 1]}`})` : ''}`;
  const listo = estado === 'listo';

  return (
    <section className="space-y-6 print:space-y-4 print:[print-color-adjust:exact]">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-sky-700 print:hidden">Reportes</p>
          <h1 className="text-3xl font-bold tracking-tight">Reportes operativos y de inventario</h1>
          <p className="mt-2 text-slate-500">Genera informes consolidados por periodo, ubicación, estado operativo, situación administrativa y servicios técnicos.</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" disabled={!listo} onClick={() => window.print()} title="Se abrirá el cuadro de impresión: elige «Guardar como PDF»" className={botonSecundario}><FileText size={16} /> Exportar a PDF</button>
          <button type="button" disabled={!listo || !periodoValido} onClick={() => descargarExcel({ filtros, ...reporte })} className={botonSecundario}><FileSpreadsheet size={16} /> Exportar a Excel</button>
          <button type="button" disabled={!listo} onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-[#003b5c] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-50"><Printer size={16} /> Imprimir</button>
        </div>
      </div>

      {/* Solo se ve al imprimir: deja constancia de los criterios usados */}
      <div className="hidden rounded-lg border border-slate-300 p-3 text-xs text-slate-700 print:block">
        <p><strong>Periodo:</strong> {formatoFecha(filtros.fechaInicio)} al {formatoFecha(filtros.fechaFin)} · <strong>Tipo:</strong> {filtros.tipoActivo || 'Todos'} · <strong>Estado operativo:</strong> {filtros.estadoOperativo || 'Todos'} · <strong>Situación:</strong> {filtros.situacionAdministrativa || 'Todas'} · <strong>Ubicación:</strong> {filtros.ubicacion || 'Todas'}</p>
        <p className="mt-1">Generado el {new Date().toLocaleDateString('es-MX')} · SIGAT, CFE Zona Campeche</p>
      </div>

      {estado === 'cargando' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><Cargando texto="Generando reporte…" /></div>}
      {estado === 'error' && <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><ErrorAlCargar mensaje={error} onReintentar={cargar} /></div>}

      {listo && (
        <>
          <FiltrosReporte filtros={filtros} tiposActivo={tiposActivo} ubicaciones={[...UBICACIONES]} onChange={setFiltros} />

          {!periodoValido ? (
            <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Indica un periodo válido: la fecha de inicio no puede ser posterior a la fecha fin.
            </div>
          ) : (
            <>
              <TarjetasIndicadores indicadores={reporte.indicadores} />
              <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <GraficaServiciosMes meses={reporte.meses} titulo={tituloGrafica} />
                <ResumenUbicacion filas={reporte.ubicaciones} />
              </div>
              <TablaDetalleUbicacion filas={reporte.ubicaciones} />
              <p className="text-xs text-slate-500">
                {excluidos > 0 && `${excluidos} activo(s) con una ubicación fuera del catálogo no se incluyen en este reporte. `}
                El periodo se aplica a la fecha de solicitud de los servicios técnicos; los demás filtros se aplican a los activos.
                Cumplimiento preventivo = mantenimientos preventivos finalizados entre los registrados en el periodo (sin cancelados).
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
