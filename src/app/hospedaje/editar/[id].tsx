// Editar un hospedaje (autor o admin)
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { actualizar, escucharDoc } from '../../../services/db';
import { useAuth } from '../../../context/AuthContext';
import type { Hospedaje } from '../../../types/modelos';
import { estilos } from '../../../constants/tema';
import { puedeEditar } from '../../../lib/permisos';
import FormularioHospedaje from '../../../components/FormularioHospedaje';
import type { DatosHospedaje } from '../../../lib/hospedaje';

export default function EditarHospedaje() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actor } = useAuth();
  const [hospedaje, setHospedaje] = useState<Hospedaje | null | undefined>(undefined); // undefined = cargando

  useEffect(() => escucharDoc<Hospedaje>('hospedajes', id, setHospedaje), [id]);

  async function guardar(datos: DatosHospedaje) {
    await actualizar('hospedajes', id, datos);
    router.back();
  }

  let contenido;
  if (hospedaje === undefined) {
    contenido = <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  } else if (!hospedaje || !puedeEditar(hospedaje.autorId, actor)) {
    contenido = (
      <View style={estilos.centrado}>
        <Text style={estilos.subtitulo}>Solo quien lo publicó puede editar este hospedaje.</Text>
      </View>
    );
  } else {
    contenido = <FormularioHospedaje inicial={hospedaje} textoBoton="Guardar cambios" onGuardar={guardar} />;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Editar hospedaje', headerBackTitle: 'Atrás' }} />
      {contenido}
    </>
  );
}
