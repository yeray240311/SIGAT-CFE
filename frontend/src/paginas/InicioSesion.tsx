import { useState, type FormEvent } from 'react';
import { Building2, Eye, EyeOff, Lock, LogIn, ShieldCheck, User } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { iniciarSesion, obtenerSesion, obtenerUsuarioRecordado } from '../modulos/autenticacion/serviciosAutenticacion';

export default function InicioSesion() {
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? '/';
  const recordado = obtenerUsuarioRecordado();
  const [usuario, setUsuario] = useState(recordado);
  const [contrasena, setContrasena] = useState('');
  const [ver, setVer] = useState(false);
  const [recordar, setRecordar] = useState(Boolean(recordado));
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (obtenerSesion()) return <Navigate to="/" replace />;

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    // Pequeña espera para mostrar el estado de carga como lo haría una petición real.
    setTimeout(() => {
      try {
        iniciarSesion(usuario, contrasena, recordar);
        navegar(destino, { replace: true });
      } catch (e) {
        setError((e as Error).message);
        setContrasena('');
        setEnviando(false);
      }
    }, 400);
  }

  const caja = 'relative mt-1';
  const entrada = 'w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#003b5c] focus:ring-2 focus:ring-[#003b5c]/20';

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
      <header className="flex items-center justify-between bg-[#00243f] px-6 py-3 text-white">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg bg-white/10"><Building2 size={18} /></div>
          <div>
            <p className="text-sm font-bold">CFE Zona Campeche</p>
            <p className="text-xs text-sky-100">Oficina de Tecnologías de Información y Comunicación</p>
          </div>
        </div>
        <span className="font-mono text-xs">SIGAT v2.4</span>
      </header>

      <main className="grid flex-1 place-items-center p-4">
        <form onSubmit={enviar} noValidate className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mx-auto grid size-16 place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center text-[9px] text-slate-500">
            <div><ShieldCheck className="mx-auto" size={18} />LOGO CFE</div>
          </div>
          <h1 className="mt-4 text-center text-2xl font-extrabold">SIGAT</h1>
          <p className="mt-1 text-center text-xs text-slate-500">Sistema de Gestión de Activos Tecnológicos</p>

          <label className="mt-6 block text-sm font-semibold" htmlFor="usuario">Usuario o correo institucional</label>
          <div className={caja}>
            <User size={16} className="absolute left-3 top-3 text-slate-400" />
            <input id="usuario" autoFocus autoComplete="username" value={usuario} onChange={(e) => setUsuario(e.target.value)} className={entrada} />
          </div>

          <label className="mt-4 block text-sm font-semibold" htmlFor="contrasena">Contraseña</label>
          <div className={caja}>
            <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
            <input id="contrasena" type={ver ? 'text' : 'password'} autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} className={`${entrada} pr-10`} />
            <button type="button" onClick={() => setVer((v) => !v)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-3 top-2.5 text-slate-500">
              {ver ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} /> Recordar usuario en este equipo
            </label>
            <button type="button" onClick={() => setError('Usuario o contraseña incorrectos.')} className="hover:underline">Simular error</button>
          </div>

          {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

          <button type="submit" disabled={enviando} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#00243f] py-3 text-sm font-semibold text-white disabled:opacity-60">
            <LogIn size={16} /> {enviando ? 'Verificando…' : 'Iniciar sesión'}
          </button>
          <p className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
            Acceso restringido a personal autorizado de la Oficina de TIC. Para soporte técnico comunícate con el administrador del sistema.
          </p>
        </form>
      </main>

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-600">
        SIGAT · Oficina de Tecnologías de Información y Comunicación · CFE Zona Campeche
      </footer>
    </div>
  );
}
