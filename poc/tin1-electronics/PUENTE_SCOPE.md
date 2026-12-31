# Puente E1–A1: la placa virtual en el circuito

- **Especificaciones de referencia:** `docs/engineering/A1_MICROCONTROLLER_ENGINE.md` §10 y `E1_ELECTRONICS_ENGINE.md`.
- **Incremento:** MOT-6 (A1.3 y A1.6).
- **Código:** `motor/puente/puente.js` (`BoardLink`). Los dos motores siguen sin conocerse.

## Reparto

- **A1** ejecuta el programa y dice qué hace cada pin.
- **E1** calcula el circuito. Cada pin es un componente `pin` con `metadata.pin` (`"D9"`, `"A0"`).
- **El puente** pasa el estado de los pines a E1 y devuelve la tensión de cada uno.

## Uso desde otro laboratorio

Con el paquete (`GUIA.md`, §4):

```js
const { BoardLink } = EducAppMotor;
const union = BoardLink.create({ circuit, board });        // otra unión si cambia el circuito
const { result, servos, diagnostics, status, behind } = union.advance(placa, { micros: 16000 });
```

| Operación | Qué hace |
|---|---|
| `union.advance(placa, {micros, maxSteps})` | Avanza la placa y recalcula el circuito cada vez que cambia una salida. Devuelve lo de `solve`, el `status` de la placa y `behind` si no ha dado tiempo |
| `union.solve(estados)` | Calcula el circuito con unos pines dados (`placa.pinStates()`), sin avanzar. Con `null`, la placa está apagada |
| `union.pins` | Los pines de la placa que hay en el circuito |

`result` tiene el formato de `E1Solver.solve`. Con un cortocircuito, `result.ok` es `false` y todas las entradas quedan a 0 V.

## Modelo

- **PWM:** el ciclo se divide en los tramos en que ningún pin cambia, se calcula el circuito en cada uno y se hace la media. Se supone que todos los pines con PWM empiezan el ciclo a la vez. `analogRead` lee esa media.
- **Estados repetidos:** se guardan, así que un programa que cambia un pin sin parar no recalcula el circuito.
- **Servo:** 0° con pulsos de 544 µs y 180° con 2400 µs, como la biblioteca. Necesita de 4 a 6,5 V y su señal unida a un pin. La señal puede ser también un PWM (la Pico no tiene biblioteca de servos): de 40 a 330 Hz, con pulsos de 0,4 a 2,6 ms.

| Código | Cuándo |
|---|---|
| `PIN_OVERCURRENT`, `PIN_BURNT` | Más de 20 mA o de 40 mA por un pin, en cualquier tramo |
| `BOARD_OVERCURRENT` | Más de 200 mA entre todos los pines |
| `BOARD_SUPPLY` | Más de 500 mA de los 5 V, el límite por USB |
| `SERVO_POWER` | Un servo con señal y mal alimentado |
| `SERVO_SIGNAL` | Un servo recibe un PWM con una frecuencia o unos pulsos que no entiende |
| `PIN_OVERVOLTAGE` | A un pin le llega más tensión de la que admite. Solo en placas con `limits`, como la Raspberry Pi Pico |

Los límites por pin salen del perfil de la placa, y los totales también, si trae `limits`. Los de 200 mA y 500 mA son los habituales del ATmega328P y del fusible del USB; son orientativos.

**No se simula:** condensadores en continua, la inercia de un motor, el pico de tensión al cortarlo, el tiempo que tarda un servo en girar ni su consumo al moverse.

## Validación

`tests/test_puente.js`:

- 3.000 circuitos al azar con pines, frente al mismo circuito con cables a 5 V, cables a GND o resistencias.
- PWM con tres pines a la vez, frente a la media de 255 tramos calculados uno a uno.
- Las ocho prácticas completas, con su programa, frente a sus fórmulas.

`tests/test_arduino_ui.py` las repite en la página. **OMITIDA:** comparación con una placa real.
