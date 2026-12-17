import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { obtenerActivos } from '../modulos/inventario/serviciosInventario';
import { activosDemostracion } from '../modulos/inventario/datosDemostracion';
import type { Activo } from '../modulos/inventario/tipos';
import { registrarServicioTecnico } from '../modulos/servicios/serviciosTecnicos';
import type { NuevoServicioTecnico } from '../modulos/servicios/tipos';
import FormularioServicio from '../modulos/servicios/componentes/FormularioServicio';
import { Cargando, ErrorValidacion } from '../componentes/EstadosVisuales';

export default function RegistrarServicio() {
  const navegar = useNavigate();
  const [activos, setActivos] = useState<Activo[] | null>(null);
  const [usandoDemo, setUsandoDemo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cargarActivos = useCallback(() => {
    setActivos(null);
    obtenerActivos()
      .then((lista) => {
        if (lista.length === 0) throw new Error('Sin activos');
        setActivos(lista);
        setUsandoDemo(false);
      })
      // Si la API no responde o no hay activos, se usan los de demostración para no bloquear el formulario.
      .catch(() => { setActivos(activosDemostracion); setUsandoDemo(true); });
  }, []);

  useEffect(cargarActivos, [cargarActivos]);

  async function guardar(datos: NuevoServicioTecnico) {
    setGuardando(true);
    setError('');
    try {
      const nuevo = await registrarServicioTecnico(datos);
      navegar('/servicios', { state: { registrado: nuevo.folio } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar el servicio. Intenta de nuevo.');
      setGuardando(false);
    }
  }

  return (
    <section className="space-y-6">
      <Link to="/servicios" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
        <ArrowLeft size={16} /> Volver a servicios técnicos
      </Link>
      <div>
        <p className="mb-2 text-sm font-medium text-sky-700">Servicios</p>
        <h1 className="text-3xl font-bold tracking-tight">Registrar servicio</h1>
        <p className="mt-2 text-slate-500">Los campos marcados con * son obligatorios. El folio se genera automáticamente.</p>
      </div>

      {usandoDemo && (
        <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No se pudo consultar el inventario real, así que se muestran activos de demostración.
        </div>
      )}
      {error && <ErrorValidacion mensaje={error} />}

      {activos === null ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><Cargando texto="Cargando activos…" /></div>
      ) : (
        <FormularioServicio activos={activos} guardando={guardando} onGuardar={guardar} onCancelar={() => navegar('/servicios')} />
      )}
    </section>
  );
}
