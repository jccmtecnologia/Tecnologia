# Fixtures de la convocatoria PAU 2025-26

Línea base del simulacro PAU de Tecnología e Ingeniería II tal como está en `main` en el commit `755498a`, del 3-12-2026. `tools/test_pau_v1.py` la compara con el simulacro generado por `build.py` y falla ante cualquier diferencia.

| Archivo | Qué protege |
| --- | --- |
| `estructura.json` | `PAU_CFG` completo, ejercicios, pools de cada hueco y de «Fuera del modelo» (listas de ids en orden), opciones del modo profesorado y penalización por unidades de 0 a 25 errores |
| `codigos.json` | 500 códigos (semilla 20261203): índices → código → índices y problemas de cada opción; 507 códigos alterados o mal escritos y lo que devuelve `decode` |
| `correccion.json` | Para cada problema con clave: nota con las respuestas correctas y, por cada resultado numérico con unidad, la nota sin unidad, con el número ×1000 y con una unidad de otra magnitud; orden del desplegable de unidades |
| `archivo_unico.json` | Que el simulacro de un solo archivo tenga los mismos pools, la misma penalización y los mismos códigos (hash) |
| `impresion.json` y `impresion_1..3.html` | Examen impreso con solucionario de 3 códigos fijos, HTML exacto |
| `persistencia.json` | Cómo se ven un simulacro corregido, uno en pantalla sin entregar (y su corrección al entregarlo), el historial y el ejercicio extra; resultado de restaurar una copia en un dispositivo vacío y en uno con datos |
| `guardados.json` | Datos guardados y copia de seguridad creados con la línea base. Son la **entrada** de la prueba: se cargan tal cual con el código actual (simulacros y copias de antes de la migración). La prueba también exige que el código actual guarde con el mismo formato |
| `huella.sha256` | Huella SHA-256 de la configuración v1 de 2025-26 en JSON canónico (claves ordenadas, sin espacios). Hasta PR-05a era el bloque `pau` de `src/tei2/asignatura.json`; desde PR-05a es `pau.convocatorias[0].config`, el mismo bloque literal, con la misma huella. La comprueba `build.py` con `tools/validar_pau.py`: si la configuración de 2025-26 cambia, el build se para |
| `sorteos.json` | Sorteos de la línea base con RNG fijo: 8 semillas × 40 exámenes (la mitad con `avoid`, como las versiones del modo profesorado), generados con el bloque de generación de `pau.js` de `c68c44d` y un `crypto.getRandomValues` falso (mulberry32). `tools/test_makeexam.py` exige que `PAU_CONV.makeExam` con el mismo RNG dé exactamente los mismos códigos, en node y en el navegador |
| `manifiesto.json` | Ids, títulos, grupos y posiciones de los 11 bancos (`pau_data.js --todos`). Se permite añadir problemas al final de un grupo y grupos al final de un laboratorio; nada más. Lo usan `test_pau_v1.py` (11 bancos) y, desde PR-03, `build.py` (los 8 bancos del simulacro) |

`persistencia.json` incluye el comportamiento actual de las copias con `.xcur`. Ese comportamiento es un fallo ya conocido (D-18): solo puede cambiar en el PR que lo corrija, y con una justificación aquí.

## Reglas para cambiar los fixtures

1. Una diferencia es una regresión hasta que se demuestre lo contrario. No se regeneran los fixtures para que pase la prueba.
2. La huella (`huella.sha256`) solo se cambia en las mismas condiciones del punto 3: `python3 tools/validar_pau.py --huella` imprime la nueva, que se copia en el archivo con la entrada correspondiente en el registro.
3. Solo se regeneran (`python3 tools/test_pau_v1.py --capturar`) en un PR que cambie a propósito el comportamiento de 2025-26 con autorización del profesor. Además, hay que añadir abajo una entrada con la fecha, el PR, qué archivo cambia, el motivo y la autorización.
4. Los cambios en los bancos que solo añadan problemas o grupos al final no exigen tocar `manifiesto.json`. Desde PR-05b tampoco alteran los pools de 2025-26, aunque el problema nuevo entre en un grupo que use: el simulacro usa las listas congeladas (ver «Congelación de 2025-26») y el build solo avisa. Ojo: `correccion.json` cubre la corrección automática de todo el banco, así que un problema nuevo **con clave** (`k`) hace fallar `correccion.problemas` aunque 2025-26 no cambie; eso no es una regresión de 2025-26. Es una limitación conocida de la prueba, pendiente de decisión (informe de PR-05b); mientras tanto no se resuelve regenerando el fixture (punto 1).
5. `../pau_v1.sha256sums` guarda la SHA-256 de los 11 archivos de datos de PR-01, `huella.sha256` y `sorteos.json`. `tools/test_convocatorias.py` la comprueba (también vale `sha256sum -c tools/fixtures/pau_v1.sha256sums` desde la raíz). Si un fixture cambia con autorización, se actualiza su línea con la entrada correspondiente en el registro.

