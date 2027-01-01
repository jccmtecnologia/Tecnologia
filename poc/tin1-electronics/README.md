# Motor de electrónica y Arduino (E1 + A1) · banco electrónico virtual

Motor independiente de EducApp, reutilizable entre asignaturas, y su primer consumidor: un banco electrónico virtual para TIN1, TIN2 y Proyectos de Robótica de 4.º ESO. Se desarrolla en paralelo a los laboratorios y no forma parte de ellos.

- **Demo publicada:** `/poc/tin1-electronics/`. Esa dirección es estable: otros laboratorios pueden enlazarla.
- **Cómo se llega:** desde «Herramientas» en la portada de la plataforma y desde los laboratorios de electricidad, electrónica y robótica. La página tiene un enlace de vuelta a la portada.
- **Ayuda para quien lo usa:** la [guía de los bancos](../../herramientas/guia/README.md), enlazada desde la cabecera. Si cambia el texto de un botón o de un aviso, o se añade un montaje, hay que actualizarla: lo comprueba `tools/test_guia.py`.
- **Programa en el enlace:** `?montaje=<nombre>#codigo=<texto en base64url>` abre el circuito y pone el programa en el editor de la placa virtual, sin iniciarlo. Lo usa el banco de programación virtual con `prog-semaforo` y `prog-termostato` y, para la Pico, `pico-semaforo` y `pico-termostato`: el montaje decide el lenguaje. Lo que va detrás de `#` no llega al servidor.
- **Enlace a un montaje:** `/poc/tin1-electronics/?montaje=<nombre>`. Los nombres son públicos y no cambian (tabla de abajo).
- **Enlace a un programa de Arduino:** `/poc/tin1-electronics/?programa=<nombre>`.
- **Usarlo en un laboratorio:** [GUIA.md](GUIA.md). Es un solo archivo, `paquete/educapp-motor.js`, versión 1.3.0. [Cambios](CAMBIOS.md).
- **Contratos del motor:** [E1_2_SCOPE.md](E1_2_SCOPE.md), circuitos; [A1_2_SCOPE.md](A1_2_SCOPE.md), Arduino virtual, y [PUENTE_SCOPE.md](PUENTE_SCOPE.md), la unión de los dos.
- **Especificaciones:** [E1, motor electrónico](../../docs/engineering/E1_ELECTRONICS_ENGINE.md), [A1, microcontroladores](../../docs/engineering/A1_MICROCONTROLLER_ENGINE.md) e [investigación y estado](../../docs/engineering/E1_A1_RESEARCH_AND_STATUS.md).
- **Fases:** MOT-1 a MOT-7, con decisiones y estado en el plan del proyecto (`claude/plan-electronica.md`).

## Qué hace hoy

