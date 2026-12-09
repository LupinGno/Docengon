// Registro, inicio y cierre de sesión, perfil y eliminar cuenta
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export async function registrar(nombre: string, correo: string, contrasena: string) {
  const cred = await createUserWithEmailAndPassword(auth, correo.trim(), contrasena);
  await updateProfile(cred.user, { displayName: nombre.trim() });
  // Perfil del docente el rol "admin" solo se asigna a mano en la consola.
  await setDoc(doc(db, 'usuarios', cred.user.uid), {
    nombre: nombre.trim(),
    correo: correo.trim(),
    rol: 'docente',
    institucion: '',
    creado: Date.now(),
  });
  return cred.user;
}

export function iniciarSesion(correo: string, contrasena: string) {
  return signInWithEmailAndPassword(auth, correo.trim(), contrasena);
}

// Recuperar contraseña
export function restablecerContrasena(correo: string) {
  return sendPasswordResetEmail(auth, correo.trim());
}

export function cerrarSesion() {
  return signOut(auth);
}

// El nombre también va en la cuenta
export async function actualizarNombre(nombre: string) {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: nombre.trim() });
}

// Eliminar cuenta: pide la contraseña otra vez
// Borra usuarios/{uid}, avisos/{uid} y la cuenta
// Las publicaciones se conservan
export async function eliminarCuenta(contrasena: string) {
  const usuario = auth.currentUser;
  if (!usuario?.email) throw new Error('Sin sesión');
  await reauthenticateWithCredential(usuario, EmailAuthProvider.credential(usuario.email, contrasena));
  await deleteDoc(doc(db, 'avisos', usuario.uid));
  await deleteDoc(doc(db, 'usuarios', usuario.uid));
  await deleteUser(usuario);
}
