import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ErrorValidacion } from '../../../componentes/EstadosVisuales';
import { UBICACIONES } from '../ubicaciones';
import {
  ESTADOS_OPERATIVOS,
  SITUACIONES_ADMINISTRATIVAS,
  TIPOS_ACTIVO_SUGERIDOS,
  type EstadoOperativo,
  type NuevoActivo,
  type SituacionAdministrativa,
} from '../tipos';
import { buscarDuplicados } from '../serviciosInventario';

export interface Valores {
  numeroInventario: string;
  numeroSerie: string;
  tipoActivo: string;
  marca: string;
  modelo: string;
  numeroActivoInstitucional: string;
  area: string;
  ubicacion: string;
  usuarioResponsable: string;
  estadoOperativo: EstadoOperativo;
  situacionAdministrativa: SituacionAdministrativa;
  observaciones: string;
}

type Errores = Partial<Record<keyof Valores, string>>;

const inicial: Valores = {
  numeroInventario: '',
  numeroSerie: '',
  tipoActivo: TIPOS_ACTIVO_SUGERIDOS[0],
  marca: '',
  modelo: '',
  numeroActivoInstitucional: '',
  area: '',
  ubicacion: '',
  usuarioResponsable: '',
  estadoOperativo: 'Disponible',
  situacionAdministrativa: 'Activo',
  observaciones: '',
};

