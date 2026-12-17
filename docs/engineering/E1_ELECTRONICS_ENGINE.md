# E1 — Electronics Engine

- **Identificador:** E1
- **Versión:** 0.1.0
- **Estado:** especificación arquitectónica v0.1.0 aprobada como base de desarrollo; E1.1 implementada y fusionada; fases posteriores pendientes.
- **Ámbito:** motor electrónico general, independiente de F1 y F2.
- **Primera aplicación prevista:** laboratorio electrónico TIN1/TIN2 como adaptador de aplicación, no como límite arquitectónico.

## 1. Objetivo

Definir un motor reutilizable para representar, validar y simular circuitos eléctricos y electrónicos. El motor debe mantener un único modelo eléctrico del que puedan derivarse representaciones visuales distintas —protoboard y esquema— sin confundir la geometría de cada vista con la conectividad real.

E1 será agnóstico respecto de la asignatura y de la interfaz que lo consuma. Podrá ser utilizado por laboratorios de Tecnología, Robótica u otros ámbitos mediante adaptadores explícitos.

## 2. Alcance y exclusiones

### Incluido en la arquitectura objetivo

- Circuitos, componentes, terminales, nodos y redes eléctricas.
- Conexiones lógicas y cableado visible.
- Placas de prototipado y sus contactos/pistas internas.
- Vistas independientes de protoboard y esquema eléctrico.
- Validación estructural y eléctrica.
- Generación de netlist.
- Instrumentos y resultados de simulación.
- Adaptadores para aplicaciones consumidoras.

### Fuera del alcance inicial

- Diseño y fabricación PCB.
- Simulación electromagnética o física avanzada.
- Autorouting general de cableado.
- Modelos detallados de semiconductores o fabricantes.
- Dependencia obligatoria de un simulador externo.
- Reescritura o sustitución de los laboratorios productivos F1.
- Garantía de compatibilidad universal con cualquier componente o circuito.

Las capacidades no implementadas deberán declararse como no soportadas; no se mostrarán resultados aproximados como si fueran mediciones válidas.

## 3. Principios de diseño

1. **Modelo único:** la conectividad eléctrica es la fuente de verdad.
2. **Separación de vistas:** protoboard y esquema tienen geometrías, posiciones y reglas de presentación independientes.
3. **Separación Net/Wire:** una red eléctrica no equivale a un cable visible.
4. **Placa física explícita:** los contactos y las conexiones internas de una placa forman parte de su modelo.
5. **Identificadores estables:** componentes, terminales, redes, cables y contactos disponen de IDs persistentes.
6. **Validación antes de simulación:** los circuitos estructural o eléctricamente inválidos no producen resultados presentados como válidos.
7. **Versionado:** serialización con versión de esquema y migraciones explícitas.
8. **Adaptadores:** ninguna aplicación consumidora necesita importar detalles internos de otra.
9. **Progresividad:** los modelos y modos de simulación declaran su cobertura real.
10. **Trazabilidad:** los resultados pueden relacionarse con la revisión del circuito y los parámetros utilizados.

## 4. Modelo de dominio

Las siguientes estructuras son un contrato conceptual inicial; los tipos y campos definitivos se concretarán en E1.1.

### 4.1 Circuit

Representa el documento eléctrico completo.

- `id`
- `schemaVersion`
- `name`
- `components`
- `nets`
- `wires`
- `boards`
- `views`
- `metadata`

### 4.2 Component

- `id`
- `type`
- `reference` (por ejemplo, R1)
- `properties`
- `terminals`
- `modelId`
- `metadata`

Las propiedades deberán validarse contra el modelo del componente. El tipo de componente no implica por sí solo que todos sus modos de simulación estén disponibles.

### 4.3 Terminal

- `id`
- `componentId`
- `name`
- `role`
- `constraints`

Un terminal identifica un punto de conexión del componente. Su identidad no dependerá de su posición gráfica.

### 4.4 Net

- `id`
- `terminalIds`
- `metadata`

Net agrupa terminales eléctricamente unidos. Puede existir una unión eléctrica por pistas internas de una placa sin que exista un cable visible entre los terminales.

### 4.5 Wire

- `id`
- `from`
- `to`
- `route`
- `style`

Wire representa una conexión física visible. Su recorrido y estilo pertenecen a la vista o al montaje y no deben alterar por sí mismos la semántica eléctrica más allá de la unión declarada.

### 4.6 Board

- `id`
- `type`
- `geometry`
- `contactGroups`
- `internalConnections`
- `metadata`

El modelo debe poder describir grupos de contactos y buses de alimentación de una protoboard. La geometría visual no sustituye a la definición de qué contactos están conectados internamente.

### 4.7 View

- `id`
- `type` (`breadboard`, `schematic`, u otras futuras)
- `componentPositions`
- `terminalPositions`
- `wireRoutes`
- `annotations`
- `viewport`

Cada vista mantiene sus propias coordenadas y reglas de distribución. El esquema debe seguir convenciones eléctricas legibles; la protoboard debe representar el montaje físico real.

### 4.8 Simulation

- `id`
- `circuitId`
- `engine`
- `mode`
- `parameters`
- `status`
- `results`
- `errors`

Los resultados deben identificar el circuito/revisión y los parámetros de cálculo que los originaron.

## 5. Operaciones del contrato

API conceptual inicial:

- `createCircuit`
- `addComponent`
- `removeComponent`
- `connectTerminals`
- `disconnectTerminals`
- `validateCircuit`
- `buildNetlist`
- `serializeCircuit`
- `deserializeCircuit`
- `getCircuitRevision`

