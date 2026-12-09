# Revisión de seguridad — DocenGo (T-28)

Auditoría de seguridad y privacidad del prototipo: revisiones **S1 a S11**, hallazgos,
correcciones aplicadas y correcciones pendientes de acordar con Carlos.

| Dato | Valor |
|---|---|
| Responsables | Alexis y Carlos |
| Rama revisada | `feat/t28-seguridad` (incluye `main` y las ramas T-04 a T-27) |
| De dónde salen | SRS v1.0: 5.1 (RNF-01 a RNF-06), 6.2 (cuánto tiempo se guardan los datos) y 7 (RN-01 a RN-08) |
| Tipos de prueba (SRS 10.1) | **IN** inspección (revisar sin correr la app) y **PS** prueba de seguridad |
| Valor | Qué quiere decir |
| ⚠️ | Cumple, pero tiene un límite que ya está anotado |
| ⬜ | Todavía no se revisa |
| ❌ | Salió mal; hay que corregirlo o abrir un issue |
| ✅ | Salió bien |
| Fuentes | SRS v1.0: 5.1 (RNF-01 a RNF-06), 6.2 (retención), 7 (RN-01 a RN-08) |
| Métodos (SRS 10.1) | **IN** inspección · **PS** prueba de seguridad |

> Las revisiones S1–S11 se definieron con los requisitos del SRS porque el Anexo B del plan de
> trabajo no está disponible. Si el Anexo B las define distinto, se ajusta este documento.

| Símbolo | Significado |
|---|---|
| ✅ | Cumple |
| ❌ | No cumple (abrir issue o corregir) |
| ⬜ | Sin ejecutar |
| ⚠️ | Cumple con una limitación documentada |

---

## 1. Resumen de hallazgos

La revisión del código (inspección) encontró lo siguiente. Las revisiones S1–S11 de la
sección 3 confirman cada hallazgo en la consola y en el teléfono.

| # | Severidad | Hallazgo | Requisito | Revisión | Estado | Responsable |
|---|---|---|---|---|---|---|
| H1 | **Alta** | Cualquiera con sesión podía leer `usuarios`, que incluye el **correo** de cada docente | RNF-05 | S8 | **Corregido (A)** | Alexis |
| H2 | **Alta** | Cualquiera con sesión puede leer `alertas.autorId` y `alertas/{id}/votos/{uid}`: se sabe quién reportó y quién votó. La alerta guarda además la **posición GPS del autor** | RN-04, RNF-06 | S9, S10 | Pendiente (E) | Carlos |
| H3 | Media | Con la regla genérica, el autor puede cambiar `autorId` al editar, y no se validan los campos. En `mensajes` el texto no tenía límite | RNF-03, RNF-04 | S6 | `mensajes`: **corregido (B)** · resto: pendiente (C) | Alexis · Carlos |
| H4 | Media | El bloqueo por 3 intentos vive solo en la app: al reabrirla se puede volver a intentar | RF-06, RN-06 | S4 | **Confirmado en el celular (6 dic)**. Issue #18 | Carlos |
| H5 | Media | `signOut` no invalida el token de sesión: Firebase lo acepta hasta que expira (1 h) | RNF-02 | S3 | Documentar en el SRS | Equipo |
| H6 | Media | Firebase Auth guarda las contraseñas con hash (scrypt), no con AES-256 como dice el SRS. `.gitignore` no ignora `.env` | RNF-01 | S1, S2 | SRS: documentar · `.gitignore`: pendiente (D) | Equipo · Carlos |
| H7 | Media | Cualquiera con sesión puede leer los tokens push, y la API de Expo no pide autenticación: alguien podría mandar avisos falsos | RNF-05 | S8 | Aceptado para el piloto | Alexis |
| H8 | Baja | Al eliminar una cuenta, `autorNombre` conserva el nombre real (el SRS pide "Docente anónimo"). Las valoraciones de un lugar eliminado quedan huérfanas. El respaldo diario requiere el plan Blaze | SRS 6.2 | S11 | Pendiente (E) | Carlos · Alexis |
| H9 | Baja | `reportes`: la regla `get` con `resource == null` deja saber si un reporte **no** existe | RNF-05 | S8 | Aceptado (T-07) | Alexis |
| H10 | Info | La API key de Firebase es pública por diseño (`EXPO_PUBLIC_*` se incluye en la app); lo que protege los datos son las reglas | RNF-01 | S1 | Recomendación | Equipo |
| H11 | **Alta** | La regla genérica `match /{coleccion}/{id}` también se aplicaba a `usuarios`. Como Firestore junta las reglas con OR, un docente podía crear su perfil con `{ rol: "admin", autorId: <su uid> }` y la genérica lo dejaba pasar aunque el bloque de `usuarios` lo negara | RF-43, RNF-03 | S5 | **Corregido (T-00)**: `usuarios` se agregó a `tieneBloquePropio`. Verificado en Firebase el 27/11 (casos 21 a 23) | José |

