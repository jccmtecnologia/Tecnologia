# EducApp — Hoja de ruta y registro de decisiones

**Estado:** documento vivo. Cada apartado identifica si se trata de una decisión aprobada, una implementación verificada o una propuesta pendiente; la presencia en este documento no autoriza por sí sola cambios técnicos, fusiones ni publicaciones.

## R0 — Alineación
Definir propósito, límites, independencia F1/F2, integración opcional, privacidad, interoperabilidad y criterios de aceptación.

## R1 — Base curricular oficial
Registrar normativa y materias; mantener catálogos independientes por materia/versión; preservar IDs existentes cuando sea compatible; documentar fuentes, localizadores, vigencia y estados; automatizar validación estructural y realizar cotejo documental humano. FP requiere inventario independiente.

## R2 — Método C2
Validar un caso de uso concreto; separar currículo oficial, método, configuración docente, datos de trabajo y resultados revisables.

## R3 — Intercambio
CSV versionado, previsualización, validación y errores explícitos. Otros formatos solo si un caso concreto lo justifica.

## R4 — Integración F1/C2
Piloto opcional con contrato explícito, origen, versión, significado del resultado y revisión docente. Preferir importación/exportación si evita acoplamiento.

## Capacidad futura aprobada — Motor de evaluación bidireccional

Se recupera como funcionalidad futura aprobada de EducApp el motor que permite explorar la relación entre la calificación final y los valores de los criterios de evaluación. Esta aprobación funcional no fija todavía una fase o numeración concreta del roadmap ni autoriza su implementación.

### Funcionamiento previsto

- **Cálculo directo:** a partir de los valores introducidos para los criterios, calcular la calificación resultante conforme a las ponderaciones configuradas.
- **Cálculo inverso:** el docente introduce una calificación final objetivo y la herramienta propone horquillas o valores compatibles para los criterios.
- **Recalculo dinámico:** al fijar o modificar el valor de un criterio ya evaluado, actualizar las horquillas posibles de los criterios pendientes.
- **Configuración docente:** utilizar ponderaciones explícitas y configurables; no presuponer reparto uniforme.
- **Explicabilidad:** mostrar cómo se obtienen los resultados, las restricciones aplicadas y cuándo un objetivo no es compatible con los valores fijados.
- **Ajuste manual:** permitir al docente modificar las propuestas y explorar escenarios.

### Límites y garantías

- El docente conserva siempre la decisión final.
- Las propuestas no son calificaciones oficiales y el sistema no asigna notas automáticamente.
- Los criterios proceden del catálogo curricular correspondiente a la materia y su versión.
- El motor es independiente del motor de corrección PAU.
- Debe contemplar criterios pendientes, valores ya fijados, ponderaciones, límites de valoración y objetivos incompatibles.
- La integración futura debe apoyarse en los contratos del catálogo curricular y de las correspondencias, sin exigir rehacerlos.

### Pendiente de especificación

Antes de implementar habrá que concretar las reglas matemáticas de cálculo de horquillas, tratamiento de criterios sin ponderación, restricciones derivadas de valores fijados, límites, incompatibilidades y redondeos. No se presupone una fórmula única ni un reparto uniforme.

Propuesta de especificación (borrador, PR-M0): [`docs/F2/MOTOR_BIDIRECCIONAL.md`](F2/MOTOR_BIDIRECCIONAL.md).

Esta capacidad queda fuera del alcance de F2.1-F2.3. Su aprobación no modifica ese alcance ni autoriza cambios técnicos; las fases y dependencias futuras deberán definirse mediante una especificación propia.

Cada fase debe declarar alcance, exclusiones, módulos, dependencias, aceptación y pruebas. La suite global se reserva para los hitos establecidos por la política de CI, incluida la publicación de producción.


## Decisión aprobada — Portales de entrada F1/F2

Se aprueba mantener la URL raíz actual como entrada de F1 y añadir un portal docente bajo el mismo despliegue:

