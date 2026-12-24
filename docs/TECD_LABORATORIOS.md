# Tecnología y Digitalización (TECD): laboratorios

**Estado:** TECD (`src/tecd/`), materia de **1.º y 3.º de ESO**, es la sexta asignatura de la plataforma.

| Bloque | Laboratorio | Estado |
|---|---|---|
| A.1 · Electricidad y electrónica básica | `src/tecd/electricidad/` | disponible (PR TECD-1) |
| A.2 · Estructuras y mecanismos | `src/tecd/estructuras-mecanismos/` | disponible (PR TECD-2) |
| A.3 · Materiales y taller | `src/tecd/materiales-taller/` | disponible (PR TECD-3) |
| B · Comunicación y difusión de ideas | `src/tecd/comunicacion/` | disponible (PR TECD-4) |
| C · Programación y robótica | `src/tecd/programacion-robotica/` | disponible (PR TECD-5) |
| D · Entorno digital personal | `src/tecd/entorno-digital/` | disponible (PR TECD-6) |
| E · Tecnología sostenible | `src/tecd/tecnologia-sostenible/` | disponible (PR TECD-7) |
| A.4 · Proyecto (integrador) | `src/tecd/proyecto/` | disponible (PR TECD-8) |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de TECD.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24700–24706): 7 competencias, 16 criterios, 5 bloques y 26 saberes, sin separar cursos.
- Cursos: 1.º y 3.º, según el artículo 9.2, letras a) y c), en la redacción del Decreto 31/2024 (DOCM n.º 126, 02-07-2024, p. 20763). Ver `docs/investigacion/cotejo-tecd.md`.
- Catálogo `src/curriculo/clm-d82-2022/tecd.json`: publicado (v0.2.0) con la conformidad general del profesor (decisión del 22-12-2026), sin cotejo docente elemento a elemento. Los laboratorios no lo consumen; sí las páginas de F2 (ver «Evaluación docente»).

## Decisiones del profesor (22-12-2026)

1. Ocho laboratorios, en el orden de la tabla. El de Proyecto integra los demás sin depender de su código.
2. Dos niveles marcados en cada laboratorio, base (1.º) y ampliación (3.º), con profundidad completa. Sin PAU. El reparto es una propuesta de trabajo: el Decreto no asigna contenidos a cursos.
3. Motor propio en cada laboratorio, con copias puntuales e independientes. EducAppMotor 1.0, copiado sin editar, en Electricidad y en Programación y robótica.
4. Bloque D todo simulado, sin cuentas ni datos personales.
5. Catálogo publicado al cerrar F1. F2 quedó para después y se añadió el 24-12-2026.
6. Siete fuentes de consulta en `src/tecd/consulta.json`. Las de fabricante y universidad figuran como consulta ampliada.

## Laboratorio A.1 · Electricidad y electrónica básica

Motor puro `eld.js` (objeto global `ELD`) y copia de EducAppMotor 1.0.0 (`educapp-motor.js`), que resuelve los circuitos con varias ramas, con LED y con transistor. Prueba `tools/test_tecd_ele.py`, puerto 8894, regla A56, grupo `TECD`. El hilo conductor es una casa de maqueta.

Trabaja el saber **A.06** y, sobre todo, los criterios **3.1** y **3.2**.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · El circuito | Pilas, interruptor y objeto intercalado; conductores y aislantes; símbolos | — |
| 2 · Ohm y consumo | Ley de Ohm | Regleta: potencia, intensidad, energía y coste |
| 3 · Serie y paralelo | Serie y paralelo, con lámparas fundidas | Dos circuitos mixtos |
| 4 · Interruptores | Pulsador, contactos en serie y en paralelo | Conmutada, cruzamiento e inversor de giro |
| 5 · LED y luz nocturna | — | LED con su resistencia; LDR y transistor |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Límites conocidos

- La lámpara de la simulación 1 se trata como una resistencia fija de 15 Ω. Una bombilla real tiene mucha menos resistencia en frío. Los márgenes de brillo (60, 150 y 250 % de su potencia) son orientativos.
- Pilas sin resistencia interna y cables perfectos. La mina de lápiz se toma con 15 Ω: una real depende de su dureza, longitud y grosor.
- Potencias de los aparatos, precio de la energía y máximo de la regleta (3500 W): orientativos.
- LDR de 10 kΩ a 10 lux y pendiente 0,7; transistor con ganancia 100, 0,7 V en la base y 0,2 V en saturación: típicos, no de un modelo concreto. Los márgenes del LED (0,5, 5, 20 y 30 mA) también son orientativos.
- El banco virtual necesita conexión. Se enlazan seis de sus montajes y la prueba comprueba que existen. No se ha comparado con un montaje real.

## Laboratorio A.2 · Estructuras y mecanismos

Motor puro `esm.js` (objeto global `ESM`), sin EducAppMotor. Prueba `tools/test_tecd_est.py`, puerto 8895, regla A58, grupo `TECD`.

Trabaja los saberes **A.04** y **A.05** y, sobre todo, los criterios **3.1** y **3.2**. No repite los laboratorios de Mecanismos de TI I ni de Estructuras de TI II: aquí no se calculan esfuerzos en barras ni potencias, y la fuerza de giro solo se compara, salvo en el ascensor.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Esfuerzos y perfiles | Los cinco esfuerzos | La misma tira de cartón doblada de cuatro formas |
| 2 · Torres y triángulos | Vuelco con lastre; diagonales de tres entramados | — (la fórmula del ángulo, en teoría y problemas) |
| 3 · Palancas y poleas | Tres géneros; polea fija y móvil | Polipastos |
| 4 · Transmitir el giro | Correa, correa cruzada, engranajes y cadena | Tren de cuatro ruedas |
| 5 · Cambiar el movimiento | Cremallera y tornillo | Biela, leva y ascensor de la maqueta |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

La relación de transmisión se define como i = n₂/n₁, igual que en TI I, y se avisa de que algunos libros usan la inversa.

### Límites conocidos

- Perfiles: cartón de 2000 MPa, uniones perfectas y sin torsión ni abollamiento. Por eso el ángulo en L sale más rígido que el tubo, y se avisa de que en la realidad el tubo suele ganar. Los límites de 1/200 y 1/20 son orientativos.
- Entramados: barras rígidas y uniones que giran sin rozamiento. El dibujo deformado es una de las posiciones posibles.
- Palancas, poleas y transmisiones sin rozamiento, sin peso propio y sin deslizamiento.
- Ascensor: motor de 5000 rpm y 1 mN·m, y rendimiento del 40 %, orientativos. Se supone que el motor no pierde velocidad con la carga.

## Laboratorio A.3 · Materiales y taller

Motor puro `mtt.js` (objeto global `MTT`), sin EducAppMotor. Prueba `tools/test_tecd_mat.py`, puerto 8896, regla A59, grupo `TECD`.

Trabaja los saberes **A.07** y **A.08** y, sobre todo, los criterios **2.2** y **3.1**. No repite los laboratorios de Materiales de TI I ni de Diseño 3D de PROR: aquí no hay ensayos mecánicos ni modelado, y la fabricación digital es una introducción.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Familias y ensayos | Las cinco familias | Muestra misteriosa: densidad, flotación, imán y conductividad |
| 2 · Elegir el material | Seis encargos con condiciones | Tabla de pesos con seis materiales |
| 3 · Residuos y huella | A qué contenedor va cada residuo | Huella de carbono de una pieza |
| 4 · Medir y despiezar | Despiece con el ancho del corte | Lectura del calibre |
| 5 · Taller seguro | Herramientas y lista previa al taladro | Velocidad de giro; láser o impresora 3D |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Densidades, precios y huellas de carbono orientativos. La huella cubre el material y el camión, no el taller ni el final de la vida. Con la misma masa, las piezas no tienen el mismo tamaño ni la misma resistencia.
- En la tabla de pesos todos los paneles tienen el mismo grosor: en un proyecto real, los metálicos serían más finos.
- Contenedores: colores habituales en España. Cada ayuntamiento puede tener normas propias.
- Despiece en filas y columnas, sin mezclar direcciones ni tener en cuenta la veta.
- Velocidades de corte para broca de acero rápido (60, 60, 25 y 20 m/min), con un máximo de 3000 rpm: orientativas.
- Láser (30/grosor mm/s, hasta 6 mm) e impresora (8 mm³/s, 30 % de paredes y tapas): supuestos de aula, sin tiempos de preparación.
- No sustituye a la formación en seguridad del centro ni a las instrucciones de cada máquina.

