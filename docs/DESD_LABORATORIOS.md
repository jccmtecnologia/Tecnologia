# Desarrollo Digital de 2.º ESO (DESD): laboratorios

**Estado:** DESD (`src/desd/`), materia optativa de **2.º de ESO**, es la séptima asignatura de la plataforma. No debe confundirse con DSDO (Desarrollo Digital de 1.º de Bachillerato): ni el código, ni el catálogo, ni el progreso guardado se comparten.

| Orden | Bloque | Laboratorio | Estado |
|---|---|---|---|
| 1 | A · Uso de entornos virtuales en el aula | `src/desd/aula-virtual/` | disponible (PR DESD-1) |
| 2 | B · Buscar en Internet | `src/desd/buscar-internet/` | disponible (PR DESD-2) |
| 3 | C.1 · Textos y presentaciones | `src/desd/textos-presentaciones/` | disponible (PR DESD-3) |
| 4 | C.2 · Imagen, sonido y vídeo | `src/desd/imagen-sonido-video/` | disponible (PR DESD-4) |
| 5 | D · Programación creativa | `src/desd/programacion-creativa/` | disponible (PR DESD-5) |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de DESD.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24521–24525): 4 competencias, 12 criterios, 4 bloques y 16 saberes.
- Curso: 2.º de ESO, según el Decreto 31/2024 (DOCM n.º 126, 02-07-2024). Ver `docs/investigacion/cotejo-desd.md`.
- El primer criterio de la competencia 2 es **2.1** (DOCM p. 24524), confirmado por el profesor el 24-12-2026.
- Catálogo `src/curriculo/clm-d82-2022/desd.json`: publicado (v0.2.0) con la conformidad general del profesor (decisión del 24-12-2026), sin cotejo docente elemento a elemento. Los laboratorios no lo consumen; sí las páginas de F2 (ver «Evaluación docente»).

## Decisiones del profesor (24-12-2026)

1. Cinco laboratorios, en el orden de la tabla.
2. Profundidad intermedia: unos 9 apartados de teoría, 4 o 5 simulaciones, calculadora si aporta algo, 8 problemas, unas 50 preguntas y 12 retos. Sin PAU y sin niveles: es una materia de un solo curso.
3. Motor propio en cada laboratorio, con copias puntuales e independientes.
4. Programación creativa con bloques propios y el programa equivalente en texto.
5. Sin cuentas ni contraseñas reales. Donde haga falta, se podrá abrir una imagen propia, que se procesa en el navegador y no se envía ni se guarda. Solo la usa el laboratorio C.2.
6. Catálogo publicado al cerrar F1. F2 y los avisos se añadieron el 25-12-2026.
7. Seis fuentes de consulta en `src/desd/consulta.json`. La del Joint Research Centre está en inglés y figura como consulta ampliada.

## Laboratorio A · Aula virtual

Motor puro `auv.js` (objeto global `AUV`). Prueba `tools/test_desd_aul.py`, puerto 8904, regla A68, grupo `DESD`. La regla A69 cubre `src/desd/asignatura.json`. El hilo conductor es Vega, una alumna que llega a un instituto nuevo.

Trabaja los saberes **A.01 a A.04** y, sobre todo, los criterios **1.1**, **1.2** y **1.3**. El Decreto no asigna criterios a bloques: la relación es una propuesta.

| Simulación | Partes |
|---|---|
| 1 · Entrar | A métodos de acceso; B maneras de inventar una contraseña y su resistencia; C recuperar la cuenta en cinco decisiones |
| 2 · Encontrar y entregar | A aula navegable con seis misiones y ruta más corta; B entrega con formato, tamaño, sitio y tiempo de subida |
| 3 · Configurar | A visibilidad del perfil; B lectura (contraste, tamaño, interlineado y ancho) con vista previa; C avisos y agenda de dos semanas |
| 4 · Comunicarse | A elegir el canal; B construir un mensaje por partes; C un foro que se calienta |

