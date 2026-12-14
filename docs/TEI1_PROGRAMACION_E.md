# TI I · Laboratorio de programación (bloque E, criterio 5.3)

**Estado:** laboratorio en borrador, pendiente de revisión docente. Ruta: `src/tei1/programacion/`.

## Tres niveles que no se mezclan
1. **Oficial:** lo que fija el currículo de Castilla-La Mancha (saberes y criterio 5.3 del catálogo `src/curriculo/clm-d83-2022/ti1.json`).
2. **Catálogo:** la ordenación del proyecto en E.01–E.04 (tipos y expresiones; control de flujo y traza; funciones y depuración; programación de dispositivos y datos IoT).
3. **Laboratorio:** simulaciones, calculadora y banco de problemas de este módulo. Son material didáctico del proyecto, no texto oficial.

## Contenido
- Intérprete propio `prog.js` de un subconjunto de Python (int, float, str, bool; `if/elif/else`, `while`, `for … in range`, `def/return`, `print` y funciones básicas). No admite expresiones condicionales, listas ni módulos: lo no soportado da `SyntaxError`.
- Errores diferenciados: `SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ZeroDivisionError`, `ValueError`, `RecursionError`, `LoopError` (2000 pasos) y `OverflowError` (enteros no seguros).
- Cuatro simulaciones: tipos y operadores; traza paso a paso con predicción; pruebas y depuración de funciones; comunicación serie, volumen de datos IoT y conversor analógico-digital.
- Calculadora (cuatro tarjetas), teoría (12 apartados), banco de 8 problemas con solucionario, ayudas, tests y 15 retos con datos aleatorios.

## Validación
`tools/test_tei1_prog.py` contrasta el intérprete con Python real (`exec`) y el resto con modelos en Python. Regla de selección A26 en `tools/ci/mapa_pruebas.json`.
