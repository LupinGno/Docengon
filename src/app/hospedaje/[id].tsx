// Ficha de hospedaje con Llamar y WhatsApp
// El autor o un admin ven Editar y Eliminar
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { eliminar, escucharDoc } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import type { Hospedaje } from '../../types/modelos';
import { colores, estilos } from '../../constants/tema';
import { puedeEditar } from '../../lib/permisos';
import { enlaceContacto, formatearPrecio, NOMBRE_TIPO_HOSPEDAJE } from '../../lib/hospedaje';

async function contactar(telefono: string, medio: 'llamar' | 'whatsapp') {
  try {
    await Linking.openURL(enlaceContacto(telefono, medio));
  } catch {
    Alert.alert(
      'No se pudo abrir',
      medio === 'whatsapp' ? 'No se encontró WhatsApp. Usa Llamar.' : 'Este dispositivo no puede hacer llamadas.',
    );
  }
}

export default function FichaHospedaje() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actor } = useAuth();
  const [h, setH] = useState<Hospedaje | null | undefined>(undefined); // undefined = cargando

  useEffect(() => escucharDoc<Hospedaje>('hospedajes', id, setH), [id]);

  function confirmarEliminar() {
    Alert.alert('Eliminar hospedaje', '¿Seguro que quieres eliminarlo? No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminar('hospedajes', id);
            router.back();
          } catch {
            Alert.alert('No se pudo eliminar', 'Revisa tu conexión e intenta de nuevo.');
          }
        },
      },
    ]);
  }

  if (h === undefined) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  if (h === null) {
    return (
      <View style={estilos.centrado}>
        <Stack.Screen options={{ headerShown: true, title: 'Hospedaje', headerBackTitle: 'Atrás' }} />
        <Text style={estilos.subtitulo}>Este hospedaje ya no existe.</Text>
      </View>
    );
  }

  const pin = { latitude: h.latitud, longitude: h.longitud };

  return (
    <ScrollView
      style={{ backgroundColor: colores.fondo }}
      contentContainerStyle={{ padding: 20 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ headerShown: true, title: 'Hospedaje', headerBackTitle: 'Atrás' }} />

      <Text style={estilos.subtitulo}>{h.titulo}</Text>
      <Text style={styles.datos}>
        {NOMBRE_TIPO_HOSPEDAJE[h.tipo]} · {h.localidad}
      </Text>
      <Text style={styles.precio}>{formatearPrecio(h.precio)}</Text>
      <Text style={{ marginBottom: 12 }}>{h.descripcion}</Text>

      <View style={styles.mapa} pointerEvents="none">
        <MapView style={StyleSheet.absoluteFill} initialRegion={{ ...pin, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
          <Marker coordinate={pin} />
        </MapView>
      </View>

      <Text style={styles.etiqueta}>Contactar al arrendador</Text>
      <View style={styles.botones}>
        <Pressable style={[estilos.boton, styles.boton]} onPress={() => contactar(h.contacto, 'llamar')}>
          <Text style={estilos.textoBoton}>Llamar</Text>
        </Pressable>
        <Pressable style={[estilos.boton, styles.boton, styles.whatsapp]} onPress={() => contactar(h.contacto, 'whatsapp')}>
          <Text style={estilos.textoBoton}>WhatsApp</Text>
        </Pressable>
      </View>
      <Text style={styles.aviso}>
        DocenGo solo muestra la información. Confirma precio y condiciones directamente con el arrendador.
      </Text>

      {puedeEditar(h.autorId, actor) ? (
        <>
          <Pressable
            style={[estilos.boton, { marginTop: 16 }]}
            onPress={() => router.push({ pathname: '/hospedaje/editar/[id]', params: { id } })}
          >
            <Text style={estilos.textoBoton}>Editar</Text>
          </Pressable>
          <Pressable onPress={confirmarEliminar}>
            <Text style={[estilos.enlace, { color: colores.error }]}>Eliminar hospedaje</Text>
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  datos: { color: colores.primario, marginBottom: 4 },
  precio: { fontSize: 18, fontWeight: '700', color: colores.texto, marginBottom: 8 },
  etiqueta: { fontWeight: '600', color: colores.textoSuave, marginBottom: 6 },
  mapa: { height: 160, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: colores.borde, marginBottom: 16 },
  botones: { flexDirection: 'row', gap: 8 },
  boton: { flex: 1 },
  whatsapp: { backgroundColor: '#25D366' },
  aviso: { color: colores.textoSuave, marginTop: 8 },
});
