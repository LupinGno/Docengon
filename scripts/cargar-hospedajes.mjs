// Carga 9 hospedajes de prueba (3 por localidad)
// Datos ficticios: scripts/datos/hospedajes-prueba.json
// Uso:
//   npm run cargar:hospedajes -- --simular   muestra lo que se cargaría, sin escribir
//   npm run cargar:hospedajes                carga (o actualiza) los 9 de prueba
//   npm run cargar:hospedajes -- --borrar    borra los 9 de prueba (hacerlo antes del piloto)
// Inicia sesión con CARGA_CORREO y CARGA_CONTRASENA
// Id fijo: volver a correr actualiza
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';

const CAMPOS = ['titulo', 'tipo', 'localidad', 'precio', 'descripcion', 'contacto', 'latitud', 'longitud'];
const VARIABLES = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
  'CARGA_CORREO',
  'CARGA_CONTRASENA',
];

const opciones = new Set(process.argv.slice(2));
const datos = JSON.parse(readFileSync(new URL('./datos/hospedajes-prueba.json', import.meta.url), 'utf8'));
const lista = datos.hospedajes;

function terminar(mensaje, codigo) {
  console.log(mensaje);
  process.exit(codigo);
}

console.table(lista.map((h) => ({ id: h.id, localidad: h.localidad, tipo: h.tipo, precio: h.precio })));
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
let errores = 0;
for (const h of lista) {
  try {
    if (borrar) {
      await deleteDoc(doc(db, 'hospedajes', h.id));
    } else {
      const campos = Object.fromEntries(CAMPOS.map((c) => [c, h[c]]));
      await setDoc(doc(db, 'hospedajes', h.id), { ...campos, consentimiento: true, autorId: user.uid, fecha: Date.now() });
    }
    console.log(`  ✓ ${h.id}`);
  } catch (e) {
    // p. ej. permiso denegado
    errores++;
    console.log(`  ✗ ${h.id}: ${e.message}`);
  }
}

const enFirestore = (await getDocs(collection(db, 'hospedajes'))).docs.map((d) => d.data());
const porLocalidad = {};
for (const h of enFirestore) porLocalidad[h.localidad] = (porLocalidad[h.localidad] ?? 0) + 1;
console.log(`\nHospedajes en Firestore: ${enFirestore.length} (el SRS pide al menos 3 por localidad)`);
console.log('Por localidad:', porLocalidad);

await signOut(auth);
terminar(errores === 0 ? 'Terminado sin errores.' : `Terminado con ${errores} error(es).`, errores ? 1 : 0);