Contenido: 9 apartados de teoría (13 con ficha, cuestiones, banco y resumen), cuatro simulaciones, cuatro cálculos, 8 problemas, 50 preguntas y 12 generadores de retos.

No repite las amenazas, los permisos ni las copias de seguridad de TECD (Entorno digital personal) y DSDO (Seguridad digital). Comparte con ellos la idea de contar posibilidades de una contraseña, porque el criterio 1.1 lo pide.

### Límites conocidos

- **Contraseñas:** 1000 nombres, 100 años, 50 000 palabras con 1000 cambios y listas de 2000 palabras son cantidades orientativas. La velocidad de un millón de intentos por segundo también: depende de cómo guarde el servicio las contraseñas. Los límites de 1 día y 100 años son una convención del laboratorio.
- **Recuperación:** describe un procedimiento general. Cada centro y cada plataforma tienen el suyo.
- **Entregas:** velocidad de subida constante, sin cortes. «Por los pelos» son menos de 10 minutos.
- **Perfil:** la visibilidad aconsejada es una recomendación. En muchas aulas virtuales la fija el centro.
- **Lectura:** el contraste usa la fórmula de WCAG 2 (4,5; 3 con letra de 24 px o más). Los 16 px, el interlineado de 1,5 y las 80 letras por línea son recomendaciones de este laboratorio. Las letras por línea suponen que cada una ocupa la mitad de su tamaño.
- **Agenda:** minutos por tarea orientativos; diez días de clase, sin fines de semana.
- **Comunicación:** el canal aconsejado depende de las normas del centro. La temperatura del foro es un modelo para comparar respuestas, no una medida.
- **Teléfonos de ayuda** (017, 116 111, 900 20 20 10): los mismos que en TECD, cotejados el 22-12-2026. Revisarlos cada curso.
- El aula, las personas y los mensajes son inventados. Las contraseñas de muestra se sortean en el navegador y no se guardan.

## Laboratorio B · Buscar en Internet

Motor puro `bui.js` (objeto global `BUI`). Prueba `tools/test_desd_bus.py`, puerto 8905, regla A70, grupo `DESD`. Hilo conductor: la clase de Vega prepara «La Lupa», un programa de radio.

Trabaja los saberes **B.01 a B.04** y, sobre todo, los criterios **2.1**, **2.2** y **2.3**.

| Simulación | Partes |
|---|---|
| 1 · Buscar | A herramienta adecuada; B buscador de 18 páginas con texto libre, operadores y fecha; C cómo se ordenan los resultados |
| 2 · Ajustar y comparar | A ajustes avanzados; B dos buscadores inventados, con coincidencias y ganancia |
| 3 · Comprobar | A dos fuentes fiables y útiles para cada pregunta; B rumores por pistas; C el encuadre de una foto |
| 4 · Usar con permiso | A licencias según el uso; B montar una cita; C detector de copia en un resumen |

Contenido: 9 apartados de teoría (13 con ficha, cuestiones, banco y resumen), cuatro simulaciones, cuatro cálculos, 8 problemas, 50 preguntas y 12 generadores de retos.

Comparte temas con TECD (fuentes, buscador e imágenes con licencia) y DSDO (bulos y licencias), con casos y actividades distintos.

### Límites conocidos

