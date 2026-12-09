// Moderación y roles
// firestore.rules también exige esAdmin()
import type { Reporte } from '../types/modelos';

/** Solo un admin ve Administración */
export const puedeModerar = (rol?: string) => rol === 'admin';

/** Quita lo que un admin ocultó */
export function soloVisibles<T extends object>(lista: T[]): T[] {
  return lista.filter((x) => !('oculto' in x && x.oculto === true));
}

/** Solo un admin cambia roles, nunca el suyo */
export function puedeCambiarRol(actor: { uid: string; rol: string }, objetivoUid: string): boolean {
  if (actor.rol !== 'admin') return false;
  return actor.uid !== objetivoUid;
}

/** Reportes pendientes, más recientes primero */
export const reportesPendientes = (reportes: Reporte[]) =>
  reportes.filter((r) => r.estado === 'pendiente').sort((a, b) => b.fecha - a.fecha);

/** Reportes pendientes del mismo mensaje */
export const reportesDelMismoContenido = (reportes: Reporte[], contenidoId: string) =>
  reportesPendientes(reportes)
    .filter((r) => r.contenidoId === contenidoId)
    .map((r) => r.id);
