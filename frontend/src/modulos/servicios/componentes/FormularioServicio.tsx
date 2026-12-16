import { useState, type FormEvent, type ReactNode } from 'react';
import { ErrorValidacion } from '../../../componentes/EstadosVisuales';
import type { Activo } from '../../inventario/tipos';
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
  tipoServicio: TipoServicio;
  prioridad: PrioridadServicio;
  fechaSolicitud: string;
  tecnicoResponsable: string;
  estado: EstadoServicio;
  descripcion: string;
}

type Errores = Partial<Record<keyof Valores, string>>;

const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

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

interface Props {
  activos: Activo[];
  guardando: boolean;
  onGuardar: (datos: NuevoServicioTecnico) => void;
  onCancelar: () => void;
}

export default function FormularioServicio({ activos, guardando, onGuardar, onCancelar }: Props) {
  const [v, setV] = useState<Valores>({
    activoId: '',
    tipoServicio: TIPOS_SERVICIO[0],
    prioridad: 'Media',
    fechaSolicitud: hoy(),
    tecnicoResponsable: '',
    estado: 'Pendiente',
    descripcion: '',
  });
  const [errores, setErrores] = useState<Errores>({});

  const campo = (nombre: keyof Valores) => ({
    value: v[nombre],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [nombre]: e.target.value }));
      setErrores((x) => ({ ...x, [nombre]: undefined }));
    },
    className: claseControl(errores[nombre]),
  });

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const e: Errores = {};
    if (!v.activoId) e.activoId = 'Selecciona el activo relacionado.';
    if (!v.fechaSolicitud) e.fechaSolicitud = 'La fecha de solicitud es obligatoria.';
    else if (v.fechaSolicitud > hoy()) e.fechaSolicitud = 'La fecha de solicitud no puede ser futura.';
    if (!v.tecnicoResponsable.trim()) e.tecnicoResponsable = 'Indica el técnico responsable.';
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const activo = activos.find((a) => String(a.id) === v.activoId)!;
    onGuardar({
      activoNumeroInventario: activo.numeroInventario,
      activoDescripcion: `${activo.tipoActivo} ${activo.marca} ${activo.modelo}`,
      tipoServicio: v.tipoServicio,
      fechaSolicitud: v.fechaSolicitud,
      tecnicoResponsable: v.tecnicoResponsable.trim(),
      prioridad: v.prioridad,
      estado: v.estado,
      descripcion: v.descripcion.trim() || undefined,
    });
  }

  const cantidad = Object.keys(errores).length;

  return (
    <form onSubmit={enviar} noValidate className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {cantidad > 0 && <ErrorValidacion mensaje={`Hay ${cantidad} campo(s) con errores. Revisa el formulario.`} />}

      <div className="grid gap-5 md:grid-cols-2">
        <Campo etiqueta="Activo relacionado *" error={errores.activoId} ancho>
          <select {...campo('activoId')}>
            <option value="">Selecciona un activo…</option>
            {activos.map((a) => (
              <option key={a.id} value={a.id}>{a.numeroInventario} · {a.tipoActivo} {a.marca} {a.modelo}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Tipo de servicio *">
          <select {...campo('tipoServicio')}>{TIPOS_SERVICIO.map((t) => <option key={t}>{t}</option>)}</select>
        </Campo>
        <Campo etiqueta="Prioridad">
          <select {...campo('prioridad')}>{PRIORIDADES_SERVICIO.map((p) => <option key={p}>{p}</option>)}</select>
        </Campo>
        <Campo etiqueta="Fecha de solicitud *" error={errores.fechaSolicitud}>
          <input type="date" max={hoy()} {...campo('fechaSolicitud')} />
        </Campo>
        <Campo etiqueta="Técnico responsable *" error={errores.tecnicoResponsable}>
          <input {...campo('tecnicoResponsable')} placeholder="Nombre del técnico" />
        </Campo>
        <Campo etiqueta="Estado">
          <select {...campo('estado')}>{ESTADOS_SERVICIO.map((s) => <option key={s}>{s}</option>)}</select>
        </Campo>
        <Campo etiqueta="Descripción del problema o trabajo" ancho>
          <textarea rows={3} {...campo('descripcion')} />
        </Campo>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60">{guardando ? 'Guardando…' : 'Registrar servicio'}</button>
      </div>
    </form>
  );
}
