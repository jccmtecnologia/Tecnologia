# Cambios de EducAppMotor

## 1.3.0 · 31 de diciembre de 2026

Compatible con las anteriores.

- **MicroPython:** `machine.PWM`, con `freq`, `duty_u16`, `duty_ns`, `init` y `deinit`, la frecuencia compartida por parejas de pines y los redondeos de la placa. `pinStates` da también `freq`.
- **Puente:** un servo entiende la señal de un PWM (de 40 a 330 Hz, con pulsos de 0,4 a 2,6 ms) y, si no le sirve, lo dice con `SERVO_SIGNAL`. Una segunda fuente con `metadata.rail = "usb"` avisa a partir de 500 mA.

## 1.2.0 · 30 de diciembre de 2026

Compatible con la 1.0.0 y la 1.1.0.

- **MicroPython** (`motor/mp/micropython.js`): `MicroPython.check` y `MicroPython.create` comprueban y ejecutan programas para la Raspberry Pi Pico. Se maneja como `A1Runtime`, así que el puente vale para los dos. Tiene un estado más, `"done"`: el programa ha llegado al final.
- **E1:** el pin admite un estado más, `pulldown`, al final de la lista. `BoardLink` lo usa con el modo `INPUT_PULLDOWN`.
- El paquete pasa de 143 a unos 200 KB.

## 1.1.0 · 30 de diciembre de 2026

Compatible con la 1.0.0: con Arduino Uno, las lecturas y los avisos son los mismos.

- **Placas:** perfil de Raspberry Pi Pico (`raspberrypi.pico`), a 3,3 V, con `limits`: tensión que admite un pin, corriente total, corriente de la salida de 3,3 V y resistencia de pull-up. Arduino Uno sigue siendo el primero de la lista.
- **Puente:** con una placa que tiene `limits`, los avisos usan sus valores y aparece `PIN_OVERVOLTAGE`, si a un pin le llega más tensión de la que admite.
- **A1** no ejecuta programas para la Pico: `A1Runtime.create` lo rechaza.

## 1.0.0 · 18 de diciembre de 2026

Primera versión estable. Reúne lo hecho de MOT-1 a MOT-7.

- **E1:** resistencias, contactos, LED, diodos, sensores, potenciómetros, transistores, motores, servos, pines de una placa, varias pilas e instrumentos en continua; resistencias, condensadores y bobinas en alterna.
- **A1:** programas de Arduino Uno con errores en español, puerto serie y biblioteca Servo.
- **Puente:** la placa y el circuito, juntos, con PWM y límites de la placa.
- **Paquete** de un solo archivo, guía y ejemplo.

Respecto a las versiones 0.x:

- Nuevas: `E1Circuit.composeCircuit` y `BoardLink…advance`.
- `A1Program.OP`, `WRAP`, `Fault` y `bytes` pasan a `A1Program.internal`. `A1Program.TYPES` desaparece; usa `typeName`.
- Un servo recién conectado recibe 1502 µs, como con la biblioteca original (antes, 1500).