Las operaciones deberán ser deterministas cuando reciban el mismo estado y los mismos parámetros. Los errores se devolverán de forma estructurada y no mediante fallos silenciosos.

## 6. Validación

La validación se dividirá al menos en:

- **Estructural:** IDs únicos, referencias existentes, terminales válidos, tipos y propiedades reconocidos.
- **Conectividad:** redes consistentes, cables con extremos válidos y conexiones internas de placa coherentes.
- **Eléctrica:** circuito abierto, cortocircuitos, terminales incompatibles y restricciones conocidas.
- **Capacidad del modelo:** componentes y modos de simulación realmente soportados.

Los diagnósticos distinguirán errores que impiden continuar de advertencias que permiten hacerlo. Una advertencia nunca ocultará una limitación relevante del resultado.

## 7. Simulación

La arquitectura podrá contemplar:

- Corriente continua (CC).
- Corriente alterna (CA).
- Régimen transitorio.
- Comportamiento digital.
- Integración opcional con motores SPICE u otros, previa evaluación de licencia, rendimiento, despliegue y compatibilidad.

Los algoritmos actuales de la PoC podrán servir como punto de partida, pero deberán quedar encapsulados detrás de contratos verificables. No se declarará soportado un modo o componente hasta disponer de pruebas específicas.

## 8. Representaciones visuales

Las vistas de protoboard y esquema deben derivarse del mismo modelo eléctrico y producir geometrías distintas:

- **Protoboard:** grupos reales de contactos, canal central, buses y cableado físico. La posición de los componentes debe respetar las restricciones de la placa.
- **Esquema:** símbolos normalizados, referencias, terminales, uniones y trazado legible según convenciones de laboratorio. La disposición no debe imitar la geometría de la protoboard.

Caso de referencia: dos resistencias en paralelo y una tercera en serie, `(R1 || R2) + R3`. Ambas vistas deben representar exactamente la misma topología, aunque su distribución espacial sea diferente.

## 9. Compatibilidad con F1 y F2

- E1 no importará módulos internos de F1 ni de F2.
- La integración se realizará mediante adaptadores y contratos públicos/versionados.
- La primera implementación no modificará el laboratorio productivo F1.
- Si F1 consume capacidades de E1 en el futuro, se demostrarán equivalencia de resultados y ausencia de regresiones mediante pruebas de contrato.
- Los cambios transversales deberán declararse y validarse en ambos ámbitos.
- Las pruebas de un módulo independiente no se ejecutarán sistemáticamente si no existe impacto; las pruebas de contrato sí se ejecutarán cuando cambie la interfaz compartida.

## 10. Estrategia de pruebas y aceptación

### Pruebas específicas

- Creación, modificación y serialización de circuitos.
- Unicidad y estabilidad de IDs.
- Conexión y desconexión de terminales.
- Distinción entre Net, Wire y conexiones internas de Board.
- Validación de circuitos abiertos, cortocircuitos y conexiones inválidas.
- Construcción de netlist y equivalencia con el modelo.
- Independencia de las geometrías de protoboard y esquema.
- Topologías serie, paralelo y mixtas, incluido `(R1 || R2) + R3`.
- Resultados reproducibles y diagnósticos de modos no soportados.

### Criterios de aceptación

1. Un único modelo describe la conectividad de todas las vistas.
2. Cambiar la geometría de una vista no altera el circuito eléctrico.
3. Net, Wire y Board son conceptos diferenciados y probados.
4. La serialización conserva la semántica del circuito.
5. Los resultados identifican revisión y parámetros.
6. Las limitaciones del motor se comunican explícitamente.
7. La integración con F1/F2 se realiza mediante contratos y sin dependencias internas cruzadas.

## 11. Fases propuestas

- **E1.1 — Contrato y serialización:** esquema, IDs, versionado y operaciones básicas.
- **E1.2 — Net y Wire:** conectividad eléctrica independiente del cableado visible.
- **E1.3 — Protoboard:** contactos, grupos, buses y asignación física.
- **E1.4 — Esquema:** símbolos, uniones y distribución conforme a convenciones de laboratorio.
- **E1.5 — Simulación:** consolidación de modelos y modos soportados.
- **E1.6 — Integración:** adaptadores de aplicación y contratos con consumidores.

Cada fase tendrá alcance, exclusiones, archivos previstos, criterios de aceptación y pruebas antes de su implementación.

## 12. Riesgos y controles

| Riesgo | Control |
|---|---|
| Confundir geometría con conectividad | Modelo eléctrico independiente de las vistas |
| Tratar cables y redes como equivalentes | Entidades y pruebas separadas |
| Simular componentes no soportados | Capacidades declaradas y errores explícitos |
| Acoplar E1 a una asignatura | Adaptadores y contratos públicos |
| Introducir dependencias incompatibles | Revisión de licencia, mantenimiento y despliegue |
| Regresar F1/F2 | Pruebas específicas y de contrato según impacto |

La reutilización de proyectos externos requiere revisar licencia, dependencias y compatibilidad antes de copiar o incorporar código. En particular, no se incorporará código GPL ni código con licencia no confirmada sin análisis previo.

## 13. Estado y autorización

Este documento define una propuesta de arquitectura, no acredita que el motor esté implementado ni que sus capacidades estén probadas. La PoC existente es una referencia experimental, no una garantía de cumplimiento de esta especificación.

La aprobación de E1 no autoriza por sí sola la implementación, la modificación de F1/F2, la incorporación de dependencias externas ni la publicación de una versión productiva.
