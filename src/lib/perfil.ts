// Perfil del docente

// Correo de soporte (cuenta bloqueada)
// TEMPORAL: correo de Carlos
export const CORREO_SOPORTE = 'lopramcarlos@gmail.com';

// Mismo mensaje exista o no la cuenta
export const MENSAJE_RECUPERAR =
  'Si el correo está registrado, te llegará un enlace para cambiar tu contraseña. Revisa también la carpeta de spam.';

export const NIVELES = ['Preescolar', 'Primaria', 'Secundaria', 'Media superior'];
export const MAX_NOMBRE_PERFIL = 60;
export const MAX_INSTITUCION = 100;

export type DatosPerfil = { nombre: string; institucion: string; niveles: string[] };

/** Mensaje de error o null si todo está bien */
export function validarPerfil(p: DatosPerfil): string | null {
  if (!p.nombre.trim()) return 'Escribe tu nombre de referencia.';
  if (!p.institucion.trim()) return 'Escribe tu institución.';
  if (p.niveles.length === 0) return 'Elige al menos un nivel.';
  return null;
}

/** "Matemáticas, , Física,Matemáticas" → ["Matemáticas", "Física"]: sin vacíos ni repetidos. */
export const normalizarAreas = (texto: string) => [
  ...new Set(
    texto
      .split(',')
      .map((a) => a.trim())
      .filter((a) => a.length > 0),
  ),
];

/** Selecciona o quita un nivel */
export function alternarNivel(niveles: string[], nivel: string): string[] {
  return niveles.includes(nivel) ? niveles.filter((n) => n !== nivel) : [...niveles, nivel];
}

/** Correo a soporte con asunto y cuerpo */
export const enlaceSoporte = (correo: string) =>
  `mailto:${CORREO_SOPORTE}?subject=${encodeURIComponent('Cuenta bloqueada')}&body=${encodeURIComponent(
    `Mi correo es: ${correo}`,
  )}`;
