# Laboratorio de Materiales y Fabricación y bloque B de Tecnología e Ingeniería I

Este documento separa tres niveles que no deben confundirse.

| Nivel | Qué contiene | Estado |
|---|---|---|
| Currículo oficial (Decreto 83/2022, anexo II, bloque B «Materiales y fabricación») | Cuatro saberes: **B.01** materiales técnicos y nuevos materiales, clasificación y criterios de sostenibilidad; **B.02** selección y aplicaciones características; **B.03** técnicas de fabricación, prototipado rápido y bajo demanda, fabricación digital aplicada a proyectos; **B.04** normas de seguridad e higiene en el trabajo. El ciclo de vida, la metrología, la normalización y el control de calidad del producto están en el saber **A.02**. | Texto oficial |
| Catálogo EducApp (`src/curriculo/clm-d83-2022/ti1.json`) | Bloque `clm-d83-2022.ti1.1.sb.B` con B.01–B.04; criterios 2.1, 2.2 y 2.3 de la competencia específica 2 | Publicado (v0.2.0) |
| Laboratorio de Materiales y Fabricación (`src/tei1/materiales/`) | Trabaja B.01–B.04 y la parte de A.02 que pide el criterio 2.1 (ver abajo) | Propuesta de trabajo |

## Desglose didáctico del laboratorio

| Saber o criterio | Unidades y simulaciones del laboratorio |
|---|---|
| B.01 · Materiales técnicos y nuevos materiales, clasificación | Clasificación por familias, propiedades y nuevos materiales (teoría); propiedades de 14 materiales de 7 familias (simulación 1) |
| B.01 · Criterios de sostenibilidad | Huella por kilo y reciclabilidad (simulación 1); ciclo de vida con contenido reciclado y reciclaje final (simulación 3) |
| B.02 · Selección y aplicaciones · criterio 2.2 | Selección de un tirante o una ménsula por resistencia y rigidez, con clasificación ponderada por masa, coste y huella (simulación 2) |
| A.02 · Ciclo de vida, metrología, normalización y control de calidad · criterio 2.1 | Huella por fases del ciclo de vida (simulación 3); control estadístico con Cp y Cpk y lectura del pie de rey (simulación 4) |
| B.03 · Técnicas de fabricación y fabricación digital · criterio 2.3 | Técnicas de fabricación (teoría); presupuesto de una impresión 3D y punto de equilibrio entre técnicas (simulación 5, apartados A y B) |
| B.04 · Seguridad e higiene | Riesgos y medidas de seis procesos del taller (simulación 5, apartado C) |

La división en unidades es del laboratorio, no del currículo.

## Decisiones de diseño (formulario del 13-12-2026)

- Laboratorio **propio de TI I**, con su motor puro `mat.js`. No depende del laboratorio de Materiales de TI II, que trabaja otros saberes (ensayos de tracción, dureza y resiliencia y tratamientos térmicos).
- Sin simulacro PAU. Nivel de los laboratorios de TI I: teoría (13 apartados), cinco simulaciones, calculadora (6 cálculos), banco (10 problemas), 77 preguntas y 18 retos.

## Límites conocidos

- Las propiedades, precios, huellas de carbono, consumos por proceso, factores de transporte y costes de las técnicas son **valores orientativos y redondeados**, propios del laboratorio. No sustituyen la ficha técnica del fabricante, una base de datos de ACV ni un presupuesto real. Conviene revisarlos cada curso.
- El factor de la red eléctrica es editable (0,15 kg CO₂e/kWh por defecto), porque cambia cada año.
- La resistencia σ es el límite elástico en los metales y la resistencia a tracción o flexión en polímeros, cerámicos y compuestos. El vidrio y la alúmina, frágiles, no entran en la selección estructural.
- El ciclo de vida usa un método simplificado de cargas evitadas. La impresión 3D usa un modelo simplificado de paredes y relleno.
- La muestra del control de calidad es aleatoria pero reproducible (generador con semilla). No sustituye la medida de piezas reales.
