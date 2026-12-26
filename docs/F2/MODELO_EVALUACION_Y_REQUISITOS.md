# EducApp — Modelo de evaluación y requisitos de implementación

**Estado:** decisiones funcionales aprobadas; implementadas por fases EV-A … EV-D1 el 11-12-2026 (ver §10.1). EV-B2 y EV-D2 están aplazadas.  
**Fecha:** 11-12-2026  
**Ámbito:** calculadora, evaluación y configuración curricular para ESO, Bachillerato y FP.  
**Documento normativo asociado:** [EVALUACION_NORMATIVA_CLM.md](../EVALUACION_NORMATIVA_CLM.md).

## 1. Objetivo

Definir un modelo flexible y trazable que permita al docente configurar la evaluación de cada asignatura y curso conforme a su marco curricular, su programación didáctica y la normativa aplicable.

El motor matemático podrá reutilizar componentes, pero los modelos curriculares y las condiciones de superación deben permanecer diferenciados:

- **ESO y Bachillerato:** competencias específicas → criterios de evaluación → evidencias/actividades.
- **FP (grados D y E):** módulo profesional → resultados de aprendizaje (RA) → criterios de evaluación → evidencias/actividades.

No se debe forzar FP dentro de la estructura de competencias específicas de ESO/Bachillerato.

## 2. Decisiones funcionales aprobadas

1. EducApp admitirá **ponderación jerárquica y ponderación directa**.
2. La ponderación jerárquica permitirá asignar peso a cada competencia específica (ESO/Bachillerato) o RA (FP), y distribuirlo entre sus criterios.
3. La ponderación directa permitirá asignar a cada criterio su peso global.
4. Ambas configuraciones deberán producir resultados equivalentes cuando expresen los mismos pesos globales y se apliquen idénticas reglas de cálculo, normalización y restricciones.
5. La configuración de asignatura debe separar **asignatura** y **curso** en dos campos/columnas distintos en la tabla maestra.
6. Cada combinación asignatura–curso tendrá asignado un **modelo de evaluación predeterminado**.
7. Al abrir Calculadora o Mis evaluaciones, el modelo predeterminado se seleccionará automáticamente según la asignatura y curso elegidos.
8. El docente podrá cambiar el modelo cuando proceda; el cambio será explícito, visible y quedará asociado a la configuración/escenario, sin alterar el modelo predeterminado del catálogo.
9. La programación del curso, los resultados parciales y la evaluación final deben mantenerse separados.
10. No se autoriza modificar, fusionar ni publicar código por el mero hecho de que este documento esté aprobado.

## 3. Separación de asignatura y curso en el inventario maestro

### 3.1. Estado observado

En la referencia consultada, el archivo src/curriculo/inventario_docencia.json contiene registros con campos como id, codigo, nombre y sid. El campo nombre mezcla en algunas filas la asignatura y el curso entre paréntesis, por ejemplo «Desarrollo Digital (2.º ESO)» o «Tecnología e Ingeniería I (1.º Bachillerato)».

### 3.2. Cambio de modelo de datos propuesto

La tabla maestra deberá presentar, como mínimo, dos columnas independientes:

| Asignatura | Curso |
|---|---|
| Desarrollo Digital | 2.º ESO |
| Proyectos de Robótica | 4.º ESO |
| Tecnología y Digitalización | ESO — curso por concretar en catálogo |
| Desarrollo Digital | 1.º Bachillerato |
| Tecnología e Ingeniería I | 1.º Bachillerato |
| Tecnología e Ingeniería II | 2.º Bachillerato |
| Digitalización aplicada a los sectores productivos | CFGS — ciclo/curso por concretar |

Los valores de ejemplo reproducen la información identificable en el inventario actual. Los casos genéricos («ESO», «CFGS») deben contrastarse con el catálogo curricular antes de asignarles un curso más específico; no se debe inferir ni inventar un curso.

