// Hospedaje
// firestore.rules repite estas validaciones
import type { Coordenada, Hospedaje, Localidad } from '../types/modelos';
import { CENTRO_LOCALIDAD, LOCALIDADES } from './alertas';

export type TipoHospedaje = Hospedaje['tipo'];
export const TIPOS_HOSPEDAJE: TipoHospedaje[] = ['cuarto', 'casa'];
export const NOMBRE_TIPO_HOSPEDAJE: Record<TipoHospedaje, string> = { cuarto: 'Cuarto', casa: 'Casa' };

export const MAX_TITULO = 60;
export const MIN_DESCRIPCION_HOSPEDAJE = 20;
export const MAX_DESCRIPCION_HOSPEDAJE = 500;

// ---------- Lista y filtros ----------

export type FiltrosHospedaje = {
  localidad?: string;
  tipo?: string;
  precioMin?: number;
  precioMax?: number;
};

/**
 * Filtra hospedajes con los filtros puestos
 * Cerca del límite de complejidad: no agregar más filtros aquí
 */
export function filtrarHospedajes<T extends { localidad: string; tipo: string; precio: number }>(
  lista: T[],
  f: FiltrosHospedaje,
): T[] {
  return lista.filter((h) => {
    if (f.localidad && h.localidad !== f.localidad) return false;
    if (f.tipo && h.tipo !== f.tipo) return false;
    if (f.precioMin !== undefined && h.precio < f.precioMin) return false;
    if (f.precioMax !== undefined && h.precio > f.precioMax) return false;
    return true;
  });
}

/** Precio escrito → número (vacío = sin filtro) */
export function precioDeTexto(texto: string): number | undefined {
  const limpio = texto.replace(/\D/g, '');
  return limpio === '' ? undefined : Number(limpio);
}

/** "$2,500 / mes" */
export const formatearPrecio = (p: number) => `$${p.toLocaleString('es-MX')} / mes`;

// ---------- Publicar y contactar ----------

/** Solo dígitos: "445 123-4567" → "4451234567" */
export const soloDigitos = (t: string) => t.replace(/\D/g, '');

export const telefonoValido = (t: string) => soloDigitos(t).length === 10;

/** Enlace para llamar o WhatsApp (lada 52) */
export function enlaceContacto(telefono: string, medio: 'llamar' | 'whatsapp'): string {
  const d = soloDigitos(telefono);
  if (medio === 'whatsapp') return `https://wa.me/52${d}`;
  return `tel:${d}`;
}

/** Datos del formulario */
export type BorradorHospedaje = {
  titulo: string;
  tipo: string;
  localidad: string;
  precio: number; // NaN si el campo está vacío
  descripcion: string;
  contacto: string;
  consentimiento: boolean; // el arrendador aceptó publicar su teléfono
};

/** Mensaje de error o null si todo está bien */
export function validarHospedaje(h: BorradorHospedaje): string | null {
  if (!h.titulo.trim()) return 'Escribe un título.';
  if (!TIPOS_HOSPEDAJE.includes(h.tipo as TipoHospedaje)) return 'Elige cuarto o casa.';
  if (!LOCALIDADES.includes(h.localidad as Localidad)) return 'Elige la localidad.';
  if (!(h.precio > 0)) return 'Escribe un precio mayor a 0.';
  if (h.descripcion.trim().length < MIN_DESCRIPCION_HOSPEDAJE) {
    return `Describe el lugar (mínimo ${MIN_DESCRIPCION_HOSPEDAJE} caracteres).`;
  }
  if (!telefonoValido(h.contacto)) return 'El teléfono debe tener 10 dígitos.';
  if (!h.consentimiento) return 'Confirma que el arrendador aceptó publicar su teléfono.';
  return null;
}

/** Lo que se guarda en Firestore */
export type DatosHospedaje = Omit<Hospedaje, 'id' | 'autorId' | 'fecha'>;

/** Documento a guardar; sin ubicación usa el centro de la localidad */
export function armarHospedaje(b: BorradorHospedaje, ubicacion: Coordenada | null): DatosHospedaje {
  const c = ubicacion ?? CENTRO_LOCALIDAD[b.localidad as Localidad];
  return {
    titulo: b.titulo.trim(),
    tipo: b.tipo as TipoHospedaje,
    localidad: b.localidad as Localidad,
    precio: b.precio,
    descripcion: b.descripcion.trim(),
    contacto: soloDigitos(b.contacto),
    consentimiento: true,
    latitud: c.latitud,
    longitud: c.longitud,
  };
}
