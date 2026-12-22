# Tecnología y Digitalización (TECD): laboratorios

**Estado:** TECD (`src/tecd/`), materia de **1.º y 3.º de ESO**, es la sexta asignatura de la plataforma.

| Bloque | Laboratorio | Estado |
|---|---|---|
| A.1 · Electricidad y electrónica básica | `src/tecd/electricidad/` | disponible (PR TECD-1) |
| A · Estructuras y mecanismos | — | pendiente |
| A · Materiales y taller | — | pendiente |
| B · Comunicación y difusión de ideas | — | pendiente |
| C · Programación y robótica | — | pendiente |
| D · Entorno digital personal | — | pendiente |
| E · Tecnología sostenible | — | pendiente |
| A · Proyecto (integrador) | — | pendiente |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de TECD.

## Normativa

- Decreto 82/2022, anexo II (DOCM n.º 134, 14-07-2022, pp. 24700–24706): 7 competencias, 16 criterios, 5 bloques y 26 saberes, sin separar cursos.
- Cursos: 1.º y 3.º, según el artículo 9.2, letras a) y c), en la redacción del Decreto 31/2024 (DOCM n.º 126, 02-07-2024, p. 20763). Ver `docs/investigacion/cotejo-tecd.md`.
- Catálogo `src/curriculo/clm-d82-2022/tecd.json`: `borrador` v0.1.0. Los laboratorios no lo consumen y TECD no tiene F2.

## Decisiones del profesor (22-12-2026)

1. Ocho laboratorios, en el orden de la tabla. El de Proyecto integra los demás sin depender de su código.
2. Dos niveles marcados en cada laboratorio, base (1.º) y ampliación (3.º), con profundidad completa. Sin PAU. El reparto es una propuesta de trabajo: el Decreto no asigna contenidos a cursos.
3. Motor propio en cada laboratorio, con copias puntuales e independientes. EducAppMotor 1.0, copiado sin editar, en Electricidad y en Programación y robótica.
4. Bloque D todo simulado, sin cuentas ni datos personales.
5. Catálogo publicado al cerrar F1. F2 queda para después.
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
