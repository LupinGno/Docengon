// RF-33: aviso al acercarse a una zona con alerta. Responsable: Carlos.
// Lógica pura: no depende de React, Expo ni Firebase, por eso es fácil de probar.
// La usa src/components/AvisosCercania.tsx.
import type { Alerta, Coordenada, NivelRiesgo } from '../types/modelos';
import { distanciaKm } from './geo';
import { NOMBRE_TIPO } from './alertas';

/** A qué distancia se avisa, en metros. La zona del mapa mide 300 m (RADIO_ZONA_M); se avisa un poco antes. */
export const RADIO_AVISO_M = 500;

/** Solo se avisa de alertas de riesgo alto o medio, para no saturar con avisos de riesgo bajo. */
export const NIVELES_AVISO: NivelRiesgo[] = ['alto', 'medio'];

type AlertaAviso = Pick<Alerta, 'id' | 'tipo' | 'nivel' | 'latitud' | 'longitud' | 'autorId'> & { oculto?: boolean };

/** Distancia en metros, redondeada. V(G) = 1. */
export const distanciaM = (a: Coordenada, b: Coordenada) => Math.round(distanciaKm(a, b) * 1000);

/**
 * ¿Hay que avisar de esta alerta? No, si: ya se avisó, la publicó el mismo docente,
 * un admin la ocultó, es de riesgo bajo o está lejos.
 * Caja blanca: 5 if → V(G) = 6.
 */
export function debeAvisarCercania(
  a: AlertaAviso,
  ubicacion: Coordenada,
  uid: string,
  yaAvisadas: ReadonlySet<string>,
): boolean {
  if (yaAvisadas.has(a.id)) return false;
  if (a.autorId === uid) return false;
  if (a.oculto) return false;
  if (!NIVELES_AVISO.includes(a.nivel)) return false;
  if (distanciaM(ubicacion, a) > RADIO_AVISO_M) return false;
  return true;
}

/** Alertas de las que hay que avisar ahora, de la más cercana a la más lejana. V(G) = 1. */
export function alertasPorAvisar<T extends AlertaAviso>(
  alertas: T[],
  ubicacion: Coordenada,
  uid: string,
  yaAvisadas: ReadonlySet<string>,
): T[] {
  return alertas
    .filter((a) => debeAvisarCercania(a, ubicacion, uid, yaAvisadas))
    .sort((x, y) => distanciaM(ubicacion, x) - distanciaM(ubicacion, y));
}

/** Texto de la notificación. `data.tipo` permite abrir el mapa al tocarla. V(G) = 1. */
export function avisoDeCercania(a: AlertaAviso, ubicacion: Coordenada) {
  return {
    title: '⚠️ Zona con alerta cerca',
    body: `${NOMBRE_TIPO[a.tipo]} · riesgo ${a.nivel} · a ${distanciaM(ubicacion, a)} m de ti`,
    data: { tipo: 'cercania', alertaId: a.id },
  };
}

/** ¿La notificación tocada es de cercanía? Caja blanca: 2 && → V(G) = 3. */
export function esAvisoDeCercania(data: unknown): boolean {
  return typeof data === 'object' && data !== null && (data as { tipo?: unknown }).tipo === 'cercania';
}