Campos del inventario (esquema `educapp.docencia.inventario.v2`, Fase A, validado por `tools/inventario_docencia.py`):
- id: identificador curricular estable, conservarlo salvo migración justificada.
- codigo: código corto, conservarlo.
- asignatura: denominación de la asignatura/módulo, sin curso embebido.
- etapa: `ESO`, `Bachillerato`, `CFGM` o `CFGS`.
- cursos: lista ordenada de cursos de impartición (enteros), contrastada con el alcance del catálogo cuando lo declara (p. ej. TECD: 1 y 3).
- ciclo: solo en FP, denominación del ciclo según el catálogo.
- modelo_evaluacion: `competencial`, `fp_resultados_aprendizaje` o `pendiente`; debe corresponder a la etapa y a la estructura del catálogo. `pendiente` no detiene el build: genera un aviso y las herramientas deben bloquear el cálculo de esa asignatura (Fase B).
- sid: identificador técnico de la asignatura/carpeta, conservarlo.

La etiqueta visible del curso («1.º y 3.º ESO», «1.º CFGS · <ciclo>») se genera a partir de etapa, cursos y ciclo; no se guarda. `nombre` («Asignatura (curso)») se conserva solo como etiqueta derivada de compatibilidad generada en el build; no es fuente de verdad y su retirada se hará en una PR posterior. Ni `nombre` ni un `curso` de texto libre se guardan en el inventario.

La interfaz de la tabla maestra debe mostrar Asignatura y Curso en columnas distintas. Evitar mantener una segunda tabla manual de asignaturas o una duplicación divergente de la fuente maestra.

### 3.3. Compatibilidad

Antes de cambiar el esquema:
- localizar todos los consumidores de inventario_docencia.json;
- identificar si nombre se usa para presentación, claves, rutas, búsqueda o exportaciones;
- conservar id, codigo y sid;
- proporcionar una migración o compatibilidad transitoria para los consumidores que aún lean nombre;
- no cambiar rutas ni IDs por separar la etiqueta de curso;
- validar que el inventario sigue siendo único y consistente con los catálogos curriculares.

No borrar nombre hasta confirmar mediante búsqueda y pruebas que ningún consumidor lo necesita. Si se conserva temporalmente, definirlo como etiqueta derivada y no como segunda fuente de verdad.

## 4. Modelo de evaluación predeterminado por asignatura y curso

### 4.1. Identificadores recomendados

- competencial: para ESO y Bachillerato.
- fp_resultados_aprendizaje: para FP de grados D y E bajo la Orden 201/2024.

Los identificadores son internos de EducApp. No deben presentarse como terminología legal oficial.

### 4.2. Asignación predeterminada

El inventario maestro asignará modelo_evaluacion a cada registro asignatura–curso. Como regla inicial:
- ESO → competencial.
- Bachillerato → competencial.
- FP grados D/E → fp_resultados_aprendizaje.

La asignación se debe confirmar por fila con el catálogo curricular y la etapa real. No inferir FP solo por una etiqueta genérica ni asignar modelo sin fuente.

### 4.3. Comportamiento al abrir Calculadora y Mis evaluaciones

1. El usuario elige o llega con una asignatura y curso identificados.
2. La aplicación consulta el registro maestro.
3. Selecciona automáticamente el modelo_evaluacion asignado.
4. Muestra claramente el modelo activo.
5. Carga los elementos curriculares compatibles con ese modelo.
6. Si el docente cambia el modelo, solicita/permite el cambio de forma explícita y lo guarda en el escenario o configuración docente correspondiente.
7. Al volver a abrir un escenario existente, prevalece la configuración guardada de ese escenario, no un nuevo valor por defecto.
8. Si falta la asignación o no se puede resolver el modelo, no elegir uno silenciosamente: mostrar error/estado pendiente y bloquear el cálculo que dependa de ese dato.

El modelo predeterminado no debe impedir la flexibilidad docente, pero tampoco debe permitir que un cambio accidental mezcle catálogos incompatibles.

## 5. Configuración de ponderaciones

### 5.1. Modos de configuración

**Jerárquica**
- ESO/Bachillerato: competencia específica → criterios.
- FP: RA → criterios.
- Los pesos internos de los criterios deben sumar el 100 % del grupo al que pertenecen, salvo que se defina y documente otra convención de normalización.

