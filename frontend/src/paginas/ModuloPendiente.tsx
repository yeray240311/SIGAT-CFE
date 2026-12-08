export default function ModuloPendiente({ titulo }: { titulo: string }) {
  return (
    <section>
      <p className="mb-2 text-sm font-medium text-sky-700">Módulo</p>
      <h1 className="text-3xl font-bold">{titulo}</h1>
      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
        Módulo preparado para la siguiente tarea de desarrollo.
      </div>
    </section>
  );
}
