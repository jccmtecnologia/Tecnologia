# Plataforma de laboratorios · Tecnología (Castilla-La Mancha)

Un solo código fuente genera:

- `dist/` → la **PWA** con el portal raíz, un portal por asignatura y una página por laboratorio. Se sube tal cual a un hosting estático (GitHub Pages, Cloudflare Pages…).
- `out/` → el **zip** de la PWA, un **HTML de un solo archivo** por laboratorio y del simulacro PAU (funcionan sin servidor y sin conexión) y su **paquete SCORM 1.2** para aulas virtuales Moodle. Los mismos archivos se publican en `dist/descargas/` y se enlazan desde el portal de la asignatura.

```
sh tools/test_all.sh          # genera y pasa todas las pruebas (lo mismo que hace GitHub antes de publicar)
python3 build.py              # genera dist/ y out/
python3 tools/test_equiv.py   # compara Máquinas térmicas con la v9 original (fase 0)
python3 tools/test_func.py    # portal, simulacro, tests, PDF, sin conexión, un solo archivo
python3 tools/test_neumatica.py  # laboratorio de neumática: simulaciones, teoría, retos, simulacro y PDF
python3 tools/test_automaticos.py  # sistemas automáticos: motor (comparado con sympy), simulaciones, editor, simulacro y PDF
python3 tools/test_materiales.py   # materiales y ensayos: modelo, simulaciones, simulacro con unidades, PDF y móvil
python3 tools/test_alterna.py      # corriente alterna: modelo con complejos (comparado con Python), simulaciones, retos, simulacro con unidades, PDF y móvil
python3 tools/test_digital.py      # electrónica digital: motor lógico (Quine-McCluskey comparado por fuerza bruta), simulaciones, editor con retos, simulacro, PDF y móvil
python3 tools/test_estructuras.py  # estructuras: vigas y celosías (comparadas con numpy), simulaciones, retos, simulacro con unidades, PDF y móvil
python3 tools/test_secuencial.py   # electrónica secuencial: biestables, contadores y máquinas de estados (comparados con Python), editor con retos, simulacro, PDF y móvil
python3 tools/test_ligeros.py      # bloques A, E y G: motores (SHA-256 con hashlib, RSA, César, kNN, camino crítico, huella, Conesa… comparados con Python), simulaciones, retos, simulacro, PDF y móvil
python3 tools/test_nucleo.py       # simulacro PAU, profesorado, copia del progreso, buscador, SCORM y accesibilidad (axe-core)
```

Las pruebas usan Playwright con el Chrome del sistema, `sympy` (automáticos), `numpy` (estructuras) y, para la accesibilidad, `axe-core` (`npm install --no-save axe-core@4`). En cada push, el workflow de GitHub pasa la misma suite que `tools/test_all.sh`, repartida en grupos paralelos (uno por runner; la lista está en `tools/ci/mapa_pruebas.json` → `grupos_ci`). **Solo publica en GitHub Pages desde `main` y si todos los grupos pasan.** Si un grupo falla, sube las capturas de su `shots/` como artefacto.

## Laboratorios publicados

