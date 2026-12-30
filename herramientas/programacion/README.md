# Banco de programación virtual · fases 1 a 4

Muestra el mismo programa en bloques, Scratch, Python, Arduino (C++), MicroPython para Raspberry Pi Pico, JavaScript y texto estructurado (ST) y lo ejecuta paso a paso en un semáforo, un robot o un termostato. También permite crear programas con bloques o escribiendo código y resolver ocho retos. Se publica en `/herramientas/programacion/`.

| Archivo | Contenido |
|---|---|
| `modelo.js` | Motor puro: un programa es una lista de instrucciones; de ella salen todas las versiones, las órdenes de apoyo y la ejecución |
| `scratch.js` | El programa como árbol de bloques de Scratch 3, su texto y su dibujo, con scratchblocks (`src/core/vendor/scratchblocks.js`), que se descarga al pedirlo |
| `sb3.js` | Archivo de Scratch 3 (`.sb3`): proyecto, bloques propios, dibujos y ZIP |
| `arrastrar.js` | Editor con bloques que se arrastran, con Blockly (`src/core/vendor/blockly.js`), que se descarga al editar |
| `programas.js` | Los seis ejemplos y sus ajustes |
| `editable.js` | Programas propios, sin página: piezas, límites, enlace, mover y borrar |
| `lector.js` | Lee el código escrito a mano en Python, Arduino, MicroPython o JavaScript y devuelve las mismas instrucciones que usan los bloques, o el error con su línea |
| `src/core/js/editor.js` | Cuadro donde se escribe el código, con CodeMirror (`src/core/vendor/codemirror.js`), común a los laboratorios que lo usan. Se descarga al pulsar «Escribir»; si no se puede, queda un cuadro de texto normal que hace lo mismo |
| `retos.js` | Los ocho retos y sus condiciones, que se comprueban ejecutando el programa |
| `editor.js`, `escenas.js`, `pantalla.js`, `panel.html`, `programacion.css` | Editor, dibujos y página |
| `herramienta.json` | Tarjeta de «Herramientas» en la portada. `build.py` publica cualquier carpeta de `herramientas/` que lo tenga |

## Enlaces

`?programa=<id>`, `?reto=<id>` y `&lenguajes=bloques,scratch,python,arduino,pico,javascript,st` y `&placa=arduino|pico|dos`. Los `id` son públicos y no cambian; `tools/test_banco_prog.py` comprueba los que usan los laboratorios.

Un programa propio va detrás de `#mio=`. No se guarda ni llega al servidor. Al abrirlo se reconstruye pieza a pieza: lo desconocido se descarta y hay un máximo de 60 bloques, cuatro niveles, cuatro funciones y 2000 pasos. Los enlaces anteriores a la fase 4 siguen valiendo.

## Escribir código

«Escribir en Python», «en Arduino» o «en JavaScript» abre el programa como texto. A cada cambio, `BPL.lee(texto, lenguaje, escenario)` lo convierte en instrucciones y los bloques y los demás lenguajes se actualizan. Con un error, se señala la línea y lo demás guarda la última versión correcta. **Nada de lo escrito se ejecuta directamente:** lo que el lector no conoce se rechaza.

- **Listas de los bloques:** salen todas las variables del programa, también las creadas al escribir código. En el termostato, «mostrar» ofrece además la medida del sensor. Un nombre que no vale se explica junto al cuadro.
- **Se admite:** órdenes y preguntas del escenario, variables enteras con cualquier nombre que no esté reservado (`BPE.malNombre`), `+ - *`, comparaciones, y / o / no, `if` / `else if`, `while`, `for` que cuenta desde 0 y hasta cuatro funciones sin datos. En Arduino, lo escrito en `loop()` se repite sin fin.
- **No se admite:** textos, listas, decimales, división, `break`, `return` ni funciones que se llamen a sí mismas.
- **`BPE.falla`** rechaza lo que cada lenguaje haría de forma distinta, como cambiar dentro de una repetición el número de veces.
- Los comentarios y la forma de escribir no van en el enlace. Si se cambian los bloques, el texto se vuelve a generar.
- Los bloques predefinidos (`BPE.piezas` y `BPE.HECHOS`) sirven igual para los bloques y para el texto. Siguen los del Laboratorio de Programación de Robots, sin su «no ha llegado a la meta»: este robot no tiene meta.

## Texto estructurado (ST)

Un autómata repite el programa entero en cada ciclo y no puede quedarse esperando. Por eso cada instrucción pasa a ser un paso de un `CASE` y los tiempos los cuenta un `TON`. Solo hay versión para el semáforo y el termostato. Se comprueba con `tools/st_mini.py`, un intérprete propio escrito aparte del generador. El 28-12-2026 se compilaron además con MATIEC (`beremiz/matiec`, `dd35fae`) los 166 programas de la fase 3 y otros 230 con funciones, nombres libres y cuentas, y se ejecutó por ciclos el C resultante: misma salida en todos. Es una comprobación manual: MATIEC no está en el repositorio ni en la CI, y hay que repetirla si cambia el generador de ST. **No se ha probado en un autómata.**