- `/Docencia/`: selector con acceso a F1 y F2.
- `/Docencia/F2/`: inventario curricular técnico único (`src/curriculo/inventario_docencia.json`) y capacidades registradas por los generadores durante el build. Las filas proceden del inventario; las columnas de herramientas, incluidas las exclusivas como PAU, aparecen cuando existe al menos un artefacto generado. Las celdas sin capacidad para una materia muestran `—`.
- F1 conserva su URL y funcionalidades; se retira de la navegación del portal de asignatura el enlace explícito al mapa curricular F2, sin borrar ni mover sus páginas.
- No se duplican herramientas ni se introducen autenticación, backend o cambios en los motores.

El alcance técnico, exclusiones, criterios de aceptación y pruebas están documentados en [Separación de portales F1/F2](PORTALES_F1_F2.md). La decisión de arquitectura está aprobada. La implementación de portales e inventario dinámico se fusionó mediante PR #55 y quedó desplegada en GitHub Pages (CI #480 SUCCESS). La navegación contextual F1/F2 se especifica como una ampliación independiente en esta misma hoja de ruta. Esta decisión no autoriza la fusión de la nueva ampliación.


## Decisión aprobada — navegación contextual F1/F2

Al entrar en F1 desde F2, el contexto se transmite mediante el parámetro explícito educapp_context=f2. Las páginas F1 muestran una barra superior de retorno al índice F2 y conservan el contexto durante la navegación interna. F1 no incorpora enlaces a módulos F2 en su navegación ordinaria; mantiene el simulacro PAU para el alumnado y el retorno contextual al índice docente. La preparación de exámenes PAU del profesorado se ofrece desde una vista independiente de F2. No se utilizan sesiones, almacenamiento persistente ni autenticación. La especificación y los criterios de aceptación están documentados en [Separación de portales F1/F2](PORTALES_F1_F2.md). La implementación se valida en la rama feat/f1-f2-contexto-navegacion; no se fusiona ni publica sin autorización expresa.


## Decisión aprobada — separación del modo Profesorado PAU y posibilidad futura de Práctica PAU

- El **Simulacro PAU** de F1 queda destinado al alumnado: simulación, práctica, autocorrección y consulta de criterios. No muestra la interfaz de preparación de exámenes del profesorado.
- Las funciones de **Profesorado PAU** (selección y sorteo de problemas, generación de versiones, impresión de exámenes y hojas, solucionarios y rúbricas) se ofrecen desde una vista independiente dentro de F2, enlazada en el índice docente de cada asignatura que tenga PAU.
- Esta separación organiza la navegación y la presentación; no constituye autenticación ni control de acceso. Las páginas estáticas de EducApp no incorporan cuentas ni autorización por roles.
- Se contempla como posibilidad futura, sin prioridad, fecha, compromiso ni exigencia de ejecución, estudiar un elemento independiente **«Práctica PAU»** en F1. Su finalidad sería permitir al alumnado explorar y practicar distintos modelos o configuraciones de ejercicios. No forma parte de este cambio ni autoriza su desarrollo.

## Decisión aprobada — marco de evaluación y flexibilidad de ponderaciones

Se aprueba como dirección funcional de EducApp el modelo de evaluación diferenciado para ESO, Bachillerato y FP, con posibilidad de ponderación jerárquica o directa y selección automática del modelo por asignatura y curso.

- ESO y Bachillerato: modelo competencial basado en competencias específicas y criterios de evaluación.
- FP (grados D y E): modelo basado en módulos, resultados de aprendizaje y criterios de evaluación, con las condiciones específicas de superación de RA.
- El docente podrá elegir ponderación jerárquica (competencia/RA → criterios) o directa (peso global por criterio). Ambas representaciones deben converger en los mismos pesos efectivos y producir el mismo resultado cuando las reglas sean equivalentes.
- El inventario maestro separará asignatura y curso en campos/columnas distintos y asignará un modelo de evaluación predeterminado a cada combinación.
- Al abrir Calculadora y Mis evaluaciones se seleccionará por defecto el modelo de la asignatura/curso. El docente podrá cambiarlo explícitamente; los escenarios existentes conservarán su configuración.
- La programación anual, el seguimiento parcial y la evaluación final se mantendrán diferenciados. Los criterios pendientes no se convierten en cero. FP conservará la regla de todos los RA alcanzados y de no reevaluar RA superados.

