// Eliminar cuenta: aviso y contraseña
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { eliminarCuenta } from '../services/auth';
import { mensajeDeError } from '../lib/errores';
import { colores, estilos } from '../constants/tema';

export default function EliminarCuenta() {
  const [confirmando, setConfirmando] = useState(false);
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  function preguntar() {
    Alert.alert(
      '¿Eliminar tu cuenta?',
      'Se borra tu perfil y ya no podrás entrar con esta cuenta. Tus publicaciones se conservan. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => setConfirmando(true) },
      ],
    );
  }

  async function eliminar() {
    if (!contrasena) {
      setError('Escribe tu contraseña para confirmar.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await eliminarCuenta(contrasena);
      // Sin sesión, _layout.tsx regresa al login
    } catch (err: any) {
      setError(mensajeDeError(err?.code));
      setCargando(false);
    }
  }

  if (!confirmando) {
    return (
      <Pressable onPress={preguntar}>
        <Text style={[estilos.enlace, styles.rojo]}>Eliminar mi cuenta</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>Escribe tu contraseña para eliminar tu cuenta</Text>
      <TextInput
        style={estilos.input}
        placeholder="Tu contraseña"
        placeholderTextColor={colores.textoSuave}
        secureTextEntry
        value={contrasena}
        onChangeText={setContrasena}
      />
      {error ? <Text style={estilos.error}>{error}</Text> : null}
      <Pressable style={[estilos.boton, styles.fondoRojo]} onPress={eliminar} disabled={cargando}>
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Confirmar eliminación</Text>}
      </Pressable>
      <Pressable onPress={() => setConfirmando(false)}>
        <Text style={estilos.enlace}>Cancelar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rojo: { color: colores.error },
  fondoRojo: { backgroundColor: colores.error },
  caja: { marginTop: 24, padding: 12, borderWidth: 1, borderColor: colores.error, borderRadius: 8 },
  titulo: { fontWeight: '600', color: colores.error, marginBottom: 8 },
});