const claseControl = (error?: string) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-400 focus:ring-red-400/30'
      : 'border-slate-300 focus:border-sky-700 focus:ring-sky-700/20'
  }`;

function Campo({
  etiqueta,
  error,
  children,
  ancho,
}: {
  etiqueta: string;
  error?: string;
  children: ReactNode;
  ancho?: boolean;
}) {
  return (
    <label className={`block ${ancho ? 'md:col-span-2' : ''}`}>
      <span className="mb-1 block text-sm font-semibold text-slate-700">
        {etiqueta}
      </span>

      {children}

      {error && (
        <span className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 text-sm font-bold uppercase tracking-wide text-sky-800">
        {titulo}
      </legend>

      <div className="grid gap-5 md:grid-cols-2">
        {children}
      </div>
    </fieldset>
  );
}

interface Props {
  guardando: boolean;
  onGuardar: (datos: NuevoActivo) => void;
  onCancelar: () => void;
  valoresIniciales?: Valores;
  textoBoton?: string;
  validarDuplicados?: boolean;
}

export default function FormularioActivo({
  guardando,
  onGuardar,
  onCancelar,
  valoresIniciales,
  textoBoton = 'Registrar activo',
  validarDuplicados = true,
}: Props) {
  const [valores, setValores] = useState<Valores>(
    valoresIniciales ?? inicial,
  );

  const [errores, setErrores] = useState<Errores>({});

  useEffect(() => {
    if (valoresIniciales) {
      setValores(valoresIniciales);
    }
  }, [valoresIniciales]);

  const texto = (campo: keyof Valores) => ({
    value: valores[campo],

    onChange: (evento: {
      target: { value: string };
    }) => {
      setValores((actual) => ({
        ...actual,
        [campo]: evento.target.value,
      }));

      setErrores((actual) => ({
        ...actual,
        [campo]: undefined,
      }));
    },

    className: claseControl(errores[campo]),
  });

  async function validar(): Promise<Errores> {
    const erroresEncontrados: Errores = {};

    if (!valores.numeroInventario.trim()) {
      erroresEncontrados.numeroInventario =
        'El número de inventario es obligatorio.';
    }

    if (!valores.numeroSerie.trim()) {
      erroresEncontrados.numeroSerie =
        'El número de serie es obligatorio.';
    }

    if (
      validarDuplicados &&
      valores.numeroInventario.trim() &&
      valores.numeroSerie.trim()
    ) {
      const duplicados = await buscarDuplicados(
        valores.numeroInventario,
        valores.numeroSerie,
      );

      if (duplicados.numeroInventario) {
        erroresEncontrados.numeroInventario =
          'Ya existe un activo con este número de inventario.';
      }

      if (duplicados.numeroSerie) {
        erroresEncontrados.numeroSerie =
          'Ya existe un activo con este número de serie.';
      }
    }

    if (!valores.tipoActivo.trim()) {
      erroresEncontrados.tipoActivo =
        'Selecciona el tipo de activo.';
    }

    if (!valores.marca.trim()) {
      erroresEncontrados.marca =
        'La marca es obligatoria.';
    }

    if (!valores.modelo.trim()) {
      erroresEncontrados.modelo =
        'El modelo es obligatorio.';
    }

    if (!valores.area.trim()) {
      erroresEncontrados.area =
        'El área es obligatoria.';
    }

    if (!valores.ubicacion.trim()) {
      erroresEncontrados.ubicacion =
        'La ubicación es obligatoria.';
    }

    if (
      valores.estadoOperativo === 'Asignado' &&
      !valores.usuarioResponsable.trim()
    ) {
      erroresEncontrados.usuarioResponsable =
        'Indica el responsable cuando el activo está asignado.';
    }

    return erroresEncontrados;
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();

    const erroresEncontrados = await validar();

    setErrores(erroresEncontrados);

    if (Object.values(erroresEncontrados).some(Boolean)) {
      return;
    }

    onGuardar({
      numeroInventario: valores.numeroInventario
        .trim()
        .toUpperCase(),

      numeroSerie: valores.numeroSerie.trim(),
      tipoActivo: valores.tipoActivo.trim(),
      marca: valores.marca.trim(),
      modelo: valores.modelo.trim(),

      numeroActivoInstitucional:
        valores.numeroActivoInstitucional.trim() || null,

      area: valores.area.trim(),
      ubicacion: valores.ubicacion.trim(),

      usuarioResponsable:
        valores.usuarioResponsable.trim() || null,

      fechaAdquisicion: null,
      proveedor: null,
      costo: null,
      garantia: null,

      estadoOperativo: valores.estadoOperativo,

      situacionAdministrativa:
        valores.situacionAdministrativa,

      observaciones:
        valores.observaciones.trim() || null,
    });
  }

  const cantidadErrores =
    Object.values(errores).filter(Boolean).length;

  return (
    <form
      onSubmit={enviar}
      noValidate
      className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {cantidadErrores > 0 && (
        <ErrorValidacion
          mensaje={`Hay ${cantidadErrores} campo(s) con errores. Revisa el formulario.`}
        />
      )}

      <Seccion titulo="Identificación">
        <Campo
          etiqueta="Número de inventario *"
          error={errores.numeroInventario}
        >
          <input
            {...texto('numeroInventario')}
            placeholder="DEMO-INV-0009"
          />
        </Campo>

        <Campo
          etiqueta="Número de serie *"
          error={errores.numeroSerie}
        >
          <input {...texto('numeroSerie')} />
        </Campo>

        <Campo
          etiqueta="Tipo de activo *"
          error={errores.tipoActivo}
        >
          <select {...texto('tipoActivo')}>
            {TIPOS_ACTIVO_SUGERIDOS.map((tipo) => (
              <option key={tipo}>{tipo}</option>
            ))}
          </select>
        </Campo>

        <Campo
          etiqueta="Número de activo institucional"
          error={errores.numeroActivoInstitucional}
        >
          <input
            {...texto('numeroActivoInstitucional')}
            placeholder="Opcional"
          />
        </Campo>

        <Campo
          etiqueta="Marca *"
          error={errores.marca}
        >
          <input {...texto('marca')} />
        </Campo>

        <Campo
          etiqueta="Modelo *"
          error={errores.modelo}
        >
          <input {...texto('modelo')} />
        </Campo>
      </Seccion>

      <Seccion titulo="Responsable y ubicación">
        <Campo
          etiqueta="Área *"
          error={errores.area}
        >
          <input
            {...texto('area')}
            placeholder="Oficina de TIC"
          />
        </Campo>

        <Campo
          etiqueta="Ubicación *"
          error={errores.ubicacion}
        >
          <select {...texto('ubicacion')}>
            <option value="">
              Selecciona una ubicación
            </option>

            {UBICACIONES.map((ubicacion) => (
              <option key={ubicacion}>
                {ubicacion}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          etiqueta="Usuario responsable"
          error={errores.usuarioResponsable}
        >
          <input {...texto('usuarioResponsable')} />
        </Campo>
      </Seccion>

      <Seccion titulo="Estado del activo">
        <Campo etiqueta="Estado operativo">
          <select {...texto('estadoOperativo')}>
            {ESTADOS_OPERATIVOS.map((estado) => (
              <option key={estado}>{estado}</option>
            ))}
          </select>
        </Campo>

        <Campo etiqueta="Situación administrativa">
          <select {...texto('situacionAdministrativa')}>
            {SITUACIONES_ADMINISTRATIVAS.map((situacion) => (
              <option key={situacion}>{situacion}</option>
            ))}
          </select>
        </Campo>

        <Campo etiqueta="Observaciones" ancho>
          <textarea
            rows={3}
            {...texto('observaciones')}
          />
        </Campo>
      </Seccion>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando}
          className="rounded-lg bg-[#003b5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00547e] disabled:opacity-60"
        >
          {guardando ? 'Guardando…' : textoBoton}
        </button>
      </div>
    </form>
  );
}