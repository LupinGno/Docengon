// Alertas de inseguridad
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { escuchar } from '../../services/db';
import type { Alerta } from '../../types/modelos';
import FormularioAlerta from '../../components/FormularioAlerta';
import TarjetaAlerta from '../../components/TarjetaAlerta';
import { estilos } from '../../constants/tema';

export default function Alertas() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [formularioAbierto, setFormularioAbierto] = useState(false);

  useEffect(() => escuchar<Alerta>('alertas', (a) => setAlertas(a.sort((x, y) => y.fecha - x.fecha))), []);

  return (
    <View style={estilos.contenedor}>
      <FlatList
        data={alertas}
        keyExtractor={(a) => a.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            <Text style={{ marginBottom: 12 }}>
              Reportes de la comunidad docente. No sustituyen a las autoridades.
            </Text>
            <Pressable style={[estilos.boton, { marginBottom: 12 }]} onPress={() => setFormularioAbierto((a) => !a)}>
              <Text style={estilos.textoBoton}>{formularioAbierto ? 'Cancelar' : 'Registrar alerta'}</Text>
            </Pressable>
            {formularioAbierto && <FormularioAlerta alTerminar={() => setFormularioAbierto(false)} />}
          </>
        }
        ListEmptyComponent={<Text>No hay alertas registradas.</Text>}
        renderItem={({ item }) => <TarjetaAlerta alerta={item} />}
      />
    </View>
  );
}