## Congelación de 2025-26 (PR-05a, D-19)

`src/tei2/pau/2025-26.json` fija con listas explícitas de ids lo que el simulacro calcula a partir de los grupos: los 7 huecos (60 problemas) y los 4 laboratorios de «Fuera del modelo» (51), en el orden de `estructura.json` (la posición de cada id es el índice que guardan los códigos). Por cada uno de los 111 problemas guarda el título, el grupo y el nombre del grupo (lo que muestra el desplegable del profesorado) y la huella de su contenido (`t`, `enun`, `sol`, `res`, `parts`, `k`), original y vigente, campo a campo. Guarda también la huella de la configuración (`9156141220f0…`) y la del catálogo de unidades y distractores (`units` y `wrong` de `pau_claves.json`).

- La generó `python3 tools/congelar_pau.py --convocatoria 2025-26 --crear` desde `estructura.json`, después de comprobar que la expansión actual da exactamente las mismas listas. El `PAU_DATA` del que salen las huellas es idéntico al de `755498a`.
- Su núcleo inmutable (todo menos las huellas vigentes y el registro de correcciones) está fijado en `tools/fixtures/congelaciones/2025-26.sha256`. La herramienta se niega a regenerar una congelación existente.
- `build.py` (con `tools/validar_pau.py`) se para si cambia un id, el orden, un título, un grupo o su nombre, el contenido de un problema congelado, el catálogo de unidades o la configuración, o si un id de las listas no es del laboratorio de su hueco.
- Desde PR-05b el simulacro usa estas listas: `build.py` inyecta en la página `window.PAU_CONVS` (la convocatoria predeterminada con las listas de sus huecos y de «Fuera del modelo», sin huellas ni correcciones) y `pau.js` crea el examen con `PAU_CONV.makeExam(PAU_CFG + id + listas, PAU_DATA)`; `examen.id` es `2025-26`. Un problema nuevo en un grupo que use 2025-26 ya no cambia sus pools, códigos ni sorteos: el build sigue con un aviso por hueco y el problema solo aparece en la hoja de problemas del profesorado. Un problema nuevo en otro grupo también da un aviso. El contenido de cada problema sigue saliendo del banco (por eso un cambio exige la corrección registrada de abajo).
- Corrección autorizada del contenido de un problema congelado (D-14): `python3 tools/congelar_pau.py --convocatoria 2025-26 --corregir lab:id --motivo «…» --autorizacion «…» --fecha AAAA-MM-DD`. Añade al registro `correcciones` el id, la huella anterior y la nueva, los campos cambiados, el motivo y la autorización; la huella original se conserva. Sin ese registro, el build se para. Ids, orden, títulos, grupos, unidades y configuración no se corrigen así.

## Registro de cambios

| Fecha | PR | Archivos | Motivo | Autorización |
| --- | --- | --- | --- | --- |
| 2026-12-03 | PR-01 | Todos (creación) | Línea base de `755498a` con Node 24 | F1-P04, autorización de primera fase (D-15) |
| 2026-12-03 | PR-03 | `huella.sha256` (creación) | Huella del bloque v1 de `755498a` (`9156141220f0…`, la misma en `053fb57`) | F1-P04, primera fase (D-15) |
| 2026-12-03 | PR-04 | `sorteos.json` (creación) | Sorteos de la línea base `c68c44d` con RNG fijo, capturados antes de cambiar `pau.js` (`node tools/pau_conv_check.js <PAU_DATA> --capturar-sorteos <pau.js de c68c44d>`). Ningún fixture anterior cambia | Autorización de PR-04 (F1-P04) |
| 2026-12-03 | PR-05a | `../pau_v1.sha256sums` (creación); `../congelaciones/2025-26.sha256` (creación) | SHA-256 de los fixtures históricos y núcleo de la congelación de 2025-26 (`6f5c0a5f43c1…`), generada desde `estructura.json`. Ningún fixture anterior cambia | Autorización de PR-05a (F1-P05a) |
