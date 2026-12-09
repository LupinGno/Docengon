// Formulario para registrar una alerta
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { crear } from '../services/db';
import { useAuth } from '../context/AuthContext';
import {
  armarAlerta,
  borradorVacio,
  CENTRO_LOCALIDAD,
  LOCALIDADES,
  MAX_DESCRIPCION,
  NOMBRE_NIVEL,
  NOMBRE_TIPO,
  validarAlerta,
  type BorradorAlerta,
  type DatosAlerta,
} from '../lib/alertas';
import type { Coordenada, NivelRiesgo, TipoAlerta } from '../types/modelos';
import { colorNivel, estilos } from '../constants/tema';
import SelectorUbicacion from './SelectorUbicacion';

type Props = {
  alTerminar: () => void;
  /** Lugar del mapa ("Reportar alerta aquí"); null desde la pestaña */
  ubicacionInicial?: Coordenada | null;
  /** Avisa cuando el dedo está en el minimapa (Android) */
  onTocandoMapa?: (tocando: boolean) => void;
};

const TIPOS = Object.keys(NOMBRE_TIPO) as TipoAlerta[];
const NIVELES = Object.keys(NOMBRE_NIVEL) as NivelRiesgo[];

/** Chips de opciones */
function Opciones<T extends string>(props: {
  titulo: string;
  opciones: T[];
  etiqueta: (o: T) => string;
  elegida: T | null;
  alElegir: (o: T) => void;
  color?: (o: T) => string;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={estilos.subtitulo}>{props.titulo}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {props.opciones.map((o) => {
          const activa = props.elegida === o;
          const fondo = props.color?.(o);
          return (
            <Pressable
              key={o}
              onPress={() => props.alElegir(o)}
              style={[
                estilos.chip,
                activa && estilos.chipActivo,
                activa && fondo ? { backgroundColor: fondo, borderColor: fondo } : null,
              ]}
            >
              <Text style={activa ? estilos.textoChipActivo : estilos.textoChip}>{props.etiqueta(o)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function FormularioAlerta({ alTerminar, ubicacionInicial = null, onTocandoMapa }: Props) {
  const { usuario } = useAuth();
  const [borrador, setBorrador] = useState<BorradorAlerta>(borradorVacio);
  // La ubicación se marca en el minimapa
  // donde ocurrió, no donde está quien reporta
  const [ubicacion, setUbicacion] = useState<Coordenada | null>(ubicacionInicial);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cambiar = (cambios: Partial<BorradorAlerta>) => setBorrador((b) => ({ ...b, ...cambios }));

  async function guardar() {
    const problema = validarAlerta(borrador);
    if (problema) {
      setError(problema);
      return;
    }
    if (!usuario) {
      setError('Tu sesión expiró. Vuelve a iniciar sesión.');
      return;
    }
    const datos = borrador as DatosAlerta;
    setGuardando(true);
    setError('');
    try {
      // Sin ubicación: centro de la localidad
      const coordenada = ubicacion ?? CENTRO_LOCALIDAD[datos.localidad];
      await crear('alertas', armarAlerta(datos, coordenada, usuario.uid, Date.now()));
      setBorrador(borradorVacio);
      setUbicacion(null);
      alTerminar();
    } catch {
      setError('No se pudo guardar la alerta. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View style={[estilos.tarjeta, { marginBottom: 16 }]}>
      <Text style={[estilos.error, { fontWeight: '600' }]}>
        Este reporte no sustituye a las autoridades. En una emergencia llama al 911.
      </Text>
      <Opciones
        titulo="Tipo de alerta"
        opciones={TIPOS}
        etiqueta={(t) => NOMBRE_TIPO[t]}
        elegida={borrador.tipo}
        alElegir={(tipo) => cambiar({ tipo })}
      />
      <Opciones
        titulo="Nivel de riesgo"
        opciones={NIVELES}
        etiqueta={(n) => NOMBRE_NIVEL[n]}
        elegida={borrador.nivel}
        alElegir={(nivel) => cambiar({ nivel })}
        color={(n) => colorNivel[n]}
      />
      <Opciones
        titulo="Localidad"
        opciones={LOCALIDADES}
        etiqueta={(l) => l}
        elegida={borrador.localidad}
        alElegir={(localidad) => cambiar({ localidad })}
      />

      <Text style={estilos.subtitulo}>¿Qué pasó?</Text>
      <TextInput
        style={[estilos.input, { minHeight: 80, textAlignVertical: 'top' }]}
        placeholder="Describe la situación sin dar datos personales de nadie."
        multiline
        maxLength={MAX_DESCRIPCION}
        value={borrador.descripcion}
        onChangeText={(descripcion) => cambiar({ descripcion })}
      />
      <Text style={{ textAlign: 'right', marginTop: -8, marginBottom: 8 }}>
        {borrador.descripcion.length}/{MAX_DESCRIPCION}
      </Text>

      <Text style={estilos.subtitulo}>¿Dónde ocurrió? (opcional)</Text>
      <Text style={{ marginBottom: 8 }}>
        Toca el mapa para marcar el lugar. Si no lo marcas, se usa el centro de la localidad que elegiste.
      </Text>
      <SelectorUbicacion valor={ubicacion} onCambiar={setUbicacion} onTocando={onTocandoMapa} />

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <Pressable
        style={[estilos.boton, guardando && estilos.botonDeshabilitado]}
        onPress={guardar}
        disabled={guardando}
      >
        {guardando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Publicar alerta</Text>}
      </Pressable>
    </View>
  );
}
