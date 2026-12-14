# ARQ-01 · Competencias duplicadas entre TI I y TI II

**Estado:** decisión del profesor del 8-12-2026: **dejar duplicado y vigilar** (no crear un catálogo común por ahora).

## Situación

`src/curriculo/clm-d83-2022/ti1.json` (TI I, borrador) y `ti.json` (TI II, publicado) recogen las seis competencias específicas, con IDs distintos.

- Las competencias 1, 2, 3, 5 y 6 tienen **texto idéntico** en los dos catálogos.
- La competencia 4 difiere **solo por el artículo «la»**: TI I conserva el literal oficial («de la ingeniería») y TI II no lo lleva. Es el mismo criterio editorial que el de la PR #44: los JSON conservan el literal oficial y la interfaz muestra siempre «ámbitos de la ingeniería».

## Vigilancia

`tools/test_catalogos.py` falla si:

- falta alguna de las competencias 1-6 en uno de los dos catálogos;
- difiere el texto de una competencia distinta de la 4;
- la competencia 4 difiere en algo más que el artículo «la» o ya no difiere (por ejemplo, si se unifica el literal): en ese caso se actualizan la prueba y este documento.

Un fallo **no** significa que haya un error: significa que un catálogo cambió y el otro no. Entonces hay que decidir (decisión del profesor), no corregir en silencio:

1. propagar el cambio al otro catálogo (cada uno con su verificación de fuente);
2. aceptar la diferencia y actualizar la prueba con su justificación; o
3. pasar a un catálogo común de competencias (alternativa descartada por ahora: obligaría a que TI II publicado dependa de otro fichero y a re-publicar su versión).

Esta tarea no modifica ningún catálogo ni F1.
