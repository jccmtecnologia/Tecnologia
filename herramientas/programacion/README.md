# Banco de programación virtual · fases 1, 2 y 3

Muestra el mismo programa en bloques, Python, Arduino (C++), JavaScript y texto estructurado (ST) y lo ejecuta paso a paso en un semáforo, un robot o un termostato. También permite crear programas con bloques y resolver ocho retos. Se publica en `/herramientas/programacion/`.

| Archivo | Contenido |
|---|---|
| `modelo.js` | Motor puro: un programa es una lista de instrucciones; de ella salen todas las versiones, las órdenes de apoyo y la ejecución |
| `programas.js` | Los seis ejemplos y sus ajustes |
| `editable.js` | Programas propios, sin página: piezas, límites, enlace, mover y borrar |
| `retos.js` | Los ocho retos y sus condiciones, que se comprueban ejecutando el programa |
| `editor.js`, `escenas.js`, `pantalla.js`, `panel.html`, `programacion.css` | Editor, dibujos y página |
| `herramienta.json` | Tarjeta de «Herramientas» en la portada. `build.py` publica cualquier carpeta de `herramientas/` que lo tenga |

## Enlaces

`?programa=<id>`, `?reto=<id>` y `&lenguajes=bloques,python,arduino,javascript,st`. Los `id` son públicos y no cambian; `tools/test_banco_prog.py` comprueba los que usan los laboratorios.

Un programa propio va detrás de `#mio=`. No se guarda ni llega al servidor. Al abrirlo se reconstruye pieza a pieza: lo desconocido se descarta y hay un máximo de 60 bloques, tres niveles y 2000 pasos.

## Texto estructurado (ST)

Un autómata repite el programa entero en cada ciclo y no puede quedarse esperando. Por eso cada instrucción pasa a ser un paso de un `CASE` y los tiempos los cuenta un `TON`. Solo hay versión para el semáforo y el termostato. Se comprueba con `tools/st_mini.py`, un intérprete propio escrito aparte del generador. El 28-12-2026 se compilaron además con MATIEC (`beremiz/matiec`, `dd35fae`) los 166 programas de la prueba y se ejecutó por ciclos el C resultante: misma salida, 1326 líneas. Es una comprobación manual: MATIEC no está en el repositorio ni en la CI, y hay que repetirla si cambia el generador de ST. **No se ha probado en un autómata.**

## Paso al banco electrónico

«Abrir en el banco electrónico» lleva el programa de Arduino a `poc/tin1-electronics/` con el montaje `prog-semaforo` o `prog-termostato`. En esa versión el botón se lee en el pin 2 y la temperatura, en un potenciómetro en A0 (de 10 a 30 °C).

## Límites

Solo números enteros y tres variables con nombre fijo. El botón, el robot y la temperatura están simulados, también en el programa copiado. No se ha probado en una placa Arduino real.

**Prueba:** `python3 build.py && python3 tools/test_banco_prog.py`. Ejecuta los programas copiables y 180 programas al azar en los lenguajes reales. Un ejemplo nuevo necesita su caso en la función `modelo` de la prueba, y un reto nuevo, una solución y un intento fallido.