## Laboratorio B · Comunicación y difusión de ideas

Motor puro `cdi.js` (objeto global `CDI`), sin EducAppMotor. Prueba `tools/test_tecd_com.py`, puerto 8897, regla A60, grupo `TECDB` (el grupo `TECD` ya estaba completo).

Trabaja los saberes **B.01** a **B.04** y, sobre todo, los criterios **4.1** y **6.2**. No repite el laboratorio de Diseño 3D de PROR (aquí no hay visor 3D ni descarga de STL) ni los de Contenidos y Ciudadanía de DSDO (aquí no se combinan licencias ni se calculan sonido o vídeo).

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Mensajes claros | Vocabulario técnico; mensaje según la situación y el canal | Copias por correo o documento compartido |
| 2 · Vistas | Dibujar alzado, planta y perfil izquierdo de una pieza de cubos | Construir la pieza desde sus vistas |
| 3 · Escala y cotas | Elegir escala normalizada y hoja | Acotar una placa sin que falte ni sobre |
| 4 · Dibujar con CAD | Plano 2D por coordenadas | Extruir y revolucionar un perfil |
| 5 · Publicar | Formatos; licencias Creative Commons | Resolución de impresión, tamaño y subida |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Mensajes: cuatro situaciones inventadas, cada una con su canal recomendado según un criterio sencillo. En la vida real puede haber otras opciones válidas.
- Trabajo en equipo: sin mezcla automática de copias; con copias, la última sustituye a la anterior por completo.
- Vistas: sistema europeo y solo el contorno relleno. No se dibujan las aristas interiores ni las ocultas. Cubos apilados sin huecos, hasta tres.
- Escalas: hoja apaisada con 10 mm de margen, sin reservar sitio para las cotas ni el cajetín.
- Cotas: una sola placa con diez cotas posibles. No se evalúa la colocación de las cotas, solo cuáles se eligen.
- CAD 2D: las órdenes (`rect`, `circ`, `linea`, `copia`) son propias del laboratorio, no de un programa real.
- Fotos: 3 bytes por píxel, compresión fija (10 o 30) y límites de 300 y 150 ppp, orientativos.
- Licencias resumidas, sin las excepciones legales. Las normas de publicación de fotos son las de cada centro.

## Laboratorio C · Programación y robótica

Motor puro `prb.js` (objeto global `PRB`) y copia de EducAppMotor 1.0.0 (`educapp-motor.js`), que ejecuta los programas de Arduino. Prueba `tools/test_tecd_prg.py`, puerto 8898, regla A61, grupo `TECDB`.

Trabaja los saberes **C.01** a **C.05** y, sobre todo, los criterios **5.1**, **5.2** y **5.3**. No repite el laboratorio de Programación de PROR (aquí no hay misiones en cuadrícula, tipos de datos, `millis` ni canal serie) ni el de Automatización (aquí no hay cinemática del brazo ni circuitos).

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Algoritmos | Ordenar pasos; dos diagramas de flujo con huecos | Termostato con margen |
| 2 · Dibujar con bloques | Tortuga: secuencias y repeticiones | Repeticiones anidadas y variable; código en Python |
| 3 · App e IA | Eventos; mando de una luz con límites | Clasificador que aprende de ejemplos, con sesgo |
| 4 · Control y red | Umbral de una luz | Margen, cuatro programas de Arduino que hay que arreglar y averías de red |
| 5 · Robot y errores | Sigue-líneas; tres programas con error | Velocidad y separación de sensores; otros tres programas |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Diagramas: de las 27 combinaciones de huecos de cada uno, solo una cumple todos los casos.
- Tortuga: dos dibujos se consideran iguales si coinciden sus trozos de 10 cm con menos de 0,2 cm de error; repasar un trazo no cuenta como fallo.
- Clasificador: dibujos de 5 × 5 casillas, un solo método (el ejemplo más parecido) y un examen fijo de doce dibujos inventados. Las notas (5, 5 y 10 de 12) dependen de esos dibujos. Los del alumnado no se guardan ni se envían.
- Luz del porche: día inventado, con pequeños saltos regulares que imitan nubes. Los límites de aviso (45 minutos y dos cambios al día) son orientativos.
- Placa virtual: la de EducAppMotor, con un pulsador, un sensor en A0 y una luz en el pin 9. No se ha comparado con una placa física en este laboratorio.
- Red: cada servicio funciona o no funciona. El móvil de fuera de casa siempre tiene datos.
- Robot: ruedas que no patinan ni aceleran, giro con una rueda parada, línea de 2 cm y diez lecturas por segundo. La velocidad a la que pierde la línea es la de este modelo, no la de un robot real.
- Las recomendaciones sobre asistentes de IA son generales. La edad mínima y las normas dependen de cada servicio y de cada centro.

