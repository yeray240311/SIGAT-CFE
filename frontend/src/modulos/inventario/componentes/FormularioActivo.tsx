import { useState, type FormEvent, type ReactNode } from 'react';
import { ErrorValidacion } from '../../../componentes/EstadosVisuales';
import { ESTADOS_OPERATIVOS, SITUACIONES_ADMINISTRATIVAS, TIPOS_ACTIVO_SUGERIDOS, type EstadoOperativo, type NuevoActivo, type SituacionAdministrativa } from '../tipos';
import { buscarDuplicados } from '../serviciosInventario';

interface Valores {
  numeroInventario: string;
  numeroSerie: string;
  tipoActivo: string;
  marca: string;
  modelo: string;
  numeroActivoInstitucional: string;
  area: string;
  ubicacion: string;
  usuarioResponsable: string;
  fechaAdquisicion: string;
  proveedor: string;
  costo: string;
  garantia: string;
  estadoOperativo: EstadoOperativo;
  situacionAdministrativa: SituacionAdministrativa;
  observaciones: string;
}

type Errores = Partial<Record<keyof Valores, string>>;

const inicial: Valores = {
  numeroInventario: '', numeroSerie: '', tipoActivo: TIPOS_ACTIVO_SUGERIDOS[0], marca: '', modelo: '',
  numeroActivoInstitucional: '', area: '', ubicacion: '', usuarioResponsable: '', fechaAdquisicion: '',
  proveedor: '', costo: '', garantia: '', estadoOperativo: 'Disponible', situacionAdministrativa: 'Activo', observaciones: '',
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

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 text-sm font-bold uppercase tracking-wide text-sky-800">{titulo}</legend>
      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

interface Props {
  guardando: boolean;
  onGuardar: (datos: NuevoActivo) => void;
  onCancelar: () => void;
}

export default function FormularioActivo({ guardando, onGuardar, onCancelar }: Props) {
  const [v, setV] = useState<Valores>(inicial);
  const [errores, setErrores] = useState<Errores>({});

  const texto = (campo: keyof Valores) => ({
    value: v[campo],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [campo]: e.target.value }));
      setErrores((x) => ({ ...x, [campo]: undefined }));
    },
    className: claseControl(errores[campo]),
  });

  async function validar(): Promise<Errores> {
    const e: Errores = {};
    if (!v.numeroInventario.trim()) e.numeroInventario = 'El número de inventario es obligatorio.';
    if (!v.numeroSerie.trim()) e.numeroSerie = 'El número de serie es obligatorio.';
    if (v.numeroInventario.trim() && v.numeroSerie.trim()) {
      const duplicados = await buscarDuplicados(v.numeroInventario, v.numeroSerie);
      if (duplicados.numeroInventario) e.numeroInventario = 'Ya existe un activo con este número de inventario.';
      if (duplicados.numeroSerie) e.numeroSerie = 'Ya existe un activo con este número de serie.';
    }
    if (!v.tipoActivo.trim()) e.tipoActivo = 'Selecciona el tipo de activo.';
    if (!v.marca.trim()) e.marca = 'La marca es obligatoria.';
    if (!v.modelo.trim()) e.modelo = 'El modelo es obligatorio.';
    if (!v.area.trim()) e.area = 'El área es obligatoria.';
    if (!v.ubicacion.trim()) e.ubicacion = 'La ubicación es obligatoria.';
    if (v.estadoOperativo === 'Asignado' && !v.usuarioResponsable.trim()) e.usuarioResponsable = 'Indica el responsable cuando el activo está asignado.';
    if (v.costo.trim() && (Number.isNaN(Number(v.costo)) || Number(v.costo) < 0)) e.costo = 'Escribe un costo válido (número mayor o igual a 0).';
    if (v.fechaAdquisicion && v.fechaAdquisicion > new Date().toISOString().slice(0, 10)) e.fechaAdquisicion = 'La fecha de adquisición no puede ser futura.';
    return e;
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const encontrados = await validar();
    setErrores(encontrados);
    if (Object.values(encontrados).some(Boolean)) return;

    onGuardar({
      numeroInventario: v.numeroInventario.trim().toUpperCase(),
      numeroSerie: v.numeroSerie.trim(),
      tipoActivo: v.tipoActivo.trim(),
      marca: v.marca.trim(),
      modelo: v.modelo.trim(),
      numeroActivoInstitucional: v.numeroActivoInstitucional.trim() || null,
      area: v.area.trim(),
      ubicacion: v.ubicacion.trim(),
      usuarioResponsable: v.usuarioResponsable.trim() || null,
      fechaAdquisicion: v.fechaAdquisicion || null,
      proveedor: v.proveedor.trim() || null,
      costo: v.costo.trim() ? Number(v.costo) : null,
      garantia: v.garantia.trim() || null,
      estadoOperativo: v.estadoOperativo,
      situacionAdministrativa: v.situacionAdministrativa,
      observaciones: v.observaciones.trim() || null,
    });
  }

  const cantidad = Object.values(errores).filter(Boolean).length;

  return (
    <form onSubmit={enviar} noValidate className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {cantidad > 0 && <ErrorValidacion mensaje={`Hay ${cantidad} campo(s) con errores. Revisa el formulario.`} />}

      <Seccion titulo="Identificación">
        <Campo etiqueta="Número de inventario *" error={errores.numeroInventario}><input {...texto('numeroInventario')} placeholder="DEMO-INV-0009" /></Campo>
        <Campo etiqueta="Número de serie *" error={errores.numeroSerie}><input {...texto('numeroSerie')} /></Campo>
        <Campo etiqueta="Tipo de activo *" error={errores.tipoActivo}>
          <select {...texto('tipoActivo')}>{TIPOS_ACTIVO_SUGERIDOS.map((t) => <option key={t}>{t}</option>)}</select>
        </Campo>
        <Campo etiqueta="Número de activo institucional" error={errores.numeroActivoInstitucional}><input {...texto('numeroActivoInstitucional')} placeholder="Opcional" /></Campo>
        <Campo etiqueta="Marca *" error={errores.marca}><input {...texto('marca')} /></Campo>
        <Campo etiqueta="Modelo *" error={errores.modelo}><input {...texto('modelo')} /></Campo>
      </Seccion>

      <Seccion titulo="Responsable y ubicación">
        <Campo etiqueta="Área *" error={errores.area}><input {...texto('area')} placeholder="Oficina de TIC" /></Campo>
        <Campo etiqueta="Ubicación *" error={errores.ubicacion}><input {...texto('ubicacion')} placeholder="Edificio principal" /></Campo>
        <Campo etiqueta="Usuario responsable" error={errores.usuarioResponsable}><input {...texto('usuarioResponsable')} /></Campo>
      </Seccion>

      <Seccion titulo="Datos administrativos">
        <Campo etiqueta="Fecha de adquisición" error={errores.fechaAdquisicion}><input type="date" {...texto('fechaAdquisicion')} /></Campo>
        <Campo etiqueta="Proveedor" error={errores.proveedor}><input {...texto('proveedor')} /></Campo>
        <Campo etiqueta="Costo (MXN)" error={errores.costo}><input inputMode="decimal" {...texto('costo')} placeholder="0.00" /></Campo>
        <Campo etiqueta="Garantía" error={errores.garantia}><input {...texto('garantia')} placeholder="36 meses" /></Campo>
        <Campo etiqueta="Estado operativo"><select {...texto('estadoOperativo')}>{ESTADOS_OPERATIVOS.map((s) => <option key={s}>{s}</option>)}</select></Campo>
        <Campo etiqueta="Situación administrativa"><select {...texto('situacionAdministrativa')}>{SITUACIONES_ADMINISTRATIVAS.map((s) => <option key={s}>{s}</option>)}</select></Campo>
        <Campo etiqueta="Observaciones" ancho><textarea rows={3} {...texto('observaciones')} /></Campo>
      </Seccion>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60">{guardando ? 'Guardando…' : 'Registrar activo'}</button>
      </div>
    </form>
  );
}
