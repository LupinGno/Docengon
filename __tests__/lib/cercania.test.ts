// Caja blanca: aviso al acercarse a una zona con alerta (RF-33).
// Ver docs/pruebas-caja-blanca.md, sección 29.
import {
  alertasPorAvisar,
  avisoDeCercania,
  debeAvisarCercania,
  distanciaM,
  esAvisoDeCercania,
  RADIO_AVISO_M,
} from '../../src/lib/cercania';

// Centro de Yuriria. 0.001° de latitud ≈ 111 m.
const aqui = { latitud: 20.2108, longitud: -101.1328 };
const alerta = (id: string, dLat: number, extra: object = {}) => ({
  id,
  tipo: 'crimen_organizado' as const,
  nivel: 'alto' as const,
  latitud: aqui.latitud + dLat,
  longitud: aqui.longitud,
  autorId: 'otro',
  ...extra,
});
const ninguna = new Set<string>();

describe('debeAvisarCercania: V(G) = 6', () => {
  test('CB-CER-1 ya se avisó de esa alerta: no', () => {
    expect(debeAvisarCercania(alerta('a', 0.001), aqui, 'yo', new Set(['a']))).toBe(false);
  });

  test('CB-CER-2 la publicó el mismo docente: no', () => {
    expect(debeAvisarCercania(alerta('a', 0.001, { autorId: 'yo' }), aqui, 'yo', ninguna)).toBe(false);
  });

  test('CB-CER-3 un admin la ocultó: no', () => {
    expect(debeAvisarCercania(alerta('a', 0.001, { oculto: true }), aqui, 'yo', ninguna)).toBe(false);
  });

  test('CB-CER-4 riesgo bajo: no', () => {
    expect(debeAvisarCercania(alerta('a', 0.001, { nivel: 'bajo' }), aqui, 'yo', ninguna)).toBe(false);
  });

  test('CB-CER-5 a más de 500 m (unos 555 m): no', () => {
    expect(debeAvisarCercania(alerta('a', 0.005), aqui, 'yo', ninguna)).toBe(false);
  });

  test('CB-CER-6 riesgo alto o medio a menos de 500 m: sí', () => {
    expect(debeAvisarCercania(alerta('a', 0.001), aqui, 'yo', ninguna)).toBe(true);
    expect(debeAvisarCercania(alerta('b', 0.002, { nivel: 'medio' }), aqui, 'yo', ninguna)).toBe(true);
  });
});

test('CB-CER-7 alertasPorAvisar: solo las que tocan, de la más cercana a la más lejana', () => {
  const lista = [alerta('lejos', 0.004), alerta('fuera', 0.01), alerta('cerca', 0.001), alerta('baja', 0.001, { nivel: 'bajo' })];
  expect(alertasPorAvisar(lista, aqui, 'yo', ninguna).map((a) => a.id)).toEqual(['cerca', 'lejos']);
});

test('CB-CER-8 el límite: a 500 m exactos sí avisa', () => {
  // Se busca la latitud que da exactamente RADIO_AVISO_M
  let d = 0;
  while (distanciaM(aqui, alerta('x', d)) < RADIO_AVISO_M) d += 0.000001;
  expect(distanciaM(aqui, alerta('x', d))).toBe(RADIO_AVISO_M);
  expect(debeAvisarCercania(alerta('x', d), aqui, 'yo', ninguna)).toBe(true);
});

test('CB-CER-9 texto de la notificación', () => {
  const aviso = avisoDeCercania(alerta('a', 0.001), aqui);
  expect(aviso.title).toBe('⚠️ Zona con alerta cerca');
  expect(aviso.body).toMatch(/^Crimen organizado · riesgo alto · a 1\d\d m de ti$/);
  expect(aviso.data).toEqual({ tipo: 'cercania', alertaId: 'a' });
});

test('CB-CER-10 esAvisoDeCercania distingue los avisos de cercanía de los del chat', () => {
  expect(esAvisoDeCercania({ tipo: 'cercania', alertaId: 'a' })).toBe(true);
  expect(esAvisoDeCercania({ region: 'Yuriria', tema: 'general' })).toBe(false);
  expect(esAvisoDeCercania(null)).toBe(false);
  expect(esAvisoDeCercania('texto')).toBe(false);
});
