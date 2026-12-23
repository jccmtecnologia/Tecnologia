# Proyectos de Robótica (PROR): laboratorios

**Estado:** PROR (`src/pror/`), materia **optativa autonómica de 4.º de ESO**, es la quinta asignatura de la plataforma y la primera de ESO.

| Bloque | Laboratorio | Estado |
|---|---|---|
| C · Electrónica analógica y digital aplicadas a la robótica | `src/pror/electronica/` | disponible (PR PROR-1) |
| D · Pensamiento computacional: programación de sistemas técnicos | `src/pror/programacion/` | disponible (PR PROR-2) |
| E · Automatización y robótica | `src/pror/automatizacion/` | disponible (PR PROR-3) |
| B · Diseño 3D y fabricación digital | `src/pror/diseno/` | disponible (PR PROR-4) |
| F · Desarrollo sostenible en la robótica | `src/pror/sostenible/` | disponible (PR PROR-5) |
| A · Proceso de resolución de problemas (integrador) | `src/pror/proyecto/` | disponible (PR PROR-6) |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de PROR.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24670–24673): 5 competencias, 12 criterios, 6 bloques y 22 saberes.
- Catálogo `src/curriculo/clm-d82-2022/pror.json`: publicado (v0.2.0) con la conformidad general del profesor (decisión del 18-12-2026), sin cotejo docente elemento a elemento. Los laboratorios no lo consumen; sí las páginas de F2 (ver «Evaluación docente»).

## Decisiones del profesor (18-12-2026)

1. Seis laboratorios, uno por bloque: C → D → E → B → F → A. El A integra los demás sin depender de su código.
2. Profundidad completa, como en TI I, con lenguaje de 4.º de ESO. Sin PAU.
3. Motor propio en cada laboratorio, con copias deliberadas e independientes de piezas puntuales. La PoC de electrónica (E1/A1) se enlaza como banco libre. **Cambio del 19-12-2026:** los laboratorios D y E pueden llevar dentro una copia sin editar de EducAppMotor 1.0 (`poc/tin1-electronics/paquete/educapp-motor.js`) en lugar de escribir otro intérprete de Arduino u otro cálculo de circuitos. B, F y A no cambian, y en C solo cambian textos y enlaces.
4. Bloque B con visor 3D propio, laminado e impresión simulados, corte y exportación a STL.
5. Lectura de Arduino por Web Serial: solo como enlace a la PoC y con avisos.
6. Catálogo publicado al cerrar F1. F2 quedó para después y se añadió el 24-12-2026.
7. Siete fuentes de consulta en `src/pror/consulta.json`. Las de fabricante y universidad figuran como consulta ampliada.

## Laboratorio C · Electrónica para robots

Motor puro `elr.js` (objeto global `ELR`). Prueba `tools/test_pror_ele.py`, puerto 8888, regla A49, grupo `PROR`.

| Saber | Dónde se trabaja |
|---|---|
| C.01 Señales analógica y digital | Clasificador, conversión analógico-digital y muestreo (simulación 1); PWM (simulación 2) |
| C.02 Componentes, funcionamiento y simbología | LED, resistencias y símbolos (2); LDR y NTC en un divisor y umbral con histéresis (3); transistor y motor (4); puertas lógicas (5) |
| C.03 Análisis, montaje y simulación de circuitos | Clasificador de averías (5), teoría de montaje y de simulación, y enlace a la PoC |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. La división en simulaciones y su relación con los criterios 2.1, 4.1 y 4.2 es una propuesta de trabajo, no del currículo.

### Límites conocidos

- El LED tiene una tensión fija según su color; los márgenes de brillo (0,5, 5, 20 y 30 mA) son orientativos.
- El transistor usa V_BE = 0,7 V y V_CE = 0,2 V en saturación, y el motor se trata como una resistencia: no se calcula la corriente de arranque ni el pico al desconectar.
- Las curvas de la LDR (10 kΩ a 10 lux, pendiente 0,7) y de la NTC (10 kΩ a 25 °C, B = 3950 K) son típicas, no de un modelo concreto.
- Los 20 mA por pin son la corriente recomendada para Arduino Uno. Otras placas admiten menos.
- El banco virtual necesita conexión. Se enlazan sus nueve montajes `pror-*` y los ocho `arduino-*` (`?montaje=<nombre>`); la prueba comprueba que existen. Su lectura de Arduino no se ha probado con una placa real.

## Laboratorio D · Programación de robots

Motor propio `prr.js` (objeto global `PRR`) y copia de EducAppMotor 1.0.0 (`educapp-motor.js`). Prueba `tools/test_pror_prg.py`, puerto 8889, regla A51, grupo `PROR`.

| Saber | Dónde se trabaja |
|---|---|
| D.01 Programación por bloques y con código | Cuatro misiones en una cuadrícula, con el código equivalente (simulación 1) |
| D.02 Algoritmos, diagramas de flujo | Clasificador de símbolos y tres diagramas paso a paso con su traza (2) |
| D.03 Elementos básicos de programación | Tipos y operadores ejecutados en la placa virtual, condiciones con Y, O y NO (3); bucles y funciones (1) |
| D.04 Plataformas de control y prototipos | Editor de Arduino con placa virtual, cinco programas de partida y `delay` frente a `millis` (4) |
| D.05 Aplicaciones en dispositivos móviles | Componentes y eventos, mando que envía mensajes al programa del robot y ocupación del canal (5) |

