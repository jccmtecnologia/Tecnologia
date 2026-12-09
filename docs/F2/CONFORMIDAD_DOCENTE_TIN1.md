# TIN1 — Registro de conformidad docente y cierre curricular

**Fecha de la decisión:** 2026-12-09  
**Materia:** Tecnología e Ingeniería I (1.º de Bachillerato)  
**Normativa de referencia:** Decreto 83/2022, anexo II, DOCM n.º 134, 14-07-2022.  
**Estado de este registro:** conformidad docente de las seis competencias registrada; alcance curricular A confirmado; literalidad de CE4 cerrada conforme al DOCM mediante la opción A confirmada expresamente el 9-12-2026.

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

La corrección se cierra con la opción A confirmada expresamente por el docente: retirar la coma y el artículo «la», ajustando la transcripción a la literalidad del DOCM.

**Cotejo oficial y resolución:** la versión autonómica publicada en el DOCM n.º 134, página 25062, contiene «para calcular, y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de ingeniería» (con coma y sin el artículo «la»). La decisión docente elimina la coma; la confirmación posterior autoriza también retirar el artículo para conservar la literalidad autonómica. [Decreto 83/2022, PDF oficial, página del DOCM 25062](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf#page=332).

**Texto definitivo incorporado al JSON de TIN1:**

> Generar conocimientos y mejorar destrezas técnicas, transfiriendo y aplicando saberes de otras disciplinas científicas con actitud creativa, para calcular y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de ingeniería.

La diferencia con el DOCM queda limitada a la coma cuya eliminación ha solicitado el docente. El artículo «la» se retira para reproducir el texto autonómico; no queda discrepancia literal pendiente.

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

- Quedan conformadas expresamente las seis competencias: CE1, CE2, CE3, CE5 y CE6 como «Conforme» y CE4 como «Conforme con observación».
- La observación de CE4 queda resuelta en el JSON conforme a la literalidad autonómica del DOCM.
- Esta decisión no cierra por sí sola el cotejo docente de criterios y saberes.
- No se debe cambiar el estado global del catálogo a partir de esta decisión parcial sin revisar las demás verificaciones y la coherencia de sus metadatos.
- No se autoriza mediante este documento ningún cambio de código, modificación del JSON curricular, fusión o publicación.

## 5. Estado técnico observado al preparar el registro

- Rama base consultada: `main`.
- HEAD de `main`: `06d26d2d07007a12bc065e7b0b092fca9bbb2522`.
- Archivo curricular: `src/curriculo/clm-d83-2022/ti1.json`.
- SHA del blob consultado en `main`: `7b3bf173ddea2084219cfde8388f2ff615d7c40c`.
- El catálogo conserva `estado: publicado` como estado técnico de publicación. Ese valor no se utiliza como sustituto de la conformidad docente.
- La entrada de `pendientesDocentes` que solicitaba el cotejo docente de las seis competencias queda retirada al haberse registrado la decisión expresa CE1–CE6 y resuelto CE4. La decisión actual se limita a las competencias; no constituye una nueva conformidad de criterios ni saberes.

## 6. Pendientes para el cierre documental

1. Ejecutar y documentar la validación JSON y los validadores/pruebas específicas del catálogo TIN1.
2. Revisar el diff final y comprobar que no se modifica TI II ni otros módulos.
3. Mantener `estado: publicado` como estado técnico; la conformidad docente queda registrada por separado.
4. Informar de las pruebas ejecutadas y omitidas, y de cualquier riesgo pendiente.

## 7. Validación y alcance de esta entrega

Esta entrega actualiza el JSON curricular TIN1 y su trazabilidad documental en una rama independiente. No modifica TI II. La validación y las pruebas específicas quedan consignadas en el informe de cierre de la rama. No se ha creado ni fusionado una PR.