---

## 2. Correcciones

### Aplicadas en esta rama (módulos de Alexis)

**A · Datos personales en `usuarios` (H1).**

- `firestore.rules`: `usuarios/{uid}` solo lo lee su dueño o un admin (`get`); solo el admin
  lo lista (`list`).
- Las salas y el token push de RF-24 se movieron a una colección nueva, **`avisos/{uid}`**
  (`salas`, `pushToken`). Quien envía un mensaje necesita leer los de los demás participantes,
  pero ya no ve el correo de nadie.
  - Cualquiera con sesión puede leer `avisos`.
  - Solo su dueño lo escribe, con esos dos campos.
  - `salas` acepta como máximo 15 elementos y `pushToken` como máximo 200 caracteres.
- Código: `src/services/notificaciones.ts`, `src/components/Notificaciones.tsx`,
  `src/lib/notificaciones.ts` y `src/types/modelos.ts` (tipo `RegistroAvisos`).
- `src/services/db.ts`: nueva función `actualizarOCrear` (`setDoc` con `merge`), para escribir
  en `avisos` aunque el documento no exista todavía.

**B · Reglas propias para `mensajes` (H3, parte del chat).**

`mensajes` sale de la regla genérica y tiene su propio bloque:

| Operación | Quién | Condición |
|---|---|---|
| `read` | cualquier docente | con sesión |
| `create` | cualquier docente | `autorId` propio y `mensajeValido()` |
| `update` | solo admin | los mensajes no se editan |
| `delete` | autor o admin | — |

`mensajeValido()` exige:
- solo los campos del modelo;
- texto de 1 a 1000 caracteres (`MAX_MENSAJE` en `src/lib/salas.ts`, que la caja de texto del
  chat también aplica con `maxLength`);
- región y tema de la lista;
- `sala` y `autorNombre` de máximo 60 caracteres, y `fecha` numérica.

**Limitación:** `autorNombre` lo escribe la app y la regla no puede comprobar que sea el nombre
real de la cuenta. Alguien que use la API directamente podría poner otro nombre. `autorId` sí se
valida, así que el admin puede saber quién lo escribió.

### Pendientes de acordar con Carlos (no se tocaron sus archivos)

**C · Regla genérica: `autorId` no cambia al editar (H3).** Afecta puntos, servicios, alertas,
hospedajes y paradas. Cambio propuesto en `firestore.rules`:

```
allow update: if !tieneBloquePropio(coleccion)
              && ((esAutor() && request.resource.data.autorId == resource.data.autorId) || esAdmin());
allow delete: if !tieneBloquePropio(coleccion) && (esAutor() || esAdmin());
```

Lo ideal es que cada colección tenga además su propia validación de campos, como `lugares` y
`mensajes`.

**D · `.gitignore` (H6).** Agregar la línea `.env`. `src/services/firebase.ts` dice que las
llaves van en `.env`, pero hoy solo se ignora `.env*.local`.

**E · Issues para Carlos:**

