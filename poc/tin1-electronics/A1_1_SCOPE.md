# A1.1 — Alcance del catálogo de placas y capacidades

- **Especificación de referencia:** `docs/engineering/A1_MICROCONTROLLER_ENGINE.md` v0.1.0.
- **Incremento:** A1.1 — catálogo de placas, perfiles y capacidades.
- **Estado:** implementado y fusionado (#133). Su prueba corre en la CI desde MOT-1 (grupo `MOTOR`). Desde MOT-5 es `motor/a1/placas.js` (`A1Boards`) y lo usa la placa virtual.
- **Rama:** `docs/a1-1-board-catalog`.

## 1. Objetivo

Establecer un catálogo tipado y extensible de placas de microcontrolador, pines y capacidades declaradas. El catálogo describe qué ofrece cada perfil; no implica que exista runtime, compilador, carga de firmware ni conexión física implementados.

## 2. Alcance incluido

1. Definir un contrato de perfil de placa con identificador estable, fabricante, modelo, arquitectura, CPU, reloj, memoria, pines, capacidades y perfiles de firmware.
2. Definir pines con identificador, nombre, número, capacidades, límites eléctricos conocidos y restricciones.
3. Definir capacidades explícitas y normalizadas: GPIO digital, ADC, PWM, UART, I2C, SPI, interrupciones y funciones especiales cuando estén documentadas.
4. Incorporar inicialmente perfiles de referencia para Arduino Uno (ATmega328P) y, si las fuentes primarias permiten completar los datos con certeza, ESP32 y Raspberry Pi Pico como perfiles posteriores o declarados incompletos.
5. Validar identificadores, unicidad de pines, capacidades coherentes, rangos eléctricos y datos obligatorios.
6. Exponer operaciones de consulta inmutables: `listBoardProfiles`, `getBoardProfile`, `validateBoardProfile` y `getPinCapabilities`.
7. Documentar la procedencia de los datos y distinguir valores confirmados, desconocidos y dependientes de variante.

## 3. Exclusiones

- No implementar runtime virtual, intérprete Arduino ni ejecución de sketches (A1.2).
- No implementar periféricos simulados (A1.3).
- No implementar Web Serial ni adaptadores físicos (A1.4).
- No compilar ni cargar firmware (A1.5).
- No integrar E1 ni el modelo eléctrico (A1.6).
- No afirmar compatibilidad universal de familias de placas.
- No añadir dependencias, modificar workflows, build, UI, F1 o F2.
- No incorporar código de terceros.

## 4. Archivos previstos

- `poc/tin1-electronics/microcontroller-catalog.js`.
- `poc/tin1-electronics/tests/test_microcontroller_catalog.js`.
- `poc/tin1-electronics/A1_1_SCOPE.md`.

El diff deberá limitarse a `poc/tin1-electronics/**`. E1.1 y A1.1 no se importarán entre sí.

## 5. Criterios de aceptación

1. Perfiles de placa con esquema estable y documentado.
2. Capacidades declaradas por pin, sin inferencias implícitas.
3. Diferenciación entre datos confirmados y desconocidos.
4. Consultas sin mutación del catálogo.
5. Validaciones y diagnósticos estructurados.
6. Pruebas específicas para perfiles, pines, duplicados, límites y capacidades incompatibles.
7. No se confunde la descripción de capacidades con la implementación de un runtime o transporte físico.
8. No se declara PASS sin ejecutar pruebas específicas.

## 6. Fuentes y precisión técnica

Los valores de tensión, corriente, ADC, PWM y asignaciones de pines deberán proceder de documentación oficial de cada placa o fabricante. No se copiarán tablas de terceros sin verificar su licencia y exactitud. Los datos no confirmados se representarán como desconocidos; no se rellenarán por analogía entre variantes.

## 7. Fuentes primarias iniciales

- Arduino, **UNO Rev3 — Tech Specs, Input and Output**: https://store.arduino.cc/products/arduino-uno-rev3. Fuente de las especificaciones del ATmega328P, reloj, memoria, tensión lógica, rangos de alimentación, cantidad de E/S, ADC, PWM, funciones UART/SPI/TWI y corriente recomendada por E/S.
- Los perfiles posteriores solo se incorporarán cuando se identifique documentación oficial específica de la placa y variante.
- El límite absoluto de 40 mA por E/S se documenta como límite que no debe excederse, nunca como corriente de diseño; el valor recomendado es 20 mA.
- Los valores de alimentación de la placa no deben confundirse con límites de tensión de señal de cada pin.

## 8. Validación y CI

La prueba específica `test_microcontroller_catalog.js` deberá ejecutarse de forma directa y quedar identificada en el informe. La implementación inicial incorpora únicamente Arduino Uno Rev3; ESP32 y RP2040 quedan fuera hasta verificar perfiles específicos. La CI global no acreditará A1.1 salvo que se demuestre que ejecuta esta prueba. No se modificarán workflows globales para introducirla en esta fase; si no existe mecanismo automático, se informará de la limitación sin declarar un PASS ficticio.

## 9. Independencia y secuencia

A1.1 es independiente de E1.1. No importará `electronics-contract.js`, ni modificará sus entidades. Tras aprobar este alcance, se implementará el catálogo y sus pruebas en esta rama; las fases A1.2–A1.7 permanecerán separadas.
