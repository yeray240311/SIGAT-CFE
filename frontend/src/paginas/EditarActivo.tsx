import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  actualizarActivo,
  obtenerActivo,
} from '../modulos/inventario/serviciosInventario';
import type {
  Activo,
  NuevoActivo,
} from '../modulos/inventario/tipos';
import FormularioActivo, {
  type Valores,
} from '../modulos/inventario/componentes/FormularioActivo';

function convertirAValores(activo: Activo): Valores {
  return {
    numeroInventario: activo.numeroInventario,
    numeroSerie: activo.numeroSerie,
    tipoActivo: activo.tipoActivo,
    marca: activo.marca,
    modelo: activo.modelo,
    numeroActivoInstitucional:
      activo.numeroActivoInstitucional ?? '',
    area: activo.area,
    ubicacion: activo.ubicacion,
    usuarioResponsable:
      activo.usuarioResponsable ?? '',
    estadoOperativo: activo.estadoOperativo,
    situacionAdministrativa:
      activo.situacionAdministrativa,
    observaciones: activo.observaciones ?? '',
  };
}

export default function EditarActivo() {
  const { id } = useParams<{ id: string }>();
  const navegar = useNavigate();

  const [activo, setActivo] = useState<Activo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const identificador = Number(id);

    if (!Number.isInteger(identificador) || identificador <= 0) {
      setError('El identificador del activo no es válido.');
      setCargando(false);
      return;
    }

    obtenerActivo(identificador)
      .then((resultado) => {
        if (!resultado) {
          setError('No se encontró el activo solicitado.');
          return;
        }

        setActivo(resultado);
      })
      .catch((e: Error) => {
        setError(e.message);
      })
      .finally(() => {
        setCargando(false);
      });
  }, [id]);

  const valoresIniciales = useMemo(
    () => (activo ? convertirAValores(activo) : undefined),
    [activo],
  );

  async function guardar(datos: NuevoActivo) {
    if (!activo) {
      return;
    }

    setGuardando(true);
    setError('');

    try {
      const actualizado = await actualizarActivo(activo.id, datos);

      navegar(`/inventario/${actualizado.id}`, {
        state: {
          actualizado: actualizado.numeroInventario,
        },
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'No se pudo actualizar el activo.',
      );
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        Cargando información del activo…
      </section>
    );
  }

  if (error || !activo || !valoresIniciales) {
    return (
      <section className="space-y-4">
        <Link
          to="/inventario"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"
        >
          <ArrowLeft size={16} />
          Volver al inventario
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
          {error || 'No se pudo cargar el activo.'}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <Link
        to={`/inventario/${activo.id}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"
      >
        <ArrowLeft size={16} />
        Volver al detalle
      </Link>

      <div>
        <p className="mb-2 text-sm font-medium text-sky-700">
          Inventario
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          Editar activo
        </h1>

        <p className="mt-2 text-slate-500">
          Actualiza la información del activo seleccionado.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <FormularioActivo
        guardando={guardando}
        valoresIniciales={valoresIniciales}
        validarDuplicados={false}
        textoBoton="Guardar cambios"
        onGuardar={guardar}
        onCancelar={() => navegar(`/inventario/${activo.id}`)}
      />
    </section>
  );
}