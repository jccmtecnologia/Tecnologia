# Proyectos de Robótica (PROR): laboratorios

**Estado:** PROR (`src/pror/`), materia **optativa autonómica de 4.º de ESO**, es la quinta asignatura de la plataforma y la primera de ESO.

| Bloque | Laboratorio | Estado |
|---|---|---|
| C · Electrónica analógica y digital aplicadas a la robótica | `src/pror/electronica/` | disponible (PR PROR-1) |
| D · Pensamiento computacional: programación de sistemas técnicos | — | previsto |
| E · Automatización y robótica | — | previsto |
| B · Diseño 3D y fabricación digital | — | previsto |
| F · Desarrollo sostenible en la robótica | — | previsto |
| A · Proceso de resolución de problemas (integrador) | — | previsto |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de PROR.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24670–24673): 5 competencias, 12 criterios, 6 bloques y 22 saberes.
- Catálogo `src/curriculo/clm-d82-2022/pror.json`: en borrador (v0.1.0). Se publicará al cerrar los laboratorios. Los laboratorios no lo consumen.

## Decisiones del profesor (18-12-2026)

1. Seis laboratorios, uno por bloque: C → D → E → B → F → A. El A integra los demás sin depender de su código.
2. Profundidad completa, como en TI I, con lenguaje de 4.º de ESO. Sin PAU.
3. Motor propio en cada laboratorio, con copias deliberadas e independientes de piezas puntuales. La PoC de electrónica (E1/A1) se enlaza como banco libre y no se integra.
4. Bloque B con visor 3D propio, laminado e impresión simulados, corte y exportación a STL.
5. Lectura de Arduino por Web Serial: solo como enlace a la PoC y con avisos.
6. Catálogo publicado al cerrar F1. F2 queda para después.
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
- El enlace a la PoC necesita conexión. Su lectura de Arduino no se ha probado con una placa real.
