// Caja blanca
import { alternarNivel, enlaceSoporte, normalizarAreas, validarPerfil } from '../../src/lib/perfil';

const valido = { nombre: 'Carlos López', institucion: 'Primaria Benito Juárez', niveles: ['Primaria'] };

describe('validarPerfil: V(G) = 4', () => {
  test('CB-PER-1 sin nombre', () => {
    expect(validarPerfil({ ...valido, nombre: '  ' })).toBe('Escribe tu nombre de referencia.');
  });

  test('CB-PER-2 sin institución', () => {
    expect(validarPerfil({ ...valido, institucion: '' })).toBe('Escribe tu institución.');
  });

  test('CB-PER-3 sin niveles', () => {
    expect(validarPerfil({ ...valido, niveles: [] })).toBe('Elige al menos un nivel.');
  });

  test('CB-PER-4 todo válido', () => {
    expect(validarPerfil(valido)).toBeNull();
  });
});

test('CB-PER-5 normalizarAreas quita vacíos, espacios y repetidos', () => {
  expect(normalizarAreas('Matemáticas, , Física,Matemáticas')).toEqual(['Matemáticas', 'Física']);
  expect(normalizarAreas('')).toEqual([]);
});

test('CB-PER-6 enlaceSoporte codifica el correo y el asunto', () => {
  const enlace = enlaceSoporte('a b@x.mx');
  expect(enlace.startsWith('mailto:')).toBe(true);
  expect(enlace).toContain('a%20b%40x.mx');
  expect(enlace).toContain('Cuenta%20bloqueada');
});

test('CB-PER-7 alternarNivel agrega si no está y quita si ya está', () => {
  expect(alternarNivel(['Primaria'], 'Secundaria')).toEqual(['Primaria', 'Secundaria']);
  expect(alternarNivel(['Primaria', 'Secundaria'], 'Primaria')).toEqual(['Secundaria']);
});
