// Contacto → enlace (llamada o correo)
// 10 dígitos: llamada; con @: correo

export function contactoComoEnlace(contacto?: string): string | null {
  if (!contacto) return null;
  const digitos = contacto.replace(/\D/g, '');
  if (digitos.length === 10) return `tel:${digitos}`;
  if (contacto.includes('@')) return `mailto:${contacto.trim()}`;
  return null;
}
