# E1.2 — Contrato de circuito con cables y cálculo común

- **Especificación de referencia:** `docs/engineering/E1_ELECTRONICS_ENGINE.md` v0.1.0, §4 a §7.
- **Incremento:** MOT-3. Sustituye al contrato E1.1 (esquema 1.0.0), que se sigue pudiendo leer.
- **Código:** `motor/e1/`. Sin página, red, almacenamiento ni asignaturas (`tests/test_motor_aislado.js`).

## 1. Circuito (esquema 1.1.0)

| Campo | Contenido |
|---|---|
| `id`, `name`, `metadata` | Identificación. `metadata` es un objeto JSON libre |
| `schemaVersion` | `"1.1.0"` |
| `components[]` | `id`, `type`, `reference`, `properties`, `terminals[]`, `modelId`, `metadata` |
| `wires[]` | `id`, `from`, `to`: dos terminales distintos |
| `nets`, `boards`, `views` | Reservados: deben estar vacíos |

**Decisiones:**

- **Los nodos no se guardan.** `buildNetlist` los calcula a partir de los cables. Guardar las dos cosas permitiría que se contradijeran.
- **El recorrido y el color de un cable son de la vista**, no del circuito.
- **La fuente es un componente más** (`source`), con tensión, tipo de corriente y frecuencia. El cálculo admite una.
- **Unidades del SI:** faradios y henrios, no µF ni mH. Cada página convierte a las unidades que enseña.
- Al quitar un componente se quitan sus cables.

### Tipos

| `type` | Propiedades | Se calcula en |
|---|---|---|
| `source` | `voltage` (V; eficaz en CA), `waveform` (`dc` o `ac`), `frequency` (Hz) | CC y CA |
| `resistor` | `resistance` (Ω) | CC y CA |
| `capacitor` | `capacitance` (F) | CA |
| `inductor` | `inductance` (H) | CA |
| `switch`, `button` | `closed` | CC y CA |
| `led`, `diode` | `forwardVoltage` (V) | CC |
| `ldr` | `illuminance` (lx) | CC y CA |
| `ntc` | `temperature` (°C, de −40 a 125) | CC y CA |
| `voltmeter`, `ammeter` | ninguna | CC y CA |
| `supply` | `voltage` (V) | CC |
| `potentiometer` | `resistance` (Ω), `position` (0 a 1; parte de la resistencia entre A y el cursor) | CC y CA |
| `transistor` (NPN) | `gain` | CC |
| `motor` | `ratedVoltage` (V), `ratedCurrent` (A) | CC |
| `servo` | ninguna | CC |
| `pin` (de una placa) | `state`: `input`, `pullup`, `high` o `low` | CC |

`potentiometer`, `transistor` y `servo` tienen un tercer terminal, de control (`role: "control"`): A, B y cursor; colector, emisor y base; +, − y señal. `pin` tiene uno solo.

**Añadir tipos no cambia `schemaVersion`.** Un tipo desconocido se rechaza al leer.

Modelos (MOT-4):

- **LED y diodo:** caída fija más 1 mΩ; cortados, no conducen nada.
- **LDR:** R = 10 kΩ · (E / 10 lx)^−0,7. **NTC:** R = 10 kΩ · e^(3950 · (1/T − 1/298,15)), con T en kelvin. `E1Solver.resistanceOf(componente)` da el valor.
- **Transistor:** cortado si V_BE < 0,7 V; si conduce, I_C = ganancia · I_B mientras V_CE > 0,2 V (a medias), y V_CE = 0,2 V en saturación. Con corriente de base, 1 mΩ en cada unión.
- **Motor:** R = tensión nominal / corriente nominal.
- **Servo:** 500 Ω entre + y − y 100 kΩ en la señal. El ángulo no es eléctrico: lo da quien genera la señal.
- **Pin:** `source` es la salida de 5 V de la placa. En `high`, unido a su positivo; en `low`, a su negativo; en `pullup`, 35 kΩ al positivo; en `input`, sin conexión. Su tensión se mide respecto al negativo, y su corriente es la que entrega al circuito.
- **`supply`:** pila ideal, sin resistencia interna. Puede haber varias; `source` sigue siendo una sola. Las pilas que no comparten ningún punto con `source` se calculan aparte.
- **Voltímetro:** no deja pasar corriente. **Amperímetro:** no tiene resistencia.

### Operaciones (`E1Circuit`)

`createCircuit`, `addComponent`, `removeComponent`, `connectTerminals`, `disconnectTerminals`, `buildNetlist`, `validateCircuit`, `serializeCircuit`, `deserializeCircuit` y `getCircuitRevision`. No modifican la entrada y devuelven `diagnostics` con `code`, `message` y `path`.

