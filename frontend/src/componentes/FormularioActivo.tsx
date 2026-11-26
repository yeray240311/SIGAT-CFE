import { useState, type FormEvent } from 'react';
import {
  ESTADOS_OPERATIVOS,
  SITUACIONES_ADMINISTRATIVAS,
  TIPOS_ACTIVO,
  UBICACIONES,
  type NuevoActivo,
} from '../modulos/inventario/tipos';
import { existeNumeroInventario } from '../modulos/inventario/datos';
import { ErrorValidacion } from './EstadosVisuales';

type Errores = Partial<Record<keyof NuevoActivo, string>>;

const vacio: NuevoActivo = {
  numeroInventario: '',
  tipo: TIPOS_ACTIVO[0],
  marca: '',
  modelo: '',
  numeroSerie: '',
  responsable: '',
  ubicacion: UBICACIONES[0],
  estadoOperativo: 'Operativo',
  situacionAdministrativa: 'Disponible',
};

const claseCampo = (error?: string) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${
    error ? 'border-red-400 focus:ring-red-400/30' : 'border-slate-300 focus:border-sky-700 focus:ring-sky-700/20'
  }`;

function Campo({ etiqueta, error, children }: { etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{etiqueta}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

interface Props {
  guardando: boolean;
  onGuardar: (datos: NuevoActivo) => void;
  onCancelar: () => void;
}

export default function FormularioActivo({ guardando, onGuardar, onCancelar }: Props) {
  const [datos, setDatos] = useState<NuevoActivo>(vacio);
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = <K extends keyof NuevoActivo>(campo: K, valor: NuevoActivo[K]) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function validar(): Promise<Errores> {
    const e: Errores = {};
    if (!datos.numeroInventario.trim()) e.numeroInventario = 'El número de inventario es obligatorio.';
    else if (await existeNumeroInventario(datos.numeroInventario)) e.numeroInventario = 'Ya existe un activo con este número de inventario.';
    if (!datos.marca.trim()) e.marca = 'La marca es obligatoria.';
    if (!datos.modelo.trim()) e.modelo = 'El modelo es obligatorio.';
    if (!datos.numeroSerie.trim()) e.numeroSerie = 'El número de serie es obligatorio.';
    if (datos.situacionAdministrativa === 'Asignado' && !datos.responsable.trim()) {
      e.responsable = 'Indica el responsable cuando el activo está asignado.';
    }
    return e;
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const encontrados = await validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    onGuardar({
      ...datos,
      numeroInventario: datos.numeroInventario.trim().toUpperCase(),
      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),
      numeroSerie: datos.numeroSerie.trim(),
      responsable: datos.responsable.trim() || 'Sin asignar',
    });
  }

  const cantidadErrores = Object.values(errores).filter(Boolean).length;

  return (
    <form onSubmit={enviar} noValidate className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {cantidadErrores > 0 && <ErrorValidacion mensaje={`Hay ${cantidadErrores} campo(s) con errores. Revisa el formulario.`} />}

      <div className="grid gap-5 md:grid-cols-2">
        <Campo etiqueta="Número de inventario *" error={errores.numeroInventario}>
          <input value={datos.numeroInventario} onChange={(e) => cambiar('numeroInventario', e.target.value)} className={claseCampo(errores.numeroInventario)} placeholder="INV-0017" />
        </Campo>
        <Campo etiqueta="Tipo de activo">
          <select value={datos.tipo} onChange={(e) => cambiar('tipo', e.target.value as NuevoActivo['tipo'])} className={claseCampo()}>
            {TIPOS_ACTIVO.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Marca *" error={errores.marca}>
          <input value={datos.marca} onChange={(e) => cambiar('marca', e.target.value)} className={claseCampo(errores.marca)} />
        </Campo>
        <Campo etiqueta="Modelo *" error={errores.modelo}>
          <input value={datos.modelo} onChange={(e) => cambiar('modelo', e.target.value)} className={claseCampo(errores.modelo)} />
        </Campo>
        <Campo etiqueta="Número de serie *" error={errores.numeroSerie}>
          <input value={datos.numeroSerie} onChange={(e) => cambiar('numeroSerie', e.target.value)} className={claseCampo(errores.numeroSerie)} />
        </Campo>
        <Campo etiqueta="Responsable" error={errores.responsable}>
          <input value={datos.responsable} onChange={(e) => cambiar('responsable', e.target.value)} className={claseCampo(errores.responsable)} placeholder="Nombre de la persona responsable" />
        </Campo>
        <Campo etiqueta="Ubicación">
          <select value={datos.ubicacion} onChange={(e) => cambiar('ubicacion', e.target.value as NuevoActivo['ubicacion'])} className={claseCampo()}>
            {UBICACIONES.map((u) => <option key={u}>{u}</option>)}
          </select>
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Estado operativo">
            <select value={datos.estadoOperativo} onChange={(e) => cambiar('estadoOperativo', e.target.value as NuevoActivo['estadoOperativo'])} className={claseCampo()}>
              {ESTADOS_OPERATIVOS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Situación administrativa">
            <select value={datos.situacionAdministrativa} onChange={(e) => cambiar('situacionAdministrativa', e.target.value as NuevoActivo['situacionAdministrativa'])} className={claseCampo()}>
              {SITUACIONES_ADMINISTRATIVAS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Campo>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          Cancelar
        </button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60">
          {guardando ? 'Guardando…' : 'Registrar activo'}
        </button>
      </div>
    </form>
  );
}
