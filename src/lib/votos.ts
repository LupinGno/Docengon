// Confirmar y desmentir alertas
// Un voto por docente: alertas/{alertaId}/votos/{uid}

export type TipoVoto = 'confirma' | 'desmiente';

export type Voto = {
  id: string; // uid de quien votó
  voto: TipoVoto;
  fecha: number;
};

export type EstadoAlerta = 'sin_verificar' | 'en_duda' | 'confirmada';

export const NOMBRE_ESTADO: Record<EstadoAlerta, string> = {
  sin_verificar: 'Sin verificar',
  en_duda: 'En duda',
  confirmada: 'Confirmada',
};

export type Conteo = { confirmaciones: number; desmentidos: number };

/** Cuenta confirmaciones y desmentidos */
export function contarVotos(votos: Voto[]): Conteo {
  let confirmaciones = 0;
  let desmentidos = 0;
  for (const v of votos) {
    if (v.voto === 'confirma') confirmaciones++;
    else desmentidos++;
  }
  return { confirmaciones, desmentidos };
}

/** Estado de la alerta según sus votos */
export function estadoAlerta({ confirmaciones, desmentidos }: Conteo): EstadoAlerta {
  if (confirmaciones + desmentidos === 0) return 'sin_verificar';
  if (confirmaciones > desmentidos) return 'confirmada';
  return 'en_duda';
}

/** El autor no vota su alerta y sin sesión no se vota */
export function puedeVotar(autorId: string, uid: string | null): boolean {
  return uid !== null && uid !== autorId;
}

/** Mismo voto lo quita, el otro lo cambia */
export function siguienteVoto(actual: TipoVoto | null, elegido: TipoVoto): TipoVoto | null {
  return actual === elegido ? null : elegido;
}
