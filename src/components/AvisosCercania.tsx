// RF-33: avisa con una notificación cuando el docente se acerca a una zona con alerta. Responsable: Carlos.
// No dibuja nada; se monta una vez en src/app/_layout.tsx, junto a las notificaciones del chat (Alexis).
// Funciona mientras la app está abierta (en Expo Go no hay ubicación en segundo plano).
// Usa el permiso de notificaciones que ya pide src/components/Notificaciones.tsx.
// La lógica (quién, cuándo, a qué distancia) está en src/lib/cercania.ts, con pruebas.
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { escuchar } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useUbicacion } from '../hooks/useUbicacion';
import type { Alerta } from '../types/modelos';
import { alertasPorAvisar, avisoDeCercania, esAvisoDeCercania } from '../lib/cercania';
import { CANAL } from '../lib/notificaciones';

/** Sigue la ubicación y las alertas; avisa una sola vez por alerta en cada sesión. */
function Vigilante({ uid }: { uid: string }) {
  const { ubicacion } = useUbicacion();
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const avisadas = useRef(new Set<string>());

  useEffect(() => escuchar<Alerta>('alertas', setAlertas), []);

  useEffect(() => {
    if (!ubicacion) return; // sin permiso de ubicación no hay avisos; la app sigue igual (RNF-19)
    for (const a of alertasPorAvisar(alertas, ubicacion, uid, avisadas.current)) {
      avisadas.current.add(a.id);
      Notifications.scheduleNotificationAsync({
        content: { ...avisoDeCercania(a, ubicacion), sound: 'default' },
        trigger: Platform.OS === 'android' ? { channelId: CANAL } : null,
      }).catch(() => {
        // Sin permiso de notificaciones no se puede avisar; no es un error de la app
      });
    }
  }, [alertas, ubicacion, uid]);

  return null;
}

export default function AvisosCercania() {
  const { usuario } = useAuth();
  const respuesta = Notifications.useLastNotificationResponse();
  const ultimaAbierta = useRef<string | null>(null);

  // Tocar un aviso de cercanía abre el mapa, donde se ve la zona
  useEffect(() => {
    if (!usuario || !respuesta) return;
    const { identifier, content } = respuesta.notification.request;
    if (ultimaAbierta.current === identifier || !esAvisoDeCercania(content.data)) return;
    ultimaAbierta.current = identifier;
    router.push('/');
  }, [usuario, respuesta]);

  // key: al cambiar de cuenta se empieza de cero (otra lista de avisos ya dados)
  return usuario ? <Vigilante key={usuario.uid} uid={usuario.uid} /> : null;
}
