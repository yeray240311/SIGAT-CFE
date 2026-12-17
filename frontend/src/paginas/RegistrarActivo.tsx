import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { registrarActivo } from '../modulos/inventario/serviciosInventario';
import type { NuevoActivo } from '../modulos/inventario/tipos';
import FormularioActivo from '../modulos/inventario/componentes/FormularioActivo';
import { ErrorValidacion } from '../componentes/EstadosVisuales';

export default function RegistrarActivo() {
  const navegar = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function guardar(datos: NuevoActivo) {
    setGuardando(true);
    setError('');
    try {
      const nuevo = await registrarActivo(datos);
      navegar('/inventario', { state: { registrado: nuevo.numeroInventario } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar el activo. Intenta de nuevo.');
      setGuardando(false);
    }
  }

  return (
    <section className="space-y-6">
      <Link to="/inventario" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
        <ArrowLeft size={16} /> Volver al inventario
      </Link>
      <div>
        <p className="mb-2 text-sm font-medium text-sky-700">Inventario</p>
        <h1 className="text-3xl font-bold tracking-tight">Registrar activo</h1>
        <p className="mt-2 text-slate-500">Los campos marcados con * son obligatorios.</p>
      </div>
      {error && <ErrorValidacion mensaje={error} />}
      <FormularioActivo guardando={guardando} onGuardar={guardar} onCancelar={() => navegar('/inventario')} />
    </section>
  );
}
