import type { Flag } from '../constants/flags';

/** flags */
export function opcionesVisibles<T extends { flag?: Flag }>(
  opciones: T[],
  flags: Record<Flag, boolean>,
): T[] {
  return opciones.filter((o) => !o.flag || flags[o.flag]);
}
