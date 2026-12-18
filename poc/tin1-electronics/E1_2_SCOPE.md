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
| `supply` | `voltage` (V) | aún no |

**Añadir tipos no cambia `schemaVersion`.** Un tipo desconocido se rechaza al leer.

Modelos (MOT-4a):

- **LED y diodo:** caída fija más 1 mΩ; cortados, no conducen nada.
- **LDR:** R = 10 kΩ · (E / 10 lx)^−0,7. **NTC:** R = 10 kΩ · e^(3950 · (1/T − 1/298,15)), con T en kelvin. `E1Solver.resistanceOf(componente)` da el valor.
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

| `status` | Códigos |
|---|---|
| `solved` | Puede llevar `PARALLEL_RESONANCE` (impedancia infinita), `ISOLATED_COMPONENTS`, `LED_OVERCURRENT`, `LED_BURNT`, `DIODE_REVERSED`, `DIODE_BELOW_DROP`, `VOLTMETER_FLOATING` o `AMMETER_BYPASSED` |
| `open` | `OPEN_CIRCUIT`. `ok` es `true`: hay tensiones, aunque no corriente |
| `invalid` | Los del contrato |
| `no-source` | `NO_SOURCE`, `MULTIPLE_SOURCES` |
| `empty`, `short` | `NOT_CONNECTED`; `SOURCE_SHORTED` o `NO_CURRENT_LIMIT` (un LED sin resistencia) |
| `unsupported` | `NO_MODEL`, con la pieza en `componentIds`, o `NOT_CONVERGED` |
| `resonance` | `UNDAMPED_RESONANCE` |

## 3. Ejemplo desde otro laboratorio

Carga, en este orden, `catalogo.js`, `circuito.js` y `calculo.js`:

```js
let c = E1Circuit.createCircuit({ id: "demo", name: "Ley de Ohm" }).circuit;
c = E1Circuit.addComponent(c, E1Catalog.build("source", "F", "Fuente", { voltage: 9, waveform: "dc", frequency: 50 })).circuit;
c = E1Circuit.addComponent(c, E1Catalog.build("resistor", "R1", "R1", { resistance: 450 })).circuit;
c = E1Circuit.connectTerminals(c, "F:0", "R1:0").circuit;
c = E1Circuit.connectTerminals(c, "R1:1", "F:1").circuit;
E1Solver.solve(c).source.current.value;   // 0.02 A
```

El contrato no se considera estable hasta la v1.0 (MOT-7). Quien lo copie debe anotar `E1Solver.VERSION`.

## 4. Validación

- Cálculo: 5.000 redes al azar frente a otro método (análisis nodal modificado), balance de potencias, valores a mano y los de los diez montajes antes del cambio.
- Componentes de robótica: 1.500 circuitos al azar frente a un modelo independiente en Python (`tests/test_componentes.py`), que prueba todas las combinaciones de diodos, y las curvas publicadas en PROR.
- Contrato: validación, operaciones puras, ida y vuelta, lectura de la versión 1.0.0 y rechazo de versiones futuras.
- Página: guardar, abrir y rechazar archivos que no encajan, en navegador.