## Laboratorio D · Entorno digital personal

Motor puro `edp.js` (objeto global `EDP`), sin EducAppMotor. Prueba `tools/test_tecd_ent.py`, puerto 8899, regla A62, grupo `TECDC` (los grupos `TECD` y `TECDB` ya estaban completos).

Trabaja los saberes **D.01** a **D.06** y, sobre todo, los criterios **1.3**, **6.1**, **6.2** y **6.3**. No repite los laboratorios de Dispositivos, Redes y Seguridad de DSDO (aquí no hay binario, direcciones IP, cifrado ni medidor de contraseñas), ni las averías de red del laboratorio C, ni las licencias Creative Commons del laboratorio B.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · El equipo | Hardware y software; servicio técnico con doce averías | Memoria y programas abiertos |
| 2 · Conectar | Elegir la conexión; router y banda | Repetidor; archivo en paquetes |
| 3 · Herramientas | Permisos; avisos del aula virtual | Elegir programa por licencia, requisitos y precio |
| 4 · Guardar | Ordenar archivos; regla 3-2-1 frente a cinco desastres | Copia completa, diferencial e incremental |
| 5 · Seguridad y bienestar | Ocho amenazas; qué hacer y a quién acudir | Claves repetidas y segundo paso |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Privacidad y trato de los riesgos

- Todo es simulado, con personas, cuentas y programas inventados. No hay ningún campo de contraseña: las claves son letras, y la calculadora solo pide cuántos símbolos tienen. La prueba lo comprueba.
- Ciberacoso, sextorsión, imagen sin permiso, contenido inadecuado y engaño de adultos se tratan sin detalles explícitos, sin culpar a quien los sufre y diciendo dónde pedir ayuda.
- Teléfonos cotejados el 22-12-2026 con páginas y documentos de INCIBE, ANAR y la AEPD: 017 (de 8:00 a 23:00, todos los días), 116 111 y 900 20 20 10 (a cualquier hora) y Canal prioritario de la AEPD. Conviene revisarlos cada curso.

### Límites conocidos

- Averías: una sola causa por caso y resultados siempre claros. Los minutos de cada prueba son orientativos.
- Memoria: consumos orientativos y paso brusco de fluido a lento al superar la memoria instalada. Los sistemas reales comprimen y descargan parte.
- Wifi: propagación en el espacio libre más una pérdida fija por pared (10 y 15 dB el tabique; 22 y 30 dB el hormigón), sin reflejos ni interferencias. Velocidades orientativas. El repetidor reparte a la mitad.
- Paquetes: cabecera de 40 bytes, pérdidas regulares que se repiten una sola vez, sin esperas ni confirmaciones.
- Avisos: 3 minutos para recuperar la concentración y un máximo de 10 interrupciones por semana son supuestos de aula.
- Copias: se suponen al día. El pendrive se desconecta después de copiar y el portátil y la mochila duermen en casa. Cada día cambian archivos distintos y la copia completa no se daña.
- Cuentas: quien controla el correo entra en todas las que no tienen segundo paso, y el segundo paso nunca falla.
- Los consejos son generales y no sustituyen al protocolo del centro.

## Laboratorio E · Tecnología sostenible

Motor puro `tso.js` (objeto global `TSO`), sin EducAppMotor. Prueba `tools/test_tecd_sos.py`, puerto 8900, regla A63, grupo `TECDC`.

