# Plataforma de laboratorios · Tecnología (Castilla-La Mancha)

Un solo código fuente genera:

- `dist/` → la **PWA** con el portal raíz, un portal por asignatura y una página por laboratorio. Se sube tal cual a un hosting estático (GitHub Pages, Cloudflare Pages…).
- `out/` → el **zip** de la PWA y un **HTML de un solo archivo** por laboratorio, que funciona sin servidor y sin conexión.

```
python3 build.py              # genera dist/ y out/
python3 tools/test_equiv.py   # compara Máquinas térmicas con la v9 original (fase 0)
python3 tools/test_func.py    # portal, simulacro, tests, PDF, sin conexión, un solo archivo
python3 tools/test_neumatica.py  # laboratorio de neumática: simulaciones, teoría, retos, simulacro y PDF
python3 tools/test_automaticos.py  # sistemas automáticos: motor (comparado con sympy), simulaciones, editor, simulacro y PDF
python3 tools/test_materiales.py   # materiales y ensayos: modelo, simulaciones, simulacro con unidades, PDF y móvil
```

## Laboratorios publicados

| Asignatura | Laboratorio | Contenido |
| --- | --- | --- |
| Tecnología e Ingeniería II | Máquinas térmicas | 6 simulaciones, 20 apartados de teoría, 102 preguntas, 37 retos, 18 problemas |
| Tecnología e Ingeniería II | Neumática e hidráulica | 6 simulaciones (principios, aire comprimido, cilindros, válvulas, 10 circuitos animados, hidráulica), editor libre de circuitos con 9 retos de montaje y calculadora; 17 apartados, 96 preguntas, 19 retos, simulacro PAU opciones a y b, 21 problemas |
| Tecnología e Ingeniería II | Sistemas automáticos | 4 simulaciones (lazo abierto y cerrado con horno y depósito, álgebra de bloques, estabilidad y rango de K, reguladores PID), editor de diagramas de bloques con regla de Mason y 8 retos, calculadora; 16 apartados, 72 preguntas, 15 retos, simulacro PAU opciones a y b, 15 problemas |
| Tecnología e Ingeniería II | Materiales y ensayos | 5 simulaciones (redes BCC y FCC con propiedades, ensayo de tracción con curva σ–ε y descarga, dureza Brinell, Vickers y Rockwell, péndulo de Charpy con transición dúctil-frágil, tratamientos) y calculadora; 17 apartados, 84 preguntas, 18 retos, simulacro PAU del Ejercicio 4 con selector de unidades (4 variantes), 15 problemas |

## Licencia

Material con licencia [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es): se puede copiar y adaptar citando la autoría, sin uso comercial y compartiendo con la misma licencia. Ver `LICENSE`.

Requisitos: Python 3 y Node (solo para contar apartados y preguntas en el portal). Las pruebas usan Playwright con Chrome.

## Estructura

```
src/
  platform.json                 nombre de la plataforma y asignaturas publicadas
  core/                         núcleo común (no se toca al añadir laboratorios)
    css/  base · glass (tema cristal) · theory · print · plat (portal)
          palettes (7 paletas) · settings (menú ⚙) · light (capa clara común)
          st-paper · st-doodle · st-sketch · st-rough (estilos Papel, Doodle, Boceto y Rough)
    js/   plat.js  (PLAT.cfg, LAB, progreso por laboratorio)
          skin.js  (aplica estilo y paleta nada más abrir <body>, sin parpadeo)
          settings.js (menú ⚙: paleta y estilo)
          sketchy.js (estilo Rough: dibuja bordes, rayados y gráficas con Rough.js)
          nav.js   (pestañas)       svg.js   (utilidades de figuras)
          theory.js (recorrido teórico)    print.js (PDF extendido y resumido)
          quiz.js  (tests, retos, simulacro, prueba general)
          banco.js (banco de problemas)    help.js  (ayudas ? e ⓘ)
          pwa.js
    fonts/  letras manuscritas de los estilos claros (woff2, OFL.txt)
    vendor/ rough.js (Rough.js 4.6.6, MIT)
    icons/ · sw.template.js · LEEME.txt
  tei2/
    asignatura.json             bloques A–G y lista de laboratorios (disponibles y próximos)
    maquinas-termicas/          un laboratorio = una carpeta
      lab.json                  títulos, pestañas, bloque, criterio, textos de cabecera
      panels.html               paneles de Inicio y de cada simulación
      sims_*.js                 simulaciones (canvas, controles)
      help.js                   LAB.help  = {V, KPI, THEO, H}
      quiz_bank.js              LAB.quizBank = {laboratorio: [preguntas]}
      quiz.js                   LAB.quiz(h)  → {LABS, NAME, GENERAL_PLAN, CH, …}
      figs.js                   const FIG = figuras SVG de la teoría
      theory.js                 LAB.theory(h) → {GRP, SABERES, SEC}
      banco.js                  LAB.banco = {intro, groups}
      print.js                  LAB.print(h) → {RES, cover, …}
    neumatica/                  mismo esquema, más:
      simbolos.js               NSYM: símbolos ISO 1219 en SVG (válvulas, cilindros, FRL, bomba…)
      circuitos.js              NCIRC: motor de circuitos neumáticos (redes, pilotajes, finales de carrera)
                                y catálogo de 10 esquemas; lo usan el catálogo, el simulacro y el editor
      editor.js                 NEDIT: editor libre de circuitos (arrastrar, unir vías, simular,
                                diagrama espacio-fase, archivo, enlace con el circuito dentro, SVG)
      editor_retos.js           NRETOS: 9 retos de montaje corregidos simulando el comportamiento
      opcion_a.js               LAB.quizExtra: simulacro de la opción a (nombrar y ordenar el funcionamiento)
    automaticos/                mismo esquema, más:
      control.js                CTRL: polinomios y funciones racionales simbólicas, lectura de expresiones,
                                regla de Mason, polos, rango de K (Routh-Hurwitz) y respuesta temporal
      bloques.js                BD: diagramas de bloques estructurados, dibujo, reducción paso a paso y generación
      editor.js · editor_retos.js  NDB: editor libre de diagramas de bloques y sus 8 retos
      evau.js                   LAB.quizExtra: simulacro PAU (opción a: rango de K; opción b: S/E)
    materiales/                 mismo esquema, más:
      materiales.js             MAT: datos orientativos de 8 materiales, curva σ–ε, huellas de dureza y Charpy
      evau.js                   LAB.quizExtra: Ejercicio 4 competencial con valor + unidad y penalización UCLM
tools/                          generadores de bancos de problemas (verificados con Python), estadísticas, pruebas
  shots_temas.py                capturas de paletas y estilos: python3 tools/shots_temas.py carpeta paper:violet doodle:actual [--movil]
```