Contenido: 14 apartados de teoría (18 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. La relación con los criterios 2.4, 3.1 y 3.2 es una propuesta de trabajo.

### Qué es propio y qué es de EducAppMotor

- **Propio:** cuadrícula y bloques, diagramas de flujo, generador de pulsaciones, canal serie y calculadora.
- **EducAppMotor:** ejecuta las operaciones con tipos (3A), el editor de programas y el contador de pulsaciones (4), y el programa del robot que lee los mensajes (5B).
- La copia no se edita. Para actualizarla se vuelve a copiar el paquete. La prueba falla si la copia difiere del paquete con el mismo número de versión.

### Límites conocidos

- La placa virtual no se ha comparado con una física (sí con un microcontrolador emulado). No admite interrupciones ni bibliotecas distintas de Servo.
- Los tamaños de los tipos son los de un Arduino Uno.
- El enlace Bluetooth se representa como un puerto serie a 9600 baudios. En el cálculo del canal, la cola no tiene límite.
- El código que se enseña junto a los bloques es equivalente, pero `avanza( )` y las demás son funciones del robot, no de Arduino.

## Laboratorio E · Automatización y robótica

Motor propio `aur.js` (objeto global `AUR`) y copia de EducAppMotor 1.0.0. Prueba `tools/test_pror_aut.py`, puerto 8890, regla A52, grupo `PRORB`.

| Saber | Dónde se trabaja |
|---|---|
| E.01 Sensores y actuadores básicos | Clasificador, eco con temperatura e inclinación, y codificador de rueda (simulación 1) |
| E.02 Componentes, grados de libertad, movimientos y posicionamiento | Robot de dos ruedas (3); brazo de dos articulaciones, grados de libertad y posicionamiento (4) |
| E.03 Diseño, construcción y control, de manera física | Tres automatismos con circuito, programa y averías (2); teoría de montaje y seguridad. La construcción física queda para el aula |
| E.04 Iniciación a la inteligencia artificial y big data | Clasificador por vecinos más cercanos, regla frente a aprendizaje y datos de una flota (5) |
| E.05 Comunicación alámbrica e inalámbrica. Internet de las cosas | Elección de tecnología y datos de una flota (5); teoría |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. La relación con los criterios 2.1, 2.3 y 2.4 es una propuesta de trabajo.

### Qué es propio y qué es de EducAppMotor

- **Propio:** eco, codificador, cinemática de las ruedas y del brazo, clasificador, comunicaciones y calculadora.
- **EducAppMotor:** el circuito y el programa de los tres automatismos (simulación 2), unidos con `BoardLink`. La copia no se edita.

### Límites conocidos

- El eco se pierde a más de 15° de inclinación y fuera de 2 a 400 cm: valores orientativos de un sensor de aula.
- Las ruedas no patinan ni aceleran, y el brazo no comprueba si el codo toca el suelo.
- No se calculan el arranque del motor, el pico al pararlo ni el tiempo de giro del servo. No se ha comparado con un montaje físico.
- Los 24 ejemplos y las 60 cajas de prueba del clasificador son inventados. Los alcances y velocidades de las tecnologías de comunicación son orientativos.

## Laboratorio B · Diseño 3D y fabricación digital

Motor propio `d3r.js` (objeto global `D3R`), sin EducAppMotor. Prueba `tools/test_pror_d3d.py`, puerto 8891, regla A53, grupo `PRORB`.

| Saber | Dónde se trabaja |
|---|---|
| B.01 Programas CAD en 3D para el diseño y la fabricación de piezas | Modelador con seis formas y tres operaciones, tres encargos y exportación a STL (simulación 1); vistas, escala y cotas (2) |
| B.02 Técnicas de fabricación digital: impresión 3D y corte | Orientación, capas, relleno, soportes y coste (3); caja con pestañas para corte láser y exportación a SVG (4); holguras, fallos y elección de la técnica (5) |

Contenido: 13 apartados de teoría (17 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. La relación con el criterio 2.2 es una propuesta de trabajo.

### Cómo está hecho

- **Sólidos:** listas de caras planas. Unión, resta e intersección con árboles BSP, de escritura propia.
- **Visor:** SVG, sin WebGL ni dependencias. El árbol BSP da el orden exacto de dibujo. Se gira arrastrando o con botones.
- **STL:** texto, en milímetros, con malla cerrada: la prueba comprueba que cada arista tiene su contraria.
- **Vistas:** sistema europeo, con aristas ocultas a trazos y contorno de las superficies curvas.

### Límites conocidos

- Cilindros y conos de 32 caras y esfera de 16 × 8: su volumen es algo menor que el exacto (0,6 % en el cilindro). Máximo de diez formas por pieza.
- El plano solo acota las medidas totales y en pantalla no está a escala.
- Tiempo, masa y coste de impresión son estimaciones: sin aceleraciones, techos interiores ni calentamiento. Todo voladizo de más de 45° cuenta como zona en el aire, también los puentes cortos.
- Las holguras, el ancho de corte, las densidades y los precios son orientativos. No se ha comparado con una impresora ni con una cortadora reales.

## Laboratorio F · Robótica sostenible

Motor propio `sor.js` (objeto global `SOR`), sin EducAppMotor. Prueba `tools/test_pror_sos.py`, puerto 8892, regla A54, grupo `PRORC`.

| Saber | Dónde se trabaja |
|---|---|
| F.01 Sostenibilidad en la selección de materiales y en el diseño de procesos y sistemas | Huella de un robot en diez años, matriz de decisión y las cinco erres (simulación 1); consumo en reposo, panel solar y riego con sensor y previsión (2) |
| F.02 Fabricación sostenible mediante robots | Aprovechar planchas, comparar una serie a mano y con robot, y efecto rebote (3) |
| F.03 Contribución de la IA al desarrollo sostenible | Recogida de contenedores con predicción, balance de energía de una IA y ODS (4) |

La simulación 5 trabaja los criterios 5.1 (fuentes fiables y datos contrastados) y 5.2 (mensajes engañosos y ficha de investigación con ventajas, inconvenientes, personas afectadas y fuentes). La relación con los criterios es una propuesta de trabajo.

Contenido: 14 apartados de teoría (18 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Los factores de emisión son orientativos y están redondeados (red eléctrica, 0,12 kg de CO₂/kWh; aluminio nuevo, 9 kg/kg; reciclado, 0,6). No sirven para un informe oficial.
- Los datos del taller, del huerto, de los contenedores y de la IA son inventados. La previsión del tiempo y la predicción de llenado aciertan siempre; en la realidad, no.
- No se descuenta nada por reciclar al final, ni se suma la huella de fabricar el robot industrial.
- La colocación de piezas prueba todas las particiones de la plancha en dos zonas; no garantiza el mejor resultado posible.
- La ficha de investigación no se guarda ni se envía: se descarga en un archivo de texto. El programa comprueba que esté completa, no que sea cierta.

## Laboratorio A · Proyecto de robótica (integrador)

Motor propio `pyr.js` (objeto global `PYR`), sin EducAppMotor ni código de los otros cinco laboratorios. Prueba `tools/test_pror_pry.py`, puerto 8893, regla A55, grupo `PRORC`.

| Saber | Dónde se trabaja |
|---|---|
| A.01 Generación de ideas y su aplicación en sistemas automáticos | Enunciados, máquina de ideas y SCAMPER (simulación 1) |
| A.02 Proyectos colaborativos y cooperativos para el centro y el entorno | Reparto de tareas y convivencia (2); calendario con imprevistos (3); valoración, comentarios y memoria (5) |
| A.03 Motivación e interés | Estrategias para salir de un atasco (3) y apartados de teoría propios |
| A.04 Herramientas digitales de programación y simulación | Simulación de un aula con ventana automática, caza del fallo en cinco programas y elección de herramientas (4) |

Contenido: 14 apartados de teoría (18 con ficha, cuestiones, banco y resumen), cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. La relación con los criterios 1.1 y 1.2 es una propuesta de trabajo.

### Límites conocidos

- La máquina de ideas juzga con una tabla fija: 22 de 540 mezclas encajan. Una mezcla rechazada puede tener una defensa razonable.
- El reparto y el calendario usan personas, tareas y duraciones inventadas.
- El modelo de CO₂ supone aire mezclado por igual, un aula de 150 m³, 18 L por persona y hora y 0,9 renovaciones por hora con la ventana cerrada. El valor de 1000 ppm es una referencia habitual, no un límite legal. No se ha comparado con un medidor.
- La valoración es una autoevaluación para mejorar, no la calificación de la materia, y no se conecta con F2.
- Las ideas y la memoria no se guardan ni se envían: la memoria se descarga en un archivo de texto.

## Evaluación docente (F2)

- `src/pror/f2/correspondencias.json` (en borrador, 14 correspondencias **propuestas**, pendientes de la validación del profesor): 7 amplias y 7 parciales. Cada una dice qué trabaja el laboratorio, qué no y por qué.
- Decisión del 23-12-2026: los criterios 2.1 y 2.4 aparecen en los dos laboratorios que los trabajan. En la calculadora, cada criterio cuenta una sola vez.
- Con esos datos, `build.py` genera el mapa curricular, la calculadora, «Mis evaluaciones» y la plantilla .xlsx.
- Las simulaciones y los tests no ponen notas por criterio: la evidencia es autoadministrada.
- Prueba: `tools/test_eso_f2.py` (puerto 8903, reglas A66 y A67, grupo `F2`).

## Avisos para el profesorado

`src/pror/f2/avisos.json` reúne lo que necesita revisión docente en los laboratorios. Estado: **validado** por el profesor el 23-12-2026 (v1.0.0). Funcionamiento común: [PORTALES_F1_F2.md](PORTALES_F1_F2.md).
