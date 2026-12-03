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
| `huella.sha256` | Huella SHA-256 del bloque `pau` de `src/tei2/asignatura.json` en JSON canónico (claves ordenadas, sin espacios). La comprueba `build.py` con `tools/validar_pau.py`: si la configuración de 2025-26 cambia, el build se para. No depende del orden de las claves ni de dónde esté el bloque, así que no cambia cuando el bloque pase a `convocatorias["2025-26"]` |
| `sorteos.json` | Sorteos de la línea base con RNG fijo: 8 semillas × 40 exámenes (la mitad con `avoid`, como las versiones del modo profesorado), generados con el bloque de generación de `pau.js` de `c68c44d` y un `crypto.getRandomValues` falso (mulberry32). `tools/test_makeexam.py` exige que `PAU_CONV.makeExam` con el mismo RNG dé exactamente los mismos códigos, en node y en el navegador |
| `manifiesto.json` | Ids, títulos, grupos y posiciones de los 11 bancos (`pau_data.js --todos`). Se permite añadir problemas al final de un grupo y grupos al final de un laboratorio; nada más. Lo usan `test_pau_v1.py` (11 bancos) y, desde PR-03, `build.py` (los 8 bancos del simulacro) |

`persistencia.json` incluye el comportamiento actual de las copias con `.xcur`. Ese comportamiento es un fallo ya conocido (D-18): solo puede cambiar en el PR que lo corrija, y con una justificación aquí.

## Reglas para cambiar los fixtures

1. Una diferencia es una regresión hasta que se demuestre lo contrario. No se regeneran los fixtures para que pase la prueba.
2. La huella (`huella.sha256`) solo se cambia en las mismas condiciones del punto 3: `python3 tools/validar_pau.py --huella` imprime la nueva, que se copia en el archivo con la entrada correspondiente en el registro.
3. Solo se regeneran (`python3 tools/test_pau_v1.py --capturar`) en un PR que cambie a propósito el comportamiento de 2025-26 con autorización del profesor. Además, hay que añadir abajo una entrada con la fecha, el PR, qué archivo cambia, el motivo y la autorización.
4. Los cambios en los bancos que solo añadan problemas o grupos al final no exigen tocar `manifiesto.json`, salvo que alteren un pool de 2025-26: en ese caso la prueba falla a propósito (D-19, pools congelados).

## Registro de cambios

| Fecha | PR | Archivos | Motivo | Autorización |
| --- | --- | --- | --- | --- |
| 2026-12-03 | PR-01 | Todos (creación) | Línea base de `755498a` con Node 24 | F1-P04, autorización de primera fase (D-15) |
| 2026-12-03 | PR-03 | `huella.sha256` (creación) | Huella del bloque v1 de `755498a` (`9156141220f0…`, la misma en `053fb57`) | F1-P04, primera fase (D-15) |
| 2026-12-03 | PR-04 | `sorteos.json` (creación) | Sorteos de la línea base `c68c44d` con RNG fijo, capturados antes de cambiar `pau.js` (`node tools/pau_conv_check.js <PAU_DATA> --capturar-sorteos <pau.js de c68c44d>`). Ningún fixture anterior cambia | Autorización de PR-04 (F1-P04) |