| Asignatura | Laboratorio | Contenido |
| --- | --- | --- |
| Tecnología e Ingeniería II | Máquinas térmicas | 6 simulaciones, 20 apartados de teoría, 102 preguntas, 37 retos, 18 problemas |
| Tecnología e Ingeniería II | Neumática e hidráulica | 6 simulaciones (principios, aire comprimido, cilindros, válvulas, 10 circuitos animados, hidráulica), editor libre de circuitos con 9 retos de montaje y calculadora; 17 apartados, 96 preguntas, 19 retos, simulacro PAU opciones a y b, 21 problemas |
| Tecnología e Ingeniería II | Sistemas automáticos | 4 simulaciones (lazo abierto y cerrado con horno y depósito, álgebra de bloques, estabilidad y rango de K, reguladores PID), editor de diagramas de bloques con regla de Mason y 8 retos, calculadora; 16 apartados, 72 preguntas, 15 retos, simulacro PAU opciones a y b, 15 problemas |
| Tecnología e Ingeniería II | Materiales y ensayos | 5 simulaciones (redes BCC y FCC con propiedades, ensayo de tracción con curva σ–ε y descarga, dureza Brinell, Vickers y Rockwell, péndulo de Charpy con transición dúctil-frágil, tratamientos) y calculadora; 17 apartados, 84 preguntas, 18 retos, simulacro PAU del Ejercicio 4 con selector de unidades (4 variantes), 15 problemas |
| Tecnología e Ingeniería II | Corriente alterna | 6 simulaciones (onda senoidal con osciloscopio, fasor y alternador, y reto de lectura; R, L y C con desfases y reactancia frente a f; RLC serie con fasores, triángulos y resonancia; paralelo y mixtos con complejos o Boucherot; potencias de un taller y batería de condensadores; trifásica en estrella y triángulo, de ampliación) y calculadora con números complejos; 18 apartados, 96 preguntas, 18 retos, simulacro PAU de alterna con selector de unidades (4 variantes), 18 problemas |
| Tecnología e Ingeniería II | Electrónica digital combinacional | 6 simulaciones (numeración, BCD y suma binaria; las siete puertas en ASA y DIN con comprobador de Boole; del enunciado a la tabla de verdad y las formas canónicas; Karnaugh de 2 a 4 variables agrupando a mano, con indiferencias; diseño AND-OR, solo NAND, solo NOR y con puertas de dos entradas; bloques combinacionales, de ampliación), editor libre de circuitos con 11 retos y calculadora (Quine-McCluskey); 17 apartados, 96 preguntas, 15 retos, simulacro PAU de digital (4 variantes), 18 problemas |
| Tecnología e Ingeniería II | Estructuras | 6 simulaciones (esfuerzos simples, triangulación y vuelco; reacciones de vigas biapoyadas y en voladizo con cargas puntuales, repartidas, inclinadas y momentos, y grado de estaticidad; diagramas de cortantes, flectores y axiles con ecuaciones por tramos; celosías por el método de los nudos paso a paso; tensión, deformación y coeficiente de seguridad; flexión con perfiles IPE y pandeo de Euler, de ampliación) y calculadora; 18 apartados, 96 preguntas, 16 retos, simulacro PAU de estructuras (4 variantes, con unidades), 18 problemas |
| Tecnología e Ingeniería II | Electrónica digital secuencial | 5 simulaciones (biestables RS con NOR y NAND, RS síncrono, D, JK y T por nivel y por flanco, con PR̅ y CLR̅ y su cronograma; cronogramas para completar flanco a flanco; contadores asíncronos y síncronos, ascendentes y descendentes, de módulo 2ⁿ y N, como divisores de frecuencia; registros de desplazamiento serie, paralelo, en anillo y Johnson; máquinas de estados de Moore, de ampliación), editor de circuitos con reloj y 11 retos, y calculadora; 19 apartados, 96 preguntas, 16 retos, simulacro PAU de electrónica secuencial (4 variantes), 18 problemas |
| Tecnología e Ingeniería II | Sistemas informáticos emergentes | 4 simulaciones (IA: aprendizaje supervisado con kNN y perceptrón, exactitud y matriz de confusión, datos sesgados, k-medias, un chatbot que muestra cómo procesa el lenguaje y clasificador de tipos de aprendizaje; ciberseguridad: fuerza de contraseñas, César con ataque por frecuencias, RSA de juguete, cifrado extremo a extremo, huellas SHA-256, amenazas y cortafuegos con denegación de servicio; big data con 10 080 lecturas de contadores inteligentes, filtros, agregados, correlación, datos erróneos y limpieza; bases de datos centralizadas y distribuidas por fragmentación horizontal, vertical y replicación, quórum W + R > N y cadena de bloques) y calculadora; 17 apartados, 78 preguntas, 14 retos, simulacro con 4 variantes, 12 problemas |
| Tecnología e Ingeniería II | Tecnología sostenible | 3 simulaciones (huella de carbono por fases del ciclo de vida de vasos, botellas y camisetas, con el número de usos a partir del cual compensa el reutilizable; EIA o EAE e informe ecosocial guiado con alternativas, impactos, medidas, ODS y seguimiento; matriz de impactos editable e importancia de un impacto por el método de Conesa) y calculadora; 13 apartados, 58 preguntas, 9 retos, simulacro con 4 variantes, 9 problemas |
| Tecnología e Ingeniería II | Proyectos de investigación y desarrollo | 4 simulaciones (trabajo en equipo: diagrama de Ishikawa, OKR, mapa de empatía, retrospectiva y ágil o en cascada; tablero Kanban con límite WIP, diagrama de flujo acumulado y ley de Little, y sprints de Scrum con gráfico de quemado; Gantt con camino crítico, holguras y retrasos, y PERT con probabilidad de cumplir el plazo; documentos del proyecto, presupuesto con PEM, PEC e IVA, y referencias UNE-ISO 690 y APA) y calculadora; 15 apartados, 70 preguntas, 12 retos, simulacro con 4 variantes, 12 problemas |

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
          chart.js (gráficas de barras «Tu progreso» y «Tus mejores notas» en los demás estilos, con los colores de la paleta)
          nav.js   (pestañas)       svg.js   (utilidades de figuras)
          theory.js (recorrido teórico)    print.js (PDF extendido y resumido)
          quiz.js  (tests, retos, simulacro, prueba general)
          banco.js (banco de problemas)    help.js  (ayudas ? e ⓘ)
          pwa.js   (instalación, atajos #pestaña, #pau, #teoria:<apartado> y #problema:<id>)
          pau.js   (simulacro PAU completo y modo profesorado)   backup.js (copia del progreso, en el menú ⚙)
          pau_auto.js (respuestas en pantalla y autocorrección del simulacro)
          search.js (buscador del portal)    scorm.js (solo en los paquetes SCORM)
    fonts/  letras manuscritas de los estilos claros (woff2, OFL.txt)
    vendor/ rough.js (Rough.js 4.6.6, MIT) · prism.js (Prism 1.30.0, MIT; colores del código, solo en las páginas con «codigo»). Licencias: LICENCIAS_TERCEROS.md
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
    alterna/                    mismo esquema, más:
      alterna.js                CA: números complejos, impedancias, circuitos serie, paralelo y mixtos, potencias (Boucherot),
                                corrección del factor de potencia y trifásica; formato binómico y polar y lectura de complejos
      figs.js                   FIG: esquemas, fasores, triángulos y osciloscopio; va en `scripts` porque lo usan las simulaciones
                                (el build no lo vuelve a cargar con la teoría)
      evau.js                   LAB.quizExtra: ejercicio de alterna (serie, paralelo, potencias u onda) con valor + unidad
    digital-combinacional/      mismo esquema, más:
      logic.js                  LG: lectura de expresiones (A', ¬A, !A, ~A, /A, ⊕), tablas de verdad, formas canónicas,
                                Quine-McCluskey con cobertura mínima exacta, síntesis AND-OR, NAND, NOR y de dos entradas, bases y BCD
      figs.js                   FIG: puertas en simbología ASA o DIN (selector común guardado en el dispositivo), circuitos, mapas de Karnaugh
      sims_editor.js            editor libre de circuitos lógicos con 11 retos (solo NAND, solo NOR, número máximo de puertas)
      evau.js                   LAB.quizExtra: ejercicio de digital (numeración, enunciado, Karnaugh o solo NAND); una expresión
                                equivalente pero no mínima vale la mitad
    estructuras/                mismo esquema, más:
      est.js                    ES: vigas isostáticas (reacciones, V, M y N por secciones, máximos), celosías (método de los nudos con
                                el orden de resolución), secciones (rectangular, circular, tubo, IPE), materiales y pandeo de Euler
      vb.js, vtxt.js            constructor de vigas con cargas editables y textos de las ecuaciones de equilibrio y por tramos
      evau.js                   LAB.quizExtra: ejercicio de estructuras (viga apoyada, voladizo, celosía o tirante) con valor + unidad
    digital-secuencial/         mismo esquema; util.js, logic.js, dl.js y gates.js (las puertas) son enlaces a los del laboratorio combinacional
      seq.js                    SQ: biestables (funciones características, excitación), simulación por cuartos de periodo de los cronogramas,
                                contadores, diseño de contadores síncronos, registros, máquinas de estados y simulación del editor con reloj
      figs.js                   amplía FIG con biestables, cronogramas, contadores, registros y diagramas de estados
    informaticos/               mismo esquema; kit.js (tablas, clasificadores, gráficos de barras), pauq.js (simulacro con desplegables,
                                casillas y valor + unidad) y lab.css son comunes a los tres laboratorios de los bloques A, E y G
      emer.js                   EM: kNN, perceptrón, k-medias, chatbot, contraseñas, César, RSA, SHA-256, cortafuegos, big data,
                                réplicas con quórum, cadena de bloques y bases de datos distribuidas
    proyectos/                  mismo esquema; kit.js, pauq.js, lab.css y util.js son enlaces a los de informaticos/
      proy.js                   PJ: camino crítico (CPM), PERT, Kanban, Scrum, OKR, presupuesto y referencias
    sostenible/                 mismo esquema, con los mismos enlaces
      sost.js                   SO: huella de carbono por fases, amortización de reutilizables, Conesa, matrices de impactos y ODS
tools/                          generadores de bancos de problemas (verificados con Python), estadísticas, pruebas
  pau_data.js                   bancos de problemas de una asignatura para el simulacro PAU (dibuja las figuras y separa apartados)
  search_index.js               índice del buscador del portal (teoría y problemas)
  gen_claves_pau.py             claves del simulacro en pantalla (comprobadas con las soluciones de los bancos) → src/tei2/pau_claves.json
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
5. Declara en `lab.json` todo lo que usa: `scripts` (cargados en ese orden) y, en `libs`, los motores propios que deben cargar también `tools/stats.js` y `tools/search_index.js`. Ningún archivo de la carpeta queda sin declarar (`tools/test_aislamiento.py`).
6. `python3 build.py` y las pruebas. Para probar solo una asignatura: `python3 build.py --subjects tei1 --dist /tmp/v/dist --out /tmp/v/out` (distribución de validación, no publicable).

Las garantías de aislamiento entre laboratorios, asignaturas y F1/F2, y lo que todavía no se garantiza, están en [docs/ARQUITECTURA_MODULAR.md](docs/ARQUITECTURA_MODULAR.md).

## Simulacro PAU y modo profesorado

`<asignatura>/pau/` (y `TEI2_simulacro_PAU_un_archivo.html`) monta un examen completo con los bancos de problemas de los laboratorios. La estructura va en `asignatura.json` → `pau`: ejercicios, laboratorio de cada uno, qué grupos o problemas entran en la opción a y en la b (o `comp` si es competencial), minutos, instrucciones y penalización por unidades.

- **Alumnado:** elige opción, resuelve en papel con cuenta atrás y, al entregar, se corrige por apartados (completo, a medias, mal) con la rúbrica y la penalización global por unidades de la UCLM. Las notas quedan en un historial.
- **En pantalla (autocorrección):** el alumnado escribe sus resultados en «Tus respuestas» y al entregar se corrigen solos. Cada apartado usa el formato que mejor le va: valor y desplegable de unidades, varios valores sin orden (polos), expresión escrita (S/E, ecuación característica, comparada numéricamente), rango de K, un desplegable por elemento (nombrar componentes, emparejar), casillas de afirmaciones o la respuesta completa en un desplegable. Los números admiten un 1 % de error y cualquier unidad válida de la magnitud; una unidad de otra magnitud o vacía cuenta como error de unidades; los resultados encadenados se recalculan con los resultados anteriores del alumno. La corrección rellena la rúbrica y el contador de unidades, que se pueden ajustar.
- **Claves:** `tools/gen_claves_pau.py` define las respuestas de los 509 apartados de los 174 problemas y genera `src/tei2/pau_claves.json`. Los 33 problemas de los bloques A, E y G no entran en el simulacro (`"simulacro": false` en `asignatura.json`): se quedan en sus laboratorios, y sus claves sirven para comprobar las soluciones de sus bancos. Comprueba que cada resultado numérico coincide con la solución publicada del banco y que ningún apartado se queda sin clave; `tools/test_all.sh` lo ejecuta antes de las pruebas. Al añadir un problema a un banco hay que escribir su clave: si falta, el generador avisa y las pruebas no pasan.
- **Fuera del modelo (extra):** pestaña aparte con un ejercicio suelto de los temas que el modelo de examen no trae (estructuras, corriente alterna y electrónica combinacional y secuencial, sin los problemas de ampliación), en pantalla o en papel, con su rúbrica y un historial propio que no se mezcla con el de los simulacros. Se configura en `pau.extra` (nombre y etiqueta de la pestaña, laboratorios y grupos).
- **Profesorado:** examen con portada de instrucciones, hasta 4 versiones, solucionario con rúbrica y figuras en blanco para ahorrar tinta; y hojas de problemas de cualquier laboratorio, con las soluciones al final, debajo de cada problema o sin ellas.
- **Código del examen** (p. ej. `K7P2-QX9A`): guarda qué problema va en cada hueco y lleva una letra de control. El mismo código abre el mismo examen en el simulacro: el profesorado reparte el examen impreso y el alumnado lo corrige en su móvil. Para que los códigos antiguos sigan valiendo, **los problemas nuevos se añaden al final** de cada banco y de cada lista de `pau`.
- **Motor PAU v2 (en desarrollo):** el alcance, las salvaguardas y los límites estadísticos del sorteo se describen en [docs/PAU_V2_SORTEO.md](docs/PAU_V2_SORTEO.md). La selección garantiza factibilidad y ausencia de repeticiones, no uniformidad entre todas las asignaciones completas válidas.

## Aula virtual (EducamosCLM y otros Moodle)

Cada laboratorio y el simulacro se generan también como paquete SCORM 1.2 (`*_SCORM.zip`: `imsmanifest.xml` + el HTML de un solo archivo). En el curso: *Añadir una actividad o un recurso → Paquete SCORM* y se sube el .zip sin descomprimir. Al abrirlo queda completado y la mejor nota de la prueba general del laboratorio, o del simulacro PAU guardado, pasa al calificador (0–100).

## Progreso del alumnado

Se guarda en el dispositivo con claves `<asignatura>.<laboratorio>.<dato>` (`best`, `theory`, `saberes`; el simulacro usa `<asignatura>.pau.hist` y `.cur`, y «Fuera del modelo», `.xhist` y `.xcur`), y la configuración visual en `plat.style` y `plat.palette`, común a todas las asignaturas. Las claves antiguas del laboratorio de Máquinas térmicas (`mt_*`) se migran solas la primera vez; solo las ve TI II.

**Copia del progreso** (⚙ → Tu progreso): en un laboratorio o portal de una asignatura abarca solo sus claves y las de apariencia; en el portal raíz, las de todas. Descarga un archivo JSON o copia un texto (`LABSCLM1.…`) para pasarlo a otro dispositivo. Al restaurar se combina con lo que ya hay: en las notas se queda la mejor, las casillas de teoría marcadas en cualquiera de las dos copias quedan marcadas y los historiales se juntan sin repetir. Lo que está a medias (un simulacro, `.cur`, o un ejercicio de «Fuera del modelo», `.xcur`) no se combina nunca: se conserva entero el de este dispositivo, y el de la copia solo se trae si aquí no hay ninguno (`tools/test_backup.py`). No hay cuentas ni seguimiento: todo queda en el dispositivo.

## Accesibilidad

Enlace «Saltar al contenido», foco visible, etiquetas asociadas a todos los campos (el build las une con `for`), `<canvas>` con nombre como imagen, grupos del diagrama de bloques manejables con teclado y respeto a `prefers-reduced-motion`. `test_nucleo.py` pasa axe-core por portales, simulacro y todas las pestañas de los laboratorios, y comprueba el contraste en los estilos claros. axe no puede medir el contraste sobre los fondos con degradado de los estilos oscuros (los deja «sin decidir»), así que ahí la comprobación automática no es completa.

## Versiones

El build calcula la versión del service worker a partir del contenido: cada publicación nueva se descarga sola en los dispositivos.

## Tecnología e Ingeniería I

Asignatura nueva (`src/tei1/`) con un laboratorio disponible, corriente continua (bloque D, criterio 4.2), y dos anunciados (mecanismos y programación). Qué garantiza y qué no, en [docs/TEI1_AISLAMIENTO.md](docs/TEI1_AISLAMIENTO.md); la política común, en [docs/ARQUITECTURA_MODULAR.md](docs/ARQUITECTURA_MODULAR.md).

## Build: completo y de validación

- `python3 build.py`: distribución **completa y publicable** en `dist/` y `out/`. Es la única que usan `tools/test_all.sh` y el CI.
- `--subjects a,b` (solo esas asignaturas) y `--tolerante` (un laboratorio que no compila se marca «no disponible» y el resto se genera) producen una distribución **de validación**: exigen `--dist` y `--out` propios, **fuera del repositorio** (se rechazan `docs/`, `tools/`, subcarpetas de `dist/` u `out/`, el propio repositorio y sus carpetas madre), no pueden escribir en `dist/` ni `out/` y dejan `BUILD_VALIDACION.json` (`"publicable": false`) dentro de la distribución y de su zip. El modo tolerante solo se activa con la opción, nunca por una variable de entorno.
- Todo se genera en carpetas temporales (`*.construyendo`) que solo sustituyen a las de destino si el build termina bien: un build fallido deja intacta la distribución anterior. `dist/` y `out/` se sustituyen juntos con respaldo (`*.previa`) y, si falla un paso, se restauran los dos anteriores; no es atómico ante una interrupción brusca (límites en [docs/ARQUITECTURA_MODULAR.md](docs/ARQUITECTURA_MODULAR.md), §7 y §9). Una `asignatura.json` mal formada se diagnostica antes de escribir nada.
- Un laboratorio cuya indexación para el buscador falla se trata como un laboratorio roto: no queda «disponible» ni en modo normal ni en tolerante.
- `tools/test_all.sh`: toda prueba del bucle es obligatoria (si falta, falla); solo `test_equiv` es opcional y, si no se ejecuta, se escribe `OMITIDA` y no cuenta como PASS.
