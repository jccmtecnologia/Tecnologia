# PoC TIN1 — Banco electrónico virtual

Prototipo independiente. No forma parte de los laboratorios productivos ni modifica el build o los workflows de EducApp.

## Iteración: red resistiva DC
- Puesto de trabajo 2D fijo con breadboard, fuente DC, multímetro y osciloscopio ilustrados.
- Componentes añadibles y conexiones por selección de terminales.
- Terminales positivo y negativo seleccionables de la fuente principal de 6 V.
- Motor de análisis nodal para redes resistivas DC, con resolución de resistencias en serie y paralelo.
- Lecturas del amperímetro y voltímetro disponibles solo cuando existe un camino resistivo cerrado entre bornes de la fuente.
- Pruebas numéricas para resistencia individual, serie, paralelo, circuito abierto y cortocircuito.

## Validación
`node poc/tin1-electronics/tests/test_electronics_model.js`

## Límites deliberados
La simulación actual solo resuelve redes resistivas lineales conectadas a una fuente ideal fija de 6 V. Condensadores, bobinas, LED, interruptores funcionales, segunda fuente, instrumentos de medida insertados en ramas, transitorios y osciloscopio conectado a nodos quedan fuera del modelo en esta iteración. Se rechazan explícitamente en vez de presentar valores engañosos.

## Siguiente iteración
Incorporar interruptor serie real y medidas entre dos terminales seleccionados; después, fuentes múltiples y RC transitorio. La colocación libre se evaluará en una fase posterior.