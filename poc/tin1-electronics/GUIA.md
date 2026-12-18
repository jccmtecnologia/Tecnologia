# EducAppMotor 1.0 · guía de uso

Motor de circuitos (E1), Arduino virtual (A1) y la unión de los dos. Sirve para cualquier laboratorio: no conoce ninguna asignatura, no toca la página y no usa red ni almacenamiento.

## 1. Llevarlo a un laboratorio

1. Copia `paquete/educapp-motor.js` a la carpeta del laboratorio. Es un solo archivo, de unos 140 KB y sin dependencias.
2. Cárgalo antes de tu código. En un laboratorio de EducAPP, añádelo a `scripts` en `lab.json`, delante de los archivos que lo usan.
3. Solo aparece un nombre nuevo: `EducAppMotor`. Anota la versión que has copiado (`EducAppMotor.VERSION`).

**No edites la copia.** Para corregir algo, cambia `motor/`, genera otro paquete y vuelve a copiarlo. Cada laboratorio decide cuándo actualiza.

Ejemplo completo: [`ejemplo/`](ejemplo/), un ventilador automático que solo usa el paquete. Para verlo, abre `ejemplo/index.html` en el navegador.

## 2. Calcular un circuito

Una pieza se describe con su tipo, su nombre y sus propiedades. Sus terminales son el nombre y la posición: `R1:0`, `R1:1`.

```js
const { E1Circuit, E1Solver } = EducAppMotor;
const { circuit } = E1Circuit.composeCircuit({
  name: "LED con su resistencia",
  parts: [
    ["source", "F", { voltage: 5, waveform: "dc", frequency: 50 }],
    ["resistor", "R1", { resistance: 220 }],
    ["led", "D1", { forwardVoltage: 1.8 }]
  ],
  wires: [["F:0", "R1:0"], ["R1:1", "D1:0"], ["D1:1", "F:1"]]
});
const lectura = E1Solver.solve(circuit);
lectura.status;                                // → "solved"
lectura.components.D1.current.value * 1000;    // → 14.5454
lectura.components.R1.voltage.value;           // → 3.2
```

Comprueba siempre `ok` antes de leer. Si es `false` no hay números, y el primer diagnóstico lo explica en español:

```js
const sinResistencia = E1Circuit.composeCircuit({
  parts: [["source", "F", { voltage: 5, waveform: "dc", frequency: 50 }], ["led", "D1", { forwardVoltage: 1.8 }]],
  wires: [["F:0", "D1:0"], ["D1:1", "F:1"]]
}).circuit;
const fallo = E1Solver.solve(sinResistencia);
fallo.ok;                         // → false
fallo.diagnostics[0].code;        // → "NO_CURRENT_LIMIT"
fallo.components;                 // → null
```

Para cambiar una pieza, crea otro circuito o modifica una copia. El motor no guarda nada entre llamadas. Tipos, modelos y límites: [E1_2_SCOPE.md](E1_2_SCOPE.md).

## 3. Ejecutar un programa de Arduino

```js
const { A1Program, A1Runtime, A1Boards } = EducAppMotor;
const board = A1Boards.getBoardProfile("arduino.uno.rev3").profile;
const { ok, program, diagnostics } = A1Program.check(`
  void setup() { Serial.begin(9600); pinMode(13, OUTPUT); }
  void loop()  { digitalWrite(13, HIGH); Serial.println(analogRead(A0)); delay(1000); }
`);
ok;                                                        // → true
const placa = A1Runtime.create({ program, board });
placa.setInput("A0", 2.5);
placa.advance({ micros: 500000 }).status;                  // → "running"
placa.pinStates().find(p => p.name === "D13").level;       // → 1
placa.takeOutput();                                        // → "512\r\n"
```

Los errores del programa llegan con su línea:

```js
const mal = A1Program.check("void setup() {\n  digitalwrite(13, HIGH);\n}\nvoid loop() {}");
mal.ok;                        // → false
mal.diagnostics[0].line;       // → 2
mal.diagnostics[0].message;    // → "No existe la función «digitalwrite()». ¿Querías decir «digitalWrite»? Las mayúsculas importan."
```

**En una página**, avanza un poco en cada fotograma. Un programa sin fin no la bloquea:

```
let antes = null;
function fotograma(ahora) {
  const micros = antes === null ? 0 : Math.max(0, Math.min(100, ahora - antes)) * 1000;
  antes = ahora;                        // el primer fotograma solo pone el reloj en hora
  placa.advance({ micros });
  dibuja(placa.snapshot());
  requestAnimationFrame(fotograma);
}
requestAnimationFrame(fotograma);
```

Lo que se admite del lenguaje: [A1_2_SCOPE.md](A1_2_SCOPE.md).

## 4. Unir la placa y el circuito

Cada pin es una pieza `pin` que dice a qué pin de la placa corresponde. La fuente principal es la salida de 5 V.

```js
const { BoardLink } = EducAppMotor;
const montaje = E1Circuit.composeCircuit({
  parts: [
    ["source", "F", { voltage: 5, waveform: "dc", frequency: 50 }],
    ["pin", "P13", { state: "input" }, { pin: "D13" }],
    ["resistor", "R1", { resistance: 220 }],
    ["led", "D1", { forwardVoltage: 1.8 }]
  ],
  wires: [["P13:0", "R1:0"], ["R1:1", "D1:0"], ["D1:1", "F:1"]]
}).circuit;
const union = BoardLink.create({ circuit: montaje, board });
placa.reset();
const ahora = union.advance(placa, { micros: 100000 });
ahora.result.components.D1.current.value * 1000;           // → 14.5454
union.solve(null).result.components.D1.current.value;      // → 0
```

- `union.advance` sustituye a `placa.advance`: ejecuta el programa y recalcula el circuito en cada cambio de una salida.
- Las entradas que no estén en el circuito se ponen con `placa.setInput`.
- Si cambia el circuito (alguien mueve un potenciómetro), crea otra unión. El programa sigue donde estaba.

Modelo del PWM, límites de la placa y servos: [PUENTE_SCOPE.md](PUENTE_SCOPE.md).

## 5. Qué es estable

Desde la 1.0 se numera así:

| Cambio | Ejemplo | Versión |
|---|---|---|
| Corrección, sin cambiar lo público | Un valor mal calculado, un mensaje mejor escrito | 1.0.**1** |
| Algo nuevo, compatible | Un tipo de pieza, una función de Arduino, un aviso | 1.**1**.0 |
| Algo deja de funcionar igual | Quitar o renombrar una función, un código o una propiedad | **2**.0.0 |

**Es público, y no cambia dentro de la 1.x:**

- los nombres `E1Catalog`, `E1Circuit`, `E1Solver`, `A1Boards`, `A1Program`, `A1Runtime` y `BoardLink`, sus funciones y la forma de sus resultados;
- los tipos de pieza, sus propiedades y el orden de sus terminales;
- los valores de `status` y los códigos de los diagnósticos;
- el formato de los circuitos guardados (`schemaVersion` 1.1.0): uno guardado hoy se abrirá en toda la 1.x.

**No es público:** los textos de los mensajes, `A1Program.internal`, el contenido de `program` y los campos de la placa que no aparecen en esta guía ni en los documentos enlazados. Usa el código de un diagnóstico, no su texto.

`tests/datos/contrato_v1.json` guarda esa lista, y `tests/test_paquete.js` falla si algo desaparece o cambia. Los cambios se anotan en [CAMBIOS.md](CAMBIOS.md).

## 6. Límites que hay que contar al alumnado

- Los componentes son ideales o típicos, no de un modelo concreto. Los márgenes de corriente son orientativos.
- Sin transitorios: ni carga de condensadores, ni arranque de motores, ni pico de tensión al cortarlos.
- Los tiempos de cada instrucción de Arduino son aproximados; los de `delay`, `millis`, la conversión analógica y el puerto serie siguen a la placa.
- **No se ha comparado con una placa física.** El programa se ha contrastado con un ATmega328P emulado.

## 7. Cambiar el motor

```
node herramientas/empaquetar.js             # después de tocar motor/
python3 ../../build.py
python3 ../../tools/test_electronics_model.py
```

Si el cambio añade algo público, `node tests/test_paquete.js --actualizar` lo incorpora a la lista; nunca quita nada. Después se sube la versión en los cuatro `VERSION` de `motor/` y se anota en `CAMBIOS.md`.

## 8. Licencia

La del repositorio: CC BY-NC-SA 4.0. Se puede copiar y adaptar citando la autoría, sin fines comerciales y con la misma licencia.
