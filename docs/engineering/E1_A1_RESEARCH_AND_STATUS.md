# E1/A1 — Investigación, estado consolidado y reutilización entre laboratorios

- **Documento:** E1-A1-RESEARCH-STATUS
- **Versión:** 1.0.0
- **Fecha de corte:** 2026-12-17
- **Repositorio:** `jccmtecnologia/Tecnologia`
- **Rama base revisada:** `main`
- **Commit base revisado:** `c2bb5c0fbc593d0b292a820175cbbd690fed6bcc`
- **Estado:** inventario documental y técnico; no autoriza por sí mismo nuevas implementaciones, fusiones ni despliegues.

## 1. Propósito

Consolidar la investigación, decisiones, referencias, entregas y limitaciones de los motores electrónicos E1/A1 para que puedan servir de base a laboratorios de distintas asignaturas sin duplicar lógica ni introducir dependencias curriculares en los motores.

La primera aplicación prevista fue el laboratorio electrónico TIN1/TIN2. Esa aplicación es un consumidor inicial, no el límite funcional ni arquitectónico de los motores.

Este documento complementa, pero no sustituye, las especificaciones:
- [E1 — Electronics Engine](E1_ELECTRONICS_ENGINE.md).
- [A1 — Microcontroller Engine](A1_MICROCONTROLLER_ENGINE.md).
- [PoC TIN1 — Banco electrónico virtual](../../poc/tin1-electronics/README.md).

## 2. Estado verificado en GitHub

### 2.1 Rama principal

En la revisión de 2026-12-17:
- `main` apunta a `c2bb5c0fbc593d0b292a820175cbbd690fed6bcc`.
- El commit corresponde a la fusión de PR #133.
- PR #132 (E1.1) y PR #133 (A1.1) figuran cerradas y fusionadas.
- La rama `main` es la base de este documento.

### 2.2 Entregas fusionadas

