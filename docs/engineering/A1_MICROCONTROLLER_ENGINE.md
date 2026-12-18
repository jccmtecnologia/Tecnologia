# A1 — Microcontroller Engine

- **Identificador:** A1
- **Versión:** 0.1.0
- **Estado:** especificación arquitectónica v0.1.0 aprobada como base de desarrollo; A1.1 implementada y fusionada; fases posteriores pendientes.
- **Ámbito:** motor general de microcontroladores, independiente de F1 y F2.
- **Primera aplicación prevista:** laboratorio electrónico TIN1/TIN2 mediante un adaptador de aplicación.

## 1. Objetivo

Definir un motor reutilizable para describir placas de microcontrolador, validar programas, ejecutar un subconjunto virtual de instrucciones y conectar hardware físico mediante adaptadores específicos.

A1 debe separar explícitamente la ejecución virtual de la comunicación con una placa real. La disponibilidad de Web Serial no implica que exista compilación, carga de firmware o emulación de cualquier hardware.

## 2. Alcance y exclusiones

### Incluido en la arquitectura objetivo

- Catálogo versionado de perfiles de placas.
- Pines, capacidades y restricciones eléctricas declaradas.
- Sketches, destinos y dependencias.
- Runtime virtual con subconjunto documentado de API.
- Periféricos y modelos de interacción.
- Adaptadores de transporte y comunicación.
- Monitor serie y diagnósticos.
- Gestión de ejecución, parada, reinicio y errores.
- Integración opcional con E1 para el comportamiento eléctrico.

### Fuera del alcance inicial

- Compatibilidad universal con todas las placas.
- Compilador propio completo para cualquier toolchain.
- Programación garantizada de cualquier placa desde el navegador.
- Emulación exacta de CPU, temporización o periféricos de todos los fabricantes.
- Carga de firmware deducida automáticamente de la mera existencia de una conexión serie.
- Duplicación del motor de simulación eléctrica de E1.

Las funciones no soportadas deberán identificarse antes de ejecutar o producir resultados.

## 3. Principios de diseño

1. **Placa agnóstica:** el motor consume perfiles explícitos, no condicionales dispersos por la interfaz.
2. **Capacidades declaradas:** cada perfil identifica pines, funciones, límites y restricciones.
3. **Simulación y hardware separados:** el runtime virtual no depende de la presencia de una placa física.
4. **Transporte intercambiable:** Web Serial es un adaptador, no el contrato del motor.
5. **Compatibilidad explícita:** funciones no soportadas generan diagnósticos.
6. **Estados observables:** ejecución, conexión, errores y periféricos exponen estados definidos.
7. **Control temporal:** el runtime virtual permite controlar el reloj y detener/reiniciar la ejecución.
8. **Seguridad:** las operaciones sobre hardware requieren acción explícita del usuario y permisos del navegador.
9. **Independencia:** A1 no depende internamente de E1; la integración se realiza mediante contratos.
10. **Evolución compatible:** protocolos y perfiles se versionan para evitar rupturas silenciosas.

## 4. Modelo de dominio

Las siguientes estructuras son un contrato conceptual inicial; los tipos y campos definitivos se concretarán en A1.1.

### 4.1 MicrocontrollerBoard

- `id`
- `manufacturer`
- `model`
- `architecture`
- `cpu`
- `clock`
- `memory`
- `capabilities`
- `pins`
- `firmwareProfiles`

### 4.2 Pin

- `id`
- `name`
- `number`
- `capabilities`
- `voltageLimits`
- `currentLimits`
- `constraints`

Las capacidades pueden incluir E/S digital, entrada analógica, PWM, buses u otras funciones. No se presumirá que todos los pines soportan todas las funciones.

### 4.3 Sketch

- `id`
- `language`
- `source`
- `targetBoard`
- `dependencies`
- `entryPoints`
- `metadata`

### 4.4 Firmware

- `id`
- `boardId`
- `format`
- `version`
- `checksum`
- `buildMetadata`

La existencia de un objeto Firmware no implica que A1 pueda compilarlo o cargarlo. Esas capacidades deben declararse y validarse por separado.

### 4.5 Runtime

- `id`
- `boardId`
- `executionState`
- `virtualClock`
- `pinStates`
- `peripheralStates`
- `diagnostics`

### 4.6 Peripheral

