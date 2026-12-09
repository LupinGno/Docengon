// Recuperar contraseña
import { render, screen, userEvent } from '@testing-library/react-native';
import Recuperar from '../../src/app/(auth)/recuperar';
import { restablecerContrasena } from '../../src/services/auth';
import { MENSAJE_RECUPERAR } from '../../src/lib/perfil';

jest.mock('../../src/services/auth', () => ({ restablecerContrasena: jest.fn() }));
jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));

const restablecerMock = restablecerContrasena as jest.Mock;
beforeEach(() => restablecerMock.mockReset());

async function enviarCon(correo: string) {
  const usuario = userEvent.setup();
  await render(<Recuperar />);
  if (correo) await usuario.type(screen.getByPlaceholderText('Correo'), correo);
  await usuario.press(screen.getByText('Enviar enlace'));
}

test('CB-REC-1 correo inválido: error y no llama al servicio', async () => {
  await enviarCon('no-es-correo');
  expect(screen.getByText('Escribe un correo válido.')).toBeTruthy();
  expect(restablecerMock).not.toHaveBeenCalled();
});

test('CB-REC-2 la cuenta no existe: muestra el mismo mensaje neutro', async () => {
  restablecerMock.mockRejectedValue({ code: 'auth/user-not-found' });
  await enviarCon('nadie@ugto.mx');
  expect(await screen.findByText(MENSAJE_RECUPERAR)).toBeTruthy();
  expect(screen.queryByText(/no existe|no encontrado/i)).toBeNull();
});

test('CB-REC-3 la cuenta existe: llama al servicio y muestra el mismo mensaje', async () => {
  restablecerMock.mockResolvedValue(undefined);
  await enviarCon('docente@ugto.mx');
  expect(restablecerMock).toHaveBeenCalledWith('docente@ugto.mx');
  expect(await screen.findByText(MENSAJE_RECUPERAR)).toBeTruthy();
});
