// Eliminar cuenta: aviso y contraseña
import { Alert } from 'react-native';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import EliminarCuenta from '../../src/components/EliminarCuenta';
import { eliminarCuenta } from '../../src/services/auth';

jest.mock('../../src/services/auth', () => ({ eliminarCuenta: jest.fn() }));

const eliminarMock = eliminarCuenta as jest.Mock;
beforeEach(() => eliminarMock.mockReset());
afterEach(() => jest.restoreAllMocks());

/** Presiona Eliminar y elige un botón */
async function elegir(opcion: 'Cancelar' | 'Eliminar') {
  const alerta = jest.spyOn(Alert, 'alert');
  const usuario = userEvent.setup();
  await render(<EliminarCuenta />);
  await usuario.press(screen.getByText('Eliminar mi cuenta'));
  // Último aviso mostrado
  const botones = alerta.mock.calls[alerta.mock.calls.length - 1][2]!;
  await act(async () => {
    botones.find((b) => b.text === opcion)?.onPress?.();
  });
  return usuario;
}

test('CB-CTA-1 elegir Cancelar: no pide contraseña ni elimina', async () => {
  await elegir('Cancelar');
  expect(screen.queryByPlaceholderText('Tu contraseña')).toBeNull();
  expect(eliminarMock).not.toHaveBeenCalled();
});

test('CB-CTA-2 elegir Eliminar y escribir la contraseña: elimina la cuenta', async () => {
  eliminarMock.mockResolvedValue(undefined);
  const usuario = await elegir('Eliminar');
  await usuario.type(screen.getByPlaceholderText('Tu contraseña'), 'secreta123');
  await usuario.press(screen.getByText('Confirmar eliminación'));
  expect(eliminarMock).toHaveBeenCalledWith('secreta123');
});

test('CB-CTA-3 sin contraseña: no elimina', async () => {
  await elegir('Eliminar');
  await userEvent.setup().press(screen.getByText('Confirmar eliminación'));
  expect(screen.getByText('Escribe tu contraseña para confirmar.')).toBeTruthy();
  expect(eliminarMock).not.toHaveBeenCalled();
});

test('CB-CTA-4 contraseña incorrecta: muestra el error y no sale', async () => {
  eliminarMock.mockRejectedValue({ code: 'auth/invalid-credential' });
  const usuario = await elegir('Eliminar');
  await usuario.type(screen.getByPlaceholderText('Tu contraseña'), 'mala');
  await usuario.press(screen.getByText('Confirmar eliminación'));
  expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
});
