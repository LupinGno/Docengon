// Mi perfil y mi cuenta
// Lee y edita usuarios/{uid}
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack } from 'expo-router';
import { actualizar } from '../services/db';
import { actualizarNombre } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import type { Perfil } from '../types/modelos';
import { colores, estilos } from '../constants/tema';
import {
  alternarNivel,
  MAX_INSTITUCION,
  MAX_NOMBRE_PERFIL,
  NIVELES,
  normalizarAreas,
  validarPerfil,
} from '../lib/perfil';
import EliminarCuenta from '../components/EliminarCuenta';

function FormularioPerfil({ perfil, correo }: { perfil: Perfil; correo: string }) {
  const [nombre, setNombre] = useState(perfil.nombre);
  const [institucion, setInstitucion] = useState(perfil.institucion ?? '');
  const [niveles, setNiveles] = useState<string[]>(perfil.niveles ?? []);
  const [areas, setAreas] = useState((perfil.areas ?? []).join(', '));
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function guardar() {
    const problema = validarPerfil({ nombre, institucion, niveles });
    if (problema) {
      setError(problema);
      return;
    }
    setError('');
    setMensaje('');
    setCargando(true);
    try {
      await actualizar('usuarios', perfil.id, {
        nombre: nombre.trim(),
        institucion: institucion.trim(),
        niveles,
        areas: normalizarAreas(areas),
      });
      if (nombre.trim() !== perfil.nombre) await actualizarNombre(nombre);
      setMensaje('Cambios guardados.');
    } catch {
      setError('No se pudieron guardar los cambios. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <Text style={styles.etiqueta}>Correo</Text>
      <Text style={styles.fijo}>{correo}</Text>

      <Text style={styles.etiqueta}>Nombre de referencia</Text>
      <TextInput style={estilos.input} maxLength={MAX_NOMBRE_PERFIL} value={nombre} onChangeText={setNombre} />

      <Text style={styles.etiqueta}>Institución</Text>
      <TextInput
        style={estilos.input}
        placeholder="Ej. Escuela Primaria Benito Juárez"
        placeholderTextColor={colores.textoSuave}
        maxLength={MAX_INSTITUCION}
        value={institucion}
        onChangeText={setInstitucion}
      />

      <Text style={styles.etiqueta}>Niveles que atiendes</Text>
      <View style={styles.fila}>
        {NIVELES.map((n) => {
          const activo = niveles.includes(n);
          return (
            <Pressable
              key={n}
              onPress={() => setNiveles((l) => alternarNivel(l, n))}
              style={[estilos.chip, styles.chip, activo && estilos.chipActivo]}
            >
              <Text style={activo ? estilos.textoChipActivo : estilos.textoChip}>{n}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.etiqueta}>Áreas de enseñanza (separadas por comas)</Text>
      <TextInput
        style={estilos.input}
        placeholder="Ej. Matemáticas, Ciencias"
        placeholderTextColor={colores.textoSuave}
        value={areas}
        onChangeText={setAreas}
      />

      {error ? <Text style={estilos.error}>{error}</Text> : null}
      {mensaje ? <Text style={styles.exito}>{mensaje}</Text> : null}

      <Pressable style={[estilos.boton, cargando && estilos.botonDeshabilitado]} onPress={guardar} disabled={cargando}>
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Guardar cambios</Text>}
      </Pressable>
    </>
  );
}

export default function PantallaPerfil() {
  const { usuario, perfil } = useAuth();

  return (
    <ScrollView
      style={{ backgroundColor: colores.fondo }}
      contentContainerStyle={{ padding: 20 }}
      keyboardShouldPersistTaps="handled"
      // iOS: el contenido empieza debajo de la barra
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ headerShown: true, title: 'Mi perfil', headerBackTitle: 'Más' }} />
      {perfil ? (
        // key: recrea el formulario si cambia el perfil
        <FormularioPerfil key={perfil.id} perfil={perfil} correo={usuario?.email ?? ''} />
      ) : (
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      )}
      <EliminarCuenta />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  etiqueta: { fontWeight: '600', color: colores.textoSuave, marginBottom: 4 },
  fijo: { marginBottom: 12, color: colores.texto },
  fila: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { marginBottom: 8 },
  exito: { color: '#2E7D32', marginBottom: 8 },
});
