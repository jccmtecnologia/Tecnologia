# PoC TIN1 — Banco electrónico virtual

Prototipo independiente. No forma parte de los laboratorios productivos ni modifica el build o los workflows de EducApp.

## Primera iteración
- Puesto de trabajo 2D fijo con breadboard, fuente DC, multímetro y osciloscopio ilustrados.
- Alta de componentes desde una bandeja: resistencias, condensador, segunda fuente, LED, interruptor y bobina.
- Conexión seleccionando dos terminales; cables SVG entre terminales.
- Edición de valores y estado de interruptor.
- Modelo cuantitativo limitado a resistencias en serie con la fuente ideal principal. Cuando hay elementos sin modelo dinámico, las medidas se muestran como no disponibles en vez de inventar resultados.

## Validación local
`node poc/tin1-electronics/tests/test_electronics_model.js`

## Límites deliberados
No existe aún simulación de topología eléctrica arbitraria, continuidad de nodos de breadboard, transitorios RC/RL, fuentes múltiples, polarización LED ni formas de onda medidas. Los instrumentos fijos son visuales y solo mostrarán lecturas cuando el modelo correspondiente esté implementado.

## Siguiente iteración
Modelo de nodos y ramas, validación de conexiones, medida de tensión entre terminales, corriente de rama, luego condensador RC y segunda fuente. La colocación libre se evaluará en una fase posterior.