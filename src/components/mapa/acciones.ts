// Acciones del mapa
import { Alert } from 'react-native';
import { router } from 'expo-router';
import type { ZonaRiesgo } from '../../lib/zonas';

type Coordenadas = { latitude: number; longitude: number };

/** Mantener presionado: punto, alerta o parada */
export function alMantenerPresionado({ latitude, longitude }: Coordenadas) {
  const params = { lat: String(latitude), lon: String(longitude) };
  Alert.alert('¿Qué quieres agregar aquí?', undefined, [
    { text: 'Agregar punto', onPress: () => router.push({ pathname: '/punto/nuevo', params }) },
    // Abre Alertas con este lugar marcado
    { text: 'Reportar alerta aquí', onPress: () => router.push({ pathname: '/alertas', params }) },
    { text: 'Registrar parada aquí', onPress: () => router.push({ pathname: '/parada/nueva', params }) },
    { text: 'Cancelar', style: 'cancel' },
  ]);
}

/** Tocar una zona: ficha o pestaña Alertas */
export function abrirZona(zona: Pick<ZonaRiesgo, 'origen' | 'id'>) {
  if (zona.origen === 'punto') router.push(`/punto/${zona.id}`);
  else router.push('/alertas');
}