**Directa**
- El docente asigna el peso global a cada criterio dentro de la materia/módulo.
- La suma y normalización se muestran explícitamente.

La selección de modo es una preferencia de configuración. No debe crear dos motores de cálculo ni dos fuentes de ponderación.

### 5.2. Modelo canónico interno

Convertir ambos modos a un mapa canónico de pesos efectivos por criterio: criterion_effective_weight[criterion_id].

En modo jerárquico:
peso_global_criterio = peso_grupo × peso_interno_criterio

En modo directo:
peso_global_criterio = peso_directo_criterio

La conversión debe preservar la semántica y la precisión decimal. Evitar errores de coma flotante en sumas porcentuales; utilizar una estrategia decimal o una tolerancia explícita y probada.

No mantener simultáneamente valores globales y jerárquicos editables sin una regla de precedencia. Al cambiar de modo:
- conservar los pesos efectivos;
- recalcular la representación del modo de destino;
- mostrar cualquier ajuste de normalización;
- no cambiar la nota resultante por el mero cambio de interfaz.

### 5.3. Actividades y evidencias

Cada actividad/instrumento podrá asociarse a uno o varios criterios; cada criterio podrá recibir evidencias de varias actividades.

Distinguir:
- criterion_weight: peso curricular del criterio.
- evidence_aggregation_method: método de agregación de evidencias del criterio.
- activity_weight: contribución de una actividad dentro del criterio, si la programación utiliza ponderación de actividades.

El peso de una actividad no debe modificar el peso curricular del criterio ni duplicar el peso cuando una misma actividad evalúa varios criterios.

Los métodos de agregación disponibles (media, media ponderada, última evidencia u otros) deben ser configurables solo si el modelo actual y la programación los respaldan. No introducir métodos nuevos por defecto ni cambiar silenciosamente el comportamiento existente.

## 6. Temporalidad y estados

### 6.1. Separación de niveles temporales

- Configuración/ponderación del curso: programación anual.
- Registro de evidencias: continuo.
- Evaluaciones parciales: cortes informativos del progreso.
- Evaluación final: valoración global del curso conforme a la programación.

La ponderación anual no se reescribe al generar un informe trimestral.

### 6.2. Estados para ESO/Bachillerato

Como mínimo:
- no planificado;
- planificado/no iniciado;
- trabajado/sin evidencia suficiente;
- evaluado;
- pendiente de recuperación o nueva evidencia, cuando proceda.

Los criterios no evaluados aún no reciben cero por defecto. El cálculo parcial debe identificar el subconjunto de criterios con evidencias válidas y explicar la normalización que aplique.

No afirmar que todos los criterios o competencias deben evaluarse en cada trimestre.

### 6.3. Estados para FP

Como mínimo:
- no iniciado;
- en proceso / evidencia pendiente;
- evaluado no superado;
- superado;
- pendiente de recuperación, cuando proceda.

Reglas:
- el módulo solo se marca superado cuando se cumplen las condiciones normativas de todos los RA;
- un RA superado no vuelve a evaluarse;
- conservar evidencias y trazabilidad de la superación;
- permitir registrar qué RA son requisito de acceso a la fase de formación en empresa;
- modelar el supuesto de pérdida del derecho a evaluación continua conforme a la Orden 55/2026: prueba completa de todos los RA mediante sus criterios, sin reutilizar calificaciones parciales anteriores a la pérdida del derecho.

## 7. Reglas de cálculo y garantías

1. Nunca convertir null, pendiente o no trabajado en cero.
2. Diferenciar nota calculada de condición de superación del módulo FP.
3. Aplicar las mismas reglas de agregación en los dos modos de ponderación.
4. Los pesos negativos o inválidos deben producir un error visible.
5. La suma no válida debe requerir corrección o normalización explícita; no corregir silenciosamente.
6. Mostrar pesos originales y efectivos.
7. Mostrar qué criterios/RA entran en cada cálculo y cuáles quedan fuera.
8. No redondear resultados intermedios salvo que la programación lo exija; redondear al presentar el resultado final según regla documentada.
9. Mantener trazabilidad desde la calificación hasta actividad/evidencia, criterio y competencia/RA.
10. La decisión final y la revisión docente permanecen en manos del profesor.
11. No afirmar compatibilidad con el Cuaderno de Evaluación oficial de EducamosCLM sin una verificación específica de sus reglas o formato.
12. No mezclar ni reutilizar estructuras curriculares incompatibles entre ESO/Bachillerato y FP.

