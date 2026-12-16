# PoC TIN1 — Banco electrónico virtual

Prototipo independiente ubicado en `poc/tin1-electronics/`. No forma parte de los laboratorios productivos. La PoC no debe modificar `src/**`, `tools/**`, `.github/**`, workflows, build, dependencias ni configuración global de EducApp.

## Objetivo

Laboratorio electrónico reutilizable para TIN1 y como recurso de prácticas de Robótica de 4.º ESO. Debe combinar un banco físico virtual configurable, un esquema eléctrico sincronizado, un modelo matemático verificable y experiencias guiadas y libres.

## Alcance funcional objetivo

- Banco 2D configurable y esquema eléctrico sincronizados sobre un único modelo de circuito.
- Creación libre, conexiones por terminales y montajes precargados.
- CC: redes resistivas y componentes con modelos físicos explícitos.
- CA: impedancias complejas, fasores, RLC serie/paralelo/mixtos, resonancia, desfase y potencias.
- Instrumentos conectados al modelo: amperímetro, voltímetro y osciloscopio de dos canales con representación sinusoidal de régimen permanente en CA y niveles constantes en CC; amplitud derivada de RMS y desfase de corriente derivado del análisis fasorial. No modela transitorios ni señales físicas.
- Ensayos guiados con instrucciones, predicciones, medidas, resultados y retroalimentación; también modo libre.
- Guardado/importación/exportación de montajes dentro del ámbito de la PoC.
- Accesibilidad, adaptación móvil y funcionamiento sin hardware conectado.

## Integración Arduino — Robótica 4.º ESO

La conexión física será opcional y no condicionará el uso del simulador. Primera práctica prevista: leer un potenciómetro conectado a una entrada analógica Arduino y representar el valor en el banco.

- Adaptador de hardware desacoplado del motor eléctrico y de la interfaz.
- Protocolo serie de líneas JSON versionado, validado y documentado; lectura analógica normalizada y metadatos de placa/canal.
- Código Arduino de ejemplo y guía de cableado con alimentación USB y masa común; no alimentar cargas externas desde pines de E/S.
- Web Serial cuando esté disponible y bajo acción explícita del usuario; alternativa de simulación si el navegador o dispositivo no lo admite.
- Permisos revocables, selección explícita de puerto, manejo de desconexión, datos malformados y límites de frecuencia.
- El hardware físico no se tratará como instrumento de medida calibrado ni se usará para accionar actuadores en esta primera fase.

## Arquitectura y garantías

- Un único modelo de circuito será la fuente de verdad para el banco visual, el esquema y los instrumentos.
- Los cálculos DC y AC serán módulos independientes con contratos y pruebas propios.
- No se presentarán lecturas si el circuito es inválido, está abierto o contiene modelos no soportados.
- Los instrumentos deberán tener impedancia/modelo de medida explícitos cuando afecten al circuito.
- Las unidades, valores RMS/pico, convenciones de fase y sentido de corriente estarán documentados.
- No se copiará código del ZIP de referencia sin auditoría; sus aproximaciones no se consideran validadas.

## Frontera Git obligatoria

Todos los cambios de implementación, documentación, ejemplos, pruebas y firmware de esta iniciativa deben quedar bajo `poc/tin1-electronics/**`. Quedan prohibidos cambios en cualquier ruta externa, en particular `src/**`, `tools/**`, `.github/**`, workflows, build, dependencias y configuración global. Si una validación automática requiere cambiar un workflow global, se detendrá el trabajo y se informará; no se sorteará ni se debilitará la CI.

Las PR solo podrán fusionarse si el diff completo contiene exclusivamente rutas de la PoC, la CI exigible está verde para el HEAD exacto, las pruebas requeridas están presentes y ejecutadas, y la fusión no activa una publicación fuera de la autorización. Si el despliegue automático de Pages se activaría, se detendrá antes de fusionar.

## Validación

Cada incremento tendrá pruebas específicas ejecutables sin hardware. La integración Arduino tendrá pruebas del parser/protocolo con datos simulados y casos de desconexión. Los ensayos físicos se documentarán por separado y nunca se declararán superados sin evidencia de ejecución en hardware real.