## Arrastrar bloques

Es la forma normal de editar con bloques. El editor con botones (`editor.js`) sigue al pulsar «Con botones», con `?bloques=botones` y cuando Blockly no se puede descargar.

- `BP_ARRASTRA.estado(b, f)` pasa el programa a bloques de Blockly y `BP_ARRASTRA.lee(w)` lo recupera. No se usan los generadores de código de Blockly: los lenguajes siguen saliendo del modelo.
- Cuenta lo que está encajado debajo de «al empezar» y en las funciones. Lo suelto se ve en gris, se conserva y no se ejecuta.
- Si falta algo o el programa no vale (`BPE.falla`, niveles, límites), se explica debajo y lo demás guarda la última versión correcta.
- Deshacer es el de la página, también con Ctrl+Z. Blockly funciona con teclado; los textos que no trae en español están en `TEXTOS`.

## Scratch

`BPS.arbol(P, A)` convierte el programa en bloques de Scratch y de ese árbol salen el texto y el dibujo. Las órdenes del escenario son bloques propios («Mis bloques») y lo que ve el escenario está en variables, porque en Scratch un bloque propio no puede responder. «Esperar» es el bloque de Scratch salvo cuando el tiempo cambia algo (el botón o la temperatura): entonces es un bloque propio con el mismo texto. Se comprueba con `tools/scratch_mini.py`, un intérprete propio escrito aparte del generador. Sin conexión la primera vez, se ven los bloques en texto.

### Descargar para Scratch

`BPSB3.archivo(P, A)` da los bytes de un `.sb3` con el mismo árbol de bloques, los bloques propios ya hechos y un semáforo, un robot o un calefactor dibujados para el banco. No hay nada del código ni de los dibujos de Scratch. Si se cambia un dibujo hay que cambiar su huella md5 en `DIBUJO`; lo comprueba la prueba.

En la CI lo revisa y ejecuta `tools/sb3_mini.py`, escrito aparte del generador. El 29-12-2026 se comprobó además con el motor real (`@scratch/scratch-vm` 16.1.0): 2018 proyectos dieron la salida del banco, y tres se abrieron en el editor real (`@scratch/scratch-gui` 16.1.0). Es una comprobación manual: esas piezas tienen licencia AGPL y no están en el repositorio. Hay que repetirla si cambia `sb3.js` o `scratch.js`. **No se ha probado subiéndolo a la web de Scratch ni en una tableta.**

## Placa: Arduino Uno o Raspberry Pi Pico

El selector «Placa» elige qué versión se compara: Arduino, Pico o las dos. En la dirección, `placa` manda sobre `lenguajes`: con `lenguajes=bloques,arduino&placa=pico` sale la Pico. Sin `placa`, decide la lista de lenguajes y, si no nombra ninguna, Arduino.

- El lenguaje `pico` es el Python del banco con dos cambios: las luces son pines con nombre (`VERDE`, `AMBAR`, `ROJO`) y las órdenes de apoyo usan `machine.Pin`. Lo lee el mismo lector.
- Pines (`BP.PINES`): LED en GP13, GP14 y GP15; botón en GP2, con la resistencia interna; potenciómetro en GP26. El calefactor es `Pin("LED")`, el LED de la placa en todos los modelos.
- «Copiar para montarlo» da `BP.completo(P, 'pico', A, true)`, que lee el botón y el potenciómetro de verdad.
- En la CI se ejecuta con `tools/pico_mini.py`, un sustituto del módulo `machine` escrito aparte del generador. El 30-12-2026 se ejecutaron además 493 programas con MicroPython 1.22.1 para Linux y ese mismo sustituto: misma salida en todos. Es una comprobación manual; hay que repetirla si cambia el generador. **No se ha probado en una Pico real.**
- «Abrir en el banco electrónico» lleva esa misma versión a la Pico virtual, con el montaje `pico-semaforo` o `pico-termostato`. En la CI, los programas del banco se ejecutan también en ella.

## Paso al banco electrónico

«Abrir en el banco electrónico» lleva el programa de Arduino a `poc/tin1-electronics/` con el montaje `prog-semaforo` o `prog-termostato`. En esa versión el botón se lee en el pin 2 y la temperatura, en un potenciómetro en A0 (de 10 a 30 °C).

## Tiempo al ejecutar

Cada paso dura lo que marca «Velocidad», salvo las esperas: «esperar 5» dura 5 segundos, con el segundero de uno en uno, y en «Rápida» cinco veces menos. «Paso siguiente» salta la espera entera.

## Límites

Solo números enteros. El botón, el robot y la temperatura están simulados, también en el programa copiado. No se ha probado en una placa Arduino ni en una Raspberry Pi Pico reales.

**Prueba:** `python3 build.py && python3 tools/test_banco_prog.py`. Ejecuta los programas copiables y 420 programas al azar en los lenguajes reales, y comprueba el lector con más de 4000 textos generados, código con otras formas de escribir, errores típicos y textos sin sentido. Un ejemplo nuevo necesita su caso en la función `modelo` de la prueba, y un reto nuevo, una solución y un intento fallido.
