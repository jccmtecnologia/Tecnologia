# Guía de los bancos

Ayuda y consulta del banco de programación y del banco electrónico. Se publica en `/herramientas/guia/`. Se abre desde los dos bancos, en otra pestaña para no perder el trabajo, y desde «Herramientas» en la portada.

- `panel.html`: todo el texto. Cada tema es un `<details class="gu-t">` con su `id`, que es público: `/herramientas/guia/#c-placas` abre ese tema.
- `guia.js`: buscador, copiar enlaces e imprimir. Sin él, la guía se lee igual.
- `"orden"` en `herramienta.json` la pone al final de «Herramientas».

**Para que no se quede vieja**, `tools/test_guia.py` comprueba el texto contra los bancos:

- `<b class="u">` marca un botón o rótulo, y `<q>`, un aviso: tienen que existir con esas palabras.
- Tienen que estar todos los programas, retos y montajes, con su nombre. Al añadir uno, se añade aquí su enlace.
- Las órdenes de `#c-ordenes` se ejecutan en las placas virtuales.

**Prueba:** `python3 build.py && python3 tools/test_guia.py` (puerto 8915).
