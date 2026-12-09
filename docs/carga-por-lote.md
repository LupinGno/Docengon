# Cargar datos por lote (RF-44)

Script: `scripts/cargar-lote.mjs` (T-22, Carlos). Sube **servicios** u **hospedajes** desde un archivo JSON.
La revisión de cada fila es la misma que usa la app (`src/lib/lote.ts`, con pruebas).

## Antes de la primera vez

1. Instalar `tsx` (permite que el script use la lógica de `src/lib`): `npm install --save-dev tsx`
2. En `.env.local`, la cuenta con la que se sube (una cuenta normal de DocenGo, no se sube a GitHub):
   ```
   CARGA_CORREO=equipo@docengo.com
   CARGA_CONTRASENA=...
   ```

## Uso

```powershell
npm run cargar -- servicios datos/servicios-prueba.json --simular   # revisa sin subir nada
npm run cargar -- servicios datos/servicios-prueba.json             # revisa y sube
npm run cargar -- servicios datos/servicios-prueba.json --borrar    # borra las filas que traen id
```

- **Todo o nada:** si una sola fila tiene error, no se sube ninguna y se muestra `Fila N: motivo`.
- **Con `id`** la fila actualiza ese documento, así que volver a cargar el archivo no duplica. **Sin `id`** se crea un documento nuevo.
- `firestore.rules` revisa cada documento igual que si se publicara desde la app.

## Formato de cada archivo

Un archivo es una lista: `[ { ... }, { ... } ]`.

**Servicios** (`datos/servicios-prueba.json`):

| Campo | Obligatorio | Ejemplo |
|---|---|---|
| `id` | No (recomendado) | `"lote-s01"` |
| `nombre` | Sí | `"Farmacia del Centro"` |
| `tipo` | Sí | `farmacia`, `papeleria`, `supermercado` o `parada` |
| `latitud`, `longitud` | Sí (números) | `20.2105`, `-101.1320` |
| `direccion` | No | `"Calle Morelos, centro"` |
| `horario` | No | `"8:00 a 22:00"` (`"0:00 a 0:00"` = 24 horas) |
| `telefono` | No | `"445 123 4567"` (10 dígitos) |

**Hospedajes** (`datos/hospedajes-plantilla.json`):

| Campo | Obligatorio | Ejemplo |
|---|---|---|
| `id` | No (recomendado) | `"hosp-y01"` |
| `titulo` | Sí | `"Cuarto amueblado cerca del centro"` |
| `tipo` | Sí | `cuarto` o `casa` |
| `localidad` | Sí | `Yuriria`, `Uriangato` o `Moroleón` |
| `precio` | Sí (número mayor a 0) | `1800` |
| `descripcion` | Sí (mínimo 20 caracteres) | `"Baño propio, internet, agua caliente."` |
| `contacto` | Sí (10 dígitos) | `"4451234567"` |
| `consentimiento` | Sí, debe ser `true` | Solo si el arrendador aceptó que su teléfono aparezca (SRS 2.5) |
| `latitud`, `longitud` | No | Si faltan, se usa el centro de la localidad |

La plantilla trae `"consentimiento": false` a propósito: el script la rechaza hasta que se confirme el consentimiento de cada arrendador.

## Archivos de ejemplo

- `datos/servicios-prueba.json`: 10 servicios **ficticios** para la prueba de RF-44. Bórralos antes del piloto con `--borrar`.
- `datos/servicios-con-errores.json`: 3 filas, con errores en la 2 y la 3. Sirve para comprobar que no se sube nada.
