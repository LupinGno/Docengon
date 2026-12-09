// Preferencias del mapa (usuarios/{uid}.preferencias)
import { useState } from 'react';
import { actualizar } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { preferenciasConDefecto, type PreferenciasMapa } from '../lib/mapa';

export function usePreferenciasMapa() {
  const { usuario, perfil } = useAuth();
  const [local, setLocal] = useState<Partial<PreferenciasMapa>>({});

  const guardadas = perfil?.preferencias as Partial<PreferenciasMapa> | undefined;
  const prefs = preferenciasConDefecto({ ...guardadas, ...local });

  function cambiar(cambios: Partial<PreferenciasMapa>) {
    // Solo lo que cambió
    setLocal((antes) => ({ ...antes, ...cambios }));
    // Sin sesión o sin perfil no se guarda
    if (!usuario || !perfil) return;
    actualizar('usuarios', usuario.uid, { preferencias: { ...prefs, ...cambios } }).catch((e) =>
      console.warn('[preferencias del mapa]', e.message),
    );
  }

  return { prefs, cambiar, cargadas: perfil !== null };
}