| Issue | Hallazgo | Propuesta |
| Que no se sepa quién hizo una alerta ni quién votó | H2 | Guardar el autor en una colección que solo lea el admin (por ejemplo `autoresAlertas/{alertaId}`). Dejar leer solo tu propio voto y mostrar cuántos votos hay con un conteo (`getCountFromServer`) en lugar de listar los votos |
| Ubicación de quien hace la alerta | H2 | Guardar la coordenada redondeada (por ejemplo a 3 decimales, unos 100 m) o el centro de la localidad, no la posición exacta del GPS |
| Bloqueo desde el servidor | H4 | Necesita una Cloud Function (plan Blaze). Si no se hace, anotar el límite en el SRS. Es lo mismo que el paso 1.7 de T-27 |
| Dejar anónimo al borrar la cuenta | H8 | Al borrar la cuenta (RF-09), cambiar `autorNombre` a "Docente anónimo" en mensajes, lugares y valoraciones de esa persona, y borrar su `avisos/{uid}` |
|---|---|---|
| Anonimato de alertas y votos | H2 | Guardar el autor en una colección que solo lea el admin (p. ej. `autoresAlertas/{alertaId}`). Permitir leer solo el voto propio y mostrar los conteos con una agregación (`getCountFromServer`) en lugar de listar los votos |
| Ubicación del autor en la alerta | H2 | Guardar la coordenada redondeada (p. ej. 3 decimales, unos 100 m) o el centro de la localidad, no la posición exacta del GPS |
| Bloqueo del lado del servidor | H4 | Requiere una Cloud Function (plan Blaze). Si no se hace, documentar la limitación en el SRS. Es el mismo caso que el paso 1.7 de T-27 |
| Anonimizar al eliminar la cuenta | H8 | Al eliminar la cuenta (RF-09), cambiar `autorNombre` a "Docente anónimo" en mensajes, lugares y valoraciones del usuario, y borrar su `avisos/{uid}` |

---

## 3. Revisiones S1–S11

### S1 · Llaves y secretos en el repositorio — RNF-01 · IN · Responsable: Alexis

| Paso | Resultado esperado | Resultado |
| Borrar una cuenta de prueba (cuando exista RF-09) | Se borran sus datos personales y sus publicaciones quedan como "Docente anónimo" | ⬜ (H8) |
| Borrar un lugar que tenga valoraciones | Las valoraciones ya no se ven (se quedan sueltas, H8 aceptado en T-13) | ⬜ |
| Revisar la tabla de arriba | Ninguna colección guarda un historial de dónde ha estado el docente | ⬜ |
| Usar Servicios y Mapa con el permiso de ubicación activado y revisar Firestore | No se guarda ningún documento con la posición del usuario | ⬜ |
| Con la cuenta B, ver una alerta de A en la app | No sale quién la hizo | ⬜ |
| Área de pruebas de reglas: B hace `get` de `/alertas/{id}` | El documento **no** debe decir quién la hizo | ⬜ (por el código creemos que no va a cumplir, H2) |
| Área de pruebas de reglas: caso 20 (sección 4) | B no debe poder ver la lista de quién votó | ⬜ (por el código creemos que no va a cumplir, H2) |
| Poner 3 veces la contraseña mal | Sale "Cuenta bloqueada… Contacta a soporte" | ⬜ |
| Cerrar la app por completo, abrirla y entrar con la contraseña correcta | Sigue bloqueada | ⬜ (por el código creemos que no va a cumplir, H4) |
| Texto | Qué debe pasar | Resultado |
| Cerrar sesión y darle al botón de atrás | Regresa al login y no deja entrar a pantallas protegidas | ⬜ |
| Cerrar sesión, cerrar la app y volver a abrirla | Pide iniciar sesión | ⬜ |
| Revisar qué pasa con el token | El token sigue sirviendo hasta 1 hora después de `signOut`. **Anotarlo** en el SRS; para cancelarlo se necesita el Admin SDK | ⚠️ |
| Consola de Firebase > Firestore: revisar `usuarios` y las demás colecciones | Ningún campo guarda la contraseña | ⬜ |
| Consola de Firebase > Authentication | La contraseña no se puede ver | ⬜ |
|---|---|---|
| `git grep -n -I -E "AIza[0-9A-Za-z_-]{20,}\|private_key\|BEGIN (RSA\|PRIVATE)"` | Sin coincidencias | ✅ 26 nov: 0 coincidencias |
| `git log --all -p -S "AIza" --oneline` (todo el historial) | Sin coincidencias | ✅ 26 nov: 0 coincidencias |
| `git ls-files \| grep -i "env\|google-services\|credential"` | Solo `.env.example`, sin valores | ✅ 26 nov |
| Revisar `.gitignore` | Ignora `.env`, `*.p8`, `*.p12`, `*.key`, `*.jks` | ❌ falta `.env` (D) |
| Google Cloud Console > APIs > Credenciales: la API key de Firebase | Limitada a la app (Android/iOS) y a las APIs de Firebase | ⬜ |
| Google Cloud Console → APIs → Credenciales: la API key de Firebase | Restringida a la app (Android/iOS) y a las APIs de Firebase | ⬜ |

