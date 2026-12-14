# PoC TIN1 — Banco electrónico virtual

Prototipo independiente ubicado en `poc/tin1-electronics/`. No forma parte de los laboratorios productivos y no modifica TIN1/TIN2 ni su comportamiento.

## Alcance de esta iteración
- Banco 2D con fuente, breadboard e instrumentación visual.
- Creación libre y selector de cinco montajes resistivos DC: Ley de Ohm, serie, paralelo y dos asociaciones mixtas.
- Conexiones reales en el modelo eléctrico y análisis nodal de redes resistivas.
- Tensión de fuente ajustable entre 1 y 24 V; los indicadores de tensión muestran el valor seleccionado.
- Pruebas numéricas para los cinco presets con 6 V y 12 V, además de casos de circuito abierto y cortocircuito.

## Límites actuales
El motor solo calcula redes resistivas lineales DC conectadas a la fuente principal ideal. Condensadores, bobinas, LED, interruptores y fuentes adicionales aparecen como componentes de interfaz, pero todavía no tienen un modelo eléctrico compatible: al incluirlos, el cálculo se marca como no válido y explica el motivo. El multímetro y el osciloscopio son ilustraciones, no instrumentos conectados eléctricamente al circuito.

No se simulan todavía CA, RLC, transitorios, semiconductores ni fuentes múltiples.

## Prueba específica
```bash
node poc/tin1-electronics/tests/test_electronics_model.js
```

La misma prueba se ejecuta en GitHub Actions en el job de build. Su resultado queda separado de la suite global de grupos.

## Siguiente etapa
Una vez validada esta base, diseñar el modelo de impedancias complejas para CA y RLC, sin reutilizar como si fuese válido el solucionador resistivo DC.