## Estado actual de partida

El motor resuelve redes resistivas lineales DC y redes RLC ideales en CA mediante análisis nodal real y complejo, respectivamente. El osciloscopio representa señales calculadas en régimen permanente y el esquema está sincronizado con el banco 2D. La instrumentación no está modelada como impedancia insertada en el circuito; no se simulan transitorios ni señales físicas. El motor de ensayos guiados dispone de un catálogo inicial DC/CA integrado en la interfaz: permite iniciar una práctica, cargar su circuito de referencia, avanzar por predicción, medida y reflexión, y salir recuperando el montaje libre que estaba activo. Las reflexiones quedan registradas sin calificación automática. La lectura opcional de un potenciómetro Arduino ya dispone de adaptador Web Serial y firmware de ejemplo; la validación con placa física real sigue pendiente.


## Catálogo de montajes precargados — TIN-ELECTRONICS-02

El panel del banco incluye un selector de montajes organizado por asignatura. La selección carga componentes y conexiones reales en el mismo modelo editable que utiliza el simulador; no crea una representación gráfica aislada. Tras cargarlo, el usuario puede modificar valores, cableado, tensión y frecuencia, o volver al modo de creación libre.

**TIN1 — corriente continua**
- Ley de Ohm con una resistencia.
- Asociaciones en serie y en paralelo.
- Dos topologías mixtas: R1 + (R2 ∥ R3) y (R1 ∥ R2) + R3.

**TIN2 — corriente alterna**
- Onda sinusoidal con carga resistiva y visualización en el osciloscopio.
- RLC serie en resonancia, por debajo y por encima de la frecuencia de resonancia.
- RLC paralelo con ramas resistiva, inductiva y capacitiva.

Los montajes RLC usan componentes ideales y valores de referencia R=100 Ω, L=100 mH y C=100 µF; las frecuencias se muestran como parámetros iniciales editables. La representación de onda corresponde a régimen sinusoidal permanente, no a transitorios ni a una señal física. El catálogo no altera las prácticas guiadas existentes ni el montaje libre que el usuario puede crear manualmente.

Prueba específica ampliada: `node poc/tin1-electronics/tests/test_electronics_model.js`. Comprueba los diez montajes, topologías, validez de los cálculos DC/AC y el signo de la reactancia en los casos RLC inductivo y capacitivo. La CI general actual no ejecuta directamente esta prueba de la PoC; se debe informar de su ejecución local por separado y no inferirla del resultado global.


## Osciloscopio — incremento inicial

El osciloscopio de dos canales representa la tensión de la fuente y la corriente total calculada. En CA genera dos ciclos de régimen sinusoidal permanente usando magnitudes RMS convertidas a pico y el desfase de corriente devuelto por el modelo. En CC muestra niveles constantes. Las trazas se ocultan atenuadas cuando el circuito no es válido. Esta vista es una representación matemática del modelo, no una captura de señal física ni un osciloscopio transitorio.

Pruebas específicas: `node poc/tin1-electronics/tests/test_oscilloscope.js`.


## Esquema eléctrico sincronizado — incremento inicial

Se añade una segunda representación esquemática alimentada por el mismo estado de componentes y conexiones que el banco 2D. Añadir, retirar o cablear componentes actualiza ambas vistas en la misma operación. La simbología es una representación inicial simplificada; no sustituye todavía a un editor de esquemas normalizado ni incorpora análisis de nodos visuales avanzados.


## Motor inicial de ensayos guiados — incremento aislado

Se incorpora `guided-experiments.js` con un catálogo inicial de dos prácticas: Ley de Ohm en CC y resonancia de un RLC serie ideal en CA. El motor gestiona sesiones, pasos de predicción, comprobación de medidas numéricas con tolerancia y reflexiones abiertas. Las reflexiones quedan registradas para revisión docente; no reciben una calificación automática.

