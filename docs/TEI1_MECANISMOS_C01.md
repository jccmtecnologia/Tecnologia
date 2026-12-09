# Laboratorio de Mecanismos y saber C.01 de Tecnología e Ingeniería I

Este documento separa tres niveles que no deben confundirse.

| Nivel | Qué contiene | Estado |
|---|---|---|
| Currículo oficial (Decreto 83/2022, anexo II, bloque C «Sistemas mecánicos») | Un único saber, **C.01**: «Mecanismos de transmisión y transformación de movimientos. Soportes y unión de elementos mecánicos. Diseño, cálculo, montaje y experimentación física o simulada. Aplicación práctica a proyectos.» | Texto oficial |
| Catálogo EducApp (`src/curriculo/clm-d83-2022/ti1.json`) | Conserva C.01 agrupado, anidado en el bloque `clm-d83-2022.ti1.1.sb.C` (id `clm-d83-2022.ti1.1.sb.C.01`) | Borrador, pendiente de conformidad docente |
| Laboratorio de Mecanismos (`src/tei1/mecanismos/`) | Desglosa C.01 en unidades didácticas (ver abajo) | Propuesta de trabajo |

## Desglose didáctico del laboratorio

| Parte de C.01 | Unidades y simulaciones del laboratorio |
|---|---|
| Mecanismos de transmisión | Transmisión del movimiento y relación de transmisión; poleas y correas (simulación 1); engranajes y trenes (simulación 2); tornillo sin fin (simulación 3); potencia, par y rendimiento |
| Mecanismos de transformación | Piñón-cremallera, tornillo-tuerca, biela-manivela, leva y excéntrica (simulación 4) |
| Soportes y unión de elementos mecánicos | Soportes y uniones: unión a cortadura y elección de la unión (simulación 5, apartado A) |
| Diseño y cálculo | Selección y dimensionado de la transmisión (simulación 5, apartado B) |
| Montaje y experimentación física o simulada | Ensayo simulado con toma de datos (simulación 5, apartado C). El montaje físico no se realiza en el laboratorio |
| Aplicación práctica a proyectos | Proyecto de elevador de cargas (simulación 5, apartado D) |

Las ocho unidades didácticas iniciales y las añadidas **no demuestran por sí solas** que el catálogo esté completo ni validado: la división es del laboratorio, no del currículo.

## Límites conocidos

- Las tensiones admisibles, los rendimientos y los criterios de selección son orientativos; no sustituyen normas ni catálogos de fabricante.
- La experimentación es simulada (medidas con un ruido determinista y repetible). No sustituye un montaje real en el taller.
- La leva y la excéntrica se explican en teoría pero no tienen simulación propia.

## Animación de los esquemas
- Las simulaciones de poleas, engranajes, tornillo sin fin y transformación del movimiento tienen un botón **Animar / Pausar** y un control de velocidad. Arrancan siempre en pausa (también con «reducir movimiento»); se detienen solas si la pestaña deja de verse.
- El movimiento es **ilustrativo**: la velocidad de la motriz no está a escala de las rpm, pero las relaciones entre piezas sí lo están (n₂/n₁ = D₁/D₂, giro de la conducida = −z₁/z₂ en engranajes, corona = z₁/Z del tornillo, desplazamiento de la cremallera = r·φ, avance de la tuerca = paso × entradas). En la biela-manivela la animación avanza θ y los resultados se recalculan.
- **Distancia entre ejes.** En las poleas, C se dibuja a escala (mismo factor que los diámetros) y se rotula en el esquema: al moverla las poleas se acercan o se alejan. En engranajes la distancia a = m·(z₁+z₂)/2 no es una variable libre (depende del módulo y de los dientes), por lo que se rotula en el esquema y cambia con ellos.
- `test_tei1_mec` comprueba estas relaciones sobre los atributos del SVG, sin esperar tiempo real.
