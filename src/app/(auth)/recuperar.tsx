// Recuperar contraseña
// Mismo mensaje exista o no la cuenta
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { restablecerContrasena } from '../../services/auth';
import { correoValido } from '../../lib/validacion';
import { MENSAJE_RECUPERAR } from '../../lib/perfil';
import { colores, estilos } from '../../constants/tema';

export default function Recuperar() {
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  async function enviar() {
    if (!correoValido(correo)) {
      setError('Escribe un correo válido.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await restablecerContrasena(correo);
    } catch {
      // Mismo mensaje en cualquier caso
    }
    setCargando(false);
    setEnviado(true);
  }

  return (
    <View style={estilos.centrado}>
      <Text style={estilos.titulo}>Recuperar contraseña</Text>

      <TextInput
        style={estilos.input}
        placeholder="Correo"
        placeholderTextColor={colores.textoSuave}
        autoCapitalize="none"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
      />

      {error ? <Text style={estilos.error}>{error}</Text> : null}
      {enviado ? <Text style={{ marginBottom: 12 }}>{MENSAJE_RECUPERAR}</Text> : null}

      <Pressable style={[estilos.boton, cargando && estilos.botonDeshabilitado]} onPress={enviar} disabled={cargando}>
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Enviar enlace</Text>}
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={estilos.enlace}>Volver a iniciar sesión</Text>
      </Pressable>
    </View>
  );
}
