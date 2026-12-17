/** Catálogo de ubicaciones de CFE Zona Campeche. Es la fuente única para formularios, filtros y reportes. */
export const UBICACIONES = [
  'Zona Campeche Comercial',
  'Zona Campeche Agencia',
  'Agencia Plaza de Mar',
  'Agencia Santa Lucía',
  'CAC Santa Lucía',
  'CAC Plaza de Mar',
] as const;

export type Ubicacion = (typeof UBICACIONES)[number];

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

/** Devuelve el nombre oficial de la ubicación (ignora mayúsculas y acentos) o null si no pertenece al catálogo. */
export function ubicacionOficial(texto: string): Ubicacion | null {
  const buscado = normalizar(texto);
  return UBICACIONES.find((u) => normalizar(u) === buscado) ?? null;
}
