# Motor de electrónica y Arduino (E1 + A1) · banco electrónico virtual

Motor independiente de EducApp, reutilizable entre asignaturas, y su primer consumidor: un banco electrónico virtual para TIN1, TIN2 y Proyectos de Robótica de 4.º ESO. Se desarrolla en paralelo a los laboratorios y no forma parte de ellos.

- **Demo publicada:** `/poc/tin1-electronics/`. Esa dirección es estable: otros laboratorios pueden enlazarla.
- **Especificaciones:** [E1, motor electrónico](../../docs/engineering/E1_ELECTRONICS_ENGINE.md), [A1, microcontroladores](../../docs/engineering/A1_MICROCONTROLLER_ENGINE.md) e [investigación y estado](../../docs/engineering/E1_A1_RESEARCH_AND_STATUS.md).
- **Fases:** MOT-1 a MOT-7, con decisiones y estado en el plan del proyecto (`claude/plan-electronica.md`).

## Qué hace hoy

| Pieza | Archivo | Alcance |
|---|---|---|
| Cálculo | `electronics-model.js` | CC: resistencias e interruptores ideales, por análisis nodal. CA: redes RLC ideales en régimen permanente, por análisis nodal complejo. También contiene los diez montajes de TIN1 y TIN2 (saldrán del motor en MOT-3) |
| Dibujo | `electronics-layout.js` | Banco y esquema a partir de la misma conectividad, con coordenadas propias |
| Osciloscopio | `oscilloscope.js` | Tensión de la fuente y corriente total, con escalas 1-2-5 visibles. No representa transitorios |
| Prácticas guiadas | `guided-experiments.js` | Ley de Ohm y resonancia RLC: predicción, medida y reflexión |
| Arduino físico | `arduino-serial.js`, `arduino/potentiometer_json_v1.ino` | Lectura opcional de un potenciómetro por Web Serial |
| Contrato E1.1 | `electronics-contract.js` | Circuito versionado y serializable. **La página aún no lo usa** (MOT-3) |
| Catálogo A1.1 | `microcontroller-catalog.js` | Arduino Uno Rev3. **La página aún no lo usa** (MOT-5) |
| Página | `index.html`, `electronics-ui.js` | Interfaz del banco |

### Límites que hay que conocer

- El LED y la segunda fuente se pueden colocar, pero no se calculan. El condensador y la bobina solo se calculan en CA, y el interruptor, solo en CC. La paleta lo avisa.
- Una pieza sin cables no interviene. Una pieza conectada sin modelo deja el circuito sin lecturas, y el mensaje dice cuál es.
- Los componentes son ideales. Una resonancia sin resistencia se explica; no se da un número.
- El voltímetro y el amperímetro muestran la tensión de la fuente y la corriente total. No son sondas que se puedan mover.
- La placa es un fondo: sus contactos internos no forman parte del modelo.
- **Las respuestas de las prácticas no se guardan ni se envían.** Al terminar se pueden copiar.
- No se pueden guardar montajes todavía.

## Reglas de dibujo

Las comprueba `tests/test_electronics_layout.js`, que reconstruye el circuito a partir de lo dibujado y lo compara con los cables.

- Un trazo solo toca terminales de su propio nodo y nunca atraviesa un componente. Dos nodos distintos solo se cruzan en perpendicular.
- **Esquema:** la fuente, a la izquierda; lo que está en serie con ella, en horizontal; cada rama entre dos nodos, en una columna vertical. Toda derivación lleva un punto.
- **Banco:** la serie avanza por columnas, y las ramas en paralelo comparten columna en filas distintas. El color del cable indica su nodo: rojo, unido al positivo; negro, al negativo; otros, nodos intermedios.

## Arduino físico

Requiere Chrome o Edge de escritorio y HTTPS o `localhost`. Sin placa, el banco funciona igual.

1. Conecta los extremos del potenciómetro a 5V y GND, y el cursor a A0. Alimenta la placa por USB.
2. Carga `arduino/potentiometer_json_v1.ino` con el IDE de Arduino.
3. Pulsa «Conectar placa» y elige el puerto.

**No conectes cargas ni actuadores a los pines.** La lectura no está calibrada y no modifica el circuito simulado. Una trama por línea, a 115200 baudios:

```json
{"version":1,"type":"analog","board":"uno","channel":0,"raw":512,"max":1023,"value":0.500489}
```

La conexión con una placa real **no se ha probado**: solo está comprobada con un puerto simulado.

## Frontera del trabajo

- Todo queda bajo `poc/tin1-electronics/**`. El motor no importa nada de `src/`, y `src/` no importa nada del motor.
- Excepción autorizada por el profesor (18-12-2026), una sola vez, en MOT-1: `tools/test_electronics_model.py`, el grupo de CI `MOTOR` en `tools/ci/mapa_pruebas.json` y su línea en el inventario de pruebas.
- Fusionar en `main` publica la demo. Está autorizado con la CI del último commit en verde y sin CI de `main` en marcha.
- Si hiciera falta tocar `src/**`, `build.py`, `.github/**` u otra ruta, se para y se consulta.
- Sin dependencias ni código de terceros.

## Pruebas

```
python3 build.py
python3 tools/test_electronics_model.py
```

El segundo comando ejecuta **todo** lo que hay en `tests/` y es el que corre la CI (grupo `MOTOR`). Una prueba nueva en esa carpeta entra sola. Las de motor (`test_*.js`) se pueden lanzar por separado con `node`. La de navegador (`test_ui.py`) trabaja sobre `dist/`, usa el puerto 8950 y guarda capturas en `shots/motor_*` con `SHOTS=1`.

Las pruebas con hardware real se documentan aparte y nunca se dan por superadas sin haberlas hecho.
