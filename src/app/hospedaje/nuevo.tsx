// Publicar un hospedaje
import { router, Stack } from 'expo-router';
import { crear } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import FormularioHospedaje from '../../components/FormularioHospedaje';
import type { DatosHospedaje } from '../../lib/hospedaje';

export default function NuevoHospedaje() {
  const { usuario } = useAuth();

  async function publicar(datos: DatosHospedaje) {
    if (!usuario) return;
    await crear('hospedajes', { ...datos, autorId: usuario.uid, fecha: Date.now() });
    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Publicar hospedaje', headerBackTitle: 'Atrás' }} />
      <FormularioHospedaje textoBoton="Publicar" onGuardar={publicar} />
    </>
  );
}
