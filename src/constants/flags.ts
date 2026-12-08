// Feature flags 

export const FLAGS = {
  lugares: true, // T-13: RF-26 a RF-29 terminados
  hospedaje: __DEV__,
  transporte: __DEV__,
  perfil: __DEV__,
};

export type Flag = keyof typeof FLAGS;
