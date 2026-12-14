# TI I · Lista de comprobación docente: laboratorios D y E

**Ámbito:** revisión docente de los laboratorios de Corriente continua (bloque D, criterio 4.2) y Programación textual (bloque E, criterio 5.3).  
**Versión de referencia:** `main` en `fd1b1d5` (TIN1-F2 integrado y publicado).  
**Estado inicial:** pendiente de revisión docente. Esta lista no certifica que las actividades hayan sido realizadas ni que el docente haya dado conformidad.

## 1. Cómo registrar la revisión

Marcar cada punto como **Conforme**, **Incidencia** o **No aplica**. En cada incidencia anotar laboratorio, pestaña, actividad, valores de entrada, resultado esperado, resultado observado y evidencia (captura o descripción reproducible).

- [ ] Se ha revisado el laboratorio en navegador de escritorio.
- [ ] Se ha revisado en móvil, incluyendo orientación vertical y anchura reducida.
- [ ] Se ha comprobado que los controles, pestañas, ayudas y navegación responden.
- [ ] Se ha distinguido el contenido curricular oficial del material didáctico elaborado para el laboratorio.
- [ ] Las magnitudes, unidades, redondeos y convenciones se entienden y son coherentes.
- [ ] Los resultados y explicaciones permiten al alumnado comprobar el procedimiento, no solo obtener un número.
- [ ] Los mensajes de error, límites y entradas no válidas son comprensibles.
- [ ] La retroalimentación de tests y retos explica el acierto o el error.
- [ ] La dificultad y el vocabulario son adecuados al nivel del grupo.
- [ ] Se ha comprobado la impresión o exportación cuando se vaya a utilizar como material de aula.
- [ ] Se han anotado las incidencias sin modificar el código ni los datos curriculares durante esta revisión.

## 2. Laboratorio D · Corriente continua

**Referencia:** `src/tei1/corriente-continua/` · criterio declarado en `lab.json`: 4.2.  
**Contenido visible:** ley de Ohm; asociaciones de resistencias; esquemas e instrumentos; ensayo simulado; proyecto con LED; calculadora; teoría, banco de problemas, tests, retos y prueba general.

### 2.1 Simulación 1 — Ley de Ohm

- [ ] Variar tensión y resistencia y comprobar que la intensidad responde a (I=V/R).
- [ ] Comprobar potencia y energía mostradas, incluidas sus unidades.
- [ ] Verificar la recta V-I y que los puntos/ejes se interpretan correctamente.
- [ ] Probar tensión nula, resistencia mínima y valores altos permitidos.
- [ ] Comprobar que los valores de ejemplo/restablecimiento son claros.

### 2.2 Simulación 2 — Asociación de resistencias

- [ ] Comprobar las cuatro topologías disponibles: serie, paralelo y las dos mixtas.
- [ ] Verificar resistencia equivalente e intensidad total.
- [ ] Contrastar tensión, intensidad y potencia en cada resistencia.
- [ ] Comprobar conservación de potencia entre fuente y receptores, dentro del redondeo mostrado.
- [ ] Verificar que el esquema representa la topología seleccionada y los valores calculados.
- [ ] Probar combinaciones extremas y confirmar que no aparecen NaN, infinito ni resultados ambiguos.

### 2.3 Simulación 3A — Símbolos normalizados

- [ ] Reconocer los ocho símbolos incluidos.
- [ ] Comprobar la respuesta correcta y una respuesta incorrecta.
- [ ] Verificar que el dibujo corresponde al componente preguntado.
- [ ] Confirmar que la puntuación y el botón de nuevo símbolo se comportan correctamente.
- [ ] Valorar si la simbología y su presentación son adecuadas para el nivel del alumnado.

### 2.4 Simulación 3B — Amperímetro y voltímetro

- [ ] Comprobar que el amperímetro se identifica correctamente en serie.
- [ ] Comprobar que su colocación en paralelo se explica como incorrecta.
- [ ] Comprobar que el voltímetro se identifica correctamente en paralelo.
- [ ] Comprobar que su colocación en serie se explica como incorrecta.
- [ ] Verificar esquema, magnitudes, unidades y explicación de la respuesta.

### 2.5 Simulación 3C — Ensayo con toma de datos

- [ ] Tomar al menos tres medidas con tensiones diferentes.
- [ ] Comprobar que la tabla registra tensión e intensidad con unidades.
- [ ] Verificar que el error instrumental simulado se presenta como tal y no como dato exacto.
- [ ] Comprobar gráfica V-I, ajuste/conclusión y coherencia con el valor nominal.
- [ ] Verificar que cambiar la resistencia borra los datos anteriores.
- [ ] Comprobar que con menos de tres medidas se solicita completar el ensayo.
- [ ] Probar borrar la tabla y comenzar un ensayo nuevo.

### 2.6 Simulación 3D — Proyecto de iluminación con LED

- [ ] Variar tensión de fuente, número de LED, tensión directa e intensidad objetivo.
- [ ] Comprobar la tensión disponible para la resistencia limitadora.
- [ ] Verificar el caso en que la fuente no proporciona tensión suficiente.
- [ ] Comprobar resistencia calculada y selección de valor comercial E12.
- [ ] Revisar intensidad real resultante y potencia disipada.
- [ ] Verificar recomendación de potencia nominal de la resistencia y margen de seguridad.
- [ ] Confirmar que se advierte que los parámetros del LED son orientativos y dependen del componente real.

### 2.7 Calculadora, teoría, problemas y evaluación

