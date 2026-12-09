// Caja blanca
import {
  puedeCambiarRol,
  puedeModerar,
  reportesDelMismoContenido,
  reportesPendientes,
  soloVisibles,
} from '../../src/lib/moderacion';
import type { Reporte } from '../../src/types/modelos';

describe('soloVisibles y puedeModerar', () => {
  test('CB-MOD-1 elementos sin el campo oculto: todos visibles', () => {
    expect(soloVisibles([{ id: 'a' }, { id: 'b' }])).toHaveLength(2);
  });

  test('CB-MOD-2 oculto: false se ve', () => {
    expect(soloVisibles([{ id: 'a', oculto: false }])).toHaveLength(1);
  });

  test('CB-MOD-3 oculto: true no se ve', () => {
    expect(soloVisibles([{ id: 'a', oculto: true }, { id: 'b' }]).map((x) => x.id)).toEqual(['b']);
  });

  test('CB-MOD-4 solo el admin modera', () => {
    expect(puedeModerar('docente')).toBe(false);
    expect(puedeModerar(undefined)).toBe(false);
    expect(puedeModerar('admin')).toBe(true);
  });
});

describe('puedeCambiarRol: V(G) = 2', () => {
  test('CB-ROL-1 actor docente: no', () => {
    expect(puedeCambiarRol({ uid: 'a', rol: 'docente' }, 'b')).toBe(false);
  });

  test('CB-ROL-2 admin sobre sí mismo: no', () => {
    expect(puedeCambiarRol({ uid: 'a', rol: 'admin' }, 'a')).toBe(false);
  });

  test('CB-ROL-3 admin sobre otro: sí', () => {
    expect(puedeCambiarRol({ uid: 'a', rol: 'admin' }, 'b')).toBe(true);
  });
});

const reporte = (id: string, contenidoId: string, estado: Reporte['estado'], fecha: number): Reporte => ({
  id,
  tipo: 'mensaje',
  contenidoId,
  sala: 'yuriria-general',
  textoReportado: 'texto',
  autorMensajeId: 'autor',
  motivo: 'Spam',
  detalle: '',
  autorId: 'quien-reporta',
  estado,
  fecha,
});

test('CB-MOD-5 pendientes: sin resueltos ni descartados, el más reciente primero', () => {
  const lista = [reporte('r1', 'm1', 'pendiente', 1), reporte('r2', 'm1', 'resuelto', 2), reporte('r3', 'm2', 'pendiente', 3), reporte('r4', 'm3', 'descartado', 4)];
  expect(reportesPendientes(lista).map((r) => r.id)).toEqual(['r3', 'r1']);
});

test('CB-MOD-6 al ocultar un mensaje se resuelven todos sus reportes pendientes', () => {
  const lista = [reporte('r1', 'm1', 'pendiente', 1), reporte('r2', 'm1', 'pendiente', 2), reporte('r3', 'm2', 'pendiente', 3)];
  expect(reportesDelMismoContenido(lista, 'm1').sort()).toEqual(['r1', 'r2']);
});