| Entrega | PR | Merge commit | Resultado |
|---|---|---|---|
| Especificaciones iniciales E1/A1 | [#131](https://github.com/jccmtecnologia/Tecnologia/pull/131) | `7a1c6420861b6540e146cafd8730fba3d7d651af` | Fusionada |
| E1.1 — contrato y serialización | [#132](https://github.com/jccmtecnologia/Tecnologia/pull/132) | `a752992b8c708c45f78c11a117eb47dc7c063115` | Fusionada |
| A1.1 — catálogo de placas | [#133](https://github.com/jccmtecnologia/Tecnologia/pull/133) | `c2bb5c0fbc593d0b292a820175cbbd690fed6bcc` | Fusionada |

#### E1.1 — contrato electrónico

Archivos incorporados:
- `poc/tin1-electronics/E1_1_SCOPE.md`
- `poc/tin1-electronics/electronics-contract.js`
- `poc/tin1-electronics/tests/test_electronics_contract.js`

Capacidades implementadas en el contrato:
- Esquema inicial `1.0.0`.
- Entidades Circuit, Component y Terminal.
- Colecciones reservadas para nets, wires, boards y views, todavía sin semántica completa en esta fase.
- Validación de estructura, tipos, IDs, propiedades y referencias.
- Rechazo de campos desconocidos en las estructuras principales, arrays dispersos y valores no JSON.
- Operaciones inmutables.
- Serialización/deserialización y revisión determinista.
- Fingerprint FNV1a32, no criptográfico: no debe utilizarse como firma ni como garantía de integridad criptográfica.

E1.1 no sustituyó el motor de cálculo CC/CA de la PoC, no implementó conectividad completa Net/Wire y no modificó F1/F2, UI, Arduino, build, dependencias ni workflows.

#### A1.1 — catálogo de placas y capacidades

Archivos incorporados:
- `poc/tin1-electronics/A1_1_SCOPE.md`
- `poc/tin1-electronics/microcontroller-catalog.js`
- `poc/tin1-electronics/tests/test_microcontroller_catalog.js`

El catálogo implementado incluye Arduino Uno Rev3 basado en ATmega328P:
- CPU ATmega328P, reloj 16 MHz.
- Lógica de 5 V.
- Flash 32 KB, SRAM 2 KB y EEPROM 1 KB.
- 14 E/S digitales, 6 salidas PWM (D3, D5, D6, D9, D10 y D11).
- 6 entradas analógicas A0–A5 y ADC de 10 bits.
- UART en D0/D1; interrupciones externas D2/D3; SPI D10–D13; I2C/TWI A4/A5.
- 20 mA por E/S como corriente recomendada de diseño. 40 mA es un máximo absoluto que no debe alcanzarse y no constituye una corriente de diseño.
- Alimentación recomendada de placa 7–12 V; límites de entrada de placa 6–20 V. Estos valores no deben confundirse con límites de tensión de señal de los pines.

ESP32 y RP2040/Pico quedaron fuera del catálogo inicial por falta de un perfil de variante documentado y validado dentro de este incremento.

A1.1 no implementa runtime, intérprete, periféricos, Web Serial, compilación, carga de firmware ni integración con E1.

### 2.3 Evidencia de validación disponible

| Elemento | Evidencia registrada | Alcance real |
|---|---|---|
| E1.1 | Prueba específica `test_electronics_contract.js` ejecutada directamente con Node.js 24.22.2: PASS | Contrato E1.1 |
| E1.1 | CI global #874, run [50152785394](https://github.com/jccmtecnologia/Tecnologia/actions/runs/50152785394): success | Jobs generales build, grupos y puerta; no acredita por sí sola el test específico E1.1 |
| A1.1 | Prueba específica `test_microcontroller_catalog.js` ejecutada directamente con Node.js 24.22.2: PASS | Catálogo A1.1 |
| A1.1 | CI global #872, run [50139203078](https://github.com/jccmtecnologia/Tecnologia/actions/runs/50139203078): success | Jobs generales build, grupos y puerta; no acredita por sí sola el test específico A1.1 |

Las pruebas específicas fueron ejecutadas directamente y por separado de la CI global. No se dispone en el registro consolidado de duración individual fiable para cada prueba; no se inventa ese dato.

No se encontró evidencia de un workflow `push` asociado al merge commit final de PR #133. Por tanto, este documento no afirma que exista CI post-merge para ese commit.

No se han acreditado ensayos de hardware físico para E1.1/A1.1 ni un despliegue productivo como consecuencia de estas fusiones.

## 3. PoC electrónica existente: capacidades y límites

La PoC está en `poc/tin1-electronics/`. Es una aplicación experimental inicialmente orientada a TIN1/TIN2. Su funcionalidad existente debe distinguirse del alcance de los contratos E1.1/A1.1: que una capacidad esté presente en la PoC no significa que ya forme parte de un motor generalizado y contractual.

### 3.1 Modelo y simulación eléctrica

El estado documentado de la PoC incluye:
- Resolución de redes resistivas lineales en corriente continua mediante análisis nodal.
- Resolución de redes RLC ideales en corriente alterna mediante análisis nodal complejo.
- Resultados en régimen sinusoidal permanente.
- Osciloscopio matemático de dos canales para tensión de fuente y corriente total calculada.
- Representación esquemática sincronizada con el banco 2D.
- Montajes editables precargados para prácticas de TIN1/TIN2.
- Auto-layout determinista basado en el grafo de conectividad, con disposición horizontal/vertical y ramas paralelas.

La representación del osciloscopio no es una captura física ni un simulador transitorio. Los modelos RLC son ideales. La instrumentación no está modelada como impedancia insertada en el circuito. El auto-layout es una heurística, no un optimizador geométrico completo; pueden persistir cruces en topologías complejas.

### 3.2 Prácticas guiadas

La PoC dispone de un motor inicial de ensayos guiados con:
- Ley de Ohm en CC.
- Resonancia de un RLC serie ideal en CA.
- Secuencia de predicción, comprobación de medidas y reflexión.
- Registro de reflexiones para revisión docente, sin calificación automática.
- Conservación y restauración del montaje libre anterior al iniciar/salir de una práctica.

### 3.3 Integración Arduino experimental

La PoC contiene un adaptador Web Serial y firmware de ejemplo para lectura analógica de un potenciómetro:
- Protocolo JSON v1, una trama por línea.
- Velocidad serie 115200 baudios.
- Lectura experimental de ADC en canal 0.
- Validación de versión, tipo, placa, canal, rango, longitud y coherencia de lectura.
- Desconexión explícita y diagnóstico de tramas inválidas.

Esta integración no equivale a un runtime Arduino general, compilador ni cargador de firmware. La validación simulada del parser no demuestra comunicación física. Los ensayos con placa real, permisos, navegador, firmware y cableado deben registrarse separadamente.

### 3.4 Pruebas específicas de la PoC

El README de la PoC identifica pruebas para:
- Modelo eléctrico.
- Osciloscopio.
- Prácticas guiadas.
- Adaptador serie Arduino.
- Layout/topología.
- Contrato E1.1.
- Catálogo A1.1.

La CI global no debe considerarse equivalente a esas pruebas mientras no se compruebe que el workflow las ejecuta expresamente. Cada informe debe identificar qué tests se ejecutaron directamente y cuáles no.

## 4. Arquitectura común para laboratorios de distintas asignaturas

### 4.1 Separación en capas

La arquitectura recomendada distingue:

1. **Motores de dominio reutilizables:** E1 para modelo/conectividad/simulación eléctrica; A1 para perfiles de placas y ejecución de microcontroladores.
2. **Adaptadores de laboratorio:** conectan cada motor con la aplicación o laboratorio consumidor mediante contratos versionados.
3. **Experiencias didácticas:** prácticas, secuencias, instrucciones, rúbricas, preguntas y datos curriculares propios de cada asignatura.
4. **Presentación:** vistas, controles, paneles e instrumentación. La presentación no debe convertirse en fuente alternativa de verdad del modelo.
5. **Evidencias y evaluación:** resultados, observaciones y registros pedagógicos, separados de los algoritmos de simulación.

### 4.2 Reutilización entre asignaturas

Un laboratorio de otra asignatura debe poder consumir E1, A1 o ambos sin importar módulos internos de TIN1, F1 o F2.

Ejemplos de reutilización potencial (no compromisos de implementación):
- Electricidad y electrónica: E1.
- Robótica y sistemas programables: A1 y, cuando exista circuito, E1.
- Automatización: A1 para ejecución/control y E1 para el modelo eléctrico cuando proceda.
- Otras asignaturas: solo los motores realmente pertinentes, mediante adaptadores específicos.

No se debe forzar el uso de E1/A1 en laboratorios que no los necesiten. Tampoco se debe duplicar un motor por asignatura si el dominio es compartido.

### 4.3 Contratos y límites de dependencia

- E1 y A1 mantienen ciclos de desarrollo independientes.
- A1 no implementa un simulador eléctrico paralelo a E1.
- E1 no ejecuta sketches ni controla el runtime.
- La futura interacción A1↔E1 se realizará mediante contratos explícitos y pruebas de contrato.
- Las asignaturas no importan internals de los motores ni unas de otras.
- Los catálogos didácticos y la configuración curricular pertenecen al laboratorio/adaptador, no al núcleo del motor.
- Una modificación exclusiva de un laboratorio no debe alterar otros laboratorios ni F1/F2.
- Cualquier cambio transversal debe declararse, justificar dependencias y añadir pruebas de contrato.

## 5. Investigación de proyectos externos y licencias

La revisión de repositorios externos es exploratoria. No se ha aprobado incorporar ninguno como dependencia ni copiar código. Los metadatos de licencia y los ficheros de licencia se han contrastado en GitHub en la fecha de corte; deben volver a revisarse antes de cualquier reutilización.

| Proyecto | Observación de investigación | Licencia observada | Decisión |
|---|---|---|---|
| [jfigge/chiphippo](https://github.com/jfigge/chiphippo) | Referencia para estudiar simulación/entorno electrónico | GPL-3.0 declarada por GitHub | No copiar ni integrar en el proyecto sin una decisión expresa de compatibilidad GPL |
| [rORrEtboLt/designElectronics](https://github.com/rORrEtboLt/designElectronics) | Candidato para estudiar modelado/interprete y enfoque de simulación | MIT; fichero LICENSE consultado. Las fuentes tipográficas de `assets/fonts` tienen licencia OFL 1.1 separada | Puede estudiarse; cualquier reutilización debe conservar avisos y respetar licencias de recursos |
| [concord-consortium/breadboard](https://github.com/concord-consortium/breadboard) | Referencia histórica para algoritmos/modelo de protoboard | Repositorio archivado; no se encontró fichero LICENSE en la ruta estándar ni licencia SPDX declarada | Solo consulta técnica; no copiar ni incorporar código sin aclaración escrita de derechos |
| [ryyansafar/openbreadboard](https://github.com/ryyansafar/openbreadboard) | Referencia para estudiar interacción/modelo de protoboard | No se encontró licencia declarada ni fichero LICENSE estándar | No copiar ni integrar hasta verificar licencia |
| [zupolgec/circuit-simulator](https://github.com/zupolgec/circuit-simulator) | Referencia para estudiar simulación de circuitos | No se encontró licencia declarada ni fichero LICENSE estándar | No copiar ni integrar hasta verificar licencia |

Una licencia MIT permite reutilización bajo sus condiciones, pero no elimina la obligación de conservar avisos ni revisar licencias de dependencias y assets. La ausencia de una licencia explícita no equivale a permiso de reutilización. No se incorporará código GPL ni código de licencia desconocida por inferencia.

## 6. Hoja de ruta propuesta

Las siguientes fases son propuestas de trabajo, no tareas iniciadas ni autorizaciones de implementación.

### E1 — Motor electrónico

| Fase | Objetivo | Estado |
|---|---|---|
| E1.1 | Contrato, entidades básicas y serialización | Implementada y fusionada |
| E1.2 | Semántica de Net/Wire, conexión de terminales y validación de conectividad | Propuesta; pendiente |
| E1.3 | Modelo de protoboard: contactos, grupos, buses y conexiones internas | Propuesta; pendiente |
| E1.4 | Vista de esquema y convenciones de representación | Propuesta; pendiente |
| E1.5 | Consolidación de modelos y modos de simulación soportados | Propuesta; pendiente |
| E1.6 | Adaptadores de aplicación e integración mediante contratos | Propuesta; pendiente |

### A1 — Motor de microcontroladores

| Fase | Objetivo | Estado |
|---|---|---|
| A1.1 | Catálogo de placas, pines y capacidades | Implementada y fusionada |
| A1.2 | Runtime virtual, ciclo de ejecución y subconjunto documentado de API | Propuesta; pendiente |
| A1.3 | Modelos de periféricos | Propuesta; pendiente |
| A1.4 | Transporte, protocolo y monitor serie como adaptadores | Propuesta; pendiente |
| A1.5 | Compilación/carga de firmware mediante capacidades explícitas | Propuesta; pendiente |
| A1.6 | Integración E1 mediante contratos y pruebas de intercambio | Propuesta; pendiente |
| A1.7 | Incorporación gradual de nuevas arquitecturas, previa documentación | Propuesta; pendiente |

E1.2 y A1.2 deben desarrollarse en ramas independientes. No deben introducir integración entre motores en la misma entrega. La integración E1/A1 corresponde a una fase posterior, con contrato y pruebas específicos.

## 7. Criterios para abrir un nuevo laboratorio

Antes de implementar un laboratorio nuevo:

1. Definir asignatura, nivel, objetivos didácticos, alcance y exclusiones.
2. Identificar si necesita E1, A1, ambos o ninguno.
3. Identificar qué parte es reutilizable y qué parte es específica de la asignatura.
4. Definir el adaptador y los contratos públicos que utilizará.
5. Evitar importaciones directas de módulos internos de otros laboratorios.
6. Definir archivos, dependencias, pruebas específicas y criterios de aceptación.
7. Acordar cómo se almacenan las prácticas, parámetros, resultados y evidencias.
8. Mantener el laboratorio en su scope/rama y demostrar que no altera los demás.

La incorporación de una nueva asignatura no debe implicar modificar E1/A1 salvo que se identifique una capacidad genérica que falte y se justifique su incorporación al motor común.

## 8. Política de validación

Aplicar la política transversal de EducApp:
- Pruebas específicas del incremento.
- Regresión del laboratorio o módulo afectado.
- Pruebas de integración/contrato cuando cambien interfaces compartidas.
- Regresión global en los hitos definidos por la política del repositorio.

Toda ejecución debe registrar rama, commit, scope, archivos afectados, pruebas ejecutadas, pruebas omitidas y motivo, resultado y duración cuando esté disponible. Una prueba omitida no es PASS. No se afirmará que la CI global cubre pruebas específicas si el workflow no las ejecuta.

Las pruebas con hardware real se registrarán por separado de las pruebas simuladas. Los resultados de simulación no se presentarán como mediciones físicas.

## 9. Estado, riesgos y decisiones pendientes

### Confirmado
- E1.1 y A1.1 están fusionadas en `main`.
- La PoC electrónica tiene capacidades experimentales adicionales descritas en su README.
- E1 y A1 están concebidos como motores generales, independientes de F1/F2 y de la asignatura consumidora.
- La reutilización entre asignaturas se hará mediante adaptadores y contratos.

### No acreditado todavía
- Conectividad general Net/Wire implementada bajo E1.2.
- Runtime virtual Arduino bajo A1.2.
- Integración funcional E1↔A1.
- Validación física de la comunicación Arduino descrita en la PoC.
- Compilación/carga de firmware desde EducApp.
- Cobertura universal de placas, periféricos o modelos de componentes.
- Despliegue productivo de una nueva versión por las fusiones E1.1/A1.1.

### Riesgos que deben mantenerse visibles
- Diferencias entre prototipos existentes y contratos generales todavía no migrados.
- Acoplamiento accidental entre asignaturas o laboratorios.
- Resultados de simulación confundidos con medidas físicas.
- Datos eléctricos incompletos o extrapolados entre variantes de placas.
- Dependencias externas con licencias incompatibles o no verificadas.
- CI global que no ejecute los tests específicos de la PoC.

## 10. Registro de cambios y gobierno

Este documento es un inventario técnico y una hoja de ruta. No modifica por sí mismo el comportamiento de la aplicación.

Cualquier implementación posterior requiere:
- Scope independiente.
- Rama propia.
- Archivos y dependencias identificados.
- Criterios de aceptación y pruebas antes de implementar.
- Evidencia de validación sobre el HEAD exacto.
- PR revisada.
- Autorización expresa antes de fusionar o desplegar.

La aprobación de este documento no implica autorización para comenzar E1.2, A1.2, integrar los motores ni publicar una versión productiva.
