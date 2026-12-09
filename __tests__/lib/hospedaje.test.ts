// Caja blanca
import {
  armarHospedaje,
  type BorradorHospedaje,
  enlaceContacto,
  filtrarHospedajes,
  formatearPrecio,
  precioDeTexto,
  validarHospedaje,
} from '../../src/lib/hospedaje';
import { CENTRO_LOCALIDAD } from '../../src/lib/alertas';

const h = (id: string, localidad: string, tipo: string, precio: number) => ({ id, localidad, tipo, precio });
const LISTA = [
  h('y1', 'Yuriria', 'cuarto', 1500),
  h('y2', 'Yuriria', 'casa', 4000),
  h('u1', 'Uriangato', 'cuarto', 1999),
  h('u2', 'Uriangato', 'casa', 2500),
  h('m1', 'Moroleón', 'cuarto', 2501),
  h('m2', 'Moroleón', 'cuarto', 3000),
  h('m3', 'Moroleón', 'casa', 2800),
];
const ids = (l: { id: string }[]) => l.map((x) => x.id);

describe('filtrarHospedajes: V(G) = 9', () => {
  test('CB-HOS-1 sin filtros: todos', () => {
    expect(filtrarHospedajes(LISTA, {})).toHaveLength(7);
  });

  test('CB-HOS-2 localidad Uriangato: solo Uriangato', () => {
    expect(ids(filtrarHospedajes(LISTA, { localidad: 'Uriangato' }))).toEqual(['u1', 'u2']);
  });

  test('CB-HOS-3 tipo casa: solo casas', () => {
    expect(ids(filtrarHospedajes(LISTA, { tipo: 'casa' }))).toEqual(['y2', 'u2', 'm3']);
  });

  test('CB-HOS-4 precioMin 2000: excluye el de 1999', () => {
    expect(ids(filtrarHospedajes(LISTA, { precioMin: 2000 }))).not.toContain('u1');
  });

  test('CB-HOS-5 precioMax 2500: incluye el de 2500 exacto (límite)', () => {
    expect(ids(filtrarHospedajes(LISTA, { precioMax: 2500 }))).toContain('u2');
  });

  test('CB-HOS-6 precioMax 2500: excluye el de 2501', () => {
    expect(ids(filtrarHospedajes(LISTA, { precioMax: 2500 }))).not.toContain('m1');
  });

  test('CB-HOS-7 Moroleón + cuarto + máximo 3000: solo los que cumplen las 3', () => {
    expect(ids(filtrarHospedajes(LISTA, { localidad: 'Moroleón', tipo: 'cuarto', precioMax: 3000 }))).toEqual([
      'm1',
      'm2',
    ]);
  });

  test('CB-HOS-8 precioMin 0: no filtra de más (0 no es "sin filtro")', () => {
    expect(filtrarHospedajes(LISTA, { precioMin: 0 })).toHaveLength(7);
  });
});

describe('precioDeTexto y formatearPrecio', () => {
  test('CB-HOS-9 campo vacío o sin números: sin filtro', () => {
    expect(precioDeTexto('')).toBeUndefined();
    expect(precioDeTexto('abc')).toBeUndefined();
  });

  test('CB-HOS-10 con números: el número (ignora $ y comas)', () => {
    expect(precioDeTexto('$2,500')).toBe(2500);
    expect(precioDeTexto('0')).toBe(0);
  });

  test('CB-HOS-11 formato de precio', () => {
    expect(formatearPrecio(2500)).toBe('$2,500 / mes');
  });
});

describe('enlaceContacto: V(G) = 2', () => {
  test('CB-CTO-1 WhatsApp con espacios en el número', () => {
    expect(enlaceContacto('445 123 4567', 'whatsapp')).toBe('https://wa.me/524451234567');
  });

  test('CB-CTO-2 llamar', () => {
    expect(enlaceContacto('4451234567', 'llamar')).toBe('tel:4451234567');
  });
});

const valido: BorradorHospedaje = {
  titulo: 'Cuarto amueblado cerca del centro',
  tipo: 'cuarto',
  localidad: 'Yuriria',
  precio: 1800,
  descripcion: 'Cuarto con baño propio, agua caliente e internet.',
  contacto: '445 123 4567',
  consentimiento: true,
};

describe('validarHospedaje: V(G) = 8', () => {
  test('CB-HPV-1 sin título', () => {
    expect(validarHospedaje({ ...valido, titulo: '   ' })).toBe('Escribe un título.');
  });

  test('CB-HPV-2 tipo inválido', () => {
    expect(validarHospedaje({ ...valido, tipo: '' })).toBe('Elige cuarto o casa.');
  });

  test('CB-HPV-3 sin localidad', () => {
    expect(validarHospedaje({ ...valido, localidad: '' })).toBe('Elige la localidad.');
  });

  test('CB-HPV-4 precio 0', () => {
    expect(validarHospedaje({ ...valido, precio: 0 })).toBe('Escribe un precio mayor a 0.');
  });

  test('CB-HPV-5 descripción de menos de 20 caracteres', () => {
    expect(validarHospedaje({ ...valido, descripcion: 'Cuarto chico' })).toBe(
      'Describe el lugar (mínimo 20 caracteres).',
    );
  });

  test('CB-HPV-6 teléfono con letras', () => {
    expect(validarHospedaje({ ...valido, contacto: 'sin teléfono' })).toBe('El teléfono debe tener 10 dígitos.');
  });

  test('CB-HPV-7 precio NaN (campo vacío)', () => {
    expect(validarHospedaje({ ...valido, precio: Number.NaN })).toBe('Escribe un precio mayor a 0.');
  });

  test('CB-HPV-8 teléfono de 9 dígitos (límite)', () => {
    expect(validarHospedaje({ ...valido, contacto: '445123456' })).toBe('El teléfono debe tener 10 dígitos.');
  });

  test('CB-HPV-9 todo válido', () => {
    expect(validarHospedaje(valido)).toBeNull();
  });

  test('CB-HPV-10 sin consentimiento del arrendador', () => {
    expect(validarHospedaje({ ...valido, consentimiento: false })).toBe(
      'Confirma que el arrendador aceptó publicar su teléfono.',
    );
  });
});

describe('armarHospedaje: V(G) = 2', () => {
  test('CB-HPV-11 con ubicación marcada: la usa; teléfono solo con dígitos', () => {
    const d = armarHospedaje({ ...valido, titulo: '  Cuarto  ' }, { latitud: 20.21, longitud: -101.13 });
    expect(d).toEqual({
      titulo: 'Cuarto',
      tipo: 'cuarto',
      localidad: 'Yuriria',
      precio: 1800,
      descripcion: valido.descripcion,
      contacto: '4451234567',
      consentimiento: true,
      latitud: 20.21,
      longitud: -101.13,
    });
  });

  test('CB-HPV-12 sin ubicación: centro de la localidad', () => {
    const d = armarHospedaje({ ...valido, localidad: 'Moroleón' }, null);
    expect([d.latitud, d.longitud]).toEqual([CENTRO_LOCALIDAD.Moroleón.latitud, CENTRO_LOCALIDAD.Moroleón.longitud]);
  });
});
