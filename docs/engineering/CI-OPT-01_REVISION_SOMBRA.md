# CI-OPT-01 · Revisión del modo sombra (criterio de salida de la fase 1)

**Fecha:** 13-12-2026 · **Estado:** revisión hecha; no cambia `pages.yml`, `tools/test_all.sh` ni ninguna prueba.
**Base:** [`CI-OPT-01_PROPUESTA.md`](CI-OPT-01_PROPUESTA.md) §3 (fase 1) y §6.2, [`CI-OPT-01_ACTIVACION_PARCIAL.md`](CI-OPT-01_ACTIVACION_PARCIAL.md) §4.1.

## 1. Pregunta

Criterio de salida acordado: revisar 15–20 ejecuciones de ramas de trabajo y comprobar que **toda prueba que falló en la suite global estaba dentro de la selección propuesta** por el selector. Cualquier excepción obliga a corregir el mapa antes de pasar a la fase 2.

## 2. Método [Observado]

- Universo: las 209 ejecuciones de `pages.yml` con artefacto `ci-opt-01-shadow-<run_id>` vigente, del 06-12-2026 13:35 UTC al 13-12-2026 02:06 UTC (152 en ramas, 57 en `main`).
- Los artefactos no se pueden descargar desde la sesión de trabajo (el almacenamiento de Actions está bloqueado por el proxy). Se han leído los **registros de cada run** (`GET /actions/runs/{id}/logs`), que contienen el mismo informe que el artefacto: el paso «Calcular selección propuesta (modo sombra)» (estado y lista seleccionada) y el paso «Comparar selección propuesta con ejecución real» (tabla prueba a prueba: propuesta, resultado real y comparación).
- Para cada run se han cruzado las pruebas `FAIL` reales con su columna «Propuesta».

## 3. Resultado [Observado]

| Concepto | Runs |
|---|---|
| Runs con artefacto | 209 |
| Sin evidencia comparable | 50 |
| · cancelados por un push posterior (`cancel-in-progress`) | 45 |
| · `build.py` falló al inicio de la suite (registro de fuentes no válido): no llegó a ejecutarse ninguna prueba | 3 |
| · sin informe del selector | 2 |
| **Runs comparables** | **159** (112 de ramas, 47 de `main`) |
| Runs comparables con alguna prueba `FAIL` | 15 |
| Pruebas `FAIL` (prueba × run) | 27 |
| **Pruebas `FAIL` fuera de la selección propuesta** | **0** |

Estado del selector en los 112 runs comparables de ramas (67 ramas distintas):

| Estado | Runs | % |
|---|---|---|
| `GLOBAL` | 67 | 60 % |
| `SELECCION_SELECTIVA_PROPUESTA` (1–8 pruebas) | 24 | 21 % |
| `NO_APLICA` (solo documentación) | 11 | 10 % |
| `INDETERMINADO` (selección global conservadora) | 10 | 9 % |

En los runs selectivos, la suite global completa también se ejecutó. Que pasara entera demuestra que ninguna prueba fuera de la selección falló. Los cuatro runs selectivos con fallos reales son la evidencia más fuerte, porque el selector acertó con una selección de solo 5 pruebas:

| Rama | Seleccionadas | Fallidas (todas dentro de la selección) |
|---|---|---|
| `docs/n1-matriz-catalogos-normativa` | 5 | `test_fuentes_enlaces` |
| `fix/f2-equivalencia-ingenieria-tooltip` | 5 | `test_profesorado` |
| `docs/conformidad-docente-tin1-2026-12-09` | 5 | `test_catalogos` |
| `docs/fuentes-inclusion-educativa` | 5 | `test_fuentes`, `test_fuentes_enlaces`, `test_profesorado` |

Caso reciente: PR #93 (run 49039231163) falló en `test_backup` con estado `GLOBAL` (47 pruebas), así que la prueba estaba seleccionada.

**Conclusión:** el criterio de salida se cumple con holgura: 112 runs comparables de ramas frente a los 15–20 exigidos, y ninguna excepción. No hace falta corregir el mapa.

## 4. Qué ganaría cada fase con estos datos [Observado + estimación]

- **Fase 2 (selectiva en ramas):** habría acortado el 31 % de los runs de ramas (21 % selectivos y 10 % `NO_APLICA`). En los últimos 20 runs de ramas, la proporción es del 35 %. El trabajo de laboratorios nuevos toca `tools/test_all.sh`, el mapa o el build, así que sigue siendo `GLOBAL` (todas las PR #85–#93 lo fueron).
- **Fase 3 (paralelización):** acorta **todas** las ejecuciones globales. Duraciones medidas en el run 49039231163: 2656 s de pruebas en serie (unos 44 min). El grupo más largo es L1 (592 s), seguido de L2 (515 s) y DSDO (499 s). **Estimación, no medida:** unos 10 min del grupo más largo más unos 2–3 min de preparación por runner, es decir, unos **13–15 min de reloj frente a los ~50 actuales**.
- **R12:** en `main` hubo 10 runs cancelados por un push posterior. La publicación no se perdió, porque el último run publica, pero esos runs no dejaron evidencia. Esto refuerza la propuesta de `cancel-in-progress` solo fuera de `main`.

## 5. Limitaciones

- La revisión usa los registros, no el JSON del artefacto. Ambos los produce el mismo paso con los mismos datos, pero no se han comparado byte a byte.
- Un `FAIL` dentro de la selección no distingue entre un fallo real y uno intermitente. Para el criterio basta con que esté seleccionado.
- `test_equiv` figura siempre como `OMITIDA_CONDICIONAL`: no se ejecuta en CI y nunca cuenta como PASS.

## 6. Decisiones que habilita

Las decisiones de activación (fase 2, fase 3, periodo de equivalencia, retirada de la ejecución secuencial y `cancel-in-progress`) son del usuario y se registran en `CI-OPT-01_PROPUESTA.md` §6 cuando se tomen.
