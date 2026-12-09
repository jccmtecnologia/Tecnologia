# TIN1 — Registro de conformidad docente y cierre curricular

**Fecha de la decisión:** 2026-12-09  
**Materia:** Tecnología e Ingeniería I (1.º de Bachillerato)  
**Normativa de referencia:** Decreto 83/2022, anexo II, DOCM n.º 134, 14-07-2022.  
**Estado de este registro:** conformidad docente de las seis competencias registrada; alcance curricular A confirmado; cierre de la literalidad de CE4 bloqueado por discrepancia entre la formulación confirmada por el docente y el texto del DOCM.

## 1. Decisión expresa de conformidad docente

El docente declara:

| Elemento | Denominación | Decisión |
|---|---|---|
| CE1 | Investigación y proyectos | Conforme |
| CE2 | Materiales y sostenibilidad | Conforme |
| CE3 | Herramientas digitales | Conforme |
| CE4 | Fundamentos de ingeniería | Conforme con observación |
| CE5 | Sistemas tecnológicos y robóticos | Conforme |
| CE6 | Eficiencia energética | Conforme |

La decisión comprende exclusivamente las seis competencias específicas. No debe interpretarse como una nueva conformidad expresa de los criterios de evaluación o de los saberes básicos.

## 2. Observación de CE4

Observación expresada por el docente:

> Eliminar la coma de «para calcular, y resolver».

La corrección solicitada afecta a la puntuación. En la confirmación posterior, el docente ratificó eliminar la coma y conservar la expresión «de los distintos ámbitos de la ingeniería».

**Cotejo oficial posterior:** la versión autonómica publicada en el DOCM n.º 134, página 25062, contiene «para calcular, y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de ingeniería» (sin el artículo «la»). La página curricular del Ministerio presenta una variante con artículo, pero no sustituye al texto autonómico aplicable en Castilla-La Mancha. [Decreto 83/2022, PDF oficial, página del DOCM 25062](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf#page=332).

Por tanto, hay una discrepancia real: la decisión docente confirmada conserva «de la ingeniería», mientras que el DOCM dice «de ingeniería». La retirada de la coma está clara; la literalidad del artículo no. No se modifica el JSON curricular ni se declara cerrado el texto de CE4 hasta resolver expresamente esta diferencia. La redacción estrictamente ajustada al DOCM, retirando solo la coma, sería:

> Generar conocimientos y mejorar destrezas técnicas, transfiriendo y aplicando saberes de otras disciplinas científicas con actitud creativa, para calcular y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de ingeniería.

La variante confirmada por el docente mantiene «de los distintos ámbitos de la ingeniería», pero no puede etiquetarse como transcripción literal del DOCM.

## 3. Alcance curricular del catálogo TIN1

El catálogo se define como:

> Tecnología e Ingeniería I · 1.º Bachillerato. Competencias específicas compartidas con TI II; criterios y saberes propios de TI I (anexo II del Decreto 83/2022).

Esta definición establece tres límites:

1. Las seis competencias específicas son comunes a TI I y TI II.
2. Los criterios de evaluación del catálogo TIN1 son los correspondientes a TI I.
3. Los saberes básicos del catálogo TIN1 son los correspondientes a TI I.

Compartir competencias no significa compartir automáticamente criterios, saberes, actividades, ponderaciones ni resultados de evaluación. Tampoco obliga a fusionar los catálogos técnicos de ambas materias.

### Alternativas de arquitectura curricular

- **A — Competencias compartidas y criterios/saberes propios por materia.** Mantener la definición actual. Cada catálogo conserva sus criterios, saberes, versión e identidad. Es la opción recomendada para el cierre actual.
- **B — Catálogo independiente con copia de todos los elementos.** Cada materia incluye su propia copia de las competencias y de sus elementos. Mantiene autonomía, pero exige controlar la divergencia entre copias.
- **C — Fuente común de competencias.** Mantener las seis competencias en una fuente compartida y referenciarlas desde TI I y TI II. Reduce duplicidad, pero introduce una dependencia compartida y requiere contratos y pruebas específicos.

La alternativa A queda **confirmada expresamente el 9-12-2026**: las competencias específicas son compartidas por TI I y TI II; los criterios y saberes se mantienen propios de cada curso. No se crea una fuente técnica común ni se fusionan los catálogos.

## 4. Límites de la conformidad registrada

- Quedan conformadas expresamente CE1, CE2, CE3, CE5 y CE6.
- CE4 queda conformada con la observación de puntuación descrita.
- Esta decisión no cierra por sí sola el cotejo docente de criterios y saberes.
- No se debe cambiar el estado global del catálogo a partir de esta decisión parcial sin revisar las demás verificaciones y la coherencia de sus metadatos.
- No se autoriza mediante este documento ningún cambio de código, modificación del JSON curricular, fusión o publicación.

## 5. Estado técnico observado al preparar el registro

- Rama base consultada: `main`.
- HEAD de `main`: `06d26d2d07007a12bc065e7b0b092fca9bbb2522`.
- Archivo curricular: `src/curriculo/clm-d83-2022/ti1.json`.
- SHA del blob consultado en `main`: `7b3bf173ddea2084219cfde8388f2ff615d7c40c`.
- El JSON de `main` figura con `estado: publicado`, pero mantiene una entrada en `pendientesDocentes` relativa a la conformidad curricular. Esta discrepancia de estado/documentación debe resolverse explícitamente antes de declarar cerrado el catálogo.
- Se ha localizado la rama preexistente `f2/tin1-ce4-sin-articulo`. Su JSON usa «de ingeniería» y elimina el artículo «la»; esa redacción coincide con el DOCM, pero la rama no se reutiliza como base porque diverge de `main` y contiene otros cambios. La comparación anterior registró 38 commits de retraso y 1 de adelanto respecto de `main`.

## 6. Pendientes para el cierre documental

1. Resolver la diferencia de CE4: el DOCM dice «de ingeniería», mientras que la formulación confirmada por el docente conserva «de la ingeniería». La coma se elimina en cualquiera de las dos alternativas.
2. Actualizar el JSON y la trazabilidad de conformidad de las seis competencias solo después de cerrar esa discrepancia.
3. Revisar la nota de `pendientesDocentes` y los textos documentales obsoletos, distinguiendo la conformidad ya emitida de los pendientes curriculares que sigan abiertos.
4. Mantener `estado: publicado` como estado técnico existente hasta determinar su semántica y su coherencia con `pendientesDocentes`; no cambiarlo por inferencia.
5. Preparar el diff final y ejecutar validación JSON y pruebas específicas del catálogo, sin regresión global si no existe impacto transversal.

## 7. Validación y alcance de esta entrega

Este commit registra decisiones y criterios documentales en una rama independiente. No modifica archivos de código ni el catálogo JSON. No se han ejecutado pruebas de software, porque el cambio es exclusivamente documental. Tampoco se ha creado ni fusionado una PR.