Documentación:
- Marco normativo y explicación para el profesorado: [docs/EVALUACION_NORMATIVA_CLM.md](EVALUACION_NORMATIVA_CLM.md).
- Requisitos técnicos, fases, dependencias, exclusiones y criterios de aceptación para implementación: [docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md](F2/MODELO_EVALUACION_Y_REQUISITOS.md).

La tabla maestra actualmente observada es `src/curriculo/inventario_docencia.json`. La separación de asignatura/curso y la asignación del modelo deben auditar sus consumidores y preservar IDs, códigos, carpetas y compatibilidad.

**Estado:** decisión funcional aprobada y documentada. **No autoriza por sí sola la implementación, fusión ni publicación.** La ejecución debe dividirse en fases independientes, con preflight GitHub, alcance, pruebas proporcionales, diff y reporte verificable.

**Estado de implementación (11-12-2026):** fases EV-A (inventario v2, PR #65), EV-B1 (modelo en Calculadora y Mis evaluaciones, PR #66), EV-C1 (núcleo de ponderación, PR #68), EV-C2 (ponderación directa o jerárquica, PR #69) y EV-D1 (nota parcial sobre lo evaluado, PR #71), fusionadas tras CI global en verde. Ninguna fase ha cambiado el formato de los escenarios (`educapp.caso.v1`). Aplazadas: EV-B2 (cambio explícito de modelo en el escenario) y EV-D2 (reglas de FP). Detalle y criterios de aceptación: [MODELO_EVALUACION_Y_REQUISITOS.md §10.1](F2/MODELO_EVALUACION_Y_REQUISITOS.md).

## Propuesta funcional M6 — Excel completo de evaluación del alumnado

**Estado:** propuesta funcional acordada para documentar y solicitar estimación técnica. No autoriza por sí sola la implementación, fusión ni publicación.

### Necesidad docente

La exportación CSV actual de «Mis evaluaciones» sirve para intercambiar datos del escenario y sus criterios, pero no sustituye a un libro de trabajo con el que el docente pueda evaluar a un grupo completo y consultar los resultados individuales. Se propone generar un archivo Excel `.xlsx` directamente desde un escenario guardado, con la configuración curricular y las ponderaciones ya incorporadas.

La referencia funcional aportada es `TEI2_plantilla_evaluacion_criterios.xlsx`, que contiene cuatro hojas: **Instrucciones**, **Configuración**, **Grupo** y **Alumno**. Debe tomarse como referencia de organización y experiencia de uso, no como obligación de copiar literalmente sus fórmulas o sus límites fijos de filas/columnas.

### M6-A — Generación del libro Excel

Desde «Mis evaluaciones», el docente podrá exportar un escenario como libro Excel de evaluación. El libro debe adaptarse al catálogo, versión, asignatura, curso, competencias y criterios del escenario seleccionado.

#### Estructura funcional de referencia

1. **Instrucciones**
   - Explicar cómo configurar, introducir calificaciones y consultar resultados.
   - Identificar asignatura, curso, modelo, catálogo y versión curricular de origen.
   - Explicar el significado de celdas vacías, ceros, criterios sin peso y resultados parciales.
   - Advertir que las propuestas y cálculos son herramientas de apoyo docente y no calificaciones oficiales ni sustituyen los sistemas institucionales.

2. **Configuración**
   - Incorporar competencias, códigos y textos de criterios del catálogo seleccionado.
   - Incorporar los pesos efectivos del escenario, sin reinicializarlos ni sustituirlos por un reparto uniforme.
   - Mostrar porcentajes normalizados cuando proceda.
   - Reflejar el método de ponderación y las opciones de cálculo/escala que realmente utilice el escenario y soporte el motor.
   - Identificar claramente los criterios con peso cero.

3. **Grupo**
   - Permitir introducir una etiqueta por alumno y una calificación por criterio.
   - Una fila representa a un alumno; las columnas de criterios se generan dinámicamente según el catálogo.
   - Calcular por alumno, como mínimo, criterios pendientes con peso, nota cuando esté completa, nota parcial sobre lo evaluado y límites mínimo/máximo alcanzables cuando sean aplicables.
   - Permitir un número práctico de filas ampliable sin romper fórmulas, validaciones ni referencias.

4. **Alumno**
   - Permitir seleccionar un alumno del grupo y consultar su información de forma individual.
   - Mostrar los valores fijados, el estado de cada criterio, los criterios pendientes y los resultados calculados.
   - Incluir nota objetivo y horquillas por criterio pendiente cuando el escenario y el motor bidireccional lo permitan.
   - Las horquillas deben recalcularse al cambiar valores, y explicarse como propuestas orientativas: no se pueden interpretar como valores simultáneamente alcanzables en todos sus extremos.

### Reglas de cálculo y garantías

- El Excel debe reproducir las reglas del motor de EducApp y su contrato documentado; no debe crear una fórmula paralela o simplificada.
- Los pesos efectivos deben coincidir con los del escenario exportado, tanto si el modelo de origen usa ponderación directa como jerárquica.
- Una celda vacía representa un criterio pendiente; nunca debe convertirse en cero.
- Un cero introducido explícitamente es una calificación válida.
- Un criterio con peso cero no interviene en la nota ni en las horquillas; debe distinguirse de un criterio evaluado con cero.
- La nota parcial se calcula exclusivamente con los criterios evaluados que intervienen en el cálculo, y debe acompañarse de su cobertura para evitar confundirla con una nota final completa.
- La nota completa solo se presenta como tal cuando se cumplen las condiciones del motor para una evaluación completa.
- Los mínimos/máximos alcanzables deben respetar escala, pesos y valores ya fijados.
- Los objetivos incompatibles, suma de pesos nula, datos fuera de escala y demás situaciones no calculables deben mostrarse explícitamente; nunca producir un resultado aparentemente válido.
- Los redondeos, pasos y límites abiertos/cerrados deben ser coherentes con el modo de interpretación de objetivo del motor.
- Las fórmulas y validaciones deben seguir funcionando al ampliar el grupo y al exportar asignaturas con distinto número de competencias y criterios.
- El libro debe identificar catálogo y versión para mantener trazabilidad. No debe depender de que el catálogo siga siendo idéntico en futuras versiones.

### Alcance y exclusiones

- M6-A se limita inicialmente al modelo competencial ESO/Bachillerato ya soportado por el flujo de «Mis evaluaciones». La aplicabilidad a FP se estudiará cuando esté definida y validada la evaluación específica FP (EV-D2); no se debe asumir compatibilidad.
- La exportación es una copia de trabajo autónoma: no sincroniza automáticamente cambios posteriores con EducApp.
- La importación de calificaciones desde Excel a EducApp queda fuera de M6-A.
- No sustituye a EducamosCLM ni presupone que EducamosCLM admita importar este archivo.
- No introducir datos identificativos del alumnado que no sean necesarios. Las etiquetas de alumno deben ser suficientes para el uso local de la plantilla.
- Mantener las exportaciones CSV existentes; el nuevo Excel las complementa, no las reemplaza.
- No modificar F1 ni el motor PAU. El cambio pertenece a F2 y solo debe tocar componentes compartidos si la auditoría demuestra que es imprescindible.

### Criterios de aceptación de M6-A

1. La acción de exportación está disponible desde el escenario guardado y exporta el escenario seleccionado, no otro escenario activo o predeterminado.
2. El archivo contiene las cuatro hojas de referencia y datos curriculares completos y trazables.
3. Los códigos, textos, pesos y porcentajes coinciden con el catálogo y escenario exportados.
4. Admite catálogos con diferente número de competencias y criterios, sin columnas sobrantes que confundan ni pérdida de criterios.
5. Admite un grupo ampliable y calcula correctamente cada alumno de forma independiente.
6. Las celdas de entrada están claramente diferenciadas y validadas según la escala configurada.
7. Se distingue inequívocamente vacío, cero explícito y peso cero.
8. Nota parcial, cobertura, nota completa, mínimos/máximos y horquillas coinciden con los resultados del motor web para los mismos casos.
9. La hoja individual refleja al alumno seleccionado en Grupo y actualiza sus resultados al cambiar sus valores.
10. Los errores y objetivos incompatibles se muestran de forma explícita, sin PASS ni notas ficticias.
11. El libro se abre y recalcula correctamente en las aplicaciones ofimáticas objetivo que se declaren compatibles; las limitaciones de compatibilidad se documentan.
12. Las exportaciones CSV actuales mantienen su comportamiento.

### Validación propuesta

- **Nivel 1:** pruebas específicas de generación, estructura, fórmulas, validaciones y ampliación dinámica del libro.
- **Nivel 2:** regresión de F2 en «Mis evaluaciones» y del flujo de escenarios/exportaciones afectado.
- **Nivel 3:** pruebas de contrato entre catálogo, escenario, ponderaciones y motor bidireccional; comparación automatizada de resultados Excel frente al motor web en casos representativos y límites.
- **F1:** omitido si el diff confirma que no existe impacto; no ejecutar su regresión por rutina.
- **Global:** según los hitos de CI vigentes y obligatoriamente antes de publicar producción. La omisión de una prueba debe quedar identificada como OMITIDA, nunca como PASS.

Casos mínimos: todo pendiente; todos evaluados; mezcla de pendientes y ceros; criterios de peso cero; ponderación directa y jerárquica equivalentes; suma de pesos cero; valores fuera de escala; objetivo alcanzable e incompatible; límites de escala; distintos números de criterios; grupo ampliado; cambio de alumno seleccionado.

### M6-B — Importación posterior (fuera de M6-A)

Se podrá estudiar una fase independiente para importar desde el Excel las calificaciones introducidas por el docente a «Mis evaluaciones». Antes será necesario definir identificación estable del escenario y alumnado, validación de catálogo/versión, previsualización, resolución de conflictos, protección frente a duplicados y confirmación explícita de cambios. M6-B no debe bloquear ni ampliar el alcance de M6-A.

### Encargo técnico sugerido

Auditar primero el estado real de F2, el exportador CSV/JSON, el esquema de escenarios, el motor de ponderaciones y el motor bidireccional. Presentar propuesta de archivos afectados, dependencias, diseño de generación `.xlsx`, compatibilidad ofimática, pruebas y riesgos antes de implementar. Mantener el cambio en rama propia y no fusionar ni publicar sin autorización expresa.


## Banco electrónico virtual — acceso y posibles ampliaciones

**Decisión del 26-12-2026:** hacer el banco accesible desde la aplicación sin cambiar su dirección pública ni integrarlo en los laboratorios. Alcance autorizado:

- **A.** Sección «Herramientas» en la portada, con la tarjeta del banco, y enlace de vuelta desde el banco.
- **B.** Enlaces a sus montajes desde Corriente continua (TI I) y Corriente alterna (TI II).

**Para estudio y posible desarrollo, sin fecha ni compromiso.** Aparecer aquí no autoriza su implementación:

| Posibilidad | Qué aporta | Qué hay que resolver antes |
|---|---|---|
| **C.** Página propia con los montajes por asignatura y curso | Un catálogo claro cuando haya más montajes | Mantenimiento de la lista y pruebas de la página nueva |
| **D.** Banco dentro de los laboratorios | Uso en los paquetes SCORM y en los archivos únicos | Tamaño, copias por asignatura y su actualización |

## Asignaturas y módulos pendientes — para estudio y posible desarrollo

**Estado:** inventario del 26-12-2026, sin fecha ni compromiso. No autoriza la implementación. Cada asignatura necesitará su catálogo cotejado con la norma, sus decisiones y su plan.

Criterio: especialidad docente de Tecnología (Real Decreto 286/2023 y Decreto 220/2023 de Castilla-La Mancha). En FP se añaden módulos por afinidad temática.

| Grupo | Pendiente | Especialidad de Tecnología |
|---|---|---|
| ESO | Tecnología, 4.º | Asignada solo a esta especialidad |
| ESO | Digitalización, 4.º | Compartida; tiene preferencia Informática |
| Bachillerato | Ninguna: TI I, TI II y Desarrollo Digital ya están | — |
| FP de grado medio | 1664 Digitalización aplicada a los sectores productivos (GM) | No aparece en los ciclos consultados |
| FP de grado medio | 1708 Sostenibilidad aplicada al sistema productivo | No aparece en los ciclos consultados |
| FP de grado superior | 1708 Sostenibilidad aplicada al sistema productivo | Sin comprobar |
| FP de grado superior | Módulos técnicos de Mecatrónica Industrial | Sin comprobar |
| Otras | Ámbito de Ciencias Aplicadas (grado básico) | Compartida con otras tres especialidades |
| Otras | Ámbito científico-tecnológico o práctico (diversificación) | Posible, si incluye Tecnología y Digitalización |
| Otras | Optativas propias de centro | Según el departamento que elabore el currículo |
| Otras | Optativos de FP de Castilla-La Mancha con encaje en el banco: CLM1019 y CLM1111 (cultura maker), CLM1101 (sistemas robóticos), CLM1105 (electrónica digital y microprogramable) y CLM1112 (IoT) | Sin comprobar, igual que su grado y sus horas |

**Orden propuesto para estudiarlas:** Tecnología de 4.º, Digitalización de 4.º, 1708, 1664 (GM) y Ciencias Aplicadas.

**Pendiente de decidir:** cuál es la siguiente y si en FP se incluyen módulos por afinidad o solo los que puede impartir la especialidad.

**Pendiente de comprobar:** el anexo III de los ciclos de grado superior (Real Decreto 500/2024) y del resto de ciclos de grado medio (Real Decreto 499/2024), y las fichas del catálogo de optativos de FP.

## Banco de programación virtual — estudio del 27-12-2026

**Estado (28-12-2026):** opción 2 elegida por el profesor. Fase 1 publicada (#199). Fases 2 (#202) y 3 (#203) publicadas el 28-12-2026. El código ST está comprobado con el compilador MATIEC; falta probarlo en un autómata. Fase 4, pedida por el profesor el 28-12-2026: escribir el código en Python, Arduino o JavaScript, funciones propias, variables con cualquier nombre y bloques predefinidos como los del Laboratorio de Programación de Robots. Desde el 29-12-2026, «esperar» dura sus segundos al ejecutar, el código sale en color (Prism) y se escribe en un cuadro con CodeMirror; este cuadro pasará a los otros cinco editores después de Scratch, en este orden: TECD y PROR ×2 (#211, publicada el 29-12-2026, con `src/core/js/editor.js`), DSDO (#212, publicada) y banco electrónico (hecho). **Scratch**, autorizado por el profesor el 29-12-2026: ver el programa con sus bloques y, después, descargarlo para seguir en Scratch. Publicado (#209 y #210). **Arrastrar bloques** con Blockly, autorizado el 30-12-2026: es la forma normal de editar, y quedan los botones como alternativa. Incluir el editor completo de Scratch queda fuera. Para estudiar después: un modo «Python libre» con textos y decimales, y un acceso visible al Arduino libre del banco electrónico.

**Idea:** una herramienta común, junto al banco electrónico, que muestre el mismo programa en los lenguajes que usa la plataforma, con un escenario que se mueve al ejecutarlo paso a paso.

**Punto de partida:** bloques (Desarrollo Digital de 2.º, Tecnología y Digitalización, Proyectos de Robótica), un subconjunto de Python (TI I y Desarrollo Digital de Bachillerato) y Arduino/C++ (Tecnología y Digitalización, Proyectos de Robótica y banco electrónico). El laboratorio de IA de DASP nombra además JavaScript, C++, SQL, R y texto estructurado (ST), sin ejecutarlos.

| Opción | Qué es | Valoración |
|---|---|---|
| 1. Galería | Programas escritos a mano en cada lenguaje | Rápida, pero las versiones pueden dejar de coincidir y no se puede cambiar el programa |
| 2. Modelo común | Un solo programa interno del que se generan todas las versiones y la animación | **Recomendada:** las versiones salen del mismo sitio y se pueden probar con los lenguajes reales |
| 3. Traductor libre | Escribir en cualquier lenguaje y traducir a los demás | Un analizador por lenguaje y muchos casos sin equivalencia: no compensa ahora |

**Viabilidad comprobada:** un prototipo desechable generó 300 programas al azar (variables, operaciones con enteros, condiciones y repeticiones) en Python, JavaScript y C++. Ejecutados en los tres lenguajes, dieron la misma salida (1379 líneas). No cubre decimales, textos, listas, funciones, tiempo ni placas.

**Fases propuestas para la opción 2:**

1. Seis programas con valores ajustables; bloques, Python, Arduino/C++ y JavaScript; tres escenarios (semáforo, robot en cuadrícula y termostato); paso a paso con la línea marcada en todos.
2. Editar el programa con bloques, con retos y enlaces directos desde los laboratorios.
3. Texto estructurado (ST) para FP, y paso del programa de Arduino al banco electrónico.

**Límites que habría que explicar en la página:** un programa de Arduino se repite en `loop()`, los enteros de un Arduino Uno llegan solo a 32 767 y cada lenguaje divide y redondea a su manera. SQL y R quedan fuera: no sirven para dar órdenes a un escenario.


## Auditoría de PR abiertas y saneamiento del backlog — 27-12-2026

**Referencia de auditoría:** rama `main`, commit `19c064476f1339764d81cfddb1434beff3b066cd`.  
**Alcance:** PR #97, #102, #104, #105, #109 y #111.  
**Resultado global:** las seis PR continúan abiertas y en borrador. Ninguna se fusiona como parte de esta auditoría. Sus ramas se basan en commits del 13-12-2026 y están entre 353 y 356 commits por detrás de `main`; no deben reactivarse ni fusionarse directamente.

| PR | Contenido | Estado observado | Tratamiento recomendado |
|---|---|---|---|
| [#97](https://github.com/jccmtecnologia/Tecnologia/pull/97) | Registro y auditoría de fuentes normativas | Abierta, borrador; 23 commits propios, 2 archivos. CI del head `a3398f2`: PASS (run #49161296302). Un run anterior falló en PAU (#49139062338), sin relación con el diff declarado. | **Reconciliar en rama nueva.** No fusionar la rama antigua: su `fuentes.json` conserva localizadores D82 anteriores a los que ya están en `main`. El dato bibliográfico de Orden 187/2022 (DOCM 189, 30-09-2022) no está aún en el registro actual y puede recuperarse como cambio aislado, conservando el resto de `main`. Revisar y actualizar el informe, que contiene referencias a PR y estados del 13-12. |
| [#102](https://github.com/jccmtecnologia/Tecnologia/pull/102) | Fuentes de consulta DSDO | Abierta, borrador; 2 commits, 1 informe. CI run #49116676560: CANCELLED. | **Mantener como propuesta documental.** No crear `consulta.json` ni incorporar fuentes hasta selección/conformidad docente. Actualizar fecha y enlaces si se retoma. |
| [#104](https://github.com/jccmtecnologia/Tecnologia/pull/104) | Fuentes de consulta TEI2 | Abierta, borrador; 2 commits, 1 informe. CI run #49116681298: CANCELLED. | **Mantener como propuesta documental.** Requiere selección docente; el informe identifica correctamente que el SID de catálogo técnico es `ti`. No crear `consulta.json` sin decisión. |
| [#105](https://github.com/jccmtecnologia/Tecnologia/pull/105) | Auditoría de datos orientativos DSDO | Abierta, borrador; 7 commits, 1 informe. CI run #49116692460: CANCELLED. | **Conservar como investigación, no aplicar cambios automáticamente.** Revalidar fuentes dinámicas y la edición vigente de MITECO antes de cualquier cambio en datos o laboratorio. |
| [#109](https://github.com/jccmtecnologia/Tecnologia/pull/109) | Cotejo documental DSDO | Abierta, borrador; 3 commits, 1 informe. CI run #49119208584: CANCELLED. | **Pendiente de revisión docente.** El informe declara coincidencia literal de 6 competencias, 15 criterios, 6 bloques y 25 saberes; los ajustes de páginas y la actualización horaria se mantienen sin aplicar. |
| [#111](https://github.com/jccmtecnologia/Tecnologia/pull/111) | Cotejo documental TI2 | Abierta, borrador; 3 commits, 1 informe. CI run #49119217819: CANCELLED. | **Pendiente de revisión docente.** El informe declara coincidencia literal de 6 competencias, 14 criterios, 7 bloques y 16 saberes; los metadatos de fuentes y los ajustes de páginas siguen sin aplicar. |

### Hallazgos transversales

- Las seis PR tienen base histórica antigua. El cálculo contra el head actual de `main` indica 353 commits por detrás para #97 y 356 para las otras cinco; los historiales están divergidos. El hecho de que GitHub informe `mergeable=true` en parte de ellas no sustituye la reconciliación ni acredita compatibilidad funcional.
- Los informes de #102, #104, #105, #109 y #111 no existen todavía en `main`; sus contenidos permanecen únicamente en las ramas de las PR. Son artefactos documentales, no funcionalidades desplegadas.
- #97 es la única PR de las seis que modifica un archivo de datos además de documentación. El `src/curriculo/fuentes.json` actual de `main` conserva 21 fuentes, 8 entradas `origen=registro` y 25 aliases. La rama de #97 contiene valores anteriores para localizadores D82 en DESD y PROR, por lo que no se debe integrar su archivo completo.
- En #97, el commit de head tiene CI satisfactorio (10 jobs, run #49161296302); el run anterior #49139062338 falló en `test_pau_multiconv`, y el run inicial #49137148191 fue satisfactorio. El PASS del head no compensa la antigüedad de la rama ni resuelve la divergencia con `main`.
- Los runs asociados a #102, #104, #105, #109 y #111 fueron cancelados el 13-12-2026. CANCELLED no equivale a PASS. No se ha acreditado una ejecución satisfactoria de CI sobre sus heads actuales.
- Los cinco informes documentales contienen validaciones locales OMITIDAS por ausencia de checkout. No deben describirse como pruebas superadas.
- La rama `main` aparece con `protected=false` en el objeto de GitHub consultado. La consulta específica de reglas de protección no fue autorizada por la integración (403); por tanto, la configuración completa de rulesets queda pendiente de verificación administrativa.

### Plan de saneamiento

1. **No fusionar ni cerrar automáticamente** ninguna de las seis PR.
2. #97: reconstruir únicamente los cambios aún válidos sobre `main` actual, especialmente los metadatos confirmados de Orden 187/2022; revisar el informe para eliminar referencias obsoletas a PR, commits y estados anteriores. Validar el contrato de `fuentes.json` y las pruebas específicas antes de solicitar revisión.
3. #102 y #104: solicitar decisión docente sobre qué referencias se seleccionan. Si no se selecciona ninguna, cerrar como propuesta no adoptada solo tras confirmación expresa.
4. #105: conservar el informe como investigación; actualizar comprobaciones temporales antes de proponer cualquier cambio funcional.
5. #109 y #111: facilitar los informes para revisión docente. No modificar catálogos publicados ni sus metadatos sin conformidad expresa.
6. Tras decidir el destino de cada PR, cerrar las ramas antiguas o sustituirlas por PR nuevas basadas en `main`; documentar explícitamente el vínculo entre la PR antigua y su sustituta.

**Estado de ejecución:** auditoría documental realizada. Esta actualización del roadmap no fusiona, cierra, reabre, etiqueta ni modifica las seis PR; tampoco cambia catálogos, código o pruebas. La ejecución de las acciones de saneamiento queda sujeta a decisiones específicas.

**Trazabilidad:** `main` auditada en `19c064476f1339764d81cfddb1434beff3b066cd`; nueva documentación en rama independiente `docs/auditoria-prs-roadmap-2026-12-27`.  


## Actualización del saneamiento — 27-12-2026

- La PR #200, «Auditoría de PR abiertas y actualización del roadmap», se ha fusionado en `main` mediante el commit `10b4ff60170849c2c2c0fb8f3971b7e1ce2d2f92`. Su CI fue PASS en los jobs ejecutados; `deploy` quedó SKIPPED por ser una PR.
- Se ha revisado el contenido de las seis PR históricas y se ha preparado una única propuesta de consolidación. Los seis informes se preservan como documentación histórica con cautelas de vigencia; solo se recuperan metadatos verificados de Orden 187/2022 en el registro común.
- No se copian ramas ni archivos JSON antiguos completos. No se modifican laboratorios ni catálogos curriculares.
- Las seis PR antiguas permanecen abiertas hasta que la propuesta de consolidación esté integrada y verificada. Su cierre queda para después de ese hito.
