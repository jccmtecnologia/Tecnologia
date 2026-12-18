# PoC TIN1 — Ley de Ohm

Demostración autónoma, aislada del portal y de los laboratorios productivos.

## Uso
Abrir index.html en un navegador moderno. Sin servidor, red ni dependencias.

## Validación
Con Node.js: node tests/test_ohm_model.js

## Alcance
Controles de tensión (0–12 V) y resistencia (10–200 Ω), interruptor, esquema SVG, instrumentos digitales y gráfica I–V. Modelo ideal de CC: no simula transitorios, tolerancias ni calentamiento.

## Aislamiento
Todo queda en poc/tin1-ohm/. No modifica navegación, motores, datos curriculares, evaluación, build ni workflows de EducApp.