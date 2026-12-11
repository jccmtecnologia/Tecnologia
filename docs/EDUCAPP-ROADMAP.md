# EducApp — Hoja de ruta propuesta

**Estado:** propuesta pendiente de aprobación.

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
