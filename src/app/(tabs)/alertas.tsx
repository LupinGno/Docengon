// Alertas de inseguridad
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { escuchar } from '../../services/db';
import type { Alerta } from '../../types/modelos';
import FormularioAlerta from '../../components/FormularioAlerta';
import TarjetaAlerta from '../../components/TarjetaAlerta';
import { estilos } from '../../constants/tema';
import { coordenadaDeParametros } from '../../lib/puntos';
import { soloVisibles } from '../../lib/moderacion';

export default function Alertas() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [abiertoAMano, setAbiertoAMano] = useState(false);
  const [enMapa, setEnMapa] = useState(false);

  // Desde el mapa llega con lat y lon
  // Abierto si llegó un lugar que no se ha cerrado
  const { lat, lon } = useLocalSearchParams<{ lat?: string; lon?: string }>();
  const desdeMapa = coordenadaDeParametros(lat, lon);
  const llegada = desdeMapa ? `${lat},${lon}` : '';
  const [llegadaCerrada, setLlegadaCerrada] = useState('');
  const porMapa = llegada !== '' && llegada !== llegadaCerrada;
  const formularioAbierto = abiertoAMano || porMapa;

  function cerrarFormulario() {
    setAbiertoAMano(false);
    setLlegadaCerrada(llegada);
  }

  useEffect(() => escuchar<Alerta>('alertas', (a) => setAlertas(soloVisibles(a).sort((x, y) => y.fecha - x.fecha))), []);

  return (
    <View style={estilos.contenedor}>
      <FlatList
        data={alertas}
        keyExtractor={(a) => a.id}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!enMapa}
        // iOS: la lista empieza debajo de la barra
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={
          <>
            <Text style={{ marginBottom: 12 }}>
              Reportes de la comunidad docente. No sustituyen a las autoridades.
            </Text>
            <Pressable style={[estilos.boton, { marginBottom: 12 }]} onPress={() => (formularioAbierto ? cerrarFormulario() : setAbiertoAMano(true))}>
              <Text style={estilos.textoBoton}>{formularioAbierto ? 'Cancelar' : 'Registrar alerta'}</Text>
            </Pressable>
            {formularioAbierto && (
              <FormularioAlerta
                // key: recrea el formulario con el nuevo lugar
                key={porMapa ? llegada : 'pestaña'}
                ubicacionInicial={porMapa ? desdeMapa : null}
                onTocandoMapa={setEnMapa}
                alTerminar={cerrarFormulario}
              />
            )}
          </>
        }
        ListEmptyComponent={<Text>No hay alertas registradas.</Text>}
        renderItem={({ item }) => <TarjetaAlerta alerta={item} />}
      />
    </View>
  );
}
