# Laboratorio de Sistemas Automáticos y bloque F de Tecnología e Ingeniería I

Este documento separa tres niveles que no deben confundirse.

| Nivel | Qué contiene | Estado |
|---|---|---|
| Currículo oficial (Decreto 83/2022, anexo II, bloque F «Sistemas automáticos») | Cinco saberes: **F.01** sistemas de control, conceptos y elementos, modelización de sistemas sencillos; **F.02** automatización programada de procesos: diseño, programación, construcción y simulación o montaje; **F.03** sistemas de supervisión (SCADA), telemetría y monitorización; **F.04** aplicación de las tecnologías emergentes a los sistemas de control; **F.05** robótica, modelización de movimientos y acciones mecánicas. | Texto oficial |
| Catálogo EducApp (`src/curriculo/clm-d83-2022/ti1.json`) | Bloque `clm-d83-2022.ti1.1.sb.F` con F.01–F.05; criterios 5.1 y 5.2 de la competencia específica 5 | Publicado (v0.2.0) |
| Laboratorio de Sistemas Automáticos (`src/tei1/automaticos/`) | Trabaja F.01–F.05 y los criterios 5.1 y 5.2 (ver abajo) | Propuesta de trabajo |

## Desglose didáctico del laboratorio

| Saber o criterio | Unidades y simulaciones del laboratorio |
|---|---|
| F.01 · Sistemas de control, elementos y modelización | Elementos, lazo abierto y cerrado, modelo de primer orden (teoría); local calentado por un radiador con lazo abierto, todo o nada con histéresis, P y PI, y una perturbación (simulación 1) |
| F.02 · Automatización programada · criterio 5.1 | Sensores, actuadores, lógica combinacional y secuencial, GRAFCET y programa (teoría); tres funciones lógicas con su tabla de verdad y un depósito con dos sondas, su ciclo y su pseudocódigo (simulación 2) |
| F.03 · SCADA, telemetría y monitorización | Pirámide de la automatización, funciones de un SCADA, alarmas y OEE (teoría); 24 horas de una cámara frigorífica con alarmas y banda muerta, y OEE de una línea (simulación 3) |
| F.04 · Tecnologías emergentes · criterio 5.1 | IoT, big data, IA, nube y gemelo digital (teoría); mantenimiento predictivo con recta de mínimos cuadrados y un clasificador de averías que se entrena con los datos (simulación 4) |
| F.05 · Robótica · criterio 5.2 | Morfología, cinemática, motores paso a paso, robots móviles y algoritmos sencillos (teoría); brazo 2R con cinemática directa e inversa, motor paso a paso con reductora y robot de tracción diferencial (simulación 5) |

La división en unidades es del laboratorio, no del currículo. La programación textual (criterio 5.3) y la telemetría por protocolos y el volumen de datos IoT ya están en el laboratorio de Programación (bloque E); aquí no se repiten.

## Decisiones de diseño (formulario del 13-12-2026)

- Laboratorio **propio de TI I**, con su motor puro `auto.js`. No depende del laboratorio de Sistemas Automáticos de TI II, que trabaja la función de transferencia, el álgebra de bloques y la estabilidad.
- Sin simulacro PAU. Nivel de los laboratorios de TI I: teoría (13 apartados), cinco simulaciones, calculadora (6 cálculos), banco (10 problemas), 77 preguntas y 18 retos.

## Límites conocidos

- El local es un sistema de primer orden integrado por Euler con Δt = 0,1 min; el radiador es de 2 kW. La perturbación es una bajada de la temperatura exterior desde la mitad del ensayo. El PI usa integración condicional como antisaturación.
- La jornada de la cámara frigorífica, las medidas de vibración y el conjunto de motores son **datos generados** con un generador pseudoaleatorio con semilla (reproducibles), no medidas reales.
- El límite de vibración (7,1 mm/s por defecto), la valoración de la OEE (85 % como referencia) y el resto de parámetros son **orientativos**.
- El clasificador es una regla de umbrales, entrenada y evaluada con los mismos datos: el laboratorio lo advierte (sobreajuste) y recomienda comprobarlo con datos nuevos.
- La cinemática del brazo es plana y sin límites de las articulaciones salvo los rangos de los controles; el robot diferencial no tiene deslizamiento.
