import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ErrorValidacion } from '../../../componentes/EstadosVisuales';
import { obtenerActivos } from '../../inventario/serviciosInventario';
import { activosDemostracion } from '../../inventario/datosDemostracion';
import type { Activo } from '../../inventario/tipos';
import { serviciosDemostracion } from '../datosDemostracion';
import {
  ESTADOS_SERVICIO,
  PRIORIDADES_SERVICIO,
  TIPOS_SERVICIO,
  type EstadoServicio,
  type NuevoServicioTecnico,
  type PrioridadServicio,
  type TipoServicio,
} from '../tipos';

interface Valores {
  activoId: string;
  tipoServicio: TipoServicio | '';
  fechaSolicitud: string;
  tecnicoResponsable: string;
  prioridad: PrioridadServicio;
  estado: EstadoServicio;
  descripcion: string;
}

type Errores = Partial<Record<keyof Valores, string>>;

/** Fecha local AAAA-MM-DD (sin pasar por toISOString para evitar desfases de zona horaria). */
function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const claseControl = (error?: string) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${error ? 'border-red-400 focus:ring-red-400/30' : 'border-slate-300 focus:border-sky-700 focus:ring-sky-700/20'}`;

function Campo({ etiqueta, error, children, ancho }: { etiqueta: string; error?: string; children: ReactNode; ancho?: boolean }) {
  return (
    <label className={`block ${ancho ? 'md:col-span-2' : ''}`}>
      <span className="mb-1 block text-sm font-semibold text-slate-700">{etiqueta}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const tecnicosConocidos = [...new Set(serviciosDemostracion.map((s) => s.tecnicoResponsable))];

interface Props {
  guardando: boolean;
  onGuardar: (datos: NuevoServicioTecnico) => void;
  onCancelar: () => void;
}

export default function FormularioServicio({ guardando, onGuardar, onCancelar }: Props) {
  const [v, setV] = useState<Valores>({
    activoId: '', tipoServicio: '', fechaSolicitud: hoy(), tecnicoResponsable: '', prioridad: 'Media', estado: 'Pendiente', descripcion: '',
  });
  const [errores, setErrores] = useState<Errores>({});
  const [activos, setActivos] = useState<Activo[]>([]);
  const [cargandoActivos, setCargandoActivos] = useState(true);

  // Los activos vienen del inventario; si la API no responde se usan los de demostración.
  useEffect(() => {
    let activo = true;
    obtenerActivos()
      .catch(() => activosDemostracion)
      .then((lista) => { if (activo) { setActivos(lista); setCargandoActivos(false); } });
    return () => { activo = false; };
  }, []);

  const campo = (clave: keyof Valores) => ({
    value: v[clave],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [clave]: e.target.value }));
      setErrores((x) => ({ ...x, [clave]: undefined }));
    },
    className: claseControl(errores[clave]),
  });

  function validar(): Errores {
    const e: Errores = {};
    if (!v.activoId) e.activoId = 'Selecciona el activo relacionado.';
    if (!v.tipoServicio) e.tipoServicio = 'Selecciona el tipo de servicio.';
    if (!v.fechaSolicitud) e.fechaSolicitud = 'La fecha de solicitud es obligatoria.';
    if (!v.tecnicoResponsable.trim()) e.tecnicoResponsable = 'El técnico responsable es obligatorio.';
    if (v.descripcion.trim().length < 10) e.descripcion = 'Describe el problema o trabajo (mínimo 10 caracteres).';
    return e;
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const encontrados = validar();
    setErrores(encontrados);
    if (Object.values(encontrados).some(Boolean)) return;

    const activo = activos.find((a) => String(a.id) === v.activoId)!;
    onGuardar({
      activoNumeroInventario: activo.numeroInventario,
      activoDescripcion: `${activo.tipoActivo} ${activo.marca} ${activo.modelo}`,
      tipoServicio: v.tipoServicio as TipoServicio,
      fechaSolicitud: v.fechaSolicitud,
      tecnicoResponsable: v.tecnicoResponsable.trim(),
      prioridad: v.prioridad,
      estado: v.estado,
      descripcion: v.descripcion.trim(),
    });
  }

  const cantidad = Object.values(errores).filter(Boolean).length;

  return (
    <form onSubmit={enviar} noValidate className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {cantidad > 0 && <ErrorValidacion mensaje={`Hay ${cantidad} campo(s) con errores. Revisa el formulario.`} />}

      <fieldset className="space-y-4">
        <legend className="mb-1 text-sm font-bold uppercase tracking-wide text-sky-800">Datos del servicio</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Campo etiqueta="Activo relacionado *" error={errores.activoId} ancho>
            <select {...campo('activoId')} disabled={cargandoActivos}>
              <option value="">{cargandoActivos ? 'Cargando activos…' : 'Selecciona un activo'}</option>
              {activos.map((a) => (
                <option key={a.id} value={a.id}>{a.numeroInventario} · {a.tipoActivo} {a.marca} {a.modelo}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Tipo de servicio *" error={errores.tipoServicio}>
            <select {...campo('tipoServicio')}>
              <option value="">Selecciona un tipo</option>
              {TIPOS_SERVICIO.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Fecha de solicitud *" error={errores.fechaSolicitud}>
            <input type="date" {...campo('fechaSolicitud')} />
          </Campo>
          <Campo etiqueta="Técnico responsable *" error={errores.tecnicoResponsable}>
            <input list="tecnicos-conocidos" {...campo('tecnicoResponsable')} placeholder="Nombre del técnico" />
            <datalist id="tecnicos-conocidos">{tecnicosConocidos.map((t) => <option key={t} value={t} />)}</datalist>
          </Campo>
          <Campo etiqueta="Prioridad">
            <select {...campo('prioridad')}>{PRIORIDADES_SERVICIO.map((p) => <option key={p}>{p}</option>)}</select>
          </Campo>
          <Campo etiqueta="Estado inicial">
            <select {...campo('estado')}>
              {ESTADOS_SERVICIO.filter((e) => e !== 'Cancelado').map((e) => <option key={e}>{e}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Descripción del servicio *" error={errores.descripcion} ancho>
            <textarea rows={4} {...campo('descripcion')} placeholder="Describe la falla, solicitud o trabajo a realizar" />
          </Campo>
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60">{guardando ? 'Guardando…' : 'Registrar servicio'}</button>
      </div>
    </form>
  );
}
