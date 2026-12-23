# Desarrollo Digital (DSDO): laboratorios y aislamiento

**Estado:** Desarrollo Digital (`src/dsdo/`), materia optativa de 1.º de Bachillerato (Decreto 83/2022), es la tercera asignatura de la plataforma.

- **Disponibles:** Redes y sistemas interconectados (bloque B, criterios 1.2 y 2.1), Dispositivos y sistemas operativos (bloque A, criterios 1.1 y 1.3), Programación de dispositivos (bloque D, criterios 4.1 y 4.2), Seguridad digital (bloque E, criterios 5.1, 5.2 y 5.3), Producción digital de contenidos (bloque C, criterios 3.1, 3.2 y 3.3) y Ciudadanía digital (bloque F, criterios 6.1, 6.2 y 6.3). El campo `criterio` de cada `lab.json` los declara todos: entre los seis laboratorios cubren los 15 criterios de la materia.
- Los seis laboratorios, uno por bloque, están disponibles; quedan el catálogo curricular y las funcionalidades F2 de la asignatura.

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de Desarrollo Digital.

## Decisiones del profesor (12-12-2026)

1. Un laboratorio por bloque de saberes (A a F).
2. Orden: B → A → D → E, y después C y F.
3. Todos los laboratorios completos (teoría, simulaciones, calculadora, banco, test de al menos 10 preguntas por apartado, retos, ayuda e impresión). Sin simulacro: la materia no tiene prueba de acceso asociada.
4. Programación (bloque D): copia deliberada e independiente del intérprete del laboratorio de Programación de TI I. Un cambio en TI I no afecta a Desarrollo Digital.
5. Catálogo curricular y F2 (correspondencias, profesorado, calculadora) al final de los seis laboratorios.
6. Entrega: la primera PR crea la asignatura junto con el laboratorio B, para no publicar una asignatura vacía; después, una PR por laboratorio.
7. Valores heredados de TI I: asignatura independiente, `"accesosDirectos": false` (no aporta accesos directos a la PWA), laboratorios que no consumen el catálogo y sin cambios en TI I, TI II, F1, PAU ni F2.
8. Textos del núcleo (NUC-PAU): en las asignaturas sin PAU, el botón del banco dice «Problemas resueltos» y los apuntes no nombran la PAU.
9. DSDO-7 (formulario de las 21:05): publicar ya el catálogo con conformidad general, sin revisión elemento a elemento; F2 completo (mapa curricular, calculadora y Mis evaluaciones, como TI II); autonomía hasta fusionar con CI verde, tocando el núcleo de F2 solo en lo imprescindible.

## Qué contiene

- `src/dsdo/asignatura.json`: bloques A–F y los seis laboratorios (los anunciados llevan su icono, título y descripción para la tarjeta «próximamente»).
- `src/dsdo/redes/`:
  - Teoría: 13 apartados (internet y capas TCP/IP, servicios en línea, direcciones y NAT, subredes, redes locales, tipos de conexión, configuración del router, velocidad, IoT, cuestiones resueltas, banco y resumen).
  - Cuatro simulaciones: direcciones IP y máscaras (32 bits, red, difusión, rango, misma red), red doméstica (router con DHCP y cuatro dispositivos con IP automática o fija, diagnóstico y tres escenarios), servicios en línea y velocidad (reparto de la conexión y tiempo de descarga) e IoT (volumen de datos y panel de 24 h con alarmas por umbral).
  - Calculadora de seis cálculos: unidades de datos (SI y binarias), tiempo de transferencia, subred de una dirección, máscara para N equipos, consumo de streaming y datos de un sistema IoT.
  - Banco de 8 problemas, 62 preguntas y 15 generadores de retos. Ayudas e impresión.
  - Motor propio `net.js` (funciones puras), declarado en `libs`.
- `src/dsdo/dispositivos/` (PR DSDO-2):
  - Teoría: 13 apartados (Von Neumann y rendimiento, representación de la información, memoria y almacenamiento, placa base y periféricos, montaje y averías, móviles e IoT, sistemas operativos, instalación, configuración, cuestiones resueltas, banco y resumen).
  - Cuatro simulaciones: arquitectura (ciclo de instrucción en 4 fases y rendimiento teórico de CPU y RAM), datos y almacenamiento (cambio de base, tamaño de imágenes, capacidad en GB y GiB, tiempo de copia por interfaz), montaje y averías (compatibilidad de zócalo, memoria y fuente con componentes ficticios; diagnóstico de seis averías) y sistemas operativos (requisitos mínimos oficiales de Windows 11, Ubuntu Desktop 26.04 LTS y ChromeOS Flex consultados en diciembre de 2026, sistema de archivos de un pendrive y permisos de Linux).
  - Calculadora de seis cálculos (cambio de base, imagen, ancho de banda de la RAM, batería, fuente y permisos), banco de 8 problemas, 62 preguntas y 15 generadores de retos. Motor propio `dev.js`, declarado en `libs`.
