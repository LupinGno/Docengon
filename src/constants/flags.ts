// Feature flags 

export const FLAGS = {
  lugares: __DEV__,
  hospedaje: __DEV__,
  transporte: __DEV__,
  perfil: __DEV__,
};

export type Flag = keyof typeof FLAGS;
