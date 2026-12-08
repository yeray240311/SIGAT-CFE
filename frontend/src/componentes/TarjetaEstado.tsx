interface Props {
  etiqueta: string;
  valor: string | number;
  ayuda?: string;
}

export default function TarjetaEstado({ etiqueta, valor, ayuda }: Props) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{etiqueta}</p>
      <p className="mt-3 text-3xl font-bold text-slate-900">{valor}</p>
      {ayuda && <p className="mt-2 text-xs text-slate-500">{ayuda}</p>}
    </article>
  );
}