Trabaja los saberes **E.01** y **E.02** y, sobre todo, los criterios **7.1** y **7.2**. No repite los laboratorios sostenibles de PROR, TI I y TI II (aquí no hay huella por ciclo de vida, fuentes fiables, centrales, mercado eléctrico ni matriz de impactos), ni los contenedores y la huella de una pieza del laboratorio A.3, ni las métricas y sesgos de un clasificador del C y de DSDO.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Innovar | Historia de ocho inventos; horno solar con pruebas justas | Difusión de una innovación |
| 2 · Durar | Causas de obsolescencia; reparar o cambiar, con garantía | Circuito de los materiales de los móviles |
| 3 · Impacto | Efectos a favor y en contra; cómo ir al instituto | Efecto rebote |
| 4 · Emergentes y ética | Ocho tecnologías; consejo de ética | Brecha digital |
| 5 · ODS | Proyectos y objetivos; plan del instituto con tres metas | Ritmo hacia 2030 |

Contenido: 14 apartados de teoría (18 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Datos externos y normas (cotejados el 22-12-2026)

- Residuos electrónicos: 62 millones de toneladas y 22,3 % de reciclaje documentado en 2022; 34 y 8 millones de toneladas en 2010; el 38 % es un escenario, no una meta (Global E-waste Monitor 2024, UIT y UNITAR). En la simulación 5C se redondean a 24 % y 22 %.
- Garantía legal de 3 años (Ministerio de Derechos Sociales, Consumo y Agenda 2030). Recogida gratuita del aparato viejo al comprar uno equivalente (Real Decreto 110/2015, MITECO).
- Móviles y tabletas desde el 20-06-2025: repuestos durante 7 años y actualizaciones durante 5 (Reglamento (UE) 2023/1670), con clase de reparabilidad en la etiqueta (Reglamento Delegado (UE) 2023/1669).
- Emociones en centros educativos y en el trabajo: prohibición del artículo 5 del Reglamento de Inteligencia Artificial, con la excepción médica o de seguridad.
- La Directiva (UE) 2024/1799, del derecho a reparar, no se menciona: el 22-12-2026 no se ha podido confirmar su transposición completa en España.

### Límites conocidos

- Horno solar: 800 W/m², 25 °C, sin viento ni comida dentro. Reflectores con un 15 % de luz extra cada uno. Pérdidas orientativas, no comparadas con un horno real.
- Difusión: modelo de Bass por años, con 1000 hogares y sin abandonos.
- Reparar: CO₂ de fabricación orientativo (60, 250 y 300 kg) y reparación con un 10 %. No cuenta la electricidad del uso.
- Circuito: población y móviles constantes, 200 g por móvil, reparación única de 2 años y 70 % de recuperación, sin distinguir materiales.
- Transporte: solo el uso; 170, 20 y 1000 g/km y velocidades medias orientativas.
- Efecto rebote: solo el rebote directo, por más aparatos u horas.
- Consejo de ética: respuestas propuestas para debatir, no soluciones únicas.
- Brecha digital: personas y precios inventados; la ventanilla atiende a todo el que lo necesita.
- Plan del instituto: los ahorros se suman sin interacciones. Solo 3 de las 256 combinaciones cumplen las tres metas con 12 000 €.
- Ritmo hacia 2030: previsión lineal entre dos medidas.

## Laboratorio A.4 · Proyecto (integrador)

Motor puro `ptc.js` (objeto global `PTC`), sin EducAppMotor ni código de los otros siete laboratorios. Prueba `tools/test_tecd_pry.py`, puerto 8901, regla A64, grupo `TECDD` (los grupos `TECD`, `TECDB` y `TECDC` ya estaban completos).

Trabaja los saberes **A.01**, **A.02**, **A.03** y **A.09** y, sobre todo, los criterios **1.1**, **1.2**, **2.1** y **2.2**. En la portada, una tabla indica qué laboratorio de la asignatura ayuda en cada necesidad del proyecto. No repite el laboratorio de Proyecto de PROR (aquí no hay máquina de ideas, SCAMPER, reparto de tareas por persona, convivencia ni calendario con sorpresas), ni los de Proyectos de TI I y TI II (aquí no hay camino crítico, punto muerto gráfico ni Kanban), ni la tabla de pesos del laboratorio A.3.

| Simulación | Base · 1.º | Ampliación · 3.º |
|---|---|---|
| 1 · Problema | Fases; avería en una guirnalda, por mitades | Elegir el problema por tiempo perdido (Pareto) |
| 2 · Investigar | Fiabilidad y pertinencia; buscador de 16 páginas | Contraste por orígenes distintos |
| 3 · Analizar | Seis enfoques; desmontar una linterna | Linterna de manivela por bloques |
| 4 · Idear y planificar | Casa con seis condiciones; plan de taller | Fabricar en cadena |
| 5 · Probar y emprender | Actitudes; paracaídas por versiones | Puesto del mercadillo |

Contenido: 15 apartados de teoría, uno por cada parte de las simulaciones (19 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas (cinco por nivel), 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Guirnalda: un solo fallo y un comprobador que nunca se equivoca.
- Problemas del taller: datos inventados. El límite del 60 % es orientativo y no tiene en cuenta el peligro, que se trata en la teoría.
- Buscador: 16 páginas inventadas, sin orden de importancia, sinónimos ni anuncios. Se considera buena una búsqueda con al menos un 75 % de resultados útiles y 4 de las 5 páginas útiles.
- Contraste: el límite del 20 % es orientativo. Los valores de los tres casos son habituales, no de un modelo concreto.
- Linterna: un orden de desmontaje fijo. La de manivela usa rendimientos orientativos que no cambian con la velocidad de giro.
- Casa: precios, sesiones y resistencias orientativos. Solo 2 de las 81 combinaciones cumplen las seis condiciones.
- Plan de taller: tareas sin partir, dos parejas y una sierra. El mínimo son 7 sesiones.
- Cadena: tiempos fijos, sin descansos, secado ni almacén limitado.
- Paracaídas: velocidad de caída constante desde el principio, coeficiente 0,8 y viento de 1 m/s; sin cuerdas ni balanceo. No se ha comparado con uno real.
- Mercadillo: encuesta inventada, que se cumple exactamente.

## Avisos para el profesorado

`src/tecd/f2/avisos.json` reúne lo que necesita revisión docente en los ocho laboratorios: qué revisar, por qué y con qué compararlo. Hay cuatro tipos: antes de clase, criterio docente, dato orientativo y revisar cada curso. Los simples límites de cada modelo, que no piden una decisión, siguen en «Límites conocidos».

- Estado: lista **validada** por el profesor el 23-12-2026 (v1.0.0). Validar la lista no cierra los avisos: cada uno sigue pendiente de revisión.
- Se ve en la columna «Avisos» de `/Docencia/F2/` y en `tecd/profesorado/avisos/`, con filtros por laboratorio, tipo y estado.
- Dentro de cada laboratorio, un botón «Avisos» muestra solo los suyos y lleva a la parte afectada. Aparece únicamente al entrar desde Docencia F2 (`educapp_context=f2`): no es un control de acceso. Los archivos sueltos y SCORM no lo llevan.
- «Revisado» se guarda solo en el navegador (`educapp.f2.avisos.tecd`). La marca deja de valer si cambia el texto y, en «Revisar cada curso», cada 1 de septiembre. Para cerrar un aviso para todos se cambia su `estado` a `cerrado`.
- La web es pública: los avisos no pueden contener datos confidenciales ni soluciones.
- Validador: `python3 tools/validar_avisos.py`. Prueba: `tools/test_avisos.py`, regla A65, grupo `F2`.

## Evaluación docente (F2)

- `src/tecd/f2/correspondencias.json` (en borrador, 21 correspondencias **propuestas**, pendientes de la validación del profesor): 13 amplias y 8 parciales. Cada una dice qué trabaja el laboratorio, qué no y por qué.
- Decisiones del 23-12-2026:
  - los criterios 2.2, 3.1, 3.2 y 6.2 aparecen en todos los laboratorios que los trabajan, y en la calculadora cada criterio cuenta una sola vez;
  - hay un solo F2 para 1.º y 3.º, porque el Decreto no reparte los criterios por cursos. Los pesos de cada curso se guardan como configuraciones distintas en «Mis evaluaciones».
- Con esos datos, `build.py` genera el mapa curricular, la calculadora, «Mis evaluaciones» y la plantilla .xlsx.
- Las simulaciones y los tests no ponen notas por criterio: la evidencia es autoadministrada.
- Prueba: `tools/test_eso_f2.py` (puerto 8903, reglas A66 y A67, grupo `F2`).
