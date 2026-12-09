// Revisa los archivos de ejemplo de datos/
import servicios from '../../datos/servicios-prueba.json';
import conErrores from '../../datos/servicios-con-errores.json';
import { validarLote, validarServicio } from '../../src/lib/lote';

test('el lote de prueba trae 10 servicios válidos, todos con id (volver a cargarlo no duplica)', () => {
  const { validas, errores } = validarLote(servicios, validarServicio);
  expect(errores).toEqual([]);
  expect(validas).toHaveLength(10);
  expect(servicios.every((s) => s.id)).toBe(true);
});

test('el lote con errores marca las filas 2 y 3 (y por eso no se sube nada)', () => {
  const { errores } = validarLote(conErrores, validarServicio);
  expect(errores.map((e) => e.fila)).toEqual([2, 3]);
});
