# PROTOCOLO DE TRABAJO EDUAPP

**Versión:** 1.0  
**Estado:** propuesta para revisión mediante Pull Request

## 1. Objetivo

Establecer un método de trabajo coordinado entre el usuario, ChatGPT, Claude y GitHub para desarrollar EducApp de forma ordenada, trazable y segura.

El protocolo distingue estas funciones:

- **Usuario:** responsable último de las prioridades, decisiones y autorizaciones.
- **ChatGPT:** espacio de análisis, deliberación, evaluación, documentación y preparación de instrucciones.
- **Claude:** responsable de la implementación técnica de la aplicación, siguiendo las decisiones y especificaciones acordadas.
- **GitHub:** repositorio del código y registro persistente de las decisiones y documentos operativos del proyecto.

## 2. Autoridad de las decisiones: compartida

La conversación y GitHub tienen autoridad complementaria, con funciones distintas.

### En la conversación

Se realizan las actividades de deliberación:

- Analizar necesidades y problemas.
- Comparar alternativas.
- Evaluar propuestas funcionales y técnicas.
- Debatir implicaciones y riesgos.
- Acordar decisiones y autorizaciones.

La conversación es el espacio donde se expresa y confirma la voluntad del usuario.

### En GitHub

Se conserva el registro persistente del proyecto:

- Decisiones aprobadas.
- Roadmap y prioridades.
- Especificaciones vigentes.
- Tareas y criterios de aceptación.
- Estado de las fases y entregas.

GitHub permite consultar qué se ha acordado y cuál es el estado documentado del proyecto.

### Resolución de discrepancias

Si la conversación y GitHub contienen información contradictoria:

1. Se identifica la discrepancia.
2. Se comprueba cuál fue la última decisión confirmada expresamente por el usuario.
3. Se propone actualizar GitHub para reflejarla.
4. No se considera aprobada una modificación por el mero hecho de aparecer en un documento, commit o propuesta de Claude.

La autoridad compartida no permite que ChatGPT o Claude aprueben decisiones en nombre del usuario. La decisión final y la autorización corresponden siempre al usuario.

## 3. Documentación: decisiones y documentos derivados

La documentación será selectiva y útil para dirigir el proyecto. No se pretende trasladar a GitHub toda la conversación ni registrar cada intercambio.

Se documentarán las decisiones que tengan consecuencias para el desarrollo o la evolución de EducApp y se mantendrán actualizados los documentos que se derivan de ellas.

El ciclo documental será:

1. **Debate y análisis:** se estudia la necesidad y se valoran alternativas en la conversación.
2. **Decisión:** el usuario confirma la opción elegida.
3. **Registro:** se documenta la decisión relevante, su justificación y sus consecuencias.
4. **Roadmap:** se actualizan objetivos, prioridades, dependencias y secuencia de trabajo a partir de las decisiones aprobadas.
5. **Especificaciones:** se concretan los requisitos funcionales y técnicos necesarios para ejecutar cada parte del Roadmap.
6. **Tareas de implementación:** se preparan tareas verificables para Claude, vinculadas a las especificaciones y decisiones correspondientes.

Se documentarán especialmente las decisiones funcionales y pedagógicas, de arquitectura, datos, almacenamiento, compatibilidad, seguridad, alcance, prioridades y criterios de aceptación.

Las propuestas no aprobadas se distinguirán claramente de las decisiones vigentes. No se documentará íntegramente el debate; se conservarán sus argumentos o alternativas únicamente cuando sean importantes para comprender una decisión futura.

El Roadmap, las especificaciones y las tareas son documentación viva: deberán actualizarse cuando una nueva decisión aprobada afecte a su contenido.

## 4. Entrega del trabajo a Claude: GitHub + prompt

La entrega a Claude combinará dos elementos.

### A. GitHub: referencia permanente

Claude deberá utilizar como contexto:

- Las decisiones aprobadas.
- El Roadmap vigente.
- Las especificaciones aplicables.
- Las tareas y criterios de aceptación.
- Los PR y cambios relacionados.

### B. Prompt: instrucción operativa

ChatGPT preparará, cuando sea necesario, un prompt de implementación que concrete:

- Objetivo del trabajo.
- Documentos y decisiones que debe consultar Claude.
- Alcance incluido y excluido.
- Archivos o módulos previsiblemente afectados.
- Requisitos funcionales y técnicos.
- Restricciones de compatibilidad.
- Pruebas que debe ejecutar.
- Criterios de aceptación.
- Entregables esperados.
- Límites de autorización.

El prompt no sustituye a la documentación de GitHub: la convierte en instrucciones de trabajo concretas.

Si el prompt y la documentación parecen contradecirse, Claude deberá detenerse y solicitar aclaración, en lugar de elegir unilateralmente.

## 5. Autorización: modelo mixto según fase y riesgo

