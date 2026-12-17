import { useState, type FormEvent } from 'react';
import { Pencil, UserPlus } from 'lucide-react';
import { AREAS, esAdministradorFijo, guardarUsuario, obtenerUsuarios, type DatosUsuario, type Usuario } from '../modulos/usuarios/serviciosUsuarios';

const NUEVO: DatosUsuario = { nombre: '', usuario: '', area: '', puesto: '', activo: true };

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
          <h1 className="text-2xl font-bold">Administración de usuarios</h1>
          <p className="text-slate-500">Registro de usuarios, área y puesto para cuentas de demostración.</p>
        </div>
        <button onClick={() => abrir()} className="flex items-center gap-2 rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white">
          <UserPlus size={18} /> Nuevo usuario
        </button>
      </div>

      <div className={tarjeta}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>{['Nombre', 'Usuario', 'Área', 'Puesto', 'Estado', 'Último acceso', 'Acciones'].map((t) => <th key={t} className="px-4 py-3">{t}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold">{u.nombre}</td>
                <td className="px-4 py-3 font-mono">{u.usuario}</td>
                <td className="px-4 py-3">{u.area}</td>
                <td className="px-4 py-3 font-semibold text-[#003b5c]">{u.puesto}</td>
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

      {edicion && (
        <div className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-slate-900/50 p-4">
          <form onSubmit={guardar} role="dialog" aria-modal="true" aria-labelledby="titulo-usuario" className="w-full max-w-md space-y-3 rounded-xl bg-white p-6 text-sm">
            <h2 id="titulo-usuario" className="text-lg font-bold">{edicion.id ? 'Editar usuario' : 'Nuevo usuario'}</h2>
            <label className="block font-medium">
              Nombre
              <input required autoFocus type="text" value={edicion.datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className={campo} />
            </label>
            <label className="block font-medium">
              Usuario (correo)
              <input required type="email" disabled={fijo} value={edicion.datos.usuario} onChange={(e) => cambiar({ usuario: e.target.value })} className={campo} />
            </label>
            <label className="block font-medium">
              Área
              <select required value={edicion.datos.area} onChange={(e) => cambiar({ area: e.target.value })} className={campo}>
                <option value="" disabled>Selecciona un área</option>
                {!(AREAS as readonly string[]).includes(edicion.datos.area) && edicion.datos.area && <option>{edicion.datos.area}</option>}
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
            <label className="block font-medium">
              Puesto
              <input required type="text" value={edicion.datos.puesto} onChange={(e) => cambiar({ puesto: e.target.value })} placeholder="Ej. Técnico de soporte" className={campo} />
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled={fijo} checked={edicion.datos.activo} onChange={(e) => cambiar({ activo: e.target.checked })} /> Cuenta activa
            </label>
            {fijo && <p className="text-slate-500">Administrador autorizado: su usuario y estado no se pueden cambiar.</p>}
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