- `id`
- `type`
- `pins`
- `model`
- `state`
- `parameters`

### 4.7 Transport

- `id`
- `type`
- `connectionState`
- `capabilities`
- `diagnostics`

## 5. Operaciones del contrato

API conceptual inicial:

- `getBoardProfile`
- `validateSketch`
- `createRuntime`
- `startExecution`
- `stopExecution`
- `resetRuntime`
- `readPin`
- `writePin`
- `attachPeripheral`
- `connectTransport`
- `disconnectTransport`
- `getExecutionDiagnostics`

Las operaciones deberán validar el perfil y las capacidades del destino. Los errores de compilación, ejecución, conexión o incompatibilidad se distinguirán entre sí.

## 6. Runtime virtual

La primera etapa podrá implementar un subconjunto acotado de Arduino:

- `setup()`
- `loop()`
- `pinMode()`
- `digitalWrite()`
- `digitalRead()`
- `analogRead()`
- `analogWrite()`
- `delay()`
- `millis()`

La lista es una propuesta de cobertura inicial, no una afirmación de que todas estas funciones estén implementadas actualmente.

Requisitos:

- Validar funciones y argumentos antes o durante la ejecución.
- Declarar las funciones no soportadas y emitir diagnósticos accionables.
- Controlar el reloj virtual y evitar bloqueos de la interfaz.
- Permitir detener, reiniciar y observar el estado del runtime.
- Definir límites de ejecución y tratamiento de errores.
- Mantener separados el estado lógico del programa y el estado eléctrico calculado por E1.

## 7. Periféricos

Cada periférico deberá declarar:

- Pines utilizados y dirección de las señales.
- Entradas, salidas y parámetros.
- Estado interno y transiciones.
- Modelo de comportamiento y límites conocidos.
- Compatibilidad con runtime virtual y, cuando proceda, hardware real.

Los periféricos podrán incluir potenciómetros, pulsadores, LEDs, sensores, actuadores y otros dispositivos. Su presencia en el catálogo no implica que todos dispongan de un modelo funcional desde la primera fase.

## 8. Hardware y transportes

### 8.1 Adaptadores

La primera integración experimental utiliza Web Serial. A1 debe encapsular el transporte para permitir adaptadores futuros sin acoplar la lógica del motor a una API de navegador.

### 8.2 Ciclo de conexión

El contrato deberá contemplar:

- Solicitud de permiso y selección de puerto.
- Apertura y cierre controlados.
- Negociación o configuración del protocolo.
- Lectura y escritura.
- Timeout, pérdida de conexión y cancelación.
- Reconexión explícita.
- Diagnósticos y estado observable.

### 8.3 Carga de firmware

La carga se tratará como capacidad independiente, con etapas explícitas:

1. Identificar la placa y el método de programación.
2. Compilar o seleccionar un artefacto compatible.
3. Validar formato, destino y versión.
4. Solicitar autorización para la operación física.
5. Ejecutar la carga mediante un adaptador compatible.
6. Verificar el resultado cuando el hardware lo permita.

No se inferirá capacidad de compilación o carga a partir de una conexión serie funcional.

## 9. Protocolo de comunicación

La PoC dispone de un protocolo JSON v1 para comunicación experimental con Arduino. La evolución deberá:

- Mantener compatibilidad con v1 mientras existan consumidores.
- Versionar cambios incompatibles.
- Validar tipos, tamaños, identificadores y valores recibidos.
- Definir mensajes de error, timeout y desconexión.
- Evitar que mensajes incompletos o inválidos actualicen silenciosamente el estado.
- Incorporar pruebas de protocolo y migración.

La prueba simulada del adaptador no acredita comunicación con hardware físico. La validación real deberá registrarse por placa, firmware, navegador y entorno utilizados.

## 10. Integración con E1

La relación entre ambos motores se regirá por responsabilidades no duplicadas:

- **A1 controla la ejecución del programa** y los estados lógicos de los pines.
- **E1 calcula el comportamiento eléctrico** del circuito conectado.
- A1 comunica a E1 los estados de salida y recibe, cuando proceda, los estados eléctricos que afectan a entradas.
- E1 no ejecuta sketches.
- A1 no implementa un simulador eléctrico competidor.

Contratos conceptuales:

| Contrato | Emisor → receptor | Finalidad |
|---|---|---|
| Perfil de placa | A1 → aplicación | Identificar modelo y capacidades |
| Capacidades de pin | A1 → E1/runtime | Validar funciones y restricciones |
| Terminal eléctrico | E1 → A1 | Asociar terminales de componentes |
| Netlist | E1 → simuladores | Describir conectividad |
| Estado de pin | A1 → E1 | Aplicar salidas lógicas |
| Estado eléctrico | E1 → A1 | Resolver entradas según el circuito |
| Periférico | A1/E1 según modelo → ambos | Compartir estado de dispositivos |
| Diagnósticos | cada motor → aplicación | Exponer errores y limitaciones |

Los contratos deberán versionarse y probarse en ambos sentidos cuando exista intercambio de estado.

## 11. Compatibilidad y evolución

- Arduino será el primer perfil de referencia.
- ESP32 y RP2040/Pico se estudiarán en fases posteriores.
- La compatibilidad se declarará por modelo de placa, arquitectura, función y transporte; no mediante etiquetas genéricas.
- La evaluación de intérpretes o motores externos incluirá licencia, dependencias, cobertura real, rendimiento y viabilidad web/WASM.
- No se incorporará código GPL ni código con licencia no confirmada sin análisis previo.
- Los adaptadores de aplicación no deberán importar detalles internos de F1/F2.

## 12. Estrategia de pruebas y aceptación

### Pruebas específicas

- Carga y validación de perfiles de placa.
- Capacidades y restricciones de pines.
- Validación de sketches y funciones soportadas/no soportadas.
- Ciclo `setup/loop`.
- E/S digital y analógica.
- PWM cuando el perfil lo soporte.
- Reloj virtual, `delay` y `millis`.
- Parada, reinicio y errores del runtime.
- Estados y modelos de periféricos.
- Parser y protocolo JSON v1.
- Conexión simulada, timeout, desconexión y reconexión.
- Contrato de intercambio de estados con E1.

### Pruebas con hardware real

Se ejecutarán separadamente y documentarán placa, firmware, navegador, transporte, protocolo y resultado. Una prueba simulada nunca se contabilizará como prueba física.

### Criterios de aceptación

1. Los perfiles declaran capacidades y límites verificables.
2. El runtime rechaza o diagnostica funciones no soportadas.
3. El estado de ejecución es observable y controlable.
4. La simulación virtual funciona sin hardware conectado.
5. El transporte físico está desacoplado del runtime.
6. Las operaciones de firmware se declaran separadamente de la conexión serie.
7. El protocolo es versionado y probado.
8. La integración con E1 respeta la separación de responsabilidades.
9. Las limitaciones y pruebas pendientes se informan explícitamente.

## 13. Fases propuestas

- **A1.1 — Catálogo y perfiles:** placas, pines, capacidades y validación.
- **A1.2 — Runtime virtual:** ciclo de ejecución y subconjunto de API.
- **A1.3 — Periféricos:** modelos y estados.
- **A1.4 — Transporte:** adaptadores, protocolo y monitor serie.
- **A1.5 — Firmware:** compilación/carga mediante capacidades y herramientas compatibles.
- **A1.6 — Integración E1:** intercambio de estados y pruebas de contrato.
- **A1.7 — Nuevas arquitecturas:** evaluación e incorporación gradual de ESP32 y RP2040.

Cada fase tendrá alcance, exclusiones, archivos previstos, criterios de aceptación y pruebas antes de su implementación.

## 14. Estado de la PoC y límites de evidencia

La PoC actual contiene un adaptador Web Serial, firmware experimental para lectura de potenciómetro y pruebas simuladas del protocolo. Esto no acredita por sí solo:

- Comunicación física probada con una placa.
- Compilación o carga de firmware desde EducApp.
- Editor/compilador general de sketches.
- Simulación completa de Arduino.
- Cobertura completa de sensores y actuadores.
- Compatibilidad verificada con ESP32 o RP2040.

Estas capacidades permanecen pendientes de implementación y/o validación específica.

## 15. Estado y autorización

Este documento define una propuesta de arquitectura, no acredita que A1 esté implementado ni que sus capacidades estén probadas. La PoC existente es una referencia experimental, no una garantía de cumplimiento de esta especificación.

La aprobación de A1 no autoriza por sí sola la implementación, la modificación de F1/F2, la incorporación de dependencias externas ni la publicación de una versión productiva.