| Pieza | Archivo | Alcance |
|---|---|---|
| **Motor** · catálogo | `motor/e1/catalogo.js` | Tipos de componente, terminales, propiedades en unidades del SI y qué se sabe calcular con cada uno |
| **Motor** · contrato | `motor/e1/circuito.js` | Circuito versionado (1.1.0): componentes, cables, nodos, validación, lectura y escritura |
| **Motor** · cálculo | `motor/e1/calculo.js` | `solve(circuito)`, con el mismo resultado en CC y CA. Resistencias, contactos, LED, diodos, LDR, NTC, potenciómetros, transistores NPN, motores, servos, pines de una placa, varias pilas, voltímetros y amperímetros; en CA, también condensadores y bobinas |
| **Motor** · placas | `motor/a1/placas.js` | Arduino Uno Rev3 y Raspberry Pi Pico: pines, funciones y límites |
| **Motor** · programas | `motor/a1/programa.js` | Lee y comprueba un programa de Arduino. Errores y avisos en español, con su línea |
| **Motor** · ejecución | `motor/a1/ejecucion.js` | Lo ejecuta con reloj virtual: pines, PWM, `delay`, `millis`, puerto serie y paso a paso |
| **Motor** · MicroPython | `motor/mp/micropython.js` | Comprueba y ejecuta programas para la Raspberry Pi Pico, con reloj virtual. Escrito desde cero |
| **Motor** · puente | `motor/puente/puente.js` | Une los pines de la placa con el circuito. Es lo único que conoce los dos motores |
| **Motor** · paquete | `paquete/educapp-motor.js` | Los ocho archivos anteriores en uno, para copiarlo a un laboratorio. Lo genera `herramientas/empaquetar.js` |
| Estilos | `estilos/` | Copia de los estilos, las paletas y el cuadro de código (CodeMirror) de `src/core`. La genera `herramientas/estilos.js` |
| Ejemplo | `ejemplo/` | Un ventilador automático que solo usa el paquete. No se publica |
| Programas | `programas/programas.js`, `programas/pico.js` | Ocho programas de ejemplo para Arduino y seis para la Pico. Son datos; el motor no los conoce |
| Placa virtual | `arduino-virtual.js` | Panel de la página: programa, placa, entradas, monitor serie y variables |
| Montajes | `montajes/montajes.js` | Los treinta y siete montajes de TIN1, TIN2, PROR, el banco de programación y la Raspberry Pi Pico. Son datos; el motor no los conoce |
| Adaptador del banco | `electronics-model.js` | Traduce entre la página y el contrato. Guarda y abre archivos de montaje. No calcula |
| Dibujo | `electronics-layout.js` | Banco y esquema a partir de la misma conectividad, con coordenadas propias |
| Osciloscopio | `oscilloscope.js` | Tensión de la fuente y corriente total, con escalas 1-2-5 visibles. No representa transitorios |
| Prácticas guiadas | `guided-experiments.js` | Ley de Ohm y resonancia RLC: predicción, medida y reflexión |
| Arduino físico | `arduino-serial.js`, `arduino/potentiometer_json_v1.ino`, `arduino-sketch.js` | Lectura opcional de un potenciómetro por Web Serial. La página ofrece el programa: `arduino-sketch.js` es una copia del `.ino` y una prueba comprueba que son iguales |
| Página | `index.html`, `electronics-ui.js` | Interfaz del banco |

### Límites que hay que conocer

- El condensador y la bobina solo se calculan en CA; el LED, el diodo, el transistor, el motor y la segunda fuente, solo en CC; el resto, en los dos modos. La paleta lo avisa.
- **LED y diodo:** caída de tensión fija, según el color. Los márgenes (20 mA recomendados, 30 mA como máximo) son orientativos. No se modela la ruptura en inversa: un LED real no debe soportar muchos voltios al revés.
- **LDR y NTC:** curvas típicas, las mismas que el laboratorio de electrónica de PROR (10 kΩ a 10 lx y a 25 °C). No son las de un modelo concreto.
- **Transistor NPN:** interruptor con los valores del laboratorio de electrónica de PROR: 0,7 V entre base y emisor, 0,2 V entre colector y emisor en saturación y ganancia constante. No se modelan sus límites de corriente ni la conducción en sentido inverso.
- **Motor:** una resistencia igual a su tensión nominal entre su corriente nominal. No se modelan el arranque, la carga, la fuerza contraelectromotriz ni el pico de tensión al cortarlo. El giro del dibujo es orientativo: se considera parado por debajo del 10 % de su tensión. El diodo de protección se puede colocar, pero su efecto no se ve.
- **Segunda fuente:** pila ideal. Si comparte los dos bornes con otra fuente, no se calcula y se explica. Si no comparte ninguno, se avisa de que falta la masa común.
- **Voltímetro y amperímetro:** ideales; no alteran el circuito.
- Una pieza sin cables, o que no llega a la fuente, no interviene. Una pieza conectada sin modelo deja el circuito sin lecturas, y el mensaje dice cuál es.
- Los componentes son ideales. Una resonancia sin resistencia se explica; no se da un número.
- Cada pieza muestra su tensión, su corriente y su potencia. El indicador «Tensión» sigue a la pieza elegida. Para medir entre dos puntos cualesquiera, se añade un voltímetro en paralelo; para la corriente de una rama, un amperímetro en serie.
- La placa es un fondo: sus contactos internos no forman parte del modelo.
- **Las respuestas de las prácticas no se guardan ni se envían.** Al terminar se pueden copiar.
- Al cerrar la página, el montaje no se guarda: para conservarlo, guárdalo en un archivo. Solo se recuerdan el estilo y la paleta, como en EducApp.

### Montajes enlazables

