# Desarrollo Digital de 2.º ESO (DESD): laboratorios

**Estado:** DESD (`src/desd/`), materia optativa de **2.º de ESO**, es la séptima asignatura de la plataforma. No debe confundirse con DSDO (Desarrollo Digital de 1.º de Bachillerato): ni el código, ni el catálogo, ni el progreso guardado se comparten.

| Orden | Bloque | Laboratorio | Estado |
|---|---|---|---|
| 1 | A · Uso de entornos virtuales en el aula | `src/desd/aula-virtual/` | disponible (PR DESD-1) |
| 2 | B · Buscar en Internet | `src/desd/buscar-internet/` | disponible (PR DESD-2) |
| 3 | C.1 · Textos y presentaciones | — | pendiente |
| 4 | C.2 · Imagen, sonido y vídeo | — | pendiente |
| 5 | D · Programación creativa | — | pendiente |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de DESD.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24521–24525): 4 competencias, 12 criterios, 4 bloques y 16 saberes.
- Curso: 2.º de ESO, según el Decreto 31/2024 (DOCM n.º 126, 02-07-2024). Ver `docs/investigacion/cotejo-desd.md`.
- El primer criterio de la competencia 2 es **2.1** (DOCM p. 24524), confirmado por el profesor el 24-12-2026.
- Catálogo `src/curriculo/clm-d82-2022/desd.json`: `borrador` v0.1.0. Los laboratorios no lo consumen y DESD no tiene F2.

## Decisiones del profesor (24-12-2026)

1. Cinco laboratorios, en el orden de la tabla.
2. Profundidad intermedia: unos 9 apartados de teoría, 4 o 5 simulaciones, calculadora si aporta algo, 8 problemas, unas 50 preguntas y 12 retos. Sin PAU y sin niveles: es una materia de un solo curso.
3. Motor propio en cada laboratorio, con copias puntuales e independientes.
4. Programación creativa con bloques propios y el programa equivalente en texto.
5. Sin cuentas ni contraseñas reales. Donde haga falta, se podrá abrir una imagen propia, que se procesa en el navegador y no se envía ni se guarda. El laboratorio A no lo necesita.
6. Catálogo publicado al cerrar F1; F2 y avisos, después.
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