La autorización combinará permisos por fase con aprobaciones específicas para actuaciones de mayor impacto.

### A. Autorización por fase

El usuario podrá autorizar una fase de trabajo completa, definiendo:

- Objetivo.
- Alcance.
- Restricciones.
- Entregables.
- Criterios de aceptación.

Dentro de ese marco, Claude podrá realizar los cambios ordinarios necesarios para completar las tareas autorizadas, sin solicitar permiso para cada modificación menor.

### B. Autorización específica

Será necesaria una aprobación expresa antes de:

- Cambiar decisiones funcionales o arquitectónicas ya aprobadas.
- Ampliar sustancialmente el alcance de una fase.
- Introducir dependencias o tecnologías relevantes no previstas.
- Modificar formatos de datos o mecanismos de almacenamiento con riesgo de incompatibilidad.
- Eliminar datos, funcionalidades o compatibilidad histórica.
- Realizar migraciones destructivas.
- Modificar aspectos sensibles de seguridad, privacidad o permisos.
- Fusionar PR en ramas protegidas o desplegar cambios en producción, salvo autorización expresa que cubra esa actuación.

### C. Gestión de imprevistos

Si durante la implementación aparece una necesidad que excede el alcance autorizado:

1. Claude explica el problema.
2. Propone alternativas y sus consecuencias.
3. ChatGPT puede analizarlas y recomendar una solución.
4. El usuario decide si autoriza el cambio.
5. La decisión se documenta cuando sea relevante y se actualizan los documentos afectados.

La autorización de una fase no equivale a un permiso ilimitado para modificar el proyecto.

## 6. Flujo de trabajo estándar

El trabajo seguirá este ciclo:

1. **Identificación:** se plantea una necesidad, incidencia o mejora.
2. **Análisis:** ChatGPT estudia el problema y sus implicaciones.
3. **Deliberación:** se valoran alternativas con el usuario.
4. **Decisión:** el usuario confirma la opción elegida.
5. **Documentación:** se registra la decisión relevante en GitHub y se actualizan el Roadmap y las especificaciones afectadas.
6. **Preparación:** ChatGPT redacta el prompt operativo para Claude, con referencias a GitHub.
7. **Autorización:** se comprueba que la tarea está cubierta por una autorización de fase o específica.
8. **Implementación:** Claude realiza los cambios dentro del alcance autorizado.
9. **Verificación:** se revisan los cambios, las pruebas y los criterios de aceptación.
10. **Cierre:** se documentan los resultados, las incidencias y el estado de la tarea.
11. **Continuidad:** se determina el siguiente paso del Roadmap.

No se considerará finalizada una tarea únicamente porque Claude indique que ha terminado: será necesario comprobar los criterios de aceptación y las evidencias disponibles.

## 7. Control de calidad y trazabilidad

Se aplicarán estas reglas:

- Cada cambio relevante deberá poder relacionarse con una decisión o tarea.
- Los cambios de código se realizarán preferentemente mediante ramas y Pull Requests.
- No se modificarán ramas protegidas directamente.
- No se fusionará un PR sin autorización expresa.
- No se declararán pruebas superadas si no se han ejecutado y comprobado.
- Los fallos de CI deberán analizarse y corregirse antes de dar por válida una entrega.
- Se distinguirá entre pruebas ejecutadas, pruebas pendientes y pruebas no aplicables.
- Se conservará la compatibilidad con versiones anteriores cuando sea un requisito aprobado.
- Las decisiones provisionales se identificarán como tales y no se presentarán como definitivas.

## 8. Responsabilidades resumidas

| Actividad | Responsable principal |
|---|---|
| Definir prioridades y objetivos | Usuario |
| Deliberar y valorar alternativas | Usuario + ChatGPT |
| Confirmar decisiones y autorizaciones | Usuario |
| Analizar y evaluar propuestas técnicas | ChatGPT |
| Documentar decisiones relevantes en GitHub | ChatGPT |
| Mantener Roadmap y especificaciones | ChatGPT, con validación del usuario |
| Preparar prompts de implementación | ChatGPT |
| Implementar la aplicación | Claude |
| Ejecutar pruebas de implementación | Claude |
| Revisar resultados y evidencias | ChatGPT + usuario |
| Aprobar cambios de alcance o alto riesgo | Usuario |
| Autorizar fusiones y despliegues | Usuario |

## 9. Principio rector

**El usuario decide, ChatGPT analiza y documenta, Claude implementa y GitHub conserva el registro del proyecto.**

La conversación y GitHub mantienen autoridad complementaria; las decisiones relevantes se documentan y generan las actualizaciones necesarias del Roadmap, las especificaciones y las tareas. Las instrucciones de implementación combinan documentación y prompts, y la autorización se adapta a la fase y al riesgo.

El objetivo es que EducApp avance de forma coherente, verificable y trazable, sin perder flexibilidad ni delegar decisiones que corresponden al usuario.