- **Privacidad:** no se conecta a internet. Las dos casillas de texto (búsqueda y resumen) no se envían, no se guardan y nunca se interpretan como HTML.
- **Buscador:** exige todas las palabras y no conoce sinónimos. Quita tildes y la «s» final, así que no une plurales en «-es». El título pesa 3 y el texto, 1. Los operadores son los más comunes; cada buscador real admite los suyos y pueden cambiar.
- **Orden de los resultados:** tres señales inventadas. No representa a ningún buscador real.
- **Fuentes y rumores:** las clasificaciones son propuestas para debatir. Los minutos de cada pista son orientativos.
- **Encuadre:** «parece llena» desde 1,8 veces la densidad real y «parece vacía» hasta la mitad: límites del laboratorio.
- **Licencias:** resumen divulgativo de las Creative Commons, sin valor jurídico. El derecho de cita solo se menciona.
- **Citas:** un estilo sencillo, parecido al APA. Usar el que pida el centro.
- **Detector de copia:** marca tramos de 4 o más palabras iguales. Los límites del 15 % y del 40 % son del laboratorio. No juzga las ideas ni si son ciertas.
- **Inteligencia artificial:** los consejos sobre asistentes son generales; mandan las normas del centro y la edad mínima de cada servicio.

## Laboratorio C.1 · Textos y presentaciones

Motor puro `txp.js` (objeto global `TXP`). Prueba `tools/test_desd_tex.py`, puerto 8906, regla A71, grupo `DESD`. Hilo conductor: la clase de Vega prepara la guía del huerto escolar y la presenta a sexto de Primaria.

Trabaja los saberes **C.01** (procesadores de textos) y **C.02** (presentaciones) y, sobre todo, el criterio **3.1**. El saber C.03 (imagen, sonido y vídeo) queda para el laboratorio C.2.

| Simulación | Partes |
|---|---|
| 1 · Estilos e índice | A herramienta adecuada; B índice automático según los estilos, con sus páginas; C tiempo a mano y con estilos |
| 2 · Maquetar y corregir | A una página que quepa y se lea; B faltas que el corrector no ve |
| 3 · Presentar | A diapositiva con texto propio; B legibilidad desde la última fila; C duración de la charla |
| 4 · Guardar y compartir | A formato para cada archivo; B qué se pierde con cada formato; C lo que diría un lector de pantalla |

Contenido: 9 apartados de teoría (13 con ficha, cuestiones, banco y resumen), cuatro simulaciones, cuatro cálculos, 8 problemas, 50 preguntas y 12 generadores de retos.

Comparte temas con TECD (Comunicación: formatos) y DSDO (Contenidos), con casos distintos. El tamaño en píxeles y el peso de los archivos se dejan para C.2.

### Límites conocidos

- **Privacidad:** la casilla de la diapositiva no se envía, no se guarda y nunca se interpreta como HTML. No hay conexiones externas.
- **Programas:** no se imita ninguno. Los nombres de los menús cambian de uno a otro.
- **Páginas:** la letra media se toma como la mitad de su tamaño (0,52 en las diapositivas) y un 30 % más en mayúsculas. Cada tipo de letra real es distinto, así que el recuento es aproximado.
- **Índice:** el Título 1 ocupa tres líneas y el Título 2, dos. Un título no se queda solo al final de la página.
- **Tiempos:** 10 segundos por título y 15 por cambio de estilo son orientativos.
- **Maquetación:** 11 o 12 puntos, interlineado de 1,1 a 1,5 y márgenes de 2 a 3 cm son recomendaciones habituales, no normas. Mandan las del centro.
- **Corrector:** el simulado solo mira si la palabra existe. Los actuales tienen en cuenta parte del contexto.
- **Diapositivas:** 40 palabras, 24 puntos y contraste de 4,5 son límites del laboratorio. Las pautas WCAG admiten 3 para texto grande.
- **Última fila:** se usa distancia/200 como mínimo y distancia/120 como tamaño cómodo. Son reglas orientativas: influyen la luz, el proyector y la vista.
- **Charla:** 5 segundos por diapositiva, 150 palabras por minuto como máximo y 20 segundos por diapositiva como mínimo son orientativos.
- **Formatos:** se consideran los usos más comunes. Un PDF puede llevar formularios o vídeo, pero no siempre funcionan.
- **Lector de pantalla:** las frases son un resumen escrito; no hay voz, y cada lector lo dice a su manera.

