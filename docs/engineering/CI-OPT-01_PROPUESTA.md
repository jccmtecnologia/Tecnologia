# CI-OPT-01 · CI selectiva y paralela — riesgos y diseño propuesto

**Estado:** **propuesta, no implementada.** Este documento no modifica `pages.yml`, `test_all.sh`, pruebas ni código. Cualquier implementación requiere revisión y autorización expresa del usuario, en una PR propia.  
**Referencia observada:** `main` en `35c4810aeef870081e4bcd1ba39658302ab94fcc` (6-12-2026).  
**Base:** [`CI_POLICY.md`](CI_POLICY.md) e [`INVENTARIO_PRUEBAS.md`](INVENTARIO_PRUEBAS.md).

## 1. Problema [Observado]

- Cada push a cualquier rama ejecuta la suite global completa, en serie. Las medidas de 26–31 min citadas abajo son históricas (runs 47408399724 y 47399232882). Una ejecución posterior, run [47580864848](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47580864848), midió 29 min 27 s en «Generar y probar» sobre una rama documental con las 22 pruebas obligatorias actuales; los tiempos varían según el runner y el contexto.
- En la medición histórica del run 47408399724, las ocho pruebas de laboratorio con navegador sumaban unos **21–24 min** (`test_ligeros` sola, 5–6 min); no es una medición individual actualizada.
- Un cambio solo documental (p. ej. PR #8 o #14) consume la misma media hora.
- `concurrency: cancel-in-progress: true` también actúa en `main`: el run [47364361478](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47364361478) de `519140d` (PR #14, documental) quedó cancelado por el push de `dc6765e` (PR #13). Ese caso no tuvo consecuencias, pero el mecanismo puede dejar un commit de `main` sin validar si el siguiente push no lo cubre.

## 2. Riesgos de paralelización, puertos, temporales y dependencias [Observado]

| # | Riesgo | Evidencia | Consecuencia si se paraleliza sin corregirlo |
|---|---|---|---|
| R1 | **Puertos repetidos.** 8795: `test_materiales` y `test_secuencial`. 8796: `test_alterna` y `test_nucleo`. 8797: `test_digital`, `test_pau_v1` (también dentro de `test_convocatorias` E1) y el servidor LMS de `test_nucleo` (`PORT + 1`). | `subprocess.Popen(['python3','-m','http.server', …])` en cada prueba. | Dos pruebas en el mismo runner chocan. |
| R2 | **Arranque del servidor no comprobado.** Los servidores se lanzan con la salida de error descartada y una espera fija de 1 s. | `stderr=subprocess.DEVNULL` y `time.sleep(1)`. | Si el puerto está ocupado, la prueba habla en silencio con el servidor de **otra** prueba, que puede cerrarse a mitad: fallos intermitentes o, peor, aciertos contra un servidor ajeno. |
| R3 | **Directorio `shots/` compartido** y un nombre repetido: `a_evau.png` lo escriben `test_alterna` y `test_automaticos`. | `pg.screenshot(path=f'{SH}/a_evau.png')` en ambas. | Capturas sobrescritas: el artefacto de un fallo puede mostrar la pantalla de otra prueba. |
| R4 | **`dist/` y `out/` únicos** generados una vez por `build.py` y leídos por casi todas las pruebas. | `-d dist` en todos los servidores; los laboratorios prueban también `out/`. | Ninguna prueba debe reconstruir `dist/` en sitio. Hoy las que reconstruyen lo hacen en copias temporales (`test_validar_pau`, `test_convocatorias`, `test_profesorado`): correcto. |
| R5 | **Efecto lateral en un archivo versionado.** `gen_claves_pau.py` reescribe `src/tei2/pau_claves.json` **después** del build, y el build lee ese archivo (vía `pau_data.js`). | `OUT = …/src/tei2/pau_claves.json`; `test_all.sh` llama a `build.py` y luego a `gen_claves_pau.py`. | Orden obligatorio: build → gen_claves → pruebas. Las pruebas que copian `src/` (R4) no pueden empezar mientras se escribe. Si las claves cambian sin estar en el commit, el árbol queda modificado y la guarda F2/F1 lo cuenta como cambio de la rama. |
| R6 | **Omisiones silenciosas.** El bucle de 18 pruebas Python salta sin aviso un archivo ausente; `test_catalogos.py` sí tiene una comprobación explícita de presencia. `test_equiv` es condicional a una copia local y no forma parte de CI; si falta `axe-core`, `test_nucleo` lo indica y `test_profesorado` lo omite sin indicarlo. | `[ -f … ] || continue`; comprobación explícita de `test_catalogos.py`; `if os.path.exists(AXE)`. | Un selector que «no encuentra» una prueba podría darla por buena. Los comandos Node y el validador v2 se invocan directamente y fallan si faltan. La omisión nunca es un PASS. |
| R7 | **Esperas fijas** (`wait_for_timeout`, hasta 42 en `test_nucleo`) y Chrome + generación de PDF en cada prueba. | Recuento en `tools/test_*.py`. | Con varias pruebas en el mismo runner, la carga de CPU alarga los tiempos reales y las esperas fijas pueden quedarse cortas: inestabilidad. |
| R8 | **La guarda F2/F1 depende de la historia git.** Sin `origin/main` o sin ancestro común da `OMITIDA`, y con `F2_GUARDA_ESTRICTA=1` (CI), `FAIL`. | `tools/guarda_f2.py`; `fetch-depth: 0` en `pages.yml`. | Todo trabajo de CI que ejecute `test_profesorado` necesita `fetch-depth: 0`. |
| R9 | **Build no determinista** en `dist/sw.js`, `dist/LEEME.txt` y los `.zip`. | Hoja de ruta del proyecto; la versión incluye los `.zip`. | No se puede reutilizar ni comparar `dist/` entre trabajos por huella sin excluirlos. |
| R10 | **Acoplamiento por datos y enlaces simbólicos** (bancos → PAU; `digital-combinacional` → 4 laboratorios; `informaticos` → 2). | INVENTARIO §3. | Un mapa de activación por carpetas que no los tenga en cuenta deja fuera pruebas afectadas. |
| R11 | **Suite de pruebas PAU ampliada por PR #10 y #11.** Ambas están fusionadas; `test_all.sh` incluye ahora pruebas Node de almacén y motor v2, además del validador v2. | `tools/test_all.sh`, `tools/test_pau_store.mjs`, `tools/test_pau_v2.mjs`, `tools/test_pau_v2_validator.py`. | Cualquier selector debe mapear explícitamente estas pruebas y sus dependencias; no debe asumir que solo existen pruebas Python. |
| R12 | **Cancelación en `main`** (sección 1) combinada con un filtro de rutas: un commit de código seguido de uno documental podría quedar cancelado y el documental, sin ejecutar. | `cancel-in-progress: true` con `group: pages-${{ github.ref }}`. | `main` publicado sin validar el último commit de código. |
| R13 | **Ruta de Chrome fija** (`/usr/bin/google-chrome`) y dependencia de la imagen del runner. | Todas las pruebas con navegador. | Cambios de imagen rompen todos los trabajos a la vez; no es específico de la paralelización, pero se multiplica por el número de trabajos. |

## 3. Diseño propuesto

Principios: no tocar las pruebas existentes en la primera fase; mantener `tools/test_all.sh` como **entrada única de la suite global** y como puerta de publicación; paralelizar solo con aislamiento real (runners distintos); introducir la selección primero en **modo sombra**.

### Fase 0 · Prerrequisitos (decisión del usuario, sin código)

- Revisar y, si procede, aprobar las concreciones operativas del apartado 7 de `CI_POLICY.md` y la matriz de activación del inventario. Los apartados 1–6 trasladan la política ya aprobada.
- PR #10 y #11 ya están fusionadas. Cualquier cambio futuro de CI debe partir del `main` actual y mantener las tres pruebas PAU v2 integradas; no modificar `test_all.sh` ni pruebas sin un scope y validación propios.

### Fase 1 · Selector en modo sombra (sin cambiar qué se ejecuta)

- Archivo de mapa versionado (p. ej. `tools/ci/mapa_pruebas.json`) con las reglas A1–A20 del inventario y la lista explícita de pruebas conocidas.
- Script `tools/ci/seleccionar_pruebas.py`:
  - Entrada: rutas cambiadas desde el ancestro común con `origin/main` (misma técnica que `guarda_f2.py`, con `--no-renames` para ver origen y destino).
  - Salida: lista de pruebas, nivel y **motivo** de cada una, y lista de pruebas `NO APLICA` con la regla aplicada.
  - Sin referencia de `main` o con una ruta no clasificada: **global**. Nunca una lista vacía por error.
  - Con prueba propia (`tools/ci/test_seleccionar_pruebas.py`): casos de cada regla, enlaces simbólicos, uniones, rutas desconocidas, renombres, ausencia de `main`, y comprobación de que **toda** prueba de `test_all.sh` aparece en el mapa (detecta pruebas nuevas no mapeadas).
- En `pages.yml`, un paso que solo **imprime** el plan en el resumen del trabajo; la suite global sigue ejecutándose igual.
- Criterio para pasar a la fase 2: durante un periodo acordado (p. ej. 15–20 runs en ramas de trabajo), todo fallo detectado por la suite global debe estar dentro del conjunto que el selector habría elegido. Cualquier excepción corrige el mapa antes de seguir.

### Fase 2 · Ejecución selectiva en ramas de trabajo

- Ramas distintas de `main`: se ejecuta el conjunto seleccionado (siempre con build + `gen_claves_pau.py` antes).
- Informe final con tres listas: ejecutadas (`PASS`/`FAIL`), `NO APLICA` (con regla) y `OMITIDA` (con motivo). El trabajo falla si alguna prueba seleccionada no se ha podido ejecutar.
- Ramas solo documentales (regla A19): el trabajo de pruebas termina con `NO APLICA` explícito, sin navegador.
- Ejecución global siempre que:
  1. el push sea a `main` (publicación: **sin cambios** respecto a hoy);
  2. se lance `workflow_dispatch` con una entrada `global: true` (para obtener la evidencia global cuando CI_POLICY §7.3 la exija o se quiera disponer de ella);
  3. el selector lo decida (A1, A2, A20 o duda).
- No se usa `paths-ignore` a nivel de workflow en `main` (R12): en `main` siempre corre la suite global. Propuesta adicional: `cancel-in-progress` solo para ramas distintas de `main` (p. ej. `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}`).

### Fase 3 · Paralelización por trabajos aislados

- Matriz de trabajos en runners distintos. Cada trabajo hace checkout (con `fetch-depth: 0`), instala dependencias, ejecuta build + `gen_claves_pau.py` y su grupo de pruebas. Así cada uno tiene su `dist/`, su `shots/` y sus puertos, y se evitan R1–R5 y R7 **sin modificar las pruebas**.
- Grupos orientativos con las duraciones del run 47408399724 (`main`, `aae5b6a`):

  | Grupo | Pruebas | s (CI, suma) |
  |---|---|---|
  | L1 | `test_neumatica`, `test_automaticos`, `test_materiales`, `test_alterna` | ≈ 595 |
  | L2 | `test_digital`, `test_estructuras`, `test_secuencial` | ≈ 476 |
  | L3 | `test_ligeros` | ≈ 304 |
  | N | `test_func`, `test_nucleo`, `test_validar_pau`, `test_convocatorias`, `test_pau_v1`, `test_makeexam`, `test_backup`, `test_curriculo`, `test_catalogos`, `test_guarda_f2`, `test_profesorado`, `test_pau_store.mjs`, `test_pau_v2.mjs`, `test_pau_v2_validator.py` | ≈ 238 (histórico; no incluye medición de las nuevas pruebas) |

  **Estimación, no medida:** el grupo más largo (≈ 10 min; ≈ 12 min con los tiempos del run 47399232882) más la preparación de cada trabajo (checkout, setup, dependencias, build y claves: unos 70 s desde el inicio del trabajo hasta la primera prueba en el run 47366154322) daría un tiempo de reloj de unos **11–14 min** para la suite global, frente a 27–31. Debe medirse en la propia fase 3.
- Un trabajo final **«puerta»** depende de todos los grupos y falla si alguno falla, se cancela o se omite. En `main`, `deploy` depende de la puerta: la publicación sigue exigiendo la suite global completa.
- La división en grupos es la misma tanto para la ejecución global como para la selectiva (en la selectiva, los grupos sin pruebas seleccionadas terminan con `NO APLICA`).
- Coste: más minutos de runner en total (preparación repetida); a cambio, menos tiempo de espera.

### Fuera de alcance de CI-OPT-01 (posibles fases posteriores, cada una con autorización propia)

- Paralelizar dentro de un mismo runner: exige puertos configurables, comprobación de arranque de los servidores, `shots/` por prueba y esperas por condición en lugar de esperas fijas, es decir, **modificar pruebas** (R1–R3, R7).
- Corregir las omisiones silenciosas de R6 (`test_all.sh` y la omisión de axe en `test_profesorado`).
- Afinar A1 (p. ej. que un cambio en `src/core/js/pau.js` no lance los ocho laboratorios).
- Separar la regeneración de `pau_claves.json` de su comprobación (R5).

## 4. Garantías que se mantienen

- `tools/test_all.sh` y el conjunto de pruebas no cambian en las fases 1–3.
- La publicación desde `main` exige la suite global completa y en verde.
- Ninguna prueba se elimina; ninguna omisión cuenta como `PASS`.
- La guarda F2/F1 sigue ejecutándose en modo estricto en CI.

## 5. Limitaciones de este análisis

- Tiempos tomados de cuatro registros de CI y de una ejecución local; los intervalos del registro de CI son aproximados (la salida de cada prueba llega al terminar). La ejecución completa más reciente con logs inspeccionados es el run #220 (47638182751), sobre el HEAD final de PR #20: 36 min 48 s en «Generar y probar», con las 22 pruebas obligatorias terminadas correctamente («TODAS LAS PRUEBAS OK»); `test_equiv` no se ejecuta en CI por depender de una copia local. El run #219 (47629438057) también terminó correctamente sobre el HEAD previo de PR #21, pero no valida el HEAD sincronizado actual de esa PR. Los tiempos por grupo de la tabla son históricos y no incluyen mediciones independientes de las nuevas pruebas PAU v2 y de catálogos. La estimación de 11–14 min de la fase 3 es una proyección no validada; no se considera objetivo ni previsión fiable. La fase 3 tendría que medir los grupos en runners aislados y compararlos con ejecuciones globales equivalentes.
- La matriz de activación se ha deducido por lectura estática de `build.py`, `tools/*.py`, `tools/*.js` y de los enlaces simbólicos, no por instrumentación del build. El modo sombra (fase 1) existe precisamente para contrastarla.
- No se ha estudiado el consumo de minutos de Actions ni los límites del plan de la cuenta.
- PR #10 y #11 (PR-06/PR-07) están fusionadas. Sus pruebas `test_pau_store.mjs`, `test_pau_v2.mjs` y `test_pau_v2_validator.py` ya están incorporadas al inventario y a `tools/test_all.sh`.

## 6. Pendiente de decisión del usuario

1. Aprobar o corregir `CI_POLICY.md` (apartado 7 en especial) y la matriz de activación.
2. Autorizar o no la fase 1 (modo sombra) y fijar sus criterios de salida.
3. Fijar el periodo y el criterio de salida del modo sombra.
4. Decidir si `cancel-in-progress` debe dejar de aplicarse a `main` (R12).
5. Decidir si se abre una línea aparte para corregir R1–R3, R6 y R7 en las pruebas.
