// Reportes pendientes del chat
// Ocultar: deja de verse y se resuelven sus reportes
// Descartar: el reporte queda descartado
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { actualizar, escuchar } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import type { Reporte } from '../../types/modelos';
import { reportesDelMismoContenido, reportesPendientes } from '../../lib/moderacion';
import { colores, estilos } from '../../constants/tema';

export default function ListaReportes() {
  const { usuario } = useAuth();
  const [reportes, setReportes] = useState<Reporte[]>([]);

  useEffect(() => escuchar<Reporte>('reportes', setReportes), []);

  const pendientes = reportesPendientes(reportes);

  async function cerrarReportes(ids: string[], estado: 'resuelto' | 'descartado') {
    await Promise.all(ids.map((id) => actualizar('reportes', id, { estado, resueltoPor: usuario?.uid ?? '' })));
  }

  async function ocultar(r: Reporte) {
    try {
      await actualizar('mensajes', r.contenidoId, { oculto: true });
      await cerrarReportes(reportesDelMismoContenido(reportes, r.contenidoId), 'resuelto');
    } catch {
      Alert.alert('No se pudo ocultar', 'Puede que el mensaje ya se haya borrado. Revisa tu conexión e intenta de nuevo.');
    }
  }

  async function descartar(r: Reporte) {
    try {
      await cerrarReportes([r.id], 'descartado');
    } catch {
      Alert.alert('No se pudo descartar', 'Revisa tu conexión e intenta de nuevo.');
    }
  }

  if (pendientes.length === 0) return <Text>No hay reportes pendientes.</Text>;

  return (
    <View>
      {pendientes.map((r) => (
        <View key={r.id} style={estilos.tarjeta}>
          <Text style={styles.motivo}>{r.motivo}</Text>
          <Text style={styles.texto}>“{r.textoReportado}”</Text>
          {r.detalle ? <Text style={styles.suave}>Detalle: {r.detalle}</Text> : null}
          <Text style={styles.suave}>
            Sala {r.sala} · {new Date(r.fecha).toLocaleDateString('es-MX')}
          </Text>
          <View style={styles.botones}>
            <Pressable style={[estilos.boton, styles.boton, styles.ocultar]} onPress={() => ocultar(r)}>
              <Text style={estilos.textoBoton}>Ocultar mensaje</Text>
            </Pressable>
            <Pressable style={[estilos.boton, styles.boton]} onPress={() => descartar(r)}>
              <Text style={estilos.textoBoton}>Descartar</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  motivo: { fontWeight: '700', color: colores.error, marginBottom: 4 },
  texto: { marginBottom: 6 },
  suave: { color: colores.textoSuave, marginBottom: 4 },
  botones: { flexDirection: 'row', gap: 8, marginTop: 8 },
  boton: { flex: 1 },
  ocultar: { backgroundColor: colores.error },
});
