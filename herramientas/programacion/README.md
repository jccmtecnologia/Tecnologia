# Banco de programación virtual · fase 1

Muestra el mismo programa en bloques, Python, Arduino (C++) y JavaScript y lo ejecuta paso a paso en un semáforo, un robot o un termostato. Se publica en `/herramientas/programacion/`; `?programa=<id>` abre un programa concreto.

| Archivo | Contenido |
|---|---|
| `modelo.js` | Motor puro: un programa es una lista de instrucciones; de ella salen las cuatro versiones, las órdenes de apoyo y la ejecución |
| `programas.js` | Los seis programas y sus ajustes. Los `id` son públicos y no cambian |
| `escenas.js`, `pantalla.js`, `panel.html`, `programacion.css` | Dibujos y página |
| `herramienta.json` | Tarjeta de «Herramientas» en la portada. `build.py` publica cualquier carpeta de `herramientas/` que lo tenga |

**Límites:** solo números enteros. El botón, el robot y la temperatura están simulados, también en el programa copiado. No se ha probado en una placa Arduino real.

**Prueba:** `python3 build.py && python3 tools/test_banco_prog.py`. Ejecuta los programas copiables en los lenguajes reales y compara la salida. Un programa nuevo necesita su caso en la función `modelo` de la prueba.
