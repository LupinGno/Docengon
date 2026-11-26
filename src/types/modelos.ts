// Modelos de datos de DocenGo .

export type Coordenada = {
  latitud: number;
  longitud: number;
};

export type Localidad = 'Yuriria' | 'Uriangato' | 'Moroleón';

//  puntos en el mapa. Colección: "puntos"
export type CategoriaPunto = 'interes' | 'riesgo' | 'referencia';

export type Punto = Coordenada & {
  id: string;
  nombre: string;
  categoria: CategoriaPunto;
  descripcion?: string;
  contacto?: string;
  autorId: string;
};

// Colección: "servicios"
export type TipoServicio = 'farmacia' | 'papeleria' | 'supermercado' | 'parada';

export type Servicio = Coordenada & {
  id: string;
  nombre: string;
  tipo: TipoServicio;
  direccion?: string;
  horario?: string;
  telefono?: string;
  autorId: string;
};

//Colección: "mensajes"
export type Mensaje = {
  id: string;
  texto: string;
  sala: string; // idSala(region, tema), ver src/lib/salas.ts (RF-21)
  region: Localidad;
  tema: string;
  autorId: string;
  autorNombre: string;
  fecha: number; // Date.now()
};

// Colección: "alertas"
export type TipoAlerta = 'ambiente_toxico' | 'crimen_organizado' | 'baja_seguridad';
export type NivelRiesgo = 'alto' | 'medio' | 'bajo';

export type Alerta = Coordenada & {
  id: string;
  tipo: TipoAlerta;
  nivel: NivelRiesgo;
  descripcion: string;
  localidad: Localidad;
  confirmaciones: number;
  desmentidos: number;
  autorId: string;
  fecha: number;
};

// Colección: "hospedajes"
export type Hospedaje = Coordenada & {
  id: string;
  titulo: string;
  tipo: 'cuarto' | 'casa';
  localidad: Localidad;
  precio: number; // precio de referencia mensual en MXN
  descripcion: string;
  contacto: string; // teléfono o WhatsApp
  autorId: string;
};

//Colección: "lugares"
export type Lugar = Coordenada & {
  id: string;
  nombre: string;
  categoria: string;
  localidad: Localidad;
  descripcion: string;
  autorId: string;
};

//Colección: "paradas"
export type Parada = Coordenada & {
  id: string;
  nombre: string;
  localidad: Localidad;
  rutas: string[];
  horarios: string[]; // ej. ["07:00", "07:30"]
  autorId: string;
};
