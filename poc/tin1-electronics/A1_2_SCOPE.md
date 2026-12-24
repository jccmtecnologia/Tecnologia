# A1.2 — Arduino virtual

- **Especificación de referencia:** `docs/engineering/A1_MICROCONTROLLER_ENGINE.md` v0.1.0, §6 y §12.
- **Incremento:** MOT-5. Servo, en MOT-6.
- **Código:** `motor/a1/`. Sin página, red, almacenamiento ni reloj real (`tests/test_motor_aislado.js`). No conoce el motor E1.

## 1. Uso desde otro laboratorio

Con el paquete (`GUIA.md`, §3):

```js
const { A1Boards, A1Program, A1Runtime } = EducAppMotor;
const { ok, program, diagnostics } = A1Program.check(texto);
const r = A1Runtime.create({ program, board: A1Boards.getBoardProfile("arduino.uno.rev3").profile });
r.setInput("A0", 2.5);                  // voltios; null, al aire
r.advance({ micros: 500000 });          // medio segundo de placa
r.snapshot().pins;                      // estado de cada pin
r.takeOutput();                         // lo enviado por el puerto serie
```

Quien lo usa decide cuánto avanza el reloj. `advance` termina siempre: al cumplir el tiempo, al agotar `maxSteps` o, con `stopOnPinChange`, cuando cambia una salida. Un `while (true)` no bloquea la página.

## 2. `A1Program.check(texto)`

Devuelve `{ok, diagnostics, program}`. Cada diagnóstico es `{code, message, severity, line, column}`. Con algún `error`, `program` es `null`. Un error de sintaxis se da de uno en uno; los demás, hasta diez a la vez.

| Se admite | Detalle |
|---|---|
| Tipos | `bool`, `char`, `byte`, `int`, `unsigned int`, `long`, `unsigned long`, `float` (`double` es igual), `String`, `const char*` y sus equivalentes (`uint8_t`…) |
| Declaraciones | `const`, `static`, tablas de una dimensión, `#define` con una constante, funciones propias en cualquier orden |
| Instrucciones | `if`, `switch`, `for`, `while`, `do`, `break`, `continue`, `return` |
| Expresiones | Todos los operadores de C++ salvo los de punteros; conversiones; `sizeof` |
| Pines | `pinMode`, `digitalWrite`, `digitalRead`, `analogRead`, `analogWrite`, `tone`, `noTone` |
| Tiempo | `delay`, `delayMicroseconds`, `millis`, `micros` |
| Cálculo | `map`, `constrain`, `min`, `max`, `abs`, `sq`, `round`, `random`, `randomSeed`, `sqrt`, `pow`, trigonometría, operaciones con bits |
| `Serial` | `begin`, `end`, `print`, `println`, `write`, `available`, `read`, `peek`, `flush`, `parseInt`, `readString`, `readStringUntil`, `setTimeout` |
| `Servo` | Con `#include <Servo.h>` y declarado fuera de las funciones: `attach(pin)`, `write`, `writeMicroseconds`, `read`, `readMicroseconds`, `attached`, `detach` |
| `String` | `length`, `charAt`, `toInt`, `toFloat`, `indexOf`, `substring`, `startsWith`, `endsWith`, `equals`, `trim`, `toUpperCase`, `toLowerCase`, `+`, `+=` y comparaciones |

**No se admite**, y se rechaza con su línea: bibliotecas distintas de Servo, interrupciones, `pulseIn`, punteros, referencias, `struct`, `class`, `enum`, plantillas, tablas de dos dimensiones, parámetros por defecto y otras órdenes con `#`.

## 3. Ejecución

| Operación | Qué hace |
|---|---|
| `advance({micros, maxSteps, stopOnPinChange})` | Avanza. Devuelve `{status, micros, pinChange, behind, steps}`; `steps` son los pasos de esa llamada |
| `step()` | Hasta la línea siguiente. Las esperas se saltan |
| `reset()` | Como el botón de la placa. Las entradas se conservan |
| `setInput(pin, voltios)`, `send(texto)`, `takeOutput()` | Entradas y puerto serie. El texto enviado va en bytes UTF-8 |
| `pinStates()` | Solo los pines, más rápido. `duty` es la parte del tiempo en HIGH; `pulse`, la duración del pulso de un servo en µs |
| `micros()` | Tiempo de la placa, en µs |
| `status`, `line`, `fault` | Estado (`ready`, `running`, `error`), línea actual y, si se ha parado, el motivo: `{code, message, line}` |
| `snapshot()` | Todo lo anterior, los pines, las variables, los avisos y `sending` (si el puerto serie está enviando) |

Fieles a la placa: tamaño y desbordamiento de los números, redondeo de los decimales, serie de `random`, niveles de entrada (LOW por debajo de 1,5 V, HIGH por encima de 3 V), ADC de 10 bits, pines con PWM, espera cuando se llenan los 64 caracteres del puerto serie y pérdida de los que no caben.

**Distinto de la placa, a propósito:**

- Una división entera entre cero, una posición fuera de una tabla o la memoria llena paran el programa y lo explican. La placa seguiría con resultados absurdos.
- Un pin al aire da siempre LOW, con un aviso. En la placa, el valor es impredecible.
- Las variables locales sin valor inicial empiezan en 0.

**Límites:** los ciclos de cada instrucción son aproximados. La memoria se estima. Un carácter nulo dentro de un `String` no lo corta. No se simulan temporizadores, registros ni consumo.

## 4. Validación

- **Comparación con la placa emulada, en local:** 1.000 programas al azar (51.908 líneas de salida) compilados con avr-gcc 7.3 y el núcleo Arduino AVR 1.8.6 y ejecutados en simavr 1.6: ninguna diferencia. Las herramientas no forman parte del repositorio; 14 de esos programas y sus resultados quedan en `tests/datos/programas_avr.json` y corren en la CI.
- **Servo, frente a la biblioteca original emulada, en local:** 316 casos de `write`, `writeMicroseconds`, `read` y `readMicroseconds`, todos iguales tras corregir la posición inicial (1502 µs). El pulso medido en el pin es hasta 24 µs más corto que el pedido, por el tiempo que gasta la propia biblioteca; el motor da el valor pedido.
- `tests/test_arduino_virtual.js`: pines, tiempo, puerto serie, programas sin fin, errores con su línea y 3.000 programas estropeados al azar.
- `tests/test_arduino_ui.py`: la página, con teclado y en un móvil de 360 px.
- **OMITIDA:** la misma comparación con una placa física.
