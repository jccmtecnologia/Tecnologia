# TIN1 — Registro de conformidad docente y cierre curricular

**Fecha de la decisión:** 2026-12-09  
**Materia:** Tecnología e Ingeniería I (1.º de Bachillerato)  
**Normativa de referencia:** Decreto 83/2022, anexo II, DOCM n.º 134, 14-07-2022.  
**Estado de este registro:** decisiones docentes de las seis competencias registradas; cierre documental global pendiente de resolver los puntos indicados al final.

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

La corrección solicitada afecta a la puntuación de la frase, no pretende cambiar el contenido ni ampliar o restringir su alcance curricular.

Como propuesta conservadora de transcripción, pendiente de cotejo visual definitivo con el ejemplar oficial del DOCM, se plantea:

> Generar conocimientos y mejorar destrezas técnicas, transfiriendo y aplicando saberes de otras disciplinas científicas con actitud creativa, para calcular y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de la ingeniería.

Esta propuesta elimina únicamente la coma indicada y conserva «de los distintos ámbitos de la ingeniería», tal como figura en el texto de `main` consultado al preparar este registro. No se considera aprobada ninguna modificación adicional de esa expresión.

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

La alternativa A es una recomendación técnica, no una decisión docente adicional. La elección definitiva de arquitectura queda pendiente de confirmación.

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
- Se ha localizado la rama preexistente `f2/tin1-ce4-sin-articulo`. La comparación con `main` indica que está 38 commits por detrás y 1 por delante, con cambios en la guía docente y en `ti1.json`. Su versión de CE4 elimina la coma, pero también modifica «de la ingeniería» por «de ingeniería». No se reutiliza como base de cierre ni se da por aprobada esa segunda modificación.

## 6. Pendientes para el cierre documental

1. Cotejar visualmente CE4 contra la página oficial del DOCM y confirmar si la única corrección necesaria es retirar la coma.
2. Elegir la formulación final de CE4 sin introducir cambios no autorizados.
3. Confirmar la alternativa de arquitectura curricular A, B o C.
4. Revisar la nota de `pendientesDocentes` y los textos de trazabilidad que aún afirman que la conformidad está pendiente, actualizándolos únicamente en el ámbito realmente aprobado.
5. Revisar la discrepancia entre `estado: publicado` y los pendientes documentales del catálogo.
6. Preparar el diff documental y la validación correspondiente. Los cambios en el JSON curricular y cualquier otra modificación funcional quedan fuera de esta fase y requerirán autorización expresa.

## 7. Validación y alcance de esta entrega

Este commit registra decisiones y criterios documentales en una rama independiente. No modifica archivos de código ni el catálogo JSON. No se han ejecutado pruebas de software, porque el cambio es exclusivamente documental. Tampoco se ha creado ni fusionado una PR.
