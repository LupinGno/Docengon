// Feature flags 

export const FLAGS = {
  lugares: true, // T-13: RF-26 a RF-29 terminados
  hospedaje: true, // T-09 y T-12: RF-35 a RF-38 terminados
  transporte: true,
  perfil: __DEV__,
};

export type Flag = keyof typeof FLAGS;
