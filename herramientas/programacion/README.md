# Banco de programación virtual · fases 1 y 2

Muestra el mismo programa en bloques, Python, Arduino (C++) y JavaScript y lo ejecuta paso a paso en un semáforo, un robot o un termostato. También permite crear programas con bloques y resolver ocho retos. Se publica en `/herramientas/programacion/`.

| Archivo | Contenido |
|---|---|
| `modelo.js` | Motor puro: un programa es una lista de instrucciones; de ella salen todas las versiones, las órdenes de apoyo y la ejecución |
| `programas.js` | Los seis ejemplos y sus ajustes |
| `editable.js` | Programas propios, sin página: piezas, límites, enlace, mover y borrar |
| `retos.js` | Los ocho retos y sus condiciones, que se comprueban ejecutando el programa |
| `editor.js`, `escenas.js`, `pantalla.js`, `panel.html`, `programacion.css` | Editor, dibujos y página |
| `herramienta.json` | Tarjeta de «Herramientas» en la portada. `build.py` publica cualquier carpeta de `herramientas/` que lo tenga |

## Enlaces

`?programa=<id>`, `?reto=<id>` y `&lenguajes=bloques,python,arduino,javascript`. Los `id` son públicos y no cambian; `tools/test_banco_prog.py` comprueba los que usan los laboratorios.

Un programa propio va detrás de `#mio=`. No se guarda ni llega al servidor. Al abrirlo se reconstruye pieza a pieza: lo desconocido se descarta y hay un máximo de 60 bloques, tres niveles y 2000 pasos.

## Límites

Solo números enteros y tres variables con nombre fijo. El botón, el robot y la temperatura están simulados, también en el programa copiado. No se ha probado en una placa Arduino real.

**Prueba:** `python3 build.py && python3 tools/test_banco_prog.py`. Ejecuta los programas copiables y 180 programas al azar en los lenguajes reales. Un ejemplo nuevo necesita su caso en la función `modelo` de la prueba, y un reto nuevo, una solución y un intento fallido.
