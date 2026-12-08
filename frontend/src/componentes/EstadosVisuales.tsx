import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Loader2, XCircle } from 'lucide-react';

export function Cargando({ texto = 'Cargando información…' }: { texto?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-slate-500">
      <Loader2 className="animate-spin text-sky-700" size={32} />
      <p className="text-sm">{texto}</p>
    </div>
  );
}

export function SinRegistros({ titulo, descripcion, accion }: { titulo: string; descripcion?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <Inbox className="text-slate-400" size={36} />
      <p className="font-semibold text-slate-700">{titulo}</p>
      {descripcion && <p className="max-w-sm text-sm text-slate-500">{descripcion}</p>}
      {accion && <div className="mt-3">{accion}</div>}
    </div>
  );
}

export function ErrorAlCargar({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-16 text-center">
      <AlertTriangle className="text-red-500" size={36} />
      <p className="font-semibold text-slate-700">Error al cargar la información</p>
      <p className="text-sm text-slate-500">{mensaje}</p>
      {onReintentar && (
        <button onClick={onReintentar} className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function RegistroExitoso({ mensaje }: { mensaje: string }) {
  return (
    <div role="status" className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
      <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
      <p className="text-sm font-medium">{mensaje}</p>
    </div>
  );
}

export function ErrorValidacion({ mensaje }: { mensaje: string }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
      <XCircle size={20} className="mt-0.5 shrink-0" />
      <p className="text-sm font-medium">{mensaje}</p>
    </div>
  );
}