## 8. Interfaz y experiencia docente

- Mostrar Asignatura y Curso por separado.
- Mostrar el modelo de evaluación activo y por qué se ha seleccionado (asignación del catálogo).
- Permitir cambiar entre ponderación jerárquica y directa.
- Mantener una vista clara de equivalencia de pesos globales por criterio.
- Mostrar el peso del grupo superior y el peso interno cuando el modo es jerárquico.
- En modo directo, mostrar el peso global de cada criterio.
- Permitir volver al modo anterior sin alterar el resultado.
- Mostrar estados pendientes sin confundirlos con suspensos.
- En FP, mostrar el estado de cada RA y la condición de superación del módulo de forma inequívoca.
- Los cambios de configuración deben guardarse por escenario/curso/asignatura según el modelo de persistencia existente; no sobrescribir la programación maestra desde una calculadora de alumno.

## 9. Alcance, exclusiones y dependencias

### Incluido en la futura especificación técnica
- inventario maestro de asignaturas y cursos;
- asignación del modelo predeterminado;
- selección del modelo en Calculadora y Mis evaluaciones;
- dos modos de configuración de ponderaciones;
- normalización canónica por criterio;
- estados y temporalidad;
- reglas FP para RA y pérdida de evaluación continua;
- trazabilidad y pruebas.

### Excluido salvo aprobación posterior
- autenticación o roles;
- sincronización con EducamosCLM;
- exportación oficial a EducamosCLM;
- cambios en F1 o en el motor PAU;
- rediseño de catálogos curriculares o confirmación de conformidad docente de elementos curriculares;
- cambios globales de almacenamiento o arquitectura no imprescindibles;
- nuevas fórmulas de evaluación no previstas en la programación.

### Dependencias que deben identificarse antes de implementar
- inventario src/curriculo/inventario_docencia.json;
- catálogos curriculares JSON por materia y versión;
- generadores de mapa curricular;
- calculadora F2;
- Mis evaluaciones;
- formatos de escenarios guardados/importados/exportados;
- validadores de catálogos;
- pruebas específicas y contratos entre módulos.

El implementador debe consultar el estado real de main, ramas, PR, commits y CI antes de actuar. Este documento no sustituye ese preflight.

## 10. Plan de implementación propuesto para Claude

No ejecutar todo como un único cambio transversal. Dividir en entregas pequeñas y verificables:

### Fase A — Inventario y modelo predeterminado
- Auditar todos los consumidores del inventario.
- Separar asignatura y curso en campos y columnas.
- Asignar modelo_evaluacion a cada fila con evidencia del catálogo.
- Mantener IDs y rutas.
- Añadir compatibilidad/migración necesaria.
- Pruebas de esquema, unicidad, mapeo y consumidores.

### Fase B — Selector automático de modelo
- Al abrir Calculadora, resolver el modelo a partir de asignatura+curso.
- Repetir en Mis evaluaciones.
- Persistir override solo donde corresponda (escenario/configuración docente).
- Reabrir escenarios con su modelo guardado.
- Pruebas de selección, ausencia de mapping, cambios y persistencia.

**División aprobada (11-12-2026):**
- **EV-B1 (sin cambio de formato):** cada página del motor está ligada a un único catálogo, de modo que el modelo se resuelve en el build desde el inventario (catálogo → inventario → modelo) y se muestra con su origen. Con `pendiente` o un modelo sin cálculo disponible (hoy FP), la calculadora se bloquea (sin motor, caso ni plantilla) y Mis evaluaciones avisa y conserva sus datos. Los casos `educapp.caso.v1` no cambian: su modelo se deduce del catálogo que ya llevan.
- **EV-B2 (aplazada):** cambio explícito de modelo guardado en el escenario (`caso.v2` y migración de v1). Se abordará cuando exista un segundo modelo aplicable al mismo catálogo, porque aplicar el modelo FP a un catálogo competencial (o al revés) mezclaría estructuras incompatibles (§4.3).