## Laboratorio C.2 · Imagen, sonido y vídeo

Motor puro `isv.js` (objeto global `ISV`). Prueba `tools/test_desd_isv.py`, puerto 8907, regla A72, grupo `DESDB`. Hilo conductor: la clase de Vega vuelve de un día en el humedal y prepara un vídeo corto.

Trabaja el saber **C.03** (imagen, sonido y vídeo) y los criterios **3.1**, **3.2** y **3.3**.

| Simulación | Partes |
|---|---|
| 1 · Imagen | A retocar una foto, de ejemplo o propia, con histograma y recorte; B adaptarla a otro tamaño sin deformar; C comprimir en JPG o PNG |
| 2 · Sonido | A cortar, silenciar y subir el volumen; B mezclar voz y música |
| 3 · Vídeo | A montar seis planos en una línea de tiempo; B cámara lenta y rápida; C subtítulos |
| 4 · Publicar | A herramienta para cada arreglo; B calidad y peso al exportar; C qué se puede publicar |

Contenido: 9 apartados de teoría (13 con ficha, cuestiones, banco y resumen), cuatro simulaciones, cuatro cálculos, 8 problemas, 50 preguntas y 12 generadores de retos.

Comparte temas con DSDO (Contenidos: tamaño y compresión) y TECD (Comunicación: formatos, licencias y foto para un cartel). Aquí se edita: no se repite el cálculo del tamaño sin comprimir ni la resolución de impresión.

### Foto propia

- Se lee con `createImageBitmap`, se reduce a 320 píxeles de lado y se trabaja en memoria. No se conserva el archivo ni su nombre, no se guarda en el navegador y no se envía. No hay botón de descarga.
- La prueba comprueba que no hay envíos, que no cambian `localStorage`, `sessionStorage`, IndexedDB ni las cachés, y que se avisa si el archivo no es una imagen válida.
- Se recomienda una foto en la que no salga nadie. El programa no puede comprobarlo.

### Límites conocidos

- **Material:** la foto, la grabación y los planos los genera el propio laboratorio. No hay fotos ni voces reales. La «voz» es un zumbido.
- **Retoque:** los límites de «oscura», «clara», «sin contraste», «sin color» y «te has pasado» son del laboratorio. En una foto propia son una orientación.
- **Formatos de foto:** los que abra el navegador. HEIC, de algunos móviles, suele fallar, y se avisa.
- **Compresión:** aplica la transformada y la tabla de luz del estándar JPG a los tres colores, y en PNG cuenta píxeles iguales seguidos. El tamaño es una estimación; los programas reales comprimen más.
- **Mezcla:** la relación de 4 a 1 entre voz y música es orientativa. Las pautas WCAG (1.4.7, nivel AAA) piden unos 20 dB, 10 veces.
- **Cámara lenta:** se considera que va a saltos por debajo de 24 imágenes por segundo.
- **Subtítulos:** 37 letras por línea, dos líneas, 15 letras por segundo y 6 segundos como máximo son valores habituales, no normas.
- **Exportar:** los megabits por segundo de cada calidad y los límites de cada destino son ejemplos.
- **Publicar:** los ocho casos son criterios generales, sin valor jurídico. Mandan las normas del centro.

## Laboratorio D · Programación creativa

Motor puro `pcr.js` (objeto global `PCR`). Prueba `tools/test_desd_prg.py`, puerto 8908, regla A73, grupo `DESDB`. Hilo conductor: la clase de Vega prepara «Noche en el parque», una historia con Lumi, una luciérnaga, y Bruno, un búho.

Trabaja los saberes **D.01 a D.05** y los criterios **4.1**, **4.2** y **4.3**.