## 2. Resultado (`E1Solver.solve`)

Mismo formato en continua y en alterna:

```
{ ok, status, mode, frequency, revision,
  source:     { voltage, current, power, impedance },
  components: { R1: { voltage, current, power }, … },
  diagnostics: [ { code, message, severity, componentIds } ] }
```

- `voltage` y `current` son `{value, phaseDeg}`. En CA, `value` es el valor eficaz. En CC lleva signo, del primer terminal al segundo.
- `power` es `{active, reactive, apparent, factor}`. `impedance` es `{real, imaginary, magnitude, phaseDeg}`.
- Si `ok` es `false`, no hay ningún número: `source` y `components` valen `null`, y el primer diagnóstico explica por qué.
- Una magnitud vale `null` si el modelo no la puede determinar: un voltímetro con una punta al aire, o un amperímetro puenteado.
- Los diodos y los LED añaden `conducting`.
- El transistor añade `region` (`off`, `active` o `saturated`) y `control` (V_BE e I_B); su `voltage` es V_CE, y su `current`, I_C.
- El potenciómetro añade `control`: tensión entre el cursor y B, y corriente que entra por el cursor. Su `current` es la que entra por A.
- Una pila que entrega energía tiene corriente y potencia negativas, como cualquier pieza medida del primer terminal al segundo.

| `status` | Códigos |
|---|---|
| `solved` | Puede llevar `PARALLEL_RESONANCE` (impedancia infinita), `ISOLATED_COMPONENTS`, `LED_OVERCURRENT`, `LED_BURNT`, `DIODE_REVERSED`, `DIODE_BELOW_DROP`, `VOLTMETER_FLOATING`, `AMMETER_BYPASSED`, `TRANSISTOR_ACTIVE`, `TRANSISTOR_NO_LOAD`, `MOTOR_OVERVOLTAGE` o `NO_COMMON_GROUND` |
| `open` | `OPEN_CIRCUIT`. `ok` es `true`: hay tensiones, pero no corriente por `source`. Puede haberla en el circuito de otra pila |
| `invalid` | Los del contrato |
| `no-source` | `NO_SOURCE`, `MULTIPLE_SOURCES` |
| `empty`, `short` | `NOT_CONNECTED`; `SOURCE_SHORTED`, `PIN_SHORTED` (una salida sin resistencia a GND, a 5 V o a otra salida), `SOURCES_CONFLICT` (dos fuentes que cierran un anillo sin resistencia) o `NO_CURRENT_LIMIT` (un LED sin resistencia) |
| `unsupported` | `NO_MODEL`, con la pieza en `componentIds`, o `NOT_CONVERGED` |
| `resonance` | `UNDAMPED_RESONANCE` |

## 3. Ejemplo desde otro laboratorio

Con el paquete (`GUIA.md`, §2):

```js
const { E1Circuit, E1Solver } = EducAppMotor;
const { ok, circuit, diagnostics } = E1Circuit.composeCircuit({
  name: "Ley de Ohm",
  parts: [["source", "F", { voltage: 9, waveform: "dc", frequency: 50 }], ["resistor", "R1", { resistance: 450 }]],
  wires: [["F:0", "R1:0"], ["R1:1", "F:1"]]
});
E1Solver.solve(circuit).source.current.value;   // 0.02 A
```

Cada pieza es `[tipo, nombre, propiedades, metadata]`; las dos últimas son opcionales. Para cambiar un circuito pieza a pieza están `addComponent`, `removeComponent`, `connectTerminals` y `disconnectTerminals`, que devuelven uno nuevo.

El contrato es estable desde la 1.0: qué puede cambiar y qué no, en `GUIA.md`, §5.

## 4. Validación

- Cálculo: 5.000 redes al azar frente a otro método (análisis nodal modificado), balance de potencias, valores a mano y los de los diez montajes antes del cambio.
- Componentes de robótica: 1.500 circuitos al azar frente a un modelo independiente en Python (`tests/test_componentes.py`), que prueba todas las combinaciones de diodos, y las curvas publicadas en PROR. Otros 2.000 con transistores, potenciómetros, motores y una segunda pila, con todos los estados posibles de cada transistor, y las fórmulas del laboratorio C de PROR.
- Contrato: validación, operaciones puras, ida y vuelta, lectura de la versión 1.0.0 y rechazo de versiones futuras.
- Página: guardar, abrir y rechazar archivos que no encajan, en navegador.