### Fase C — Ponderación directa y jerárquica
- Definir el modelo canónico de pesos efectivos.
- Incorporar selector de modo.
- Implementar conversión bidireccional sin cambio de resultado.
- Pruebas matemáticas de equivalencia, normalización, casos límite y pesos pendientes.
- Mantener regresión de la calculadora existente.

**EV-C1 (núcleo, 11-12-2026):** `src/f2/motor/pesos.js` (`F2_PESOS`) convierte la autoría directa y la jerárquica en el mapa canónico de pesos efectivos por criterio (suma 100) y la jerárquica de vuelta, sin cambiar los efectivos. Las sumas distintas de 100 son error salvo normalización explícita (`{normalizar:true}`), que se informa como aviso con su factor. Un grupo con peso 0 no interviene y se avisa. El motor (`evaluacion.js`) no cambia: recibe los efectivos como `criterios:[{id, peso}]`. La interfaz, el formato de escenario y exportar/importar corresponden a EV-C2.

**EV-C2 (interfaz, decisión del 11-12-2026: vista derivada, sin `caso.v2`):** la Calculadora ofrece «Forma de ponderar»: directa (peso de cada criterio) o jerárquica (peso de cada competencia y reparto interno de sus criterios, en %). La jerárquica se deriva de los pesos guardados con `F2_PESOS`. Editarla recalcula los pesos efectivos, y el caso sigue guardando solo esos pesos (`educapp.caso.v1` sin cambios), así que cambiar de forma no cambia el resultado. Una suma distinta de 100 % bloquea el cálculo y el guardado hasta corregirla o pulsar «Ajustar a 100 %» (normalización explícita, con aviso). No se puede volver a la forma directa con pesos jerárquicos no válidos. Mis evaluaciones muestra en cada configuración y escenario el peso por competencia derivado. No se recuerda el modo usado ni el reparto interno de una competencia con peso 0.

**EV-D1 (nota parcial, decisión del 11-12-2026: sin `caso.v2`):** `F2_PESOS.corteParcial` calcula la valoración sobre los criterios ya evaluados. Los pendientes no cuentan como 0, los pesos anuales de los incluidos se reescalan a 100 % solo para ese corte y se informa de la cobertura (% del peso anual ya evaluado), de los incluidos con su peso anual y su peso en el corte, de los excluidos con su motivo (pendiente o sin peso) y de la regla aplicada. La Calculadora muestra la «nota parcial (sobre lo evaluado)» mientras haya pendientes y Mis evaluaciones la incluye en el resumen de cada escenario. La ponderación anual no cambia. Cada corte (p. ej. «1.ª evaluación») se conserva como escenario con nombre. Los estados detallados por criterio (§6.2: no planificado, trabajado sin evidencia, pendiente de recuperación) quedan para una fase posterior con `caso.v2`.

### Fase D — Temporalidad y modelo FP
- Añadir estados de RA y regla de no reevaluación tras superación.
- Condición de módulo superado solo con todos los RA alcanzados.
- Incorporar régimen de prueba completa por pérdida de evaluación continua.
- Pruebas específicas FP y contratos con escenarios/importaciones/exportaciones.

