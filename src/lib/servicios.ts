// Servicios cercanos
import { filtrarPorDistancia, ordenarPorCercania } from './geo';
import type { Coordenada, TipoServicio } from '../types/modelos';

export const ETIQUETA_TIPO: Record<TipoServicio, string> = {
  farmacia: 'Farmacia',
  papeleria: 'Papelería',
  supermercado: 'Supermercado',
  parada: 'Parada de autobús',
};

/** Distancia máxima con ubicación */
export const DISTANCIA_MAX_KM = 10;

/** Formato: "9:00 a 21:00" */
const HORARIO = /^([01]?\d|2[0-3]):([0-5]\d)\s*a\s*([01]?\d|2[0-3]):([0-5]\d)$/;

/** true abierto, false cerrado, null sin horario */
export function estaAbierto(horario: string | undefined, ahora: Date): boolean | null {
  if (!horario) return null;
  const m = HORARIO.exec(horario.trim());
  if (!m) return null;
  const abre = Number(m[1]) * 60 + Number(m[2]);
  const cierra = Number(m[3]) * 60 + Number(m[4]);
  const actual = ahora.getHours() * 60 + ahora.getMinutes();
  if (cierra > abre) return actual >= abre && actual < cierra;
  return actual >= abre || actual < cierra; // cruza la medianoche
}

/** Texto de abierto o cerrado */
export function textoEstado(abierto: boolean | null): string {
  if (abierto === null) return 'Horario no disponible';
  return abierto ? 'Abierto ahora' : 'Cerrado';
}

/** Servicios sin coordenadas válidas */
export function sinCoordenadas<T extends { latitud: unknown; longitud: unknown }>(lista: T[]): T[] {
  return lista.filter((s) => !Number.isFinite(s.latitud) || !Number.isFinite(s.longitud));
}

/** Lista filtrada y ordenada por cercanía */
export function listaServicios<T extends Coordenada & { tipo: TipoServicio }>(
  servicios: T[],
  tipo: TipoServicio | 'todos',
  ubicacion: Coordenada | null,
): T[] {
  const delTipo = tipo === 'todos' ? servicios : servicios.filter((s) => s.tipo === tipo);
  if (!ubicacion) return delTipo;
  return ordenarPorCercania(filtrarPorDistancia(delTipo, ubicacion, DISTANCIA_MAX_KM), ubicacion);
}
