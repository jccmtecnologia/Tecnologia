# PR-02 · Restauración de copias con el ejercicio extra en curso (`.xcur`, D-18)

Base: `main` en `811681c`. Autorización: F1-P02 (PR-02). Defecto identificado en la auditoría F1-P03-R (D-18).

## Defecto

`src/core/js/backup.js` restaura las copias del progreso combinándolas con lo que ya hay en el dispositivo. Los estados «a medias» no se pueden combinar, y la regla solo reconocía uno:

```js
if(cur!=null&&/\.cur$/.test(k))val=cur;   // simulacro a medias: se conserva el de aquí
else if(...) val=JSON.stringify(merge(JSON.parse(cur),JSON.parse(v)))   // lo demás se combina
```

`<asignatura>.pau.xcur` (el ejercicio de «Fuera del modelo» a medias, desde `e9e7eb4`) no acaba en `.cur`, así que se combinaba campo a campo con `merge`: los campos de texto (`p`, `lab`, `phase`, `mode`, `seed`) se tomaban de la copia y los objetos (`marks`, `ans`) se unían. Con otro ejercicio extra a medias en el dispositivo quedaba uno inexistente: el problema y la semilla de la copia con las notas y respuestas del de aquí. Ejemplo registrado por PR-01 en `tools/fixtures/pau_v1/persistencia.json` (`restauraciones.con_datos`):

| | `p` | `marks` | `seed` |
| --- | --- | --- | --- |
| Aquí | `alterna:2.1` | `{a: 1}` | `DLOCAL` |
| Copia | `alterna:1.2` | `{}` | `DFIJO` |
| Resultado antes de PR-02 | `alterna:1.2` | `{a: 1}` | `DFIJO` |
| Resultado desde PR-02 | `alterna:2.1` | `{a: 1}` | `DLOCAL` |

Sin ejercicio extra en el dispositivo, el de la copia se traía bien (`merge` con `null` devuelve el de la copia).

## Corrección

```js
const EN_CURSO=['.cur','.xcur'],enCurso=k=>EN_CURSO.some(s=>k.endsWith(s));
...
if(cur!=null&&enCurso(k))val=cur;
```

`.xcur` sigue exactamente la regla de `.cur`: si aquí hay uno, se conserva entero; si no, se trae el de la copia tal cual. Nada más cambia: ni la exportación (`collect`, `enc`, `dec`), ni el formato de las copias (`app`, `v: 1`, `keys`), ni los prefijos del panel (`data-keys`), ni la combinación del resto de claves. No hay migración.

### Alternativas

- **A.** `/\.x?cur$/`. Un carácter; reconoce exactamente `.cur` y `.xcur`.
- **B (elegida).** Lista cerrada `['.cur', '.xcur']` con `endsWith`. Reconoce el mismo conjunto que A, pero lo escribe tal cual: qué claves son «en curso» se lee sin interpretar una expresión regular, y añadir o quitar un estado es una decisión explícita en la lista (no un cambio de patrón que pueda ampliar el conjunto sin querer, como `/x?cur$/` sin el punto). La prueba de reproducción sustituye esa lista por la antigua.

Se descartó acotar la regla al espacio `<asignatura>.pau.` (lista de claves completas): reduciría el conjunto actual de `.cur` (hoy vale en cualquier laboratorio) y eso es otro cambio de comportamiento, fuera de PR-02.

## Pruebas

`tools/test_backup.py` (nuevo, en `tools/test_all.sh`): 47 comprobaciones en cinco grupos.

- **A. Compatibilidad:** copias antiguas solo con `.cur` (de antes del ejercicio extra), con `.xcur`, sin ninguno, y formato v1 (texto de la línea base, archivo JSON, texto con saltos de línea, valores como objetos, copias no válidas).
- **B. Integridad:** el ejercicio extra restaurado se abre en el simulacro real; dos ejercicios distintos no se mezclan (ni problema, ni semilla, ni notas, ni respuestas) y no pasan a los historiales; no se pierden claves; restaurar tres veces da lo mismo que una; claves ajenas no se incorporan y claves parecidas (`xcurx`, `xxcur`, `excur`, `Xcur`, `xcur.bak`, …) se combinan como las demás.
- **C. Regresión:** la exportación es igual a la copia de la línea base; restaurar la copia de la línea base da exactamente `persistencia.json` (en un dispositivo vacío, entero; con datos, todo salvo `.xcur`); los guardados de PR-01 siguen abriéndose.
- **D. Reproducción del defecto:** con la lista antigua (`['.cur']`, igual que `/\.cur$/`) el resultado es exactamente el valor mezclado de PR-01; cada comprobación marcada «xcur» lo detecta y todas las demás pasan también con la lista antigua.
- **E. Plataforma generada:** el arreglo está en todas las páginas con el panel ⚙, en los HTML de un solo archivo y en los paquetes SCORM, y funciona en el portal, el simulacro, un laboratorio y el archivo único.

`python3 tools/test_backup.py --codigo RUTA` pasa A, B y C con otro `backup.js` (por ejemplo, el de `811681c`).

### Fixtures

`persistencia.json` no se modifica: F1-P02 prohíbe tocar los fixtures de 2025-26 y PR-05a fija su SHA-256 en `tools/fixtures/pau_v1.sha256sums`. `tools/test_pau_v1.py` compara con el fixture cambiando solo `restauraciones.con_datos.st["tei2.pau.xcur"]` por el ejercicio de aquí (`corregir_d18`), y antes comprueba que el fixture conserva el valor mezclado conocido. Todas las demás comparaciones (vistas, restauración en vacío, `n`, el resto de claves) siguen siendo exactas.

## Riesgos residuales

- La regla es por sufijo, como antes: un `.xcur` de otro espacio (`tei2.<lab>.xcur`, hoy inexistente) se trataría igual que un `.cur` de otro espacio.
- Si aquí hay un `.cur` o un `.xcur` que el simulacro ya no puede abrir (texto `null` o un problema que ya no está en el pool), se conserva y el de la copia no se trae. Es la regla de `.cur` desde el principio; para `.xcur` no se da en la práctica (`pau.js` borra la clave al terminar o abandonar). No se cambia aquí (no autorizado: otros defectos de persistencia).
- Otras claves con estado de trabajo (`editor`, `diagrama`, `montajes`) se siguen combinando con `merge`. No forman parte de D-18.
- El cambio de `backup.js` cambia la versión calculada del service worker en el próximo build (efecto normal de cualquier cambio en el contenido; el service worker no se modifica).

## Reversión

`git revert <commit de PR-02>` (o, ya fusionado, el commit de fusión con `-m 1`). Devuelve la regla `/\.cur$/`, retira `tools/test_backup.py` y su línea de `tools/test_all.sh`, y deja `tools/test_pau_v1.py` comparando de nuevo con el valor mezclado del fixture, que no ha cambiado. Las copias hechas con PR-02 tienen el mismo formato, así que siguen restaurándose con la versión anterior.