**EV-D2 (FP, decisiones del profesor del 25-12-2026):** reabierta y dividida en núcleo e interfaz.
- **Núcleo (`src/f2/motor/fp.js`, `F2_FP`):** la nota de cada RA es la media ponderada de sus criterios y la del módulo, la de sus RA. Los pendientes no cuentan como 0. Por defecto, todos los RA pesan lo mismo y también los criterios dentro de cada RA; ambos pesos son editables.
- **RA superado:** lo marca el docente; llegar a 5 solo lo sugiere. Desde entonces conserva su nota y no se vuelve a evaluar.
- **Módulo:** se supera con todos los RA superados, también los de peso 0. Si falta alguno, la nota no pasa de 4 (Orden 201/2024, art. 25.5) y la media se da aparte.
- **Nota entera:** va de 1 a 10 sin decimales (art. 25.4). La norma consultada no fija el redondeo: el docente elige entre el entero más próximo (opción inicial) y truncar, y se le avisa cuando la elección cambia la nota.
- **Pérdida de la evaluación continua (Orden 55/2026):** prueba completa de todos los RA, sin notas ni RA superados anteriores. No se guarda que se aplicó. La norma consultada no aclara qué pasa con un RA ya superado: que entre también es una decisión del profesor.
- **RA para la empresa:** el docente indica cuáles se exigen y se informa de los que faltan.
- **Interfaz (`src/f2/calculadora_fp.js`, `caso_fp.js`, `evaluaciones_fp.json`):** calculadora por RA y Mis evaluaciones con resumen, CSV y copia de FP. Solo se generan para catálogos con RA; el modelo de FP sobre otro catálogo sigue bloqueado.
- **Plantilla `.xlsx` (`src/f2/motor/libro_fp.js`):** hojas Configuración, Grupo y Alumno, con las mismas reglas. El docente marca un RA superado escribiendo su nota en «superado con». `libro_xlsx.js` no cambia: el build une las hojas de FP a su escritura del archivo. Se comprueba con LibreOffice, no con Excel ni Google Sheets. Mis evaluaciones de FP no exporta cada escenario a Excel.
- **Formato:** `educapp.caso-fp.v1`, propio de FP y sin datos del alumnado. `educapp.caso.v1` no cambia y no hay migración.
- Las órdenes se leyeron en la versión HTML del DOCM con una herramienta que resume; no es un cotejo literal.

### Fase E — Integración y cierre
- Validar interacciones entre calculadora y Mis evaluaciones.
- Validar compatibilidad de escenarios previos.
- Ejecutar regresión de F2 y contratos afectados.
- Ejecutar suite global en los hitos de CI establecidos y antes de producción.
- Presentar diff, rama/commit, archivos, pruebas PASS/FAIL/OMITIDA, duración, regresiones y riesgos.

No ejecutar Fases B–E por el hecho de documentar o aprobar la Fase A. Cada fase requiere alcance, exclusiones, criterios de aceptación y autorización correspondiente.

### 10.1. Estado de implementación (cierre EV-E, 11-12-2026)

| Fase | PR | Fusión en `main` | CI (suite global) |
|---|---|---|---|
| EV-A · inventario v2 | #65 | `9a0456c` | [48768016216](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48768016216) SUCCESS |
| EV-B1 · modelo en Calculadora y Mis evaluaciones | #66 | `ce91d15` | [48777217196](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48777217196) SUCCESS |
| EV-C1 · núcleo de ponderación (`pesos.js`) | #68 | `ab3ae6c` | [48791020599](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48791020599) SUCCESS (segundo intento) |
| EV-C2 · ponderación directa o jerárquica (vista derivada) | #69 | `4008177` | [48804697157](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48804697157) SUCCESS |
| EV-D1 · nota parcial sobre lo evaluado | #71 | `1782d1f` | [48814840536](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48814840536) SUCCESS |
| EV-B2 · cambio explícito de modelo en el escenario (`caso.v2`) | — | Aplazada | Cuando exista un segundo modelo aplicable al mismo catálogo |
| EV-D2 · FP (estados de RA, no reevaluar, pérdida de evaluación continua) | — | Implementada | Reabierta el 25-12-2026: núcleo (`test_fp`), calculadora y Mis evaluaciones (`test_fp_web`) y plantilla `.xlsx` (`test_plantilla_fp`) |

Estado de los criterios de aceptación globales (§11):

