// Carga de datos por lote (servicios u hospedajes)
// Uso:
//   npm run cargar -- servicios datos/servicios-prueba.json --simular   revisa sin subir nada
//   npm run cargar -- servicios datos/servicios-prueba.json             revisa y sube
//   npm run cargar -- servicios datos/servicios-prueba.json --borrar    borra las filas que traen id
// Reglas:
// - Todo o nada: si una fila falla no se sube ninguna
// - Con id actualiza; sin id crea
// - Inicia sesión con CARGA_CORREO y CARGA_CONTRASENA
// - Usa la misma validación de src/lib/lote.ts
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, writeBatch } from 'firebase/firestore';
import {
  armarFilaHospedaje,
  armarServicio,
  COLECCIONES_LOTE,
  operacionDeFila,
  validarFilaHospedaje,
  validarLote,
  validarServicio,
} from '../src/lib/lote';

const TAM_LOTE = 450; // máximo 500 por writeBatch
const VARIABLES = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
  'CARGA_CORREO',
  'CARGA_CONTRASENA',
];

function terminar(mensaje, codigo) {
  console.log(mensaje);
  process.exit(codigo);
}

const argumentos = process.argv.slice(2);
const opciones = new Set(argumentos.filter((a) => a.startsWith('--')));
const [coleccion, archivo] = argumentos.filter((a) => !a.startsWith('--'));

if (!COLECCIONES_LOTE.includes(coleccion) || !archivo) {
  terminar(`Uso: npm run cargar -- <${COLECCIONES_LOTE.join('|')}> <archivo.json> [--simular | --borrar]`, 1);
}

const filas = JSON.parse(readFileSync(archivo, 'utf8'));
if (!Array.isArray(filas)) terminar('El archivo debe ser una lista: [ { ... }, { ... } ]', 1);

const validar = coleccion === 'servicios' ? validarServicio : validarFilaHospedaje;
const { errores } = validarLote(filas, validar);
if (errores.length > 0) {
  console.log(`No se subió nada: ${errores.length} fila(s) con error.`);
  for (const e of errores) console.log(`  Fila ${e.fila}: ${e.mensaje}`);
  terminar('Corrige el archivo y vuelve a intentarlo.', 1);
}

console.log(`${filas.length} fila(s) válidas para "${coleccion}".`);
console.table(filas.map((f) => ({ id: f.id ?? '(nuevo)', nombre: f.nombre ?? f.titulo, operacion: operacionDeFila(f) })));
if (opciones.has('--simular')) terminar('Simulación: no se escribió nada.', 0);

const faltantes = VARIABLES.filter((v) => !process.env[v]);
if (faltantes.length > 0) terminar(`Faltan en .env.local: ${faltantes.join(', ')}`, 1);

const app = initializeApp({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);
const { user } = await signInWithEmailAndPassword(auth, process.env.CARGA_CORREO, process.env.CARGA_CONTRASENA);
console.log(`Sesión iniciada como ${user.email}.`);

const borrar = opciones.has('--borrar');
const fecha = Date.now();
const armar = (f) => (coleccion === 'servicios' ? armarServicio(f, user.uid) : armarFilaHospedaje(f, user.uid, fecha));

try {
  for (let i = 0; i < filas.length; i += TAM_LOTE) {
    const lote = writeBatch(db);
    for (const f of filas.slice(i, i + TAM_LOTE)) {
      if (borrar) {
        if (f.id) lote.delete(doc(db, coleccion, f.id));
      } else if (operacionDeFila(f) === 'actualizar') {
        lote.set(doc(db, coleccion, f.id), armar(f), { merge: true });
      } else {
        lote.set(doc(collection(db, coleccion)), armar(f));
      }
    }
    // Cada lote entra completo o no entra
    await lote.commit();
  }
} catch (e) {
  // p. ej. permiso denegado
  await signOut(auth);
  terminar(`No se pudo subir: ${e.message}`, 1);
}

const total = (await getDocs(collection(db, coleccion))).size;
console.log(`${borrar ? 'Borrado' : 'Carga'} terminado. Documentos en "${coleccion}" ahora: ${total}.`);
await signOut(auth);
terminar('Listo.', 0);