- [ ] Revisar las seis tarjetas de cálculo y sus desarrollos: ley de Ohm; resistencia de conductor; potencia/energía/coste; divisor de tensión; asociación libre; motor de CC.
- [ ] Probar entradas incompletas, contradictorias, negativas o no numéricas.
- [ ] Revisar los 13 apartados de teoría y la corrección de sus figuras y fórmulas.
- [ ] Resolver los ocho problemas del banco y cotejar cada solución explicada.
- [ ] Realizar tests por apartados y prueba general; comprobar explicación de las respuestas.
- [ ] Generar y resolver retos con datos nuevos; repetir para comprobar que no dependen de un único ejemplo.
- [ ] Valorar que los retos evalúan razonamiento y unidades, no solo coincidencia numérica.

## 3. Laboratorio E · Programación textual

**Referencia:** `src/tei1/programacion/` · criterio declarado en `lab.json`: 5.3.  
**Alcance del intérprete:** subconjunto propio de Python. La documentación del laboratorio indica soporte para `int`, `float`, `str`, `bool`, estructuras `if/elif/else`, `while`, `for … in range`, `def/return`, `print` y funciones básicas. No es Python completo; las construcciones no soportadas deben producir errores explícitos.

### 3.1 Simulación 1 — Variables, tipos y expresiones

- [ ] Probar operandos enteros y decimales, positivos, negativos y cero.
- [ ] Comprobar suma, resta, multiplicación, división, división entera y módulo.
- [ ] Revisar precedencia de operadores y tipo del resultado.
- [ ] Evaluar expresiones propias y comprobar la detección de sintaxis incorrecta.
- [ ] Verificar que el estado/memoria dibujado corresponde a las variables.

### 3.2 Simulación 2 — Traza paso a paso

- [ ] Ejecutar un programa desde el estado inicial.
- [ ] Avanzar, retroceder, ir al inicio y al final.
- [ ] Comprobar que se resalta la línea ejecutada y se actualizan las variables.
- [ ] Probar diferentes entradas y predecir el estado final.
- [ ] Verificar que una predicción correcta se acepta y una incorrecta se explica.
- [ ] Confirmar que no se puede avanzar más allá del último paso.

### 3.3 Simulación 3 — Pruebas y depuración

- [ ] Revisar casos con error de sintaxis.
- [ ] Revisar errores de ejecución, incluida división entre cero.
- [ ] Revisar errores lógicos que producen resultados incorrectos sin detener el programa.
- [ ] Comparar versión defectuosa y corregida mediante los casos de prueba.
- [ ] Comprobar que se identifica qué prueba falla y por qué.
- [ ] Verificar que el alumnado entiende la diferencia entre corregir un error y ocultar una prueba fallida.

### 3.4 Simulación 4 — IoT y protocolos

- [ ] Variar velocidad, bits de datos, paridad, bits de parada y bytes enviados.
- [ ] Comprobar el cálculo de duración de trama y la representación de bits.
- [ ] Variar carga útil, cabeceras, periodo y días para calcular volumen de datos.
- [ ] Revisar la explicación de MQTT QoS 0, 1 y 2, sin confundir sus garantías.
- [ ] Variar resolución del conversor ADC, tensión de referencia y tensión medida.
- [ ] Comprobar número de niveles, código digital y resolución en voltios.
- [ ] Verificar unidades y redondeos en todos los resultados.

### 3.5 Calculadora, teoría, problemas y evaluación

- [ ] Revisar las cuatro tarjetas de cálculo: cambio de base; tiempo de trama serie; volumen de datos; resolución ADC.
- [ ] Probar entradas no válidas y límites del intérprete.
- [ ] Revisar los 12 apartados de teoría y sus figuras.
- [ ] Resolver los ocho problemas del banco y cotejar el solucionario.
- [ ] Realizar tests por apartados y prueba general.
- [ ] Generar y resolver retos con datos nuevos; comprobar la retroalimentación.
- [ ] Confirmar que las limitaciones del intérprete están visibles antes de que el alumnado escriba código.

## 4. Revisión transversal de ambos laboratorios

- [ ] Los nombres de pestañas y controles son comprensibles y consistentes.
- [ ] Las ayudas «?» e «i» aportan información suficiente y no contradicen la actividad.
- [ ] El contenido se puede leer con contraste y tamaño adecuados.
- [ ] No hay desbordamientos, controles inaccesibles ni textos cortados en móvil.
- [ ] Los errores de consola o de carga observados se registran con pasos de reproducción.
- [ ] Las respuestas correctas no dependen de un orden fijo de preguntas o de valores aleatorios concretos.
- [ ] Los materiales impresos/exportados conservan fórmulas, unidades y legibilidad.
- [ ] Las actividades y retos se corresponden con el criterio y los saberes indicados en el catálogo, sin presentar el contenido didáctico como literal normativo.

## 5. Registro de incidencias

| ID | Laboratorio / actividad | Entrada y pasos para reproducir | Esperado | Observado | Severidad | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| D-01 | | | | | | |
| E-01 | | | | | | |

## 6. Dictamen docente

**Corriente continua (D):** ☐ Conforme ☐ Conforme con observaciones ☐ Requiere correcciones ☐ No revisado

Observaciones:
  
**Programación (E):** ☐ Conforme ☐ Conforme con observaciones ☐ Requiere correcciones ☐ No revisado

Observaciones:

**Revisor/a:** ____________________  
**Fecha:** ____________________  
**Evidencias adjuntas:** ____________________

> La conformidad docente debe registrarse expresamente. Los resultados PASS de las pruebas automáticas verifican los comportamientos cubiertos por dichas pruebas, pero no sustituyen esta revisión pedagógica.
