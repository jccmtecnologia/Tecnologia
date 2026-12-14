# M6-C2 — Especificación funcional de inclusión y sugerencias pedagógicas

**Estado:** especificación funcional con las decisiones del 12-12-2026 (§2 bis). Implementación autorizada como fase C2-A, tras M6-C1, en rama y PR propias con fusión solo con CI en verde.  
**Ámbito:** F2 · libro Excel de evaluación generado por EducApp (M6-A).  
**Dependencias:** M6-A (generación del libro) y M6-C1 (evidencias y consolidación por criterio).  
**Separación:** M6-B (importación del libro cumplimentado a EducApp) queda aplazada hasta terminar y validar M6-C.

## 1. Objetivo

Ofrecer al docente información de consulta sobre medidas de inclusión y sugerencias pedagógicas, y permitir que registre en la ficha individual del alumno las medidas que considere pertinentes para criterios concretos.

M6-C2 tiene finalidad **orientativa y de apoyo a la decisión docente**. No constituye un sistema de diagnóstico, no determina necesidades individuales y no modifica por sí mismo calificaciones, ponderaciones ni referentes curriculares.

## 2. Decisión funcional aprobada: SUGGESTION

Los factores o ajustes pedagógicos se presentan como **sugerencias**, no como operaciones automáticas del motor de evaluación.

- Un factor sugerido (por ejemplo, ×0,5 o ×2) es una referencia ilustrativa que el docente puede valorar; no se aplica automáticamente.
- La selección o aceptación de una medida pedagógica no modifica la nota de una evidencia ni la nota consolidada del criterio.
- No cambia el peso curricular del criterio, el peso de sus evidencias, la normalización ni la cobertura.
- No modifica la escala, los límites de calificación, los criterios oficiales ni las competencias/resultados de aprendizaje.
- No convierte un criterio pendiente en superado ni cambia su estado de evaluación.
- No se permite que el sistema interprete la situación personal del alumno como autorización para alterar resultados.
- Cualquier futura capacidad de aplicar factores al cálculo requerirá una decisión funcional independiente, una regla explícita, análisis normativo y pruebas propias. Queda fuera de M6-C2.

La expresión «Aplicar» en la interfaz, si se conserva, debe referirse exclusivamente a **registrar que el docente adopta una medida pedagógica**. Nunca debe significar aplicar un multiplicador a una nota o ponderación. Se recomienda rotular el control «Medida adoptada» o «Registrar medida».

## 2 bis. Decisiones del 12-12-2026 (enmienda)

1. **Un único factor operativo, el de M6-C1.** El docente puede expresar una excepción individual en la hoja Evidencias como factor que multiplica el **peso común de esa evidencia** para ese alumno (0,1 a 10, justificación obligatoria; M6-C1 §2 bis). Es la única vía por la que un factor entra en un cálculo, y nunca multiplica la nota ni el peso curricular del criterio.
2. **El factor orientativo de Inclusión y Medidas sigue siendo una sugerencia.** No interviene en ninguna fórmula ni se traslada solo a Evidencias; si el docente decide aplicarlo, lo registra explícitamente como excepción en Evidencias, con su justificación.
3. **Registro individual en la hoja «Medidas».** Los datos pedagógicos por alumno se guardan en una tabla larga (alumno × criterio: situación o barrera, medida, factor orientativo, medida adoptada, justificación, fuente) y la tabla de criterios de Alumno los **muestra** para el alumno seleccionado. Así no se pierden ni se reasignan al cambiar de alumno (defecto del prototipo, donde eran celdas de entrada en Alumno). Inclusión sigue siendo global y sin datos individuales.
4. **Catálogo de Inclusión versionado:** `src/f2/inclusion.json`, que referencia identificadores del registro común de fuentes y se valida con pruebas.

Las secciones siguientes se leen con estas decisiones: donde dicen que un factor «no se utiliza en ninguna fórmula», se refieren al factor orientativo de Inclusión y Medidas.

## 3. Organización de la información en el libro

### 3.1. Hoja Inclusión — consulta global

La hoja **Inclusión** es una página general de consulta, no asociada a un alumno concreto.

Debe:
- presentar medidas, orientaciones y ejemplos organizados por necesidades o barreras de acceso/aprendizaje;
- describir posibles apoyos, estrategias metodológicas y formas de facilitar el acceso a la actividad;
- incluir factores numéricos solo como ejemplos hipotéticos claramente identificados como no normativos, sin valor predeterminado ni recomendación automática;
- enlazar o identificar las fuentes documentales registradas en EducApp;
- advertir que las medidas se seleccionan según la evaluación y el contexto educativo del alumno y la decisión profesional/docente que corresponda.

No debe contener nombres, identificadores, diagnósticos ni registros individuales de alumnado. Tampoco debe almacenar una ficha global de alumnos.

### 3.2. Hoja Alumno — detalle individual por criterio

La información individual se **muestra** en la tabla superior de criterios de la hoja **Alumno** ya existente, sin crear una hoja por alumno. Se **registra** en la hoja «Medidas» (§2 bis), una tabla común a todo el grupo, para que cada dato quede asociado a su alumno.

Para cada criterio se contemplan estos campos:
1. **Situación/barrera observada:** descripción funcional y contextual, evitando etiquetas innecesarias.
2. **Medida o sugerencia pedagógica:** estrategia que el docente puede considerar.
3. **Factor orientativo:** referencia opcional, si existe una justificación pedagógica; no interviene en cálculos.
4. **Medida adoptada:** Sí/No o estado equivalente, referido a la adopción de la medida, no a una modificación matemática.
5. **Justificación/observación:** motivo contextual, seguimiento y referencia documental cuando proceda.

Los campos quedan asociados al criterio concreto al que se refieren. Una medida puede afectar a más de un criterio, pero su registro debe permitir identificar dónde se considera pertinente.

La hoja Alumno muestra únicamente el detalle del alumno seleccionado. No se crea una base de datos global de situaciones individuales en la hoja Inclusión.

## 4. Catálogo orientativo de situaciones y medidas

El catálogo global puede organizarse, entre otras, en estas áreas:
- **Acceso a la lengua de escolarización:** apoyos de vocabulario, glosarios, instrucciones segmentadas, apoyos visuales y comprobación de comprensión de consignas.
- **Lectura y dificultades específicas de aprendizaje:** presentación accesible de textos, segmentación, apoyos de lectura y alternativas metodológicas compatibles con el objetivo evaluado.
- **Atención y funciones ejecutivas:** secuenciación de tareas, recordatorios, tiempos organizados, listas de pasos y reducción de distractores.
- **Expresión escrita y comunicación:** organizadores gráficos, planificación, apoyos de estructura y modalidades de respuesta compatibles con lo que evalúa el criterio.
- **Accesibilidad:** formatos accesibles, tecnología de apoyo, ajustes de presentación y condiciones materiales.
- **Altas capacidades y enriquecimiento:** ampliación, profundización, tareas abiertas y retos adicionales, sin alterar automáticamente la ponderación.
- **Bienestar y participación:** estructura previsible, apoyos de participación y coordinación con las medidas educativas que correspondan.

Estas categorías son orientativas y no sustituyen la evaluación psicopedagógica, el Plan de Trabajo ni los procedimientos establecidos por la administración educativa.

## 5. Factores numéricos: límites y tratamiento

No se define una tabla universal de multiplicadores. Valores como ×0,5, ×2 u otros no deben presentarse como factores oficiales, legalmente prescritos ni adecuados por defecto a una situación.

