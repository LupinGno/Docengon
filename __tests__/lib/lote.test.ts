// Caja blanca
import {
  armarFilaHospedaje,
  armarServicio,
  operacionDeFila,
  validarFilaHospedaje,
  validarLote,
  validarServicio,
  type FilaServicio,
} from '../../src/lib/lote';
import { CENTRO_LOCALIDAD } from '../../src/lib/alertas';

const noVacio = (x: string) => (x ? null : 'vacío');

describe('validarLote: V(G) = 2', () => {
  test('CB-LOT-1 lista vacía: sin válidas ni errores', () => {
    expect(validarLote([], noVacio)).toEqual({ validas: [], errores: [] });
  });

  test('CB-LOT-2 tres filas válidas', () => {
    expect(validarLote(['a', 'b', 'c'], noVacio)).toEqual({ validas: ['a', 'b', 'c'], errores: [] });
  });

  test('CB-LOT-3 la fila 2 es inválida: error con fila 2 (se cuenta desde 1)', () => {
    expect(validarLote(['a', '', 'c'], noVacio).errores).toEqual([{ fila: 2, mensaje: 'vacío' }]);
  });
});

describe('operacionDeFila: V(G) = 2', () => {
  test('CB-LOT-4 fila con id: actualizar', () => {
    expect(operacionDeFila({ id: 'lote-s01' })).toBe('actualizar');
  });

  test('CB-LOT-5 fila sin id: crear', () => {
    expect(operacionDeFila({})).toBe('crear');
  });
});

const servicio: FilaServicio = {
  id: 'lote-s01',
  nombre: 'Farmacia del Centro',
  tipo: 'farmacia',
  latitud: 20.21,
  longitud: -101.13,
  horario: '9:00 a 21:00',
  telefono: '445 123 4567',
};

describe('validarServicio: V(G) = 10', () => {
  test('CB-SRL-1 sin nombre (vacío o que no es texto)', () => {
    expect(validarServicio({ ...servicio, nombre: '  ' })).toBe('Falta el nombre.');
    expect(validarServicio({ ...servicio, nombre: undefined as unknown as string })).toBe('Falta el nombre.');
  });

  test('CB-SRL-2 tipo inválido', () => {
    expect(validarServicio({ ...servicio, tipo: 'hospital' })).toMatch(/^Tipo inválido/);
  });

  test('CB-SRL-3 sin coordenadas (latitud o longitud)', () => {
    expect(validarServicio({ ...servicio, latitud: '20' as unknown as number })).toBe('Faltan latitud y longitud (números).');
    expect(validarServicio({ ...servicio, longitud: undefined as unknown as number })).toBe(
      'Faltan latitud y longitud (números).',
    );
  });

  test('CB-SRL-4 horario con formato incorrecto', () => {
    expect(validarServicio({ ...servicio, horario: '9 a 21' })).toBe('El horario debe tener el formato "9:00 a 21:00".');
  });

  test('CB-SRL-5 teléfono de 9 dígitos', () => {
    expect(validarServicio({ ...servicio, telefono: '445123456' })).toBe('El teléfono debe tener 10 dígitos.');
  });

  test('CB-SRL-6 válido, con y sin los campos opcionales', () => {
    expect(validarServicio(servicio)).toBeNull();
    expect(validarServicio({ nombre: 'OXXO', tipo: 'supermercado', latitud: 20.2, longitud: -101.1 })).toBeNull();
  });
});

describe('armar lo que se guarda', () => {
  test('CB-LOT-6 servicio: sin id, sin campos vacíos, teléfono solo con dígitos y con autorId', () => {
    expect(armarServicio(servicio, 'admin1')).toEqual({
      nombre: 'Farmacia del Centro',
      tipo: 'farmacia',
      latitud: 20.21,
      longitud: -101.13,
      horario: '9:00 a 21:00',
      telefono: '4451234567',
      autorId: 'admin1',
    });
    expect(armarServicio({ nombre: 'OXXO', tipo: 'supermercado', latitud: 20.2, longitud: -101.1 }, 'a')).not.toHaveProperty(
      'telefono',
    );
  });

  const hospedaje = {
    titulo: 'Cuarto amueblado',
    tipo: 'cuarto',
    localidad: 'Uriangato',
    precio: 2000,
    descripcion: 'Cuarto con baño propio e internet incluido.',
    contacto: '4451234567',
    consentimiento: true,
  };

  test('CB-LOT-7 hospedaje sin consentimiento: no pasa', () => {
    expect(validarFilaHospedaje({ ...hospedaje, consentimiento: false })).toMatch(/arrendador/);
    expect(validarFilaHospedaje(hospedaje)).toBeNull();
  });

  test('CB-LOT-8 hospedaje con y sin coordenadas', () => {
    const con = armarFilaHospedaje({ ...hospedaje, latitud: 20.14, longitud: -101.17 }, 'admin1', 5);
    expect([con.latitud, con.longitud, con.autorId, con.fecha]).toEqual([20.14, -101.17, 'admin1', 5]);
    const sin = armarFilaHospedaje(hospedaje, 'admin1', 5);
    expect([sin.latitud, sin.longitud]).toEqual([CENTRO_LOCALIDAD.Uriangato.latitud, CENTRO_LOCALIDAD.Uriangato.longitud]);
  });
});