| Nombre | Montaje |
|---|---|
| `tin1-ohm` | Ley de Ohm, 100 Ω |
| `tin1-series` | Serie, 100 Ω + 220 Ω |
| `tin1-parallel` | Paralelo, 100 Ω ∥ 220 Ω |
| `tin1-mixed-a` | Mixto, R1 + (R2 ∥ R3) |
| `tin1-mixed-b` | Mixto, (R1 ∥ R2) + R3 |
| `tin2-wave` | Onda sinusoidal con carga resistiva |
| `tin2-rlc-resonance` | RLC serie en resonancia |
| `tin2-rlc-inductive` | RLC serie inductivo |
| `tin2-rlc-capacitive` | RLC serie capacitivo |
| `tin2-rlc-parallel` | RLC paralelo |
| `pror-led` | LED rojo con 220 Ω, a 5 V |
| `pror-led-inverso` | El mismo LED, al revés |
| `pror-led-paralelo` | LED rojo y LED azul, cada uno con su resistencia |
| `pror-pulsador` | Pulsador con resistencia de 10 kΩ a masa y voltímetro |
| `pror-ldr` | LDR en un divisor con 10 kΩ y voltímetro |
| `pror-ntc` | NTC en un divisor con 10 kΩ y voltímetro |
| `pror-potenciometro` | Potenciómetro de 10 kΩ como divisor, con voltímetro |
| `pror-transistor` | Motor de 6 V y 300 mA con transistor, diodo de protección y su propia pila; la orden, de 5 V |
| `pror-sin-masa` | El mismo circuito sin unir los negativos: el motor no gira |
| `arduino-…` | Ocho circuitos con placa, cada uno con el programa del mismo nombre (tabla siguiente) |
| `pico-led` | Raspberry Pi Pico: LED en GP13, con su programa |
| `pico-semaforo` | Raspberry Pi Pico: semáforo en GP13, GP14 y GP15, y botón en GP2, con su programa |
| `pico-pulsador` | Raspberry Pi Pico: pulsador a 3,3 V con `PULL_DOWN`, con su programa |
| `pico-termostato` | Raspberry Pi Pico: potenciómetro en GP26 y LED de la placa, con su programa |
| `pico-brillo` | Raspberry Pi Pico: brillo de un LED con un potenciómetro y PWM, con su programa |
| `pico-servo` | Raspberry Pi Pico: servo alimentado de VBUS y movido por un potenciómetro, con su programa |
| `pico-5v` | Raspberry Pi Pico: aviso al llevar 5 V a un pin |
| `pico-divisor` | Raspberry Pi Pico: los mismos 5 V, con un divisor de 10 kΩ y 18 kΩ |

### Programas enlazables

| Nombre | Programa |
|---|---|
| `arduino-parpadeo` | El LED de la placa se enciende y se apaga |
| `arduino-semaforo` | Tres luces con `delay` y una función propia |
| `arduino-pulsador` | Pulsador con `INPUT_PULLUP` |
| `arduino-potenciometro` | `analogRead`, `map` y PWM, con monitor serie |
| `arduino-millis` | Parpadear y contar pulsaciones a la vez, sin `delay` |
| `arduino-ordenes` | Órdenes como `A120;` por el puerto serie. En su montaje, mueven un motor con transistor |
| `arduino-luz-nocturna` | Un LED que se enciende al oscurecer, con LDR y dos umbrales |
| `arduino-servo` | Servo movido por un potenciómetro, con `Servo.h` |
| `pico-led`, `pico-semaforo`, `pico-pulsador`, `pico-termostato`, `pico-brillo`, `pico-servo` | En MicroPython, para la Raspberry Pi Pico |

`?montaje=<nombre>` abre el circuito y su programa, listos para iniciar; `?programa=<nombre>`, solo el programa.

## Arduino virtual

Se programa sin placa, en el subconjunto de C++ que se usa en el aula. Los números tienen el tamaño real de la placa (un `int` llega a 32767) y los resultados coinciden con los de un ATmega328P emulado.

