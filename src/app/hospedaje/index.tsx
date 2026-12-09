// Lista de hospedajes con filtros
// Tocar uno abre su ficha
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { escuchar } from '../../services/db';
import type { Hospedaje } from '../../types/modelos';
import { colores, estilos } from '../../constants/tema';
import { LOCALIDADES } from '../../lib/alertas';
import {
  filtrarHospedajes,
  formatearPrecio,
  NOMBRE_TIPO_HOSPEDAJE,
  precioDeTexto,
  TIPOS_HOSPEDAJE,
} from '../../lib/hospedaje';
import { soloVisibles } from '../../lib/moderacion';

/** Chips; tocar el activo lo quita */
function Chips(props: { opciones: string[]; etiqueta: (o: string) => string; valor: string; onElegir: (o: string) => void }) {
  return (
    <View style={styles.fila}>
      {props.opciones.map((o) => {
        const activo = props.valor === o;
        return (
          <Pressable
            key={o}
            onPress={() => props.onElegir(activo ? '' : o)}
            style={[estilos.chip, styles.chip, activo && estilos.chipActivo]}
          >
            <Text style={activo ? estilos.textoChipActivo : estilos.textoChip}>{props.etiqueta(o)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TarjetaHospedaje({ h }: { h: Hospedaje }) {
  return (
    <Pressable style={estilos.tarjeta} onPress={() => router.push({ pathname: '/hospedaje/[id]', params: { id: h.id } })}>
      <Text style={estilos.subtitulo}>{h.titulo}</Text>
      <Text style={styles.datos}>
        {NOMBRE_TIPO_HOSPEDAJE[h.tipo]} · {h.localidad} · {formatearPrecio(h.precio)}
      </Text>
      <Text numberOfLines={2}>{h.descripcion}</Text>
    </Pressable>
  );
}

export default function Hospedajes() {
  const [hospedajes, setHospedajes] = useState<Hospedaje[]>([]);
  const [localidad, setLocalidad] = useState('');
  const [tipo, setTipo] = useState('');
  const [minimo, setMinimo] = useState('');
  const [maximo, setMaximo] = useState('');

  // Más barato primero
  useEffect(() => escuchar<Hospedaje>('hospedajes', (l) => setHospedajes(soloVisibles(l).sort((a, b) => a.precio - b.precio))), []);

  const lista = useMemo(
    () =>
      filtrarHospedajes(hospedajes, {
        localidad,
        tipo,
        precioMin: precioDeTexto(minimo),
        precioMax: precioDeTexto(maximo),
      }),
    [hospedajes, localidad, tipo, minimo, maximo],
  );
  const filtrando = Boolean(localidad || tipo || minimo || maximo);

  function limpiar() {
    setLocalidad('');
    setTipo('');
    setMinimo('');
    setMaximo('');
  }

  const filtros = (
    <>
      <Pressable style={[estilos.boton, { marginBottom: 12 }]} onPress={() => router.push('/hospedaje/nuevo')}>
        <Text style={estilos.textoBoton}>Publicar hospedaje</Text>
      </Pressable>

      <Text style={styles.etiqueta}>Localidad</Text>
      <Chips opciones={LOCALIDADES} etiqueta={(l) => l} valor={localidad} onElegir={setLocalidad} />

      <Text style={styles.etiqueta}>Tipo</Text>
      <Chips
        opciones={TIPOS_HOSPEDAJE}
        etiqueta={(t) => NOMBRE_TIPO_HOSPEDAJE[t as 'cuarto' | 'casa']}
        valor={tipo}
        onElegir={setTipo}
      />

      <Text style={styles.etiqueta}>Precio mensual (MXN)</Text>
      <View style={styles.precios}>
        <TextInput
          style={[estilos.input, styles.precio]}
          placeholder="Mínimo"
          placeholderTextColor={colores.textoSuave}
          keyboardType="number-pad"
          value={minimo}
          onChangeText={(t) => setMinimo(t.replace(/\D/g, ''))}
        />
        <TextInput
          style={[estilos.input, styles.precio]}
          placeholder="Máximo"
          placeholderTextColor={colores.textoSuave}
          keyboardType="number-pad"
          value={maximo}
          onChangeText={(t) => setMaximo(t.replace(/\D/g, ''))}
        />
      </View>

      {filtrando ? (
        <Pressable onPress={limpiar}>
          <Text style={[estilos.enlace, { marginBottom: 12 }]}>Limpiar filtros</Text>
        </Pressable>
      ) : null}
    </>
  );

  return (
    <View style={estilos.contenedor}>
      <Stack.Screen options={{ headerShown: true, title: 'Hospedaje', headerBackTitle: 'Más' }} />
      <FlatList
        data={lista}
        keyExtractor={(h) => h.id}
        keyboardShouldPersistTaps="handled"
        // iOS: la lista empieza debajo de la barra
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={filtros}
        ListEmptyComponent={
          <Text>{filtrando ? 'No hay hospedajes con esos filtros.' : 'Aún no hay hospedajes publicados.'}</Text>
        }
        renderItem={({ item }) => <TarjetaHospedaje h={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: { fontWeight: '600', color: colores.textoSuave, marginBottom: 4 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { marginBottom: 8 },
  precios: { flexDirection: 'row', gap: 8 },
  precio: { flex: 1 },
  datos: { color: colores.primario, marginBottom: 4 },
});
