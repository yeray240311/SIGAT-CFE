import { useState, type FormEvent } from 'react';
import { DatabaseBackup } from 'lucide-react';
import { RegistroExitoso, ErrorValidacion } from '../componentes/EstadosVisuales';
import {
  DEFINICIONES, generarRespaldoManual, guardarConfiguracion, obtenerConfiguracion,
  type ClaveCatalogo, type Configuracion as Config, type DatosOficina, type ElementoCatalogo,
} from '../modulos/configuracion/serviciosConfiguracion';

const tarjeta = 'rounded-xl border border-slate-200 bg-white shadow-sm';
const entrada = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';
const colores: Record<NonNullable<ElementoCatalogo['tono']>, string> = {
  verde: 'text-green-700', azul: 'text-blue-700', ambar: 'text-amber-700', rojo: 'text-red-700', gris: 'text-slate-500',
};
const CAMPOS_OFICINA: [keyof DatosOficina, string, boolean?][] = [
  ['nombreUnidad', 'Nombre de la unidad'], ['zona', 'Zona / División'],
  ['prefijoInventario', 'Prefijo de inventario', true], ['correoNotificaciones', 'Correo de notificaciones'],
];

function TarjetaCatalogo({ clave, titulo, placeholder, detalleNuevo, alternable, elementos, onAgregar, onAlternar }: typeof DEFINICIONES[number] & {
  elementos: ElementoCatalogo[]; onAgregar: (nombre: string) => string | null; onAlternar: (i: number) => void;
}) {
  const [nuevo, setNuevo] = useState('');
  const [error, setError] = useState('');
  function agregar(e: FormEvent) {
    e.preventDefault();
    const r = onAgregar(nuevo);
    setError(r ?? '');
    if (!r) setNuevo('');
  }
  return (
    <article className={`${tarjeta} flex flex-col p-5`} aria-labelledby={`cat-${clave}`}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h3 id={`cat-${clave}`} className="font-bold">{titulo}</h3>
        <span className="text-sm font-semibold">{elementos.length}</span>
      </div>
      <ul className="flex-1 divide-y divide-slate-100 text-sm">
        {elementos.map((el, i) => (
          <li key={el.nombre} className="flex items-center justify-between py-2">
            <span className={el.inactivo ? 'text-slate-400 line-through' : ''}>{el.nombre}</span>
            {alternable
              ? <button type="button" onClick={() => onAlternar(i)} aria-label={`${el.inactivo ? 'Activar' : 'Desactivar'} ${el.nombre}`}
                  className={el.inactivo ? 'text-slate-400 hover:underline' : 'text-slate-500 hover:underline'}>{el.inactivo ? 'Inactivo' : 'Activo'}</button>
              : <span className={el.tono ? colores[el.tono] : 'text-slate-500'}>{el.detalle}</span>}
          </li>
        ))}
      </ul>
      <form onSubmit={agregar} className="mt-4 flex gap-2">
        <input value={nuevo} onChange={(e) => setNuevo(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
        <button type="submit" title={`Se agrega como «${detalleNuevo}»`} className="rounded-lg bg-[#003b5c] px-4 py-1.5 text-sm font-semibold text-white">Agregar</button>
      </form>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </article>
  );
}

export default function Configuracion() {
  const [config, setConfig] = useState<Config>(obtenerConfiguracion);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  const cambiar = (nuevo: Config) => { setConfig(nuevo); setSinGuardar(true); setExito(''); setError(''); };

  function agregar(clave: ClaveCatalogo, detalle: string, nombre: string): string | null {
    const limpio = nombre.trim();
    if (!limpio) return 'Escribe un nombre.';
    if (config.catalogos[clave].some((e) => e.nombre.toLowerCase() === limpio.toLowerCase())) return 'Ese elemento ya existe.';
    cambiar({ ...config, catalogos: { ...config.catalogos, [clave]: [...config.catalogos[clave], { nombre: limpio, detalle }] } });
    return null;
  }
  function alternar(clave: ClaveCatalogo, indice: number) {
    cambiar({ ...config, catalogos: { ...config.catalogos, [clave]: config.catalogos[clave].map((e, i) => i === indice ? { ...e, inactivo: !e.inactivo, detalle: e.inactivo ? 'Activo' : 'Inactivo' } : e) } });
  }
  function guardar() {
    try { guardarConfiguracion(config); setSinGuardar(false); setError(''); setExito('Los cambios de configuración se guardaron correctamente.'); }
    catch (e) { setExito(''); setError((e as Error).message); }
  }
  function respaldo() {
    const fecha = generarRespaldoManual();
    setConfig((c) => ({ ...c, ultimoRespaldo: fecha }));
    setExito('Respaldo manual generado correctamente (simulación de demostración).');
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Configuración del sistema</h1>
          <p className="text-slate-500">Administra los parámetros de la unidad, catálogos operativos y administrativos, respaldos y preferencias.</p>
        </div>
        <button onClick={guardar} disabled={!sinGuardar} className="rounded-lg bg-[#003b5c] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Guardar cambios</button>
      </div>

      {exito && <RegistroExitoso mensaje={exito} />}
      {error && <ErrorValidacion mensaje={error} />}

      <div className={`${tarjeta} p-6`}>
        <h2 className="border-b border-slate-200 pb-3 text-lg font-bold">Datos generales de la oficina</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {CAMPOS_OFICINA.map(([campo, etiqueta, mono]) => (
            <label key={campo} className="block text-sm font-medium text-slate-600">
              {etiqueta}
              <input value={config.oficina[campo]} type={campo === 'correoNotificaciones' ? 'email' : 'text'}
                onChange={(e) => cambiar({ ...config, oficina: { ...config.oficina, [campo]: e.target.value } })}
                className={`${entrada} ${mono ? 'font-mono' : ''}`} />
            </label>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold">Administración de catálogos</h2>
        <p className="mb-3 text-sm text-slate-500">Gestiona las listas desplegables utilizadas en inventario, servicios técnicos y reportes.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DEFINICIONES.map((d) => (
            <TarjetaCatalogo key={d.clave} {...d} elementos={config.catalogos[d.clave]}
              onAgregar={(n) => agregar(d.clave, d.detalleNuevo, n)} onAlternar={(i) => alternar(d.clave, i)} />
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${tarjeta} p-5`}>
          <h2 className="font-bold">Gestión de respaldos</h2>
          <p className="mt-2 text-sm text-slate-600">Último respaldo automático de base de datos PostgreSQL: {config.ultimoRespaldo}</p>
          <button onClick={respaldo} className="mt-3 flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">
            <DatabaseBackup size={16} /> Generar respaldo manual
          </button>
        </div>
        <div className={`${tarjeta} p-5`}>
          <h2 className="font-bold">Preferencias del sistema</h2>
          {([['alertarMantenimientos', 'Alertar mantenimientos con 15 días de anticipación'], ['confirmarBaja', 'Exigir confirmación antes de dar de baja activos']] as const).map(([k, texto]) => (
            <label key={k} className="mt-3 flex items-center justify-between gap-4 text-sm">
              {texto}
              <input type="checkbox" checked={config.preferencias[k]} onChange={(e) => cambiar({ ...config, preferencias: { ...config.preferencias, [k]: e.target.checked } })} className="h-4 w-4" />
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
