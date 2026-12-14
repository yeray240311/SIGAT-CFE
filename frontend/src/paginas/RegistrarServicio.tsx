import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { registrarServicioTecnico } from '../modulos/servicios/serviciosTecnicos';
import type { NuevoServicioTecnico } from '../modulos/servicios/tipos';
import FormularioServicio from '../modulos/servicios/componentes/FormularioServicio';
import { ErrorValidacion } from '../componentes/EstadosVisuales';

export default function RegistrarServicio() {
  const navegar = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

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
        <p className="mt-2 text-slate-500">Los campos marcados con * son obligatorios.</p>
      </div>
      {error && <ErrorValidacion mensaje={error} />}
      <FormularioServicio guardando={guardando} onGuardar={guardar} onCancelar={() => navegar('/servicios')} />
    </section>
  );
}