| # | Criterio | Estado |
|---|---|---|
| 1 | Asignatura y Curso en columnas independientes | Cumplido (EV-A) |
| 2 | Modelo predeterminado válido o `pendiente` explícito | Cumplido (EV-A) |
| 3 | Selección por defecto en Calculadora y Mis evaluaciones | Cumplido (EV-B1): se resuelve por el catálogo de cada página; el cambio explícito (EV-B2) está aplazado |
| 4 | Escenarios existentes conservan modelo y resultados | Cumplido: `educapp.caso.v1` no ha cambiado en ninguna fase |
| 5 | Alternar ponderación jerárquica y directa | Cumplido (EV-C2) |
| 6 | Mismo resultado en ambos modos | Cumplido (EV-C1: resultado idéntico del motor en 120 casos; EV-C2: navegador) |
| 7 | Pendientes ≠ 0 | Cumplido (motor y EV-D1) |
| 8 | Parciales con incluidos y excluidos | Cumplido (EV-D1) |
| 9–11 | Reglas FP (todos los RA, no reevaluar, pérdida de evaluación continua) | Cumplido (EV-D2, 25-12-2026): `test_fp` y `test_fp_web`. Los RA superados tampoco se conservan en la prueba completa, por decisión del profesor |
| 12 | Trazabilidad de actividades y evidencias | No incluido en EV-A … EV-D1: requiere un modelo de actividades y una decisión propia |
| 13 | Sin regresiones en F1 ni en F2 | Cumplido: suite global en verde en cada PR antes de fusionar |
| 14 | Prueba obligatoria ausente → FAIL | Cumplido: `test_all.sh` y mapa del selector (`test_seleccionar_pruebas`) |

Pruebas obligatorias añadidas: `test_inventario_docencia`, `test_modelo_evaluacion` y `test_pesos`; además se ampliaron `test_portales_docencia`, `test_calculadora`, `test_evaluaciones` y `test_profesorado`.

## 11. Criterios de aceptación globales

1. El inventario muestra Asignatura y Curso como columnas independientes.
2. Cada fila tiene un modelo predeterminado válido o un estado explícito pendiente.
3. Calculadora y Mis evaluaciones seleccionan el modelo asignado por defecto.
4. Los escenarios existentes mantienen su modelo y sus resultados.
5. El docente puede alternar entre ponderación jerárquica y directa.
6. Los dos modos equivalentes producen exactamente el mismo resultado dentro de la precisión definida.
7. Los criterios pendientes no se convierten en cero.
8. Las evaluaciones parciales muestran los elementos incluidos y excluidos.
9. FP impide superar un módulo si no se han alcanzado todos los RA.
10. FP no vuelve a evaluar RA superados.
11. La pérdida de evaluación continua activa el tratamiento completo previsto en la Orden 55/2026.
12. Las actividades y evidencias mantienen trazabilidad con los criterios.
13. No hay regresiones en F1 ni en módulos F2 ajenos al scope.
14. Las pruebas obligatorias ausentes provocan FAIL explícito; OMITIDA nunca cuenta como PASS.

## 12. Protocolo de trabajo y reporte obligatorio

Antes de cada fase:
- rama y HEAD real;
- PR abiertas y su estado;
- CI relevante;
- archivos y módulos afectados;
- dependencias compartidas;
- criterios de aceptación y pruebas.

Al finalizar:
- rama y commit;
- diff y archivos;
- pruebas ejecutadas, omitidas y motivo;
- resultado PASS / FAIL / OMITIDA;
- duración por prueba y total, si está disponible;
- regresiones detectadas;
- riesgos y limitaciones;
- PR creada para revisión.

No fusionar ni publicar sin autorización expresa. Una CI correcta no implica que la PR esté integrada.

## 13. Fuentes

Las fuentes normativas y enlaces de apoyo están documentados en [EVALUACION_NORMATIVA_CLM.md](../EVALUACION_NORMATIVA_CLM.md). La guía de EducamosCLM citada allí se refiere al Entorno de Aprendizaje y no debe tomarse como especificación del Cuaderno de Evaluación.

---

**Decisión funcional:** flexibilidad de ponderación jerárquica/directa y selección automática del modelo por asignatura–curso, aprobadas como dirección de producto.  
**Estado técnico:** EV-A, EV-B1, EV-C1, EV-C2 y EV-D1 implementadas y fusionadas (§10.1); EV-B2 aplazada; EV-D2 implementada.  
**Autorización de fusión/publicación:** no concedida.