- `src/dsdo/programacion/` (PR DSDO-3):
  - Teoría: 14 apartados (herramientas, estructura de un programa, datos y operadores, condicionales y bucles, funciones, diagramas de flujo, pseudocódigo, algoritmos, diseño de aplicaciones, pruebas y depuración, cuestiones resueltas, banco y resumen).
  - Cuatro simulaciones: editor con ejecución paso a paso (7 ejemplos o código propio), seis diagramas de flujo recorridos símbolo a símbolo y comparados con su programa en Python, ordenación (burbuja y selección) y búsqueda (lineal y binaria), y seis funciones con error para clasificar (sintaxis, ejecución, lógico) con sus casos de prueba.
  - Calculadora de seis cálculos (expresión, range, comparaciones de búsqueda y de ordenación, tabla de verdad, MCD por Euclides), banco de 8 problemas, 62 preguntas y 15 generadores de retos.
  - `prog.js` es una **copia deliberada e independiente** del intérprete de TI I (`src/tei1/programacion/prog.js` en `168ab06`), con una cabecera que lo indica; `alg.js` es el motor propio (algoritmos y diagramas). Un cambio en el intérprete de TI I no selecciona ni afecta a esta prueba, y al revés.
- `src/dsdo/seguridad/` (PR DSDO-4):
  - Teoría: 13 apartados (amenazas, defensa por capas, contraseñas y verificación en dos pasos, cifrado y resúmenes, fraudes, privacidad, identidad y huella digital, bienestar digital, violencia digital y ayuda (017 de INCIBE, 112), cuestiones resueltas, banco y resumen).
  - Cuatro simulaciones: medidor de contraseñas (conjunto, entropía, patrones, entropía efectiva y tiempo de ataque en línea o con resumen robado), cifrado (César con su ataque por fuerza bruta y resumen SHA-256 con efecto avalancha bit a bit), detector de fraudes (seis mensajes de entidades ficticias y análisis de enlaces) y privacidad (riesgo de un perfil y tiempo de pantalla).
  - Calculadora de seis cálculos (entropía, tiempo de ataque, PIN, César, SHA-256 y códigos de un solo uso), banco de 8 problemas, 62 preguntas y 15 generadores de retos. Motor propio `sec.js` con SHA-256 propio en JavaScript, declarado en `libs`.
  - Todas las entidades son ficticias («Banco Ejemplo», «Paquetería Rápida»); los enlaces usan el dominio reservado `.example` y direcciones IP de documentación. El laboratorio no guarda ninguna contraseña escrita.
- `src/dsdo/contenidos/` (PR DSDO-5):
  - Teoría: 14 apartados (fuentes de información, hoja de cálculo, funciones y errores, bases de datos y SQL, imagen, sonido, vídeo, modelado e impresión 3D, animación y realidad virtual y aumentada, publicación en línea, cuestiones resueltas, banco y resumen), 9 figuras.
  - Cuatro simulaciones: hoja de cálculo de 6 × 8 celdas con fórmulas al estilo español (SUMA, PROMEDIO, MAX, MIN, CONTAR, CONTAR.SI, SI, REDONDEAR, ABS; referencias relativas, absolutas y mixtas; copia de fórmulas; seis tipos de error), fiabilidad de fuentes y consultas SQL a una biblioteca inventada de 15 libros, tamaño de imagen, sonido y vídeo con compresión y subida a una plataforma inventada, y volumen, impresión 3D y animación por fotogramas clave.
  - Calculadora de seis cálculos, banco de 8 problemas, 62 preguntas y 15 generadores de retos. Motor propio `cont.js` (analizador de fórmulas en árbol, consultas, multimedia y 3D), declarado en `libs`.
- `src/dsdo/ciudadania/` (PR DSDO-6):
  - Teoría: 14 apartados (libertad de expresión y netiqueta, noticias falsas, propiedad intelectual y licencias, software libre, datos personales y obsolescencia programada, inteligencia artificial, sesgos, gestiones administrativas, comercio electrónico, huella de carbono digital, cuestiones resueltas, banco y resumen), 8 figuras.
  - Cuatro simulaciones: noticias falsas (6 titulares inventados para clasificar y modelo de difusión con número de reproducción y verificación), licencias Creative Commons (constructor y combinación de dos obras con la tabla de compatibilidad), un detector automático de bulos con 40 mensajes inventados (umbral, matriz de confusión por grupos y brecha de falsos positivos con datos desequilibrados o equilibrados) y trámites y huella (factura con tres tipos de IVA, descuento y redondeo al céntimo; huella de carbono anual con valores orientativos editables).
  - Calculadora de seis cálculos, banco de 8 problemas, 62 preguntas y 15 generadores de retos. Motor propio `ciu.js`, declarado en `libs`.
- `src/platform.json` añade `dsdo` después de `tei1`.
- `tools/test_dsdo_redes.py`, `tools/test_dsdo_dispositivos.py`, `tools/test_dsdo_programacion.py`, `tools/test_dsdo_seguridad.py`, `tools/test_dsdo_contenidos.py` y `tools/test_dsdo_ciudadania.py`, obligatorias en `tools/test_all.sh` y registradas en el mapa de CI (`global_test_set`, `suite_tests`, grupo `DSDO`). Un cambio solo en `src/dsdo/redes/` selecciona `test_dsdo_redes`, `test_aislamiento` y `test_build_seguro` (regla A29); uno en `src/dsdo/dispositivos/`, `test_dsdo_dispositivos` con las dos mismas (regla A30); uno en `src/dsdo/programacion/`, `test_dsdo_programacion` (regla A31); uno en `src/dsdo/seguridad/`, `test_dsdo_seguridad` (regla A32); uno en `src/dsdo/contenidos/`, `test_dsdo_contenidos` (regla A33); uno en `src/dsdo/ciudadania/`, `test_dsdo_ciudadania` (regla A34); `src/dsdo/asignatura.json` es configuración compartida (regla A28, global); cualquier otra ruta bajo `src/dsdo/` cae en la regla conservadora A20 hasta que su laboratorio tenga regla propia.
- `build.py` no cambia: la asignatura se genera con el mecanismo común.

## Garantías demostradas (pruebas locales)

| Garantía | Prueba |
|---|---|
| El motor coincide con el módulo `ipaddress` de Python en 500 direcciones y prefijos (red, difusión, rango, equipos, máscara, tipo), y en la máscara para N equipos | `test_dsdo_redes` |
| La simulación 1 coincide con `ipaddress` en 40 direcciones, incluida la comprobación de misma red y los casos límite (dirección no válida, de red y de difusión) | `test_dsdo_redes` |
| El diagnóstico de la red doméstica coincide con un modelo independiente en los tres escenarios y en 60 redes aleatorias (DHCP, IP fijas, conflictos, puerta de enlace, rango agotado) | `test_dsdo_redes` |
| El reparto de la conexión, los tiempos de descarga, el volumen de datos IoT y las alarmas coinciden con modelos independientes | `test_dsdo_redes` |
| Calculadora, banco de problemas, cuestiones resueltas y 200 enunciados de retos coinciden con modelos independientes | `test_dsdo_redes` |
| Funciona en móvil (360 px) y como archivo único sin servidor | `test_dsdo_redes`, `test_dsdo_dispositivos` |
| El motor de dispositivos coincide con `bin`, `hex` y `oct` de Python en 500 números, con `stat.filemode` en los 512 permisos y con un modelo independiente en los 768 montajes posibles | `test_dsdo_dispositivos` |
| Las cuatro simulaciones, la calculadora, el banco, las cuestiones resueltas y 200 enunciados de retos de dispositivos coinciden con modelos independientes (requisitos de los tres sistemas en 50 equipos, sistema de archivos en 40 casos) | `test_dsdo_dispositivos` |
| El intérprete de programación es una copia propia (no un enlace) y da la misma salida o el mismo tipo de error que Python real en los 7 ejemplos y en 6 programas de prueba; los 6 diagramas de flujo coinciden con su programa ejecutado en Python con 25 entradas aleatorias cada uno; las 6 funciones con error se comportan igual que en Python; ordenación, búsqueda, calculadora (frente a `eval`, `range` y `math.gcd`) y 210 enunciados de retos coinciden con modelos independientes | `test_dsdo_programacion` |
| El SHA-256 propio coincide con `hashlib` en 162 textos (vacío, acentos, emoji, límites de bloque de 55, 56, 64 y 119 caracteres); la entropía, los patrones y el nivel coinciden con un modelo independiente en 300 contraseñas y en las 30 contraseñas comunes; César coincide en 200 casos y el análisis de enlaces con `urllib.parse` en 70 URL | `test_dsdo_seguridad` |
| Las cuatro simulaciones, la calculadora, el banco, las cuestiones resueltas y 150 enunciados de retos de seguridad coinciden con modelos independientes; ningún enlace apunta a un dominio real; no se guarda ninguna contraseña | `test_dsdo_seguridad` |
| La hoja de cálculo coincide con un analizador de fórmulas independiente escrito en Python en 3754 fórmulas de 222 hojas (2 de ejemplo y 220 aleatorias, con los 6 tipos de error); la copia de fórmulas coincide en 309 casos; 402 consultas (filtros, Y/O, orden, campos y SQL) y las 64 combinaciones de fiabilidad coinciden con el modelo | `test_dsdo_contenidos` |
| Las cuatro simulaciones, la calculadora, los ejemplos de la teoría, el banco, las cuestiones resueltas y 150 enunciados de retos de contenidos coinciden con modelos independientes | `test_dsdo_contenidos` |
| Las 49 combinaciones de licencias coinciden con la tabla de compatibilidad de Creative Commons escrita a mano en la prueba; 400 difusiones, las métricas del detector con 101 umbrales en los dos conjuntos de datos, 400 facturas (con decimal exacto y redondeo al céntimo) y 200 huellas coinciden con modelos independientes | `test_dsdo_ciudadania` |
| Las cuatro simulaciones, la calculadora, los ejemplos de la teoría, el banco, las cuestiones resueltas y 150 enunciados de retos de ciudadanía coinciden con modelos independientes | `test_dsdo_ciudadania` |
| Los artefactos de TI II y de TI I no cambian al añadir Desarrollo Digital; Desarrollo Digital es idéntica en el build completo y en el selectivo, y solo existe cuando se pide | `test_aislamiento` B |
| El manifiesto de la PWA no cambia (Desarrollo Digital no aporta accesos directos) | `test_aislamiento` B |
| Desarrollo Digital guarda con el prefijo `dsdo.`; su copia del progreso no lleva claves de TI I ni de TI II, y restaurar allí no las escribe | `test_aislamiento` B (navegador) |
| Los laboratorios no consumen el catálogo `dsdo.json`: alterarlo no cambia ningún artefacto; no se genera página de profesorado | `test_aislamiento` C |

## F2 de Desarrollo Digital (DSDO-7)

- `src/curriculo/clm-d83-2022/dsdo.json` pasa a **publicado** (v0.2.0). En `pendientesDocentes` consta que la conformidad fue general, sin cotejo docente elemento a elemento.
- `src/dsdo/f2/correspondencias.json` (en borrador, 15 correspondencias **propuestas**): cada criterio, con el laboratorio de su bloque; el criterio 1.2 (conectar y gestionar dispositivos en línea), con Redes. Cada correspondencia declara lo que se trabaja, lo que no (y por qué), la justificación, la evidencia potencial (objetiva autoadministrada: tests y retos) y su alcance (9 amplias y 6 parciales, deducidas de sus componentes). Una entrada SCORM por laboratorio.
- El campo `criterio` de cada `lab.json` declara ahora todos sus criterios (paridad exigida por el validador de correspondencias): Redes 1.2 y 2.1; Dispositivos 1.1 y 1.3; Programación 4.1 y 4.2; Seguridad 5.1, 5.2 y 5.3; Contenidos 3.1, 3.2 y 3.3; Ciudadanía 6.1, 6.2 y 6.3.
- El build genera, con el mecanismo común de TI II, `dsdo/profesorado/` (mapa curricular), `dsdo/profesorado/calculadora/`, `dsdo/profesorado/evaluaciones/` y `descargas/DSDO_plantilla_evaluacion_criterios.xlsx`. No hay vista PAU.
- Cambios imprescindibles en el núcleo de F2: `build.py` valida el catálogo con el validador común (`tools/validar_catalogos.py`) salvo el de TI II, que conserva el suyo, y marca `sinPAU` en los datos del mapa de las asignaturas sin PAU; `src/f2/profesorado.js` muestra entonces «Bloque de saberes» en lugar de «Código PAU» (TI II no cambia).
- Prueba `tools/test_dsdo_f2.py` (regla A35 para `src/dsdo/f2/` y A36 para el catálogo de DSDO; también la seleccionan los cambios en `src/f2/` y en el motor).

## Pendiente

- **Cotejo docente detallado** del catálogo (publicado con conformidad general) y **validación** de las 15 correspondencias propuestas.
- Los consumos y factores de emisión del laboratorio de ciudadanía digital son orientativos: revisarlos en cada curso.
- Los requisitos mínimos de los sistemas operativos cambian con cada versión: revisarlos en cada curso.
- El selector de CI clasifica `src/dsdo/` con el ámbito informativo «otros» (`classify_scope` de `tools/ci/seleccionar_pruebas.py`); no cambia qué pruebas se seleccionan.

## Avisos para el profesorado

`src/dsdo/f2/avisos.json` reúne lo que necesita revisión docente en los laboratorios. Estado: **propuesta**, pendiente de que el profesor valide la lista (v1.0.0, 23-12-2026). Funcionamiento común: [PORTALES_F1_F2.md](PORTALES_F1_F2.md).