- **Iniciar, pausar, reiniciar y paso a paso.** El paso a paso señala la línea siguiente y salta las esperas.
- **Errores:** se comprueban al escribir. Con un error, el programa no se inicia. Los avisos no lo impiden: `=` por `==`, `60*1000` que no cabe en un `int`, un pin sin `pinMode`…
- **Entradas:** pulsadores, niveles y tensiones de los pines que lee el programa.
- **No se admite:** bibliotecas distintas de Servo (Wire, SPI…), interrupciones, punteros, `struct`, `class` y tablas de dos dimensiones. Se rechaza con su línea.
- **Unido al circuito:** la placa se dibuja en el banco, junto a la protoboard, con sus zócalos en el orden real y los cables que salen de ellos. Al elegir un programa de ejemplo se monta también su circuito; si en el banco hay uno propio, se conserva y se ofrece «Montar su circuito».
- **Para cablearla a mano:** añade «Placa Arduino», pulsa uno de sus pines, 5V o GND, y después otro terminal. Con la placa, la fuente principal son sus 5 V. Los pines que no estén cableados se manejan desde el panel.
- **Avisos eléctricos:** más de 20 mA por un pin, un LED sin resistencia, dos salidas enfrentadas, un motor conectado a un pin, un servo sin alimentar…
- **PWM:** las lecturas del banco son la media del ciclo. No se simulan el filtrado ni la inercia.
- **Servo:** gira al momento. Su consumo (10 mA a 5 V) es orientativo, en reposo; uno real pide mucho más al moverse.
- Los tiempos de cada instrucción son aproximados. Los de `delay`, `millis`, `analogRead` y el puerto serie siguen a la placa.
- El programa se conserva guardándolo en un archivo `.ino`; la página no lo guarda al cerrarla.

## Raspberry Pi Pico

«Raspberry Pi Pico», en la paleta, la pone en el banco, con sus 40 patillas en el orden real y el USB a la izquierda. El panel de programas cambia de placa con «Placa», o solo, al poner una u otra en el banco. Cada una conserva su programa.

- **En MicroPython:** `Pin` (también `PULL_UP`, `PULL_DOWN` y `"LED"`), `ADC` con `read_u16`, `PWM`, las esperas y los `ticks` de `time`, `print`, y la parte de Python que se usa en el aula: números, textos (también con `f` delante), listas, tuplas, `if`, `while`, `for`, `break` y funciones propias. Lo demás se rechaza con su línea.
- **Comparado con el real:** 4.572 programas al azar dieron la salida de MicroPython 1.24.1 para Linux, compilado con decimales de 32 bits como el de la Pico. En 43 cambia la última cifra de algún decimal, que también varía entre versiones de MicroPython. Es una comprobación manual del 30-12-2026; hay que repetirla si cambia el intérprete. En la CI se comprueban 140 salidas guardadas en `tests/datos/programas_micropython.json`.
- **A mano:** antes de iniciar un programa, cada pin se elige como salida a 1, salida a 0, entrada, o entrada con `PULL_UP` o `PULL_DOWN`. Se guarda con el montaje. Pulsar un pin ya elegido lo enciende o lo apaga. «Reiniciar» devuelve los mandos.
- **3,3 V:** es la fuente principal del circuito. `VBUS` da los 5 V del USB, para un servo o para ver el aviso si llegan a un pin. `VSYS`, `EN`, `REF`, `RUN` y `AGND` solo son dibujo.
- **PWM:** dos pines vecinos (par e impar) comparten frecuencia, y GP0 y GP16, GP1 y GP17… son la misma salida, como en la placa; el banco lo avisa. Los valores que devuelve se contrastaron con las fórmulas del puerto de MicroPython 1.24.1 en 20.000 casos (31-12-2026, a mano).
- **Servo:** el mismo modelo que con Arduino. Necesita 50 pulsos por segundo, de 0,5 a 2,5 ms, y 5 V.
- **Avisos:** más de 3,6 V o tensión negativa en un pin, más de 12 mA por un pin, más de 50 mA entre todos y más de 300 mA de la salida de 3,3 V. El fabricante no da un máximo por pin: 12 mA es la mayor corriente con la que garantiza los niveles de salida.
- **Una sola placa en el banco:** Arduino o Pico. Un programa solo mueve los pines de su placa.
- **Falta:** `Timer`, I2C, SPI, `input()`, diccionarios, clases y `try`. Los tiempos de cada instrucción son aproximados. No se ha comparado con una Pico real.

## Manejo

