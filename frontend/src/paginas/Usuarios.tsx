import { useState, type FormEvent } from 'react';
import { Pencil, UserPlus } from 'lucide-react';
import { ROLES, esAdministradorFijo, guardarUsuario, obtenerUsuarios, type DatosUsuario, type Usuario } from '../modulos/usuarios/serviciosUsuarios';

const NUEVO: DatosUsuario = { nombre: '', usuario: '', area: '', rol: 'Consulta', activo: true };

const descripciones = [
  'Consulta inventario, historial, documentos y reportes sin modificar registros.',
  'Registra y actualiza activos, atiende servicios técnicos y adjunta evidencias.',
  'Autoriza bajas, supervisa servicios, elimina documentos y gestiona reportes.',
  'Acceso completo: usuarios, roles, catálogos, respaldos y parámetros.',
];

// El número es el nivel mínimo de rol (posición en ROLES) que tiene el permiso.
const permisos: [string, number][] = [
  ['Consultar activos e historial', 0],
  ['Registrar y editar activos', 1],
  ['Registrar y atender servicios técnicos', 1],
  ['Autorizar baja administrativa de activos', 2],
  ['Consultar y cargar documentos', 0],
  ['Eliminar documentos', 2],
  ['Administrar usuarios, roles y catálogos', 3],
];

const campo = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:bg-slate-100 disabled:text-slate-500';
const tarjeta = 'overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState(obtenerUsuarios);
  const [edicion, setEdicion] = useState<{ id?: number; datos: DatosUsuario } | null>(null);
  const [error, setError] = useState('');
  const fijo = edicion?.id !== undefined && esAdministradorFijo(edicion.datos.usuario)
    && usuarios.some((u) => u.id === edicion.id && u.usuario === edicion.datos.usuario);

  const abrir = (u?: Usuario) => { setError(''); setEdicion(u ? { id: u.id, datos: { ...u } } : { datos: NUEVO }); };
  const cambiar = (cambio: Partial<DatosUsuario>) => setEdicion((e) => e && { ...e, datos: { ...e.datos, ...cambio } });

  function guardar(evento: FormEvent) {
    evento.preventDefault();
    try {
      guardarUsuario(edicion!.datos, edicion!.id);
      setUsuarios(obtenerUsuarios());
      setEdicion(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Administración de usuarios y roles</h1>
          <p className="text-slate-500">Control de acceso, perfiles operativos y permisos para cuentas de demostración.</p>
        </div>
        <button onClick={() => abrir()} className="flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white">
          <UserPlus size={18} /> Nuevo usuario
        </button>
      </div>

      <div className={tarjeta}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>{['Nombre', 'Usuario', 'Área', 'Rol', 'Estado', 'Último acceso', 'Acciones'].map((t) => <th key={t} className="px-4 py-3">{t}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold">{u.nombre}</td>
                <td className="px-4 py-3 font-mono">{u.usuario}</td>
                <td className="px-4 py-3">{u.area}</td>
                <td className="px-4 py-3 font-semibold text-[#003b5c]">{u.rol}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-1 text-xs ${u.activo ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span>
                </td>
                <td className="px-4 py-3">{u.ultimoAcceso ?? 'Sin acceso'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => abrir(u)} aria-label={`Editar ${u.nombre}`} className="rounded p-2 hover:bg-slate-100"><Pencil size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ROLES.map((rol, i) => (
          <article key={rol} className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-bold">{rol}</h2>
            <p className="mt-1 text-sm text-slate-600">{descripciones[i]}</p>
          </article>
        ))}
      </div>

      <div className={tarjeta}>
        <h2 className="p-4 text-lg font-bold">Matriz de permisos por rol</h2>
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-4 py-3 text-left">Permiso</th>{ROLES.map((r) => <th key={r} className="px-4 py-3">{r}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {permisos.map(([nombre, nivel]) => (
              <tr key={nombre}>
                <td className="px-4 py-3">{nombre}</td>
                {ROLES.map((r, i) => <td key={r} aria-label={i >= nivel ? 'Permitido' : 'No permitido'} className="text-center text-green-700">{i >= nivel ? '✓' : '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {edicion && (
        <div className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-slate-900/50 p-4">
          <form onSubmit={guardar} role="dialog" aria-modal="true" aria-labelledby="titulo-usuario" className="w-full max-w-md space-y-3 rounded-xl bg-white p-6 text-sm">
            <h2 id="titulo-usuario" className="text-lg font-bold">{edicion.id ? 'Editar usuario' : 'Nuevo usuario'}</h2>
            {(['nombre', 'usuario', 'area'] as const).map((c) => (
              <label key={c} className="block font-medium">
                {c === 'area' ? 'Área' : c === 'nombre' ? 'Nombre' : 'Usuario (correo)'}
                <input required autoFocus={c === 'nombre'} type={c === 'usuario' ? 'email' : 'text'} disabled={c === 'usuario' && fijo}
                  value={edicion.datos[c]} onChange={(e) => cambiar({ [c]: e.target.value })} className={campo} />
              </label>
            ))}
            <label className="block font-medium">
              Rol
              <select disabled={fijo} value={edicion.datos.rol} onChange={(e) => cambiar({ rol: e.target.value as DatosUsuario['rol'] })} className={campo}>
                {ROLES.filter((r) => fijo || r !== 'Administrador').map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled={fijo} checked={edicion.datos.activo} onChange={(e) => cambiar({ activo: e.target.checked })} /> Cuenta activa
            </label>
            {fijo && <p className="text-slate-500">Administrador autorizado: su usuario, rol y estado no se pueden cambiar.</p>}
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEdicion(null)} className="rounded-lg border border-slate-300 px-4 py-2">Cancelar</button>
              <button type="submit" className="rounded-lg bg-[#003b5c] px-4 py-2 font-semibold text-white">Guardar usuario</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