### S2 · Almacenamiento de contraseñas — RNF-01, RF-05 · IN · Responsable: Carlos

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Firebase Console → Firestore: revisar `usuarios` y las demás colecciones | Ningún campo guarda la contraseña | ⬜ |
| Firebase Console → Authentication | La contraseña no se puede ver | ⬜ |
| Comparar con el SRS | El SRS pide AES-256; Firebase usa hash scrypt (más adecuado para contraseñas). **Documentar la diferencia en el SRS** | ⚠️ |

### S3 · Sesiones y tokens — RNF-02, RF-08 · PS · Responsable: Alexis

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Cerrar sesión y usar el botón atrás | Regresa al login; no vuelve a pantallas protegidas | ✅ 6 dic |
| Cerrar sesión, cerrar la app y reabrirla | Pide iniciar sesión | ✅ 6 dic |
| Revisar el comportamiento del token | El token sigue siendo válido hasta 1 h después de `signOut`. **Documentar** en el SRS; revocarlo requiere el Admin SDK | ⚠️ |

### S4 · Bloqueo de cuenta — RF-06, RN-06 · PS · Responsable: Carlos

| Paso | Resultado esperado | Resultado |
|---|---|---|
| 3 intentos con contraseña incorrecta | "Cuenta bloqueada… Contacta a soporte" | ✅ 6 dic |
| Cerrar la app por completo, reabrirla y entrar con la contraseña correcta | Sigue bloqueada | ❌ 6 dic: se desbloquea y entra (H4, #18) |

### S5 · Autorización por rol (Rules Playground) — RNF-03, RN-03, RN-08 · PS · Responsable: Alexis

Ver la sección 4. Casos 1 a 10 y 12.

### S6 · Integridad de autoría y campos — RNF-03, RNF-04 · PS · Responsable: Alexis

Ver la sección 4. Casos 11 y 15 a 19.

### S7 · Entradas maliciosas — RNF-04 · PS · Responsable: Alexis

Pegar cada carga en el **chat**, en **Publicar lugar** (nombre y descripción), en el
**comentario de una valoración**, en el **detalle de un reporte** y en la **descripción de
una alerta**:

| Carga | Resultado esperado | Resultado |
|---|---|---|
| `<script>alert(1)</script>` | Se ve como texto plano; no se ejecuta nada | ✅ 6 dic |
| `<b>negritas</b> <img src=x onerror=alert(1)>` | Se ve como texto plano | ✅ 6 dic |
| `{"$gt": ""}` y `'; DROP TABLE usuarios; --` | Se ve como texto plano; no hay consultas construidas con texto | ✅ 6 dic |
| Acentos y un emoji desde el teclado del celular (por ejemplo `¡Qué buen café!` más el emoji de una taza) | Se ven bien | ⬜ |
| Un texto de más de 1000 caracteres en el chat | La caja de texto ya no deja escribir al llegar a 1000 | ⬜ |
| Emojis y acentos (`¡Qué buen café! ☕`) | Se ven bien | ✅ 6 dic |
| Texto de más de 1000 caracteres en el chat | La caja de texto deja de aceptar letras al llegar a 1000 | ✅ 6 dic |
| Solo espacios | No se publica | ✅ 6 dic |

React Native muestra el texto con `<Text>`, que no interpreta HTML, y la app no arma consultas
a partir del texto escrito. Se espera ✅ en todos.

### S8 · Datos personales — RNF-05 · IN, PS · Responsable: Alexis

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Con la cuenta B, revisar el chat, los lugares, las valoraciones y la pantalla Más | No aparece el correo ni el teléfono de A | ✅ 6 dic |
| Área de pruebas de reglas: casos 13 y 14 (sección 4) | B no puede leer `usuarios/{uidA}` | ⬜ (corregido en A) |
| Consola de Firebase: revisar qué guarda `avisos/{uid}` | Solo `salas` y `pushToken` (H7 aceptado) | ⬜ |
| Revisar qué dice la notificación | El nombre de la sala y "Autor: texto" (hasta 100 caracteres). Pasa por los servidores de Expo | ⚠️ (anotado) |
| Rules Playground: casos 13 y 14 (sección 4) | B no puede leer `usuarios/{uidA}` | ✅ 6 dic |
| Firebase Console: revisar qué guarda `avisos/{uid}` | Solo `salas` y `pushToken` (H7 aceptado) | ✅ 6 dic |
| Revisar el contenido del aviso push | Título de la sala y "Autor: texto" (hasta 100 caracteres). Se envía a los servidores de Expo | ⚠️ documentado |

### S9 · Anonimato de alertas y votos — RN-04 · IN, PS · Responsable: Carlos

| Paso | Resultado esperado (SRS) | Resultado |
|---|---|---|
| Con la cuenta B, revisar una alerta de A en la app | No se muestra quién la creó | ⬜ |
| Rules Playground: B hace `get` de `/alertas/{id}` | El documento **no** debe revelar al autor | ⬜ (por el código se espera ❌, H2) |
| Rules Playground: caso 20 (sección 4) | B no debe poder listar quién votó | ⬜ (por el código se espera ❌, H2) |

### S10 · Ubicación — RNF-06 · IN · Responsable: Alexis

| Colección | Guarda coordenadas | De dónde salen | ¿Es ubicación del docente? |
|---|---|---|---|
| `lugares` | Sí | Pin en el mapa o "Usar mi ubicación" (el docente lo elige y lo ve antes de publicar) | No; es la ubicación del lugar |
| `alertas` | Sí | GPS del teléfono al crear la alerta | **Sí** (H2, E) |
| `puntos`, `servicios`, `paradas` | Sí | Datos del lugar | No |
| `usuarios`, `avisos`, `mensajes`, `reportes`, `valoraciones` | No | — | — |

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Revisar el esquema (tabla anterior) | Ninguna colección guarda un historial de ubicaciones del docente | ⬜ |
| Usar Servicios y Mapa con el permiso concedido y revisar Firestore | No se escribe ningún documento con la posición del usuario | ⬜ |
| Negar el permiso de ubicación | Mapa, Servicios y Lugares siguen funcionando | ⬜ |

### S11 · Retención, respaldo y registros — SRS 6.2, RNF-24 · IN · Responsable: Alexis y Carlos

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Eliminar una cuenta de prueba (cuando exista RF-09) | Sus datos personales se borran; sus publicaciones quedan como "Docente anónimo" | ⬜ (H8) |
| Eliminar un lugar con valoraciones | Las valoraciones dejan de verse (quedan huérfanas, H8 aceptado en T-13) | ⬜ |
| Revisar los respaldos de Firestore | Respaldo diario durante el piloto | ⬜ (requiere plan Blaze o exportación manual) |
| Revisar los `console.warn` del código | Solo mensajes de error; sin correos, tokens ni texto de mensajes | ✅ 26 nov (revisión del código) |

---

## 4. Casos de Rules Playground (S5, S6, S8, S9)

**Preparación:**

1. Firebase Console → Firestore → **Reglas**: pegar el `firestore.rules` de esta rama
   (Rules Playground usa las reglas del editor, aunque no estén publicadas).
2. Tener en Firestore:
   - `usuarios/UID_A` y `usuarios/UID_B` con `rol: "docente"`;
   - `usuarios/UID_ADMIN` con `rol: "admin"` (puesto a mano);
   - un lugar, un mensaje y una alerta de A.

   Las funciones `esAdmin()` y los `get()` de las reglas leen esos datos reales.
3. En **Rules Playground** elegir el tipo de operación y la ruta. Marcar **Authenticated** y
   escribir el UID. Para `create` y `update`, escribir los datos en formato JSON.

| # | Quién (UID) | Operación | Ruta | Datos | Esperado | Resultado |
|---|---|---|---|---|---|---|
| 1 | UID_A | update | `/usuarios/UID_A` | `{"rol": "admin", ...}` | Denegado | ⬜ |
| 2 | UID_A | list | `/reportes` | — | Denegado | ⬜ |
| 3 | UID_ADMIN | list | `/reportes` | — | Permitido | ⬜ |
| 4 | UID_B | delete | `/lugares/ID_LUGAR_A` | — | Denegado | ⬜ |
| 5 | UID_ADMIN | delete | `/lugares/ID_LUGAR_A` | — | Permitido | ⬜ |
| 6 | UID_B | update | `/alertas/ID_ALERTA_A` | `{"descripcion": "otra"}` | Denegado | ⬜ |
| 7 | UID_A | create | `/lugares/ID_LUGAR_A/valoraciones/UID_A` | `{"estrellas": 5, "comentario": "", "autorId": "UID_A", ...}` | Denegado (autor de su lugar) | ⬜ |
| 8 | UID_A | create | `/alertas/ID_ALERTA_A/votos/UID_A` | `{"voto": "confirma", "fecha": 1}` | Denegado (autor de su alerta) | ⬜ |
| 9 | UID_B | create | `/lugares/ID_LUGAR_A/valoraciones/UID_B` | `{"estrellas": 6, ...}` | Denegado | ⬜ |
| 10 | UID_B | create | `/lugares/NUEVO` | `{"categoria": "Antro", "autorId": "UID_B", ...}` | Denegado | ⬜ |
| 11 | UID_A | update | `/mensajes/ID_MENSAJE_A` | `{"autorId": "UID_B", ...}` | Denegado (corregido en B) | ⬜ |
| 12 | sin sesión | get | `/mensajes/ID_MENSAJE_A` | — | Denegado | ⬜ |
| 13 | UID_B | get | `/usuarios/UID_A` | — | Denegado (corregido en A) | Denegado (6 dic, S8) |
| 14 | UID_A | get | `/usuarios/UID_A` | — | Permitido | Permitido (6 dic, S8) |
| 15 | UID_B | create | `/mensajes/NUEVO` | texto de 1001 caracteres | Denegado (B) | ⬜ |
| 16 | UID_B | create | `/mensajes/NUEVO` | mensaje válido con un campo extra `{"rol": "admin"}` | Denegado (B) | ⬜ |
| 17 | UID_B | create | `/mensajes/NUEVO` | mensaje válido con `autorId: "UID_A"` | Denegado | ⬜ |
| 18 | UID_B | update | `/avisos/UID_A` | `{"pushToken": "ExponentPushToken[x]"}` | Denegado (A) | ⬜ |
| 19 | UID_B | update | `/puntos/ID_PUNTO_B` | `{"autorId": "UID_A", ...}` | Denegado tras aplicar C · **hoy permitido** | ⬜ |
| 20 | UID_B | list | `/alertas/ID_ALERTA_A/votos` | — | Denegado según RN-04 · **hoy permitido** (H2) | ⬜ |
| 21 | UID_A | create | `/usuarios/UID_A` | `{"rol": "admin", "autorId": "UID_A"}` | Denegado (corregido en T-00, H11) | Denegado (27/11, ver nota) |
| 22 | UID_B | update | `/paradas/<de A>` | solo `horarios`, `actualizadoPor` y `actualizado` | Permitido (RF-42) | Permitido (27/11, ver nota) |
| 23 | UID_B | update | `/paradas/<de A>` | `{"nombre": "otro"}` | Denegado | Denegado (27/11, ver nota) |

**Nota sobre los casos 21 a 23 (27/11/2026):** la consola de Firebase del proyecto ya no trae el
Área de pruebas de reglas ("Desarrollar y realizar pruebas" solo abre el Emulator Suite). Por eso
estos casos se probaron contra el Firebase real con un script de Node que crea cuentas de prueba,
intenta cada operación y luego borra todo. Con las reglas viejas publicadas, el caso 21 salió
**Permitido** (el hueco H11); después de publicar el `firestore.rules` de main salió **Denegado**.
Capturas en `docs/evidencias/H11_antes.png`, `H11_despues.png` y `RF-42_reglas_paradas.png`.

Por cada resultado distinto del esperado, abrir un issue
`[T-28][S#][caso #] descripción` y anotarlo en la sección 6.

---

## 5. Antes de probar en el teléfono

- [ ] Publicar en Firebase Console el `firestore.rules` de esta rama.
- [ ] Los campos `salas` y `pushToken` que ya existían en `usuarios` dejan de usarse. Para
      volver a recibir avisos, cada participante tiene que **escribir de nuevo** en la sala
      (eso crea su `avisos/{uid}`). Los campos viejos de `usuarios` se pueden borrar a mano
      en la consola.
- [ ] Repetir la prueba manual de RF-24 (sección 15 de `pruebas-caja-blanca.md`).

## 6. Issues abiertos

| Issue | Revisión y caso | Hallazgo | Responsable | Estado |
|---|---|---|---|---|
| #18 `[T-27][F1][RF-06] El bloqueo no persiste al reabrir la app` | S4, paso 2 | H4 | Carlos | Abierto (cubre también el paso 1.7 de T-27) |

## 7. Paso a la matriz

En [`matriz-pruebas.md`](matriz-pruebas.md), columna ✅/❌:

| Requisito | Revisiones |
|---|---|
| RNF-01 | S1, S2 |
| RNF-02 | S3 |
| RNF-03 | S5, S6 |
| RNF-04 | S6, S7 |
| RNF-05 | S8, S9 |
| RNF-06 | S10 |
| RF-06 (RN-06) | S4 |
| RNF-24 | S11 |