- **Estilo y paleta:** el botón ⚙ ofrece los mismos seis estilos y siete paletas que EducApp. La elección es común: vale para los laboratorios y para el banco. El esquema y el editor conservan sus colores.
- **Editor:** usa el cuadro común de EducApp, `src/core/js/editor.js`, con CodeMirror. El `<textarea>` `#vCode` sigue debajo con el mismo texto. Sin CodeMirror (`../../vendor/codemirror.js`) queda ese cuadro de texto, con sus números y sus líneas señaladas.
- **Aspecto del banco:** Realista, Neón o Plano técnico. Sigue al estilo (Cristal, Neón; Boceto y Rough, Plano técnico; los demás, Realista) o se elige en «Aspecto»; esa elección no se guarda. Solo cambia el dibujo: ni medidas, ni valores, ni bandas de color.
- **Empezar:** la lista «Montajes» está encima del banco y carga el elegido. Con el banco vacío, dos botones montan un ejemplo de Arduino o la ley de Ohm. Si el circuito es tuyo, la lista no lo cambia hasta que pulses «Cargar».
- **Cablear:** pulsa un terminal y después otro, con ratón, dedo o teclado (Intro o Espacio). Escape cancela.
- **Quitar un cable:** púlsalo en el dibujo o búscalo en la lista «Cables».
- **Deshacer y rehacer:** botones, o Ctrl+Z y Ctrl+Y. Arrastrar un deslizador cuenta como un solo cambio.
- **Guardar y abrir:** el montaje se guarda en un archivo `.json` del equipo, con el contrato del motor. Al abrir uno que no encaja, se explica el motivo y el montaje actual no cambia.
- **Código de colores:** las bandas de cada resistencia siguen a su valor, y el panel las nombra. Son cuatro (±5 %) o, si el valor tiene tres cifras, cinco (±1 %). Si no hay código exacto, se dibuja el más próximo y se dice.
- **Valores:** con el deslizador o escribiendo el número, también con coma decimal. En las resistencias, el deslizador recorre la serie comercial E12.
- **Pulsador e interruptor:** elígelos y vuelve a pulsarlos, o usa el botón del panel.
- En un móvil, un montaje con placa se ve entero. «Ampliar para cablear» lo agranda: entonces se desplaza en horizontal y las zonas de pulsación miden 24 px o más.

## Reglas de dibujo

Las comprueba `tests/test_electronics_layout.js`, que reconstruye el circuito a partir de lo dibujado y lo compara con los cables.

- Un trazo solo toca terminales de su propio nodo y nunca atraviesa un componente. Dos nodos distintos solo se cruzan en perpendicular.
- **Esquema:** la fuente, a la izquierda; lo que está en serie con ella, en horizontal; cada rama entre dos nodos, en una columna vertical. Toda derivación lleva un punto. El transistor y el potenciómetro van en vertical, con la base o el cursor a la izquierda.
- **Banco:** la serie avanza por columnas, y las ramas en paralelo comparten columna en filas distintas. El color del cable indica su nodo: rojo, unido al positivo; negro, al negativo; otros, nodos intermedios.

## Arduino físico

Requiere Chrome o Edge de escritorio y HTTPS o `localhost`. Sin placa, el banco funciona igual.

1. Conecta los extremos del potenciómetro a 5V y GND, y el cursor a A0. Alimenta la placa por USB.
2. Carga `arduino/potentiometer_json_v1.ino` con el IDE de Arduino (también se descarga desde la página) y cierra su monitor serie.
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

El segundo comando ejecuta **todo** lo que hay en `tests/` y es el que corre la CI (grupo `MOTOR`). Una prueba nueva en esa carpeta entra sola. Las de motor (`test_*.js`) se pueden lanzar por separado con `node`. Las de navegador usan los puertos 8950 (`test_ui.py`), 8951 (`test_arduino_ui.py`) y 8952 (`test_ejemplo_ui.py`); las dos primeras trabajan sobre `dist/`. Guardan capturas en `shots/motor_*` con `SHOTS=1`.

Si cambian los estilos de `src/core`, `node herramientas/estilos.js` actualiza la copia; mientras tanto, `test_estilos.js` avisa sin bloquear. `test_estilos_ui.py` (puerto 8953) recorre las 42 combinaciones. `test_pico_ui.py` (puerto 8954) prueba la Raspberry Pi Pico.

Después de tocar `motor/`, hay que ejecutar `node herramientas/empaquetar.js`: `test_paquete.js` falla si el paquete no está al día o si cambia algo público.

Las pruebas con hardware real se documentan aparte y nunca se dan por superadas sin haberlas hecho.