Si el docente introduce o consulta un factor:
- debe quedar identificado como **orientativo/experimental y no normativo**;
- debe explicarse qué pretende representar y sobre qué aspecto pedagógico se propone reflexionar;
- no se utiliza en ninguna fórmula del libro;
- no altera notas, pesos, porcentajes, cobertura, rangos ni horquillas;
- no se infiere a partir de nacionalidad, procedencia, idioma familiar, diagnóstico supuesto o cualquier atributo personal;
- no debe sugerirse un factor cuando no exista base suficiente;
- debe poder dejarse vacío sin afectar al funcionamiento del libro.

Ejemplo meramente ilustrativo: ante una barrera de comprensión de consignas lingüísticamente complejas, el docente puede considerar un glosario o instrucciones segmentadas. Un factor hipotético ×0,5 podría aparecer como ejemplo de un parámetro experimental, pero **no implica reducir la nota, la exigencia curricular ni el peso del criterio**. La medida pedagógica y la calificación permanecen separadas.

## 6. Salvaguardas pedagógicas y de privacidad

- No inferir necesidades, diagnósticos ni medidas a partir de nacionalidad, origen, lengua familiar, nombre u otros indicadores indirectos.
- Describir barreras observables y apoyos pertinentes, no etiquetar a la persona.
- No solicitar ni incluir datos sensibles que no sean necesarios para la finalidad del libro.
- Evitar diagnósticos clínicos o informes psicopedagógicos completos en celdas del Excel.
- El libro es una copia local de trabajo del docente; debe tratarse con las garantías de privacidad y custodia aplicables al centro.
- Las medidas de acceso o metodología no deben confundirse con una modificación de los criterios de evaluación o de los referentes curriculares.
- Cuando una adaptación formal o una decisión especializada sea necesaria, el libro no la sustituye ni la determina.

## 7. Fuentes documentales

Las fuentes se mantienen en el registro común de EducApp (src/curriculo/fuentes.json), no en una pestaña adicional del Excel. La hoja Inclusión podrá mostrar referencias breves o identificadores que permitan localizar las fichas del registro.

Fuentes identificadas para esta fase:
- **d85-2018-inclusion** — Decreto 85/2018, de inclusión educativa en Castilla-La Mancha.
- **jccm-evaluacion-psicopedagogica-modelos-2026** — documentación oficial de evaluación psicopedagógica e inclusión educativa.
- **jccm-guia-dea-dislexia-2025** — guía JCCM sobre dislexia y otras dificultades de aprendizaje.
- **uclm-protocolo-adaptaciones-pau** — protocolo UCLM de adaptaciones para las pruebas de acceso a la Universidad.
- **jccm-informe-sistema-educativo-2021-2023** — informe del Sistema Educativo de Castilla-La Mancha 2021-2023.
- **o158-2025-unidad-altas-capacidades** — Orden 158/2025, de la Unidad para la atención al alumnado con altas capacidades/talento.
- **jccm-guia-altas-capacidades-2025** — guía JCCM «Mejora de la respuesta educativa inclusiva para el alumnado con altas capacidades/talento».

La inclusión de estas referencias identifica fuentes para consulta; no certifica por sí sola vigencia consolidada, aplicabilidad a un caso concreto ni que un documento establezca factores numéricos de calificación. En particular, los protocolos de acceso universitario no deben extrapolarse automáticamente a la evaluación ordinaria de otras etapas.

## 8. Integración con M6-C1

M6-C1 consolida las notas de varias evidencias dentro de cada criterio. M6-C2 añade información pedagógica, pero no cambia ese contrato:
- las notas de evidencias y sus pesos siguen las reglas de M6-C1;
- la nota provisional consolidada del criterio sigue siendo la misma con independencia de que exista o no una sugerencia pedagógica;
- Grupo y Alumno continúan mostrando el mismo resultado calculado;
- la adopción de una medida se registra como información pedagógica, sin escribir sobre las celdas de nota;
- no se crean motores paralelos ni se duplican fórmulas.

## 9. Criterios de aceptación

