# Registro de decisiones

Cada decisión de diseño que afecte requisitos, datos o pruebas se anota aquí, en el mismo PR donde se toma.

| Fecha | Decisión | Motivo | RF | Tarea |
|---|---|---|---|---|
| 17/11/2026 | Firebase (Auth + Firestore) en lugar de Node.js + MySQL | Autenticación y tiempo real sin servidor propio; plazo de 3 semanas | RF-05, RF-20 | Base |
| 17/11/2026 | Trunk-based development con feature flags | Integrar a diario sin mostrar módulos incompletos en el piloto | — | Base |
| 22/11/2026 | Todas las reglas de Firestore de la semana se centralizan en T-00 | Evitar conflictos de merge en `firestore.rules` y publicar una sola vez | Varios | T-00 |
| 22/11/2026 | La regla general de Firestore no se aplica a `usuarios` ni a las colecciones con reglas propias | Corrige el hallazgo H11 (un docente podía darse el rol de admin) | RF-43 | T-00 |
| 22/11/2026 | Coordenadas válidas = caja de la región piloto (lat 19.95 a 20.40, lon -101.40 a -100.95) | El prototipo se limita a la región piloto (SRS 2.5) | RF-13, RF-26, RF-30 | T-00 |
| 22/11/2026 | Los puntos de riesgo exigen descripción | Toda zona de riesgo debe mostrar su alerta con descripción (RF-31) | RF-13, RF-31 | T-02 |
| 22/11/2026 | Al editar un punto no se cambian sus coordenadas | Evita mover puntos por error; para moverlo se borra y se crea otro | RF-13 | T-02 |
| 22/11/2026 | El contacto se guarda como texto (vacío si no hay) | Firestore no acepta campos `undefined` | RF-12, RF-13 | T-02 |
| 23/11/2026 | Radio "Todos" se guarda como 0, no como null | El operador `??` cambiaría null por el valor por defecto | RF-04, RF-14 | T-05 |
| 23/11/2026 | El zoom solo se guarda si cambió más de 10 % | Evita una escritura en Firestore por cada movimiento del mapa | RF-04 | T-05 |
| 23/11/2026 | La ubicación se actualiza cada 50 m | El filtro por distancia sigue al docente sin gastar batería de más | RF-14, RF-15 | T-05 |
| 24/11/2026 | Formato de horario "H:MM a H:MM"; "0:00 a 0:00" = 24 horas | Permite calcular "Abierto ahora"; los datos reales deben seguirlo | RF-18 | T-08 |
| 24/11/2026 | El cierre es exclusivo (a las 21:00 de "9:00 a 21:00" ya está cerrado) | Evita mandar a alguien a un lugar que acaba de cerrar | RF-18 | T-08 |
| 24/11/2026 | La ficha de servicio muestra un mapa pequeño con su ubicación | Hace visible que cada servicio está geolocalizado (RF-16) | RF-16 | T-08 |
| 25/11/2026 | Puntos de riesgo y alertas se dibujan igual (zona: círculo de 300 m + globo) | Una sola forma de ver el riesgo; cumple RF-31 al 100 % | RF-31 | T-11 |
| 25/11/2026 | Los puntos de riesgo sin nivel se muestran como riesgo medio | Los puntos no tienen nivel; las alertas sí | RF-32 | T-11 |
| 25/11/2026 | Mantener presionado el mapa ofrece "Agregar punto" o "Reportar alerta aquí" | Un solo gesto para aportar contenido desde el mapa | RF-13, RF-30 | T-11 |
| 26/11/2026 | La llegada se calcula con la duración del trayecto (`duracionMin`) en vez de capturar cada hora de llegada | La comunidad solo captura un dato extra por parada | RF-41 | T-14 |
| 26/11/2026 | Si ya no hay salidas hoy se muestra la primera de mañana | El docente siempre sabe cuándo es la siguiente opción | RF-41 | T-14 |
| 26/11/2026 | Las paradas son una capa del mapa con su propio chip ("Transporte") | Usa el mismo filtro por distancia que los puntos | RF-39 | T-14 |
| 27/11/2026 | Zona sin cobertura = localidad sin paradas, o ninguna parada a 1 km de "Mi ubicación" | Criterio medible para RF-40 | RF-40 | T-17 |
| 27/11/2026 | Cualquier docente puede actualizar horarios; solo el autor o un admin cambia el resto de la parada | RF-42 pide que la comunidad actualice; las reglas limitan qué campos | RF-42 | T-17 |
| 27/11/2026 | Duración del trayecto opcional, de 1 a 300 minutos | Evita datos absurdos sin obligar a capturarla | RF-41, RF-42 | T-17 |
| 27/11/2026 | Se registra quién y cuándo actualizó los horarios | Da confianza a la información comunitaria | RF-42 | T-17 |
| 27/11/2026 | "Reportar alerta" desde el mapa abre la pestaña Alertas (antes "Reportar alerta aquí" a una pantalla que no existía) | El formulario de alertas quedó en esa pestaña y usa la ubicación del celular (H16) | RF-30 | T-11 |
| 01/12/2026 | El contacto de hospedaje es un teléfono de 10 dígitos que sirve para Llamar y para WhatsApp, y solo se publica si el arrendador dio su consentimiento (casilla obligatoria, guardada como `consentimiento: true`) | Restricción 2.5 del SRS sobre datos de terceros | RF-36, RF-38 | T-12 |
| 01/12/2026 | La ubicación del hospedaje es opcional; si no se marca, se guarda el centro de la localidad | El docente puede no conocer la ubicación exacta; además no expone el domicilio exacto | RF-35 | T-12 |
| 01/12/2026 | `hospedajes` tiene su propio bloque en `firestore.rules` con revisión de campos y `autorId` fijo al editar | Corrige el hallazgo H3 para esta colección | RF-36 | T-12 |
| 01/12/2026 | 9 hospedajes ficticios de prueba (`scripts/datos/hospedajes-prueba.json`) que se borran antes del piloto con `npm run cargar:hospedajes -- --borrar` | Probar filtros y contacto sin publicar 9 veces a mano | RF-35, RF-37 | T-09 |
| 01/12/2026 | Mensaje neutro al recuperar contraseña: siempre el mismo, exista o no la cuenta | No revelar qué correos están registrados | RF-07 | T-15 |
| 01/12/2026 | Al eliminar la cuenta se borran `usuarios/{uid}`, `avisos/{uid}` y la cuenta de Firebase Auth; las publicaciones se conservan | Las alertas, lugares y hospedajes siguen siendo útiles para otros docentes. Límite conocido (H8): `autorNombre` conserva el nombre en mensajes y lugares, porque las reglas no permiten editar mensajes | RF-09 | T-15 |
| 01/12/2026 | Eliminar la cuenta pide confirmar dos veces: aviso y contraseña | Firebase exige volver a autenticarse para borrar una cuenta, y evita borrados por accidente | RF-09 | T-15 |
| 01/12/2026 | Correo de soporte temporal: el de Carlos (`CORREO_SOPORTE` en `src/lib/perfil.ts`) | El equipo todavía no tiene un correo del proyecto; se cambia en un solo lugar | RF-06 | T-15 |
| 01/12/2026 | La ubicación de una alerta la marca el docente en un minimapa (o llega desde "Reportar alerta aquí" en el mapa); si no la marca, se usa el centro de la localidad. Ya no se toma sola del GPS | La alerta debe quedar donde ocurrió y no exponer la posición de quien la reporta (H2, H25) | RF-30, RF-31 | H25 |
| 01/12/2026 | Ocultar en lugar de borrar: el admin marca el mensaje con `oculto: true` y el reporte queda como `resuelto` (o `descartado`) | El contenido queda para revisión y se puede deshacer desde la consola | RF-45 | T-18 |
| 01/12/2026 | Un admin no puede cambiar su propio rol | Siempre queda al menos un administrador | RF-43 | T-18 |
| 01/12/2026 | `.gitignore` también ignora `.env` | Corrige el hallazgo H6: `firebase.ts` menciona `.env` y antes solo se ignoraba `.env*.local` | RNF-01 | T-18 |
| 01/12/2026 | Carga por lote todo o nada: si una fila tiene error no se sube ninguna; las filas con `id` actualizan en lugar de duplicar | No dejar datos a medias y poder corregir el archivo y volver a cargarlo | RF-44 | T-22 |
| 01/12/2026 | El script de lote inicia sesión con una cuenta normal (`CARGA_CORREO`), no con una llave de administrador | `firestore.rules` revisa cada documento igual que desde la app; es la misma cuenta que usa `cargar:lugares` | RF-44 | T-22 |
| 01/12/2026 | El script es `.mjs` y se corre con `tsx` | Así usa la misma validación de `src/lib/lote.ts` (con pruebas) sin que `tsc` revise código de Node | RF-44 | T-22 |
| 06/12/2026 | RF-33: se avisa de alertas de riesgo alto o medio a 500 m o menos, una vez por alerta en cada sesión, solo con la app abierta | Evita saturar con avisos de riesgo bajo o repetidos; en Expo Go no hay ubicación en segundo plano | RF-33 | — |
| 06/12/2026 | Fuera del alcance del prototipo: RF-03 (idioma), RF-23 (imágenes en el chat), uso sin conexión (RNF-21, RNF-22) y respaldos (RNF-24) | Prioridad baja o costo/complejidad que no corresponde a un prototipo; los respaldos de Firestore requieren el plan de pago | RF-03, RF-23, RNF-21, RNF-22, RNF-24 | — |
