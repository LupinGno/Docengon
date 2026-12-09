// Administración
// Solo admins: reportes y roles
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { puedeModerar } from '../../lib/moderacion';
import { colores, estilos } from '../../constants/tema';
import ListaReportes from '../../components/admin/ListaReportes';
import ListaUsuarios from '../../components/admin/ListaUsuarios';

type Seccion = 'reportes' | 'usuarios';

export default function Administracion() {
  const { perfil } = useAuth();
  const [seccion, setSeccion] = useState<Seccion>('reportes');

  if (!puedeModerar(perfil?.rol)) {
    return (
      <View style={estilos.centrado}>
        <Stack.Screen options={{ headerShown: true, title: 'Administración', headerBackTitle: 'Más' }} />
        <Text style={estilos.subtitulo}>No tienes permiso para ver esta pantalla.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colores.fondo }}
      contentContainerStyle={{ padding: 20 }}
      // iOS: el contenido empieza debajo de la barra
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ headerShown: true, title: 'Administración', headerBackTitle: 'Más' }} />
      <View style={styles.pestanas}>
        {(['reportes', 'usuarios'] as Seccion[]).map((s) => (
          <Pressable key={s} onPress={() => setSeccion(s)} style={[estilos.chip, seccion === s && estilos.chipActivo]}>
            <Text style={seccion === s ? estilos.textoChipActivo : estilos.textoChip}>
              {s === 'reportes' ? 'Reportes' : 'Usuarios'}
            </Text>
          </Pressable>
        ))}
      </View>
      {seccion === 'reportes' ? <ListaReportes /> : <ListaUsuarios />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pestanas: { flexDirection: 'row', marginBottom: 16 },
});