1. La hoja Inclusión es global y no contiene registros de alumnos.
2. La hoja Alumno muestra el detalle individual del alumno seleccionado dentro de la tabla superior de criterios existente; el registro está en la hoja Medidas y cambiar de alumno muestra sus propios datos.
3. Cada medida individual queda vinculada al criterio correspondiente.
4. El docente puede dejar sin completar todos los campos pedagógicos sin afectar a cálculos o exportación.
5. Los factores orientativos de Inclusión y Medidas se identifican como sugerencias no normativas y nunca se aplican automáticamente; solo el factor de excepción que el docente registra en Evidencias (M6-C1) modifica el peso de esa evidencia.
6. Cambiar o borrar un factor sugerido no modifica ninguna nota, peso, porcentaje, cobertura, horquilla ni estado.
7. Marcar una medida como adoptada solo cambia su estado informativo.
8. No se infieren situaciones ni factores a partir de nacionalidad, idioma familiar o diagnósticos supuestos.
9. Las fuentes se referencian desde el registro común; no se crea una pestaña de fuentes en el Excel.
10. No se alteran los criterios oficiales ni se marca un criterio como superado por efecto de una medida.
11. La información pedagógica no modifica el resultado de M6-C1 ni genera divergencias entre Alumno y Grupo.
12. F1, PAU y los modelos de evaluación ajenos al alcance permanecen sin cambios.

## 10. Plan de pruebas proporcional

### Nivel 1 — pruebas específicas
- Inclusión global sin datos individuales.
- Visualización de medidas y fuentes.
- Registro/edición/borrado de sugerencias en Alumno.
- Vinculación de la sugerencia al criterio correcto.
- Campos vacíos y valores orientativos opcionales.
- Comprobación de que los factores no alteran resultados.
- Comprobación de que «Medida adoptada» no aplica operaciones matemáticas.

### Nivel 2 — regresión M6-A/M6-C1
- Conservación de Instrucciones, Configuración, Grupo y Alumno.
- Conservación de la hoja Evidencias y de sus fórmulas.
- Coherencia de resultados Alumno ↔ Grupo.
- Recálculo de notas y pesos de evidencias sin dependencia de los campos de inclusión.
- Funcionamiento con distintos números de criterios y tamaños de grupo.

### Nivel 3 — contratos e integración
- IDs de criterios y catálogo curricular.
- Referencias a fuentes.json.
- Contrato de no intervención de M6-C2 en el motor de ponderaciones y consolidación.
- Ausencia de cambios en F1 y componentes compartidos no justificados.

### Nivel 4 — regresión global
Aplicar la política de CI selectiva. La suite global se reserva para los hitos establecidos y es obligatoria antes de publicar producción. Toda prueba omitida se identifica como OMITIDA con su motivo; nunca equivale a PASS.

## 11. Alcance, exclusiones y secuencia

Incluido en M6-C2:
- hoja Inclusión de consulta global;
- detalle pedagógico individual dentro de la tabla superior de Alumno;
- sugerencias y factores orientativos no operativos;
- referencias al registro común de fuentes;
- salvaguardas, criterios de aceptación y pruebas.

Excluido:
- diagnóstico o clasificación automática del alumnado;
- aplicación de multiplicadores a notas o ponderaciones;
- modificación automática de criterios, competencias o resultados de aprendizaje;
- importación del libro a EducApp (M6-B);
- cambios en F1, PAU o modelos FP;
- almacenamiento remoto de datos personales.

Secuencia acordada:
1. Cerrar y revisar documentalmente M6-C1 y M6-C2.
2. Validar el prototipo Excel de forma proporcional y corregir las discrepancias detectadas.
3. Solo después de completar y validar M6-C, estudiar M6-B como fase independiente.

**Esta especificación no autoriza implementación, fusión ni publicación. Cualquier desarrollo requerirá auditoría del estado real, rama propia, diff y validación verificable.**
