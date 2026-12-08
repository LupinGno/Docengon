// Filtros y preferencias del mapa
import { distanciaKm } from './geo';
import type { CategoriaPunto, Coordenada } from '../types/modelos';

/** Capas que se prenden y apagan */
export type CapaMapa = CategoriaPunto | 'transporte';

export type PreferenciasMapa = {
  categorias: CapaMapa[];
  radioKm: number; // 0 = sin límite ("Todos")
  zoomDelta: number; // latitudeDelta inicial del mapa
};

export const PREFERENCIAS_DEFECTO: PreferenciasMapa = {
  categorias: ['interes', 'riesgo', 'referencia', 'transporte'],
  radioKm: 0,
  zoomDelta: 0.18,
};

/** Opciones de distancia */
export const RADIOS_KM = [1, 5, 10, 0];

/** Completa con valores por defecto */
export function preferenciasConDefecto(guardadas?: Partial<PreferenciasMapa>): PreferenciasMapa {
  const p = guardadas ?? {};
  return {
    categorias: p.categorias ?? PREFERENCIAS_DEFECTO.categorias,
    radioKm: p.radioKm ?? PREFERENCIAS_DEFECTO.radioKm,
    zoomDelta: p.zoomDelta ?? PREFERENCIAS_DEFECTO.zoomDelta,
  };
}

/** Filtro por categoría y distancia */
export function puntosVisibles<T extends Coordenada & { categoria: CapaMapa }>(
  puntos: T[],
  f: { categorias: CapaMapa[]; radioKm: number; ubicacion: Coordenada | null },
): T[] {
  return puntos.filter((p) => {
    if (!f.categorias.includes(p.categoria)) return false;
    if (f.radioKm === 0 || !f.ubicacion) return true;
    return distanciaKm(f.ubicacion, p) <= f.radioKm;
  });
}

/** Agrega o quita un valor */
export function alternar<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor];
}

/** ¿Cambió el zoom más de 10 %? */
export function zoomCambio(anterior: number, nuevo: number): boolean {
  return Math.abs(nuevo - anterior) / anterior > 0.1;
}

/** Texto del chip de distancia */
export const etiquetaRadio = (km: number) => (km === 0 ? 'Todos' : `${km} km`);

/** Mensaje de la barra inferior */
export function avisoMapa(permitida: boolean, radioKm: number, ubicacion: Coordenada | null): string {
  if (radioKm > 0 && !ubicacion) return 'Activa la ubicación para filtrar por distancia.';
  if (!permitida) return 'Activa la ubicación para ver tu posición (opcional). Mantén presionado el mapa para agregar.';
  return 'Mantén presionado el mapa para agregar.';
}