Este incremento entrega el motor y sus pruebas unitarias, pero todavía no incorpora la selección ni la interfaz de ensayos en el banco visual. Los circuitos de catálogo son especificaciones de montaje; la conexión automática con el modelo y la interfaz se abordará en un incremento posterior. Prueba específica: `node poc/tin1-electronics/tests/test_guided_experiments.js`.


## Integración inicial de ensayos guiados en la interfaz

El panel de prácticas permite seleccionar e iniciar las dos experiencias del catálogo. Al comenzar, conserva una copia del montaje libre y carga los componentes, conexiones, modo y parámetros de la práctica en el mismo modelo eléctrico que alimenta el banco y el esquema. La salida de la práctica restaura el montaje libre anterior. Las medidas se comprueban contra tolerancias del catálogo y las reflexiones se registran para revisión docente. La integración está embebida en `index.html` porque el empaquetado actual de la PoC solo copia los tres archivos estáticos previstos; no se modifica `build.py` ni ningún workflow.

Validación ejecutada en Node 24: `test_guided_experiments.js`, `test_electronics_model.js` y `test_oscilloscope.js`; además, comprobación sintáctica de los módulos y ejecución de `python3 build.py`. La prueba automatizada de interacción real en navegador queda pendiente: el entorno de validación no dispone de Playwright, Puppeteer ni jsdom.


## Integración Arduino — lectura analógica inicial

El panel Arduino conecta, bajo acción explícita del usuario, con una placa compatible mediante Web Serial a 115200 baudios. La conexión requiere un navegador compatible (por ejemplo, Chrome o Edge) y un contexto seguro HTTPS o localhost. Si Web Serial no está disponible, el banco y las prácticas simuladas siguen funcionando sin cambios.

El firmware de ejemplo está en `arduino/potentiometer_json_v1.ino`. Para Arduino UNO/Nano clásico de ADC de 10 bits, conecta los extremos del potenciómetro a 5V y GND y el cursor a A0; alimenta la placa por USB. El firmware transmite una línea JSON cada 100 ms. No conectes cargas ni actuadores a los pines de E/S.

Contrato serie v1 (una trama por línea):
```json
{"version":1,"type":"analog","board":"uno","channel":0,"raw":512,"max":1023,"value":0.500489}
```

El adaptador valida versión, tipo, placa, canal, rango ADC, longitud y coherencia de la lectura normalizada. Las lecturas se muestran como valor bruto y porcentaje normalizado; no se consideran medidas calibradas y no modifican la fuente ni accionan el circuito simulado. La desconexión es explícita y los errores de trama se notifican sin detener el simulador.

Prueba específica sin hardware: `node poc/tin1-electronics/tests/test_arduino_serial.js`. La conexión física, permisos reales y lectura de una placa no se declaran validados hasta probarlos con hardware real.


## Auto-layout y esquemas topológicos — TIN-ELECTRONICS-03

El incremento de auto-layout reorganiza los componentes del banco y el esquema sincronizado a partir de las conexiones reales del circuito. La distribución automática conserva recorridos en horizontal cuando son lineales y cambia a disposición vertical cuando detecta ramas paralelas; el usuario también puede forzar una disposición global horizontal o vertical. Los componentes sin conexión permanecen visibles al final de la distribución.

El motor gráfico trabaja sobre una proyección del grafo de conectividad y no modifica el modelo eléctrico, los terminales, los cables ni los parámetros. Los trazados se dibujan con segmentos ortogonales para facilitar la lectura. El esquema amplía su área vertical para admitir ramas separadas.

Prueba específica: `node poc/tin1-electronics/tests/test_electronics_layout.js`. Comprueba distribución en serie, paralelo y mixto, orientación vertical y visibilidad de componentes desconectados. Debe ejecutarse junto con las pruebas existentes de modelo, prácticas guiadas, osciloscopio y adaptador serie. La CI global no debe darse por equivalente a estas pruebas específicas si no las ejecuta explícitamente.

Límites: la distribución automática es una heurística determinista basada en profundidad de conectividad; no es un optimizador geométrico completo. En redes con ciclos complejos o muchos nodos pueden persistir cruces de cables y será necesario evaluar casos adicionales sin alterar la topología eléctrica.