| Simulación | Partes |
|---|---|
| 1 · Escenario | A familias de bloques; B editor con dos personajes, tres eventos cada uno, 17 bloques, sonido, seis misiones y programa libre, con el programa equivalente en texto |
| 2 · Orden | A seguir un programa y predecir dónde acaba; B decidir con dos condiciones; C condición de parada |
| 3 · Animación | A vuelo suave: salto, espera y disfraces; B melodía de ocho notas y su patrón |
| 4 · Equipo | A tres soluciones para lo mismo; B reparto de seis tareas; C ocho situaciones de grupo |

Contenido: 9 apartados de teoría (13 con ficha, cuestiones, banco y resumen), cuatro simulaciones, cuatro cálculos, 8 problemas, 50 preguntas y 12 generadores de retos.

Comparte temas con TECD (Programación y robótica: tortuga, app y robot), PROR (Programación) y DSDO (Programación en Python). Aquí hay escenario con coordenadas, dos programas a la vez, avisos, disfraces y sonido. El editor es propio: no comparte código con los demás.

### Bloques y texto

- El texto tiene la forma de Python y se puede analizar como tal, pero `lumi`, `bruno` y `juego` son de este laboratorio: no funciona en un Python cualquiera.
- La prueba interpreta ese texto en Python y comprueba, décima a décima, que hace lo mismo que los bloques.
- Cada orden dura 0,1 s, salvo «espera», «di» y «toca». Repetir y decidir no gastan tiempo, salvo en una vuelta vacía. Primero se atiende a Lumi y después a Bruno. Los avisos y los toques llegan en la décima siguiente. Si un evento se repite, su programa vuelve a empezar.
- Límites: 60 bloques, tres niveles, 24 letras por bocadillo y dos minutos de ejecución.

### Límites conocidos

- **Privacidad:** los programas y los textos no se envían ni se guardan. Se pierden al recargar la página; no se puede exportar un programa, solo copiar su texto.
- **Entornos:** no se imita ninguno. Los nombres y los colores de los bloques cambian de uno a otro.
- **Editor:** se maneja tocando o con el teclado, sin arrastrar. No admite crear variables ni bloques propios: solo hay una variable, los puntos.
- **Choques:** cada personaje se trata como un círculo.
- **Animación:** los límites de 8 saltos por segundo, 30 puntos por salto y 40 y 600 puntos por segundo son del laboratorio.
- **Melodías:** solo busca patrones de 1, 2 o 4 notas desde el principio.
- **Comparar soluciones:** contar bloques y cambios es una medida sencilla. En la teoría se pone antes que funcione y se entienda.
- **Reparto:** las duraciones y el máximo de 4 sesiones por persona son un ejemplo.
- **Inteligencia artificial y proyectos públicos:** consejos generales; mandan las normas del centro.

## Evaluación docente (F2)

- `src/desd/f2/correspondencias.json` (en borrador, 13 correspondencias **propuestas**, pendientes de la validación del profesor): 11 amplias y 2 parciales. Cada una dice qué trabaja el laboratorio, qué no y por qué.
- El criterio **3.1** aparece en los dos laboratorios del bloque C, porque cada uno trabaja una parte: textos y presentaciones en C.1, imagen y sonido en C.2. En la calculadora cuenta una sola vez.
- Ningún criterio nombra las licencias ni las citas (saber B.04). El laboratorio B las trabaja, pero no tienen correspondencia propia.
- Con esos datos, `build.py` genera el mapa curricular, la calculadora, «Mis evaluaciones» y la plantilla .xlsx.
- Las simulaciones y los tests no ponen notas por criterio: la evidencia es autoadministrada.
- Prueba: `tools/test_eso_f2.py` (puerto 8903, reglas A66 y A67, grupo `F2`).

## Avisos para el profesorado

`src/desd/f2/avisos.json` reúne lo que necesita revisión docente en los laboratorios: 47 avisos. Estado: **validado** por el profesor el 25-12-2026 (v1.0.0). Validar la lista no cierra los avisos. Funcionamiento común: [PORTALES_F1_F2.md](PORTALES_F1_F2.md).