## Paletas y estilos (menú ⚙)

El botón ⚙ de arriba a la derecha abre dos ajustes independientes, que se combinan libremente y se guardan en el dispositivo:

- **Paleta de colores** (`html[data-pal]`): Actual, Oscura, Violeta, Océano, Menta, Atardecer y Melocotón. Las seis nuevas siguen los fondos predefinidos del generador de [csstools.io/glassmorphism](https://csstools.io/es/glassmorphism) (Dark, Violet, Ocean, Mint, Sunset, Peach), siempre sobre base oscura para que el texto se lea bien. En Cristal cambian el fondo y los acentos; en Clásico, superficies y acentos; en los estilos claros, la tinta y los resaltados.
- **Estilo visual** (`body.st-*`): Cristal, Clásico, Papel (estética de [PaperCSS](https://www.getpapercss.com), ISC, reproducida en CSS propio), Doodle (adaptado de [DoodleCSS](https://github.com/chr15m/DoodleCSS), MIT, con sus bordes incrustados) Boceto (inspirado en [Wired Elements](https://wiredjs.com), solo con CSS: no usa sus componentes web, que obligarían a cambiar el HTML y los eventos de las simulaciones) y Rough (dibujado de verdad con [Rough.js](https://roughjs.com), MIT, el motor que usa Wired Elements por dentro).
- **Estilo Rough**: `sketchy.js` pone a cada panel, tarjeta, botón y campo una imagen de fondo SVG dibujada con Rough.js a su tamaño, con semilla fija por elemento (el trazo no tiembla) y solo se redibuja si cambia el tamaño, el estado o la paleta. Añade dos gráficas a mano: «Tu progreso» en el portal de la asignatura y «Tus mejores notas» en Retos (elementos `.rough-only` con `data-chart`). En la PWA, `vendor/rough.js` se descarga solo al elegir el estilo; en el HTML de un solo archivo va dentro. Se descartó roughViz: pesa unos 350 KB (incluye D3), solo hace gráficas estáticas y no sirve para las simulaciones, que se redibujan continuamente.

Reglas para mantenerlo:

- Los colores van en variables (`--hi`, `--sink`, `--acc`, `--act`, `--panel`…); una paleta nueva es un bloque en `palettes.css` y un estilo nuevo, un archivo `st-*.css` más su nombre en `skin.js` y `settings.js`.
- Las pantallas de las simulaciones (canvas, escenarios SVG, figuras de teoría) se dibujan para fondo oscuro y se mantienen oscuras en los estilos claros, igual que en el PDF.
- Mientras se imprime, `print.js` usa el tema base y luego recupera el elegido: el PDF es idéntico con cualquier estilo.
- Las letras manuscritas (Short Stack, Neucha, Patrick Hand, Patrick Hand SC y Kalam, OFL) no se piden a Google Fonts: en la PWA son archivos de `fonts/` que guarda el service worker, y en el HTML de un solo archivo van incrustadas (unas decenas de KB por letra).

## Cómo añadir un laboratorio

1. Crea `src/<asignatura>/<id>/` copiando la estructura de `maquinas-termicas`.
2. Rellena `lab.json` (en `scripts` van las simulaciones en orden) y `panels.html`: el primer panel es Inicio; los paneles de Teoría y de Retos los añade el build.
3. Escribe los datos (`help.js`, `quiz_bank.js`, `quiz.js`, `figs.js`, `theory.js`, `banco.js`, `print.js`). Los motores del núcleo los leen desde `LAB`. Opcional: `LAB.quizExtra = {mount(el)}` añade un bloque propio al Simulacro PAU. En `lab.json`, `printHead` cambia la cabecera de las páginas del PDF.
4. En `asignatura.json`, el laboratorio con ese `id` pasa solo a «Disponible» en cuanto existe su `lab.json`.
5. `python3 build.py` y las pruebas.

## Progreso del alumnado

Se guarda en el dispositivo con claves `<asignatura>.<laboratorio>.<dato>` (`best`, `theory`, `saberes`), y la configuración visual en `plat.style` y `plat.palette`. Las claves antiguas del laboratorio de Máquinas térmicas (`mt_*`) se migran solas la primera vez.

## Versiones

El build calcula la versión del service worker a partir del contenido: cada publicación nueva se descarga sola en los dispositivos.
