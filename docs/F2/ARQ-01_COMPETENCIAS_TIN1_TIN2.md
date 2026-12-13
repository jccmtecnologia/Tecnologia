# ARQ-01 · Competencias duplicadas entre TI I y TI II

**Estado:** decisión del profesor del 8-12-2026: **dejar duplicado y vigilar** (no crear un catálogo común por ahora). La discrepancia literal de CE4 quedó resuelta el 13-12-2026.

## Situación

`src/curriculo/clm-d83-2022/ti1.json` (TI I, publicado) y `ti.json` (TI II, publicado) mantienen las seis competencias específicas en catálogos independientes, con IDs distintos.

- Las seis competencias (1–6) tienen ahora **texto idéntico** en ambos catálogos.
- La CE4 de TI I se corrigió para reproducir literalmente el DOCM, p. 25062: «ámbitos de ingeniería», sin el artículo «la».
- No se crea un catálogo común: la duplicación de datos sigue siendo deliberada y se controla mediante una prueba de igualdad literal.

## Vigilancia

`tools/test_catalogos.py` falla si:

- falta alguna de las competencias 1–6 en uno de los dos catálogos;
- difiere el texto de cualquiera de las seis competencias.

Un fallo no debe corregirse en silencio: hay que cotejar la fuente normativa y decidir expresamente si se propaga una corrección a ambos catálogos o si existe una justificación documentada para mantener una diferencia.

## Decisión arquitectónica

Se mantienen TI I y TI II como catálogos curriculares independientes. Compartir la redacción normativa de las competencias no exige compartir el fichero ni modificar el contrato de los catálogos. La alternativa de un catálogo común queda descartada por ahora: obligaría a que TI II publicado dependiera de otro fichero y a re-publicar su versión.

Esta decisión no modifica F1 ni introduce dependencias funcionales entre los catálogos.
