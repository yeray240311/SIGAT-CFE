import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { registrarDocumento } from '../modulos/documentos/serviciosDocumentos';
import type { NuevoDocumento } from '../modulos/documentos/tipos';
import FormularioDocumento from '../modulos/documentos/componentes/FormularioDocumento';
import { ErrorValidacion } from '../componentes/EstadosVisuales';

export default function CargarDocumento() {
  const navegar = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function guardar(datos: NuevoDocumento) {
    setGuardando(true);
    setError('');
    try {
      const nuevo = await registrarDocumento(datos);
      navegar('/documentos', { state: { registrado: nuevo.nombre } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el documento. Intenta de nuevo.');
      setGuardando(false);
    }
  }

  return (
    <section className="space-y-6">
      <Link to="/documentos" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
        <ArrowLeft size={16} /> Volver al repositorio documental
      </Link>
      <div>
        <p className="mb-2 text-sm font-medium text-sky-700">Documentos</p>
        <h1 className="text-3xl font-bold tracking-tight">Cargar documento</h1>
        <p className="mt-2 text-slate-500">Los campos marcados con * son obligatorios.</p>
      </div>
      {error && <ErrorValidacion mensaje={error} />}
      <FormularioDocumento guardando={guardando} onGuardar={guardar} onCancelar={() => navegar('/documentos')} />
    </section>
  );
}
