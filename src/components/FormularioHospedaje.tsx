// Formulario de hospedaje (Publicar y Editar)
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import type { Coordenada } from '../types/modelos';
import { colores, estilos } from '../constants/tema';
import { LOCALIDADES } from '../lib/alertas';
import {
  armarHospedaje,
  type BorradorHospedaje,
  type DatosHospedaje,
  MAX_DESCRIPCION_HOSPEDAJE,
  MAX_TITULO,
  NOMBRE_TIPO_HOSPEDAJE,
  precioDeTexto,
  TIPOS_HOSPEDAJE,
  validarHospedaje,
} from '../lib/hospedaje';
import SelectorUbicacion from './SelectorUbicacion';

type Props = {
  inicial?: DatosHospedaje; // al editar
  textoBoton: string;
  onGuardar: (datos: DatosHospedaje) => Promise<void>;
};

/** Chips de una sola opción */
function Opciones(props: { opciones: string[]; etiqueta: (o: string) => string; valor: string; onElegir: (o: string) => void }) {
  return (
    <View style={styles.opciones}>
      {props.opciones.map((o) => (
        <Pressable
          key={o}
          onPress={() => props.onElegir(o)}
          style={[estilos.chip, styles.chip, props.valor === o && estilos.chipActivo]}
        >
          <Text style={props.valor === o ? estilos.textoChipActivo : estilos.textoChip}>{props.etiqueta(o)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Valores iniciales del formulario */
function valoresIniciales(d: DatosHospedaje | undefined) {
  if (!d) {
    return { titulo: '', tipo: '', localidad: '', precio: '', descripcion: '', contacto: '', ubicacion: null };
  }
  return {
    titulo: d.titulo,
    tipo: d.tipo as string,
    localidad: d.localidad as string,
    precio: String(d.precio),
    descripcion: d.descripcion,
    contacto: d.contacto,
    ubicacion: { latitud: d.latitud, longitud: d.longitud } as Coordenada | null,
  };
}

export default function FormularioHospedaje({ inicial, textoBoton, onGuardar }: Props) {
  const [ini] = useState(() => valoresIniciales(inicial));
  const [titulo, setTitulo] = useState(ini.titulo);
  const [tipo, setTipo] = useState(ini.tipo);
  const [localidad, setLocalidad] = useState(ini.localidad);
  const [precio, setPrecio] = useState(ini.precio);
  const [descripcion, setDescripcion] = useState(ini.descripcion);
  const [contacto, setContacto] = useState(ini.contacto);
  // Al editar ya hay consentimiento
  const [consentimiento, setConsentimiento] = useState(Boolean(inicial));
  const [ubicacion, setUbicacion] = useState<Coordenada | null>(ini.ubicacion);
  const [enMapa, setEnMapa] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function guardar() {
    const borrador: BorradorHospedaje = {
      titulo,
      tipo,
      localidad,
      precio: precioDeTexto(precio) ?? Number.NaN,
      descripcion,
      contacto,
      consentimiento,
    };
    const problema = validarHospedaje(borrador);
    if (problema) {
      setError(problema);
      return;
    }
    setError('');
    setCargando(true);
    try {
      await onGuardar(armarHospedaje(borrador, ubicacion));
    } catch {
      // Se conservan los datos para reintentar
      setError('No se pudo guardar el hospedaje. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colores.fondo }}
      contentContainerStyle={{ padding: 20 }}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      // Android: arrastrar el minimapa no mueve la pantalla
      nestedScrollEnabled
      scrollEnabled={!enMapa}
    >
      <Text style={styles.etiqueta}>Título</Text>
      <TextInput
        style={estilos.input}
        placeholder="Ej. Cuarto amueblado cerca del centro"
        placeholderTextColor={colores.textoSuave}
        maxLength={MAX_TITULO}
        value={titulo}
        onChangeText={setTitulo}
      />

      <Text style={styles.etiqueta}>Tipo</Text>
      <Opciones opciones={TIPOS_HOSPEDAJE} etiqueta={(t) => NOMBRE_TIPO_HOSPEDAJE[t as 'cuarto' | 'casa']} valor={tipo} onElegir={setTipo} />

      <Text style={styles.etiqueta}>Localidad</Text>
      <Opciones opciones={LOCALIDADES} etiqueta={(l) => l} valor={localidad} onElegir={setLocalidad} />

      <Text style={styles.etiqueta}>Precio mensual (MXN)</Text>
      <TextInput
        style={estilos.input}
        placeholder="Ej. 2500"
        placeholderTextColor={colores.textoSuave}
        keyboardType="number-pad"
        maxLength={6}
        value={precio}
        onChangeText={(t) => setPrecio(t.replace(/\D/g, ''))}
      />

      <Text style={styles.etiqueta}>Descripción</Text>
      <TextInput
        style={[estilos.input, styles.descripcion]}
        placeholder="Servicios incluidos, reglas, distancia a la escuela…"
        placeholderTextColor={colores.textoSuave}
        multiline
        maxLength={MAX_DESCRIPCION_HOSPEDAJE}
        value={descripcion}
        onChangeText={setDescripcion}
      />
      <Text style={styles.contador}>
        {descripcion.length}/{MAX_DESCRIPCION_HOSPEDAJE}
      </Text>

      <Text style={styles.etiqueta}>Teléfono del arrendador (10 dígitos)</Text>
      <TextInput
        style={estilos.input}
        placeholder="Ej. 445 123 4567"
        placeholderTextColor={colores.textoSuave}
        keyboardType="phone-pad"
        maxLength={14}
        value={contacto}
        onChangeText={setContacto}
      />

      <Text style={styles.etiqueta}>Ubicación (opcional)</Text>
      <Text style={styles.ayuda}>Si no la marcas, se usa el centro de la localidad.</Text>
      <SelectorUbicacion valor={ubicacion} onCambiar={setUbicacion} onTocando={setEnMapa} />

      <Pressable style={styles.casilla} onPress={() => setConsentimiento((c) => !c)}>
        <Text style={styles.cuadro}>{consentimiento ? '☑' : '☐'}</Text>
        <Text style={{ flex: 1 }}>El arrendador aceptó que su teléfono aparezca en DocenGo.</Text>
      </Pressable>

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <Pressable style={[estilos.boton, cargando && estilos.botonDeshabilitado]} onPress={guardar} disabled={cargando}>
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>{textoBoton}</Text>}
      </Pressable>
      <Pressable onPress={() => router.back()}>
        <Text style={estilos.enlace}>Cancelar</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  etiqueta: { fontWeight: '600', color: colores.textoSuave, marginBottom: 4 },
  ayuda: { color: colores.textoSuave, marginBottom: 6 },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { marginBottom: 8 },
  descripcion: { minHeight: 80, textAlignVertical: 'top', marginBottom: 4 },
  contador: { alignSelf: 'flex-end', color: colores.textoSuave, marginBottom: 12 },
  casilla: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 12 },
  cuadro: { fontSize: 24, color: colores.primario },
});
