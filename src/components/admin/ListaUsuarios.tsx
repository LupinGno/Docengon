// Usuarios y roles
// Un admin no cambia su propio rol
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { actualizar, escuchar } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import type { Perfil, Rol } from '../../types/modelos';
import { puedeCambiarRol } from '../../lib/moderacion';
import { colores, estilos } from '../../constants/tema';

async function cambiarRol(u: Perfil, rol: Rol) {
  try {
    await actualizar('usuarios', u.id, { rol });
  } catch {
    Alert.alert('No se pudo cambiar el rol', 'Revisa tu conexión e intenta de nuevo.');
  }
}

export default function ListaUsuarios() {
  const { actor } = useAuth();
  const [usuarios, setUsuarios] = useState<Perfil[]>([]);

  useEffect(() => escuchar<Perfil>('usuarios', (l) => setUsuarios(l.sort((a, b) => a.nombre.localeCompare(b.nombre)))), []);

  return (
    <View>
      {usuarios.map((u) => {
        const esAdmin = u.rol === 'admin';
        return (
          <View key={u.id} style={estilos.tarjeta}>
            <Text style={estilos.subtitulo}>{u.nombre}</Text>
            <Text style={styles.suave}>{u.correo}</Text>
            <Text style={[styles.rol, esAdmin && styles.rolAdmin]}>{esAdmin ? 'Administrador' : 'Docente'}</Text>
            {actor && puedeCambiarRol(actor, u.id) ? (
              <Pressable onPress={() => cambiarRol(u, esAdmin ? 'docente' : 'admin')}>
                <Text style={[estilos.enlace, styles.izquierda]}>{esAdmin ? 'Quitar admin' : 'Hacer admin'}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  suave: { color: colores.textoSuave, marginBottom: 4 },
  rol: { fontWeight: '600', color: colores.textoSuave },
  rolAdmin: { color: colores.primario },
  izquierda: { textAlign: 'left', marginTop: 8 },
});
