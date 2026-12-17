import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ErrorValidacion } from '../../../componentes/EstadosVisuales';
import { obtenerActivos } from '../../inventario/serviciosInventario';
import { activosDemostracion } from '../../inventario/datosDemostracion';
import type { Activo } from '../../inventario/tipos';
import { obtenerServiciosTecnicos } from '../../servicios/serviciosTecnicos';
import type { ServicioTecnico } from '../../servicios/tipos';
import { EXTENSIONES_PERMITIDAS, TAMANO_MAXIMO_MB, TIPOS_DOCUMENTO, type NuevoDocumento, type TipoDocumento } from '../tipos';

interface Valores {
  archivo: File | null;
  tipo: TipoDocumento | '';
  activo: string;
  servicio: string;
}

type Errores = Partial<Record<keyof Valores, string>>;

const claseControl = (error?: string) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${error ? 'border-red-400 focus:ring-red-400/30' : 'border-slate-300 focus:border-sky-700 focus:ring-sky-700/20'}`;

function Campo({ etiqueta, error, ayuda, children, ancho }: { etiqueta: string; error?: string; ayuda?: string; children: ReactNode; ancho?: boolean }) {
  return (
    <label className={`block ${ancho ? 'md:col-span-2' : ''}`}>
      <span className="mb-1 block text-sm font-semibold text-slate-700">{etiqueta}</span>
      {children}
      {ayuda && !error && <span className="mt-1 block text-xs text-slate-500">{ayuda}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

interface Props {
  guardando: boolean;
  onGuardar: (datos: NuevoDocumento) => void;
  onCancelar: () => void;
}

export default function FormularioDocumento({ guardando, onGuardar, onCancelar }: Props) {
  const [v, setV] = useState<Valores>({ archivo: null, tipo: '', activo: '', servicio: '' });
  const [errores, setErrores] = useState<Errores>({});
  const [activos, setActivos] = useState<Activo[]>([]);
  const [servicios, setServicios] = useState<ServicioTecnico[]>([]);
  const [cargando, setCargando] = useState(true);

  // Activos del inventario (con respaldo de demostración) y servicios disponibles para relacionar.
  useEffect(() => {
    let vigente = true;
    Promise.all([
      obtenerActivos().catch(() => activosDemostracion),
      obtenerServiciosTecnicos().catch(() => [] as ServicioTecnico[]),
    ]).then(([a, s]) => {
      if (!vigente) return;
      setActivos(a);
      setServicios(s);
      setCargando(false);
    });
    return () => { vigente = false; };
  }, []);

  const serviciosDelActivo = useMemo(() => servicios.filter((s) => s.activoNumeroInventario === v.activo), [servicios, v.activo]);
  const otrosServicios = useMemo(() => servicios.filter((s) => s.activoNumeroInventario !== v.activo), [servicios, v.activo]);

  /** Al elegir un servicio, si pertenece a un activo de la lista y aún no hay activo, lo selecciona. */
  function elegirServicio(folio: string) {
    const servicio = servicios.find((s) => s.folio === folio);
    const activo = servicio && activos.find((a) => a.numeroInventario === servicio.activoNumeroInventario);
    setV((x) => ({ ...x, servicio: folio, activo: x.activo || (activo ? activo.numeroInventario : x.activo) }));
    if (activo) limpiar('activo');
  }

  const opcion = (s: ServicioTecnico) => <option key={s.id} value={s.folio}>{s.folio} · {s.tipoServicio} · {s.activoNumeroInventario}</option>;

  const limpiar = (campo: keyof Valores) => setErrores((x) => ({ ...x, [campo]: undefined }));

  function validarArchivo(archivo: File | null): string | undefined {
    if (!archivo) return 'Selecciona el archivo a cargar.';
    const extension = archivo.name.split('.').pop()?.toLowerCase() ?? '';
    if (!EXTENSIONES_PERMITIDAS.includes(extension)) return `Formato no permitido. Usa: ${EXTENSIONES_PERMITIDAS.join(', ')}.`;
    if (archivo.size > TAMANO_MAXIMO_MB * 1024 * 1024) return `El archivo supera el tamaño máximo de ${TAMANO_MAXIMO_MB} MB.`;
    if (archivo.size === 0) return 'El archivo está vacío.';
    return undefined;
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const e: Errores = {};
    const errorArchivo = validarArchivo(v.archivo);
    if (errorArchivo) e.archivo = errorArchivo;
    if (!v.tipo) e.tipo = 'Selecciona el tipo de documento.';
    if (!v.activo) e.activo = 'Selecciona el activo relacionado.';
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;

    onGuardar({
      archivo: v.archivo as File,
      tipo: v.tipo as TipoDocumento,
      activoNumeroInventario: v.activo,
      servicioFolio: v.servicio || null,
    });
  }

  const cantidad = Object.values(errores).filter(Boolean).length;

  return (
    <form onSubmit={enviar} noValidate className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {cantidad > 0 && <ErrorValidacion mensaje={`Hay ${cantidad} campo(s) con errores. Revisa el formulario.`} />}

      <fieldset className="space-y-4">
        <legend className="mb-1 text-sm font-bold uppercase tracking-wide text-sky-800">Datos del documento</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Campo etiqueta="Archivo *" error={errores.archivo} ancho ayuda={`Formatos: ${EXTENSIONES_PERMITIDAS.join(', ')}. Máximo ${TAMANO_MAXIMO_MB} MB.`}>
            <input
              type="file"
              accept={EXTENSIONES_PERMITIDAS.map((x) => `.${x}`).join(',')}
              onChange={(e) => { setV((x) => ({ ...x, archivo: e.target.files?.[0] ?? null })); limpiar('archivo'); }}
              className={`${claseControl(errores.archivo)} file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700`}
            />
          </Campo>
          <Campo etiqueta="Tipo de documento *" error={errores.tipo}>
            <select value={v.tipo} onChange={(e) => { setV((x) => ({ ...x, tipo: e.target.value as TipoDocumento | '' })); limpiar('tipo'); }} className={claseControl(errores.tipo)}>
              <option value="">Selecciona un tipo</option>
              {TIPOS_DOCUMENTO.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Activo relacionado *" error={errores.activo}>
            <select value={v.activo} disabled={cargando} onChange={(e) => { setV((x) => ({ ...x, activo: e.target.value, servicio: '' })); limpiar('activo'); }} className={claseControl(errores.activo)}>
              <option value="">{cargando ? 'Cargando activos…' : 'Selecciona un activo'}</option>
              {activos.map((a) => <option key={a.id} value={a.numeroInventario}>{a.numeroInventario} · {a.tipoActivo} {a.marca} {a.modelo}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Servicio relacionado" ayuda={v.activo && serviciosDelActivo.length === 0 ? 'Este activo no tiene servicios registrados; puedes elegir otro de la lista.' : 'Opcional.'}>
            <select value={v.servicio} disabled={cargando} onChange={(e) => elegirServicio(e.target.value)} className={claseControl()}>
              <option value="">{cargando ? 'Cargando servicios…' : 'Sin servicio'}</option>
              {serviciosDelActivo.length > 0 && <optgroup label="Servicios de este activo">{serviciosDelActivo.map(opcion)}</optgroup>}
              {otrosServicios.length > 0 && (
                v.activo ? <optgroup label="Otros servicios">{otrosServicios.map(opcion)}</optgroup> : otrosServicios.map(opcion)
              )}
            </select>
          </Campo>
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60">{guardando ? 'Cargando…' : 'Cargar documento'}</button>
      </div>
    </form>
  );
}
