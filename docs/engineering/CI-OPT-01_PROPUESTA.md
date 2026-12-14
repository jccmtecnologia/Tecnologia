# CI-OPT-01 · CI selectiva y paralela — riesgos y diseño propuesto

**Estado:** **Fase 1 implementada y validada por CI #336, revalidada tras sincronizar con `main` por CI #339 y confirmada sobre el HEAD funcional `59a1bea` por CI #340** en la PR [#24](https://github.com/jccmtecnologia/Tecnologia/pull/24). El cierre documental posterior está en `92534febde5f7f267cd281028798ceb1818f01b7`, cuya CI #341 está pendiente. La PR permanece abierta y en Draft, sin fusionar. La fase 2 (ejecución selectiva efectiva) y la fase 3 (paralelización) siguen sin implementar ni autorizar.  
**Referencia observada:** `main` en `3c2746766bbc7d5a117445e9e60ccc341c73bacf` (7-12-2026).  
**Base:** [`CI_POLICY.md`](CI_POLICY.md) e [`INVENTARIO_PRUEBAS.md`](INVENTARIO_PRUEBAS.md).

## 1. Problema [Observado]

- Cada push a cualquier rama ejecuta la suite global completa, en serie. Las medidas de 26–31 min citadas abajo son históricas (runs 47408399724 y 47399232882). Una ejecución posterior, run [47580864848](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47580864848), midió 29 min 27 s en «Generar y probar» sobre una rama documental con las 24 pruebas obligatorias actuales; los tiempos varían según el runner y el contexto.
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
| R6 | **Omisiones silenciosas.** El bucle de 19 pruebas Python salta sin aviso un archivo ausente; `test_catalogos.py` sí tiene una comprobación explícita de presencia. `test_equiv` es condicional a una copia local y no forma parte de CI; si falta `axe-core`, `test_nucleo` lo indica y `test_profesorado` lo omite sin indicarlo. | `[ -f … ] || continue`; comprobación explícita de `test_catalogos.py`; `if os.path.exists(AXE)`. | Un selector que «no encuentra» una prueba podría darla por buena. Los comandos Node y el validador v2 se invocan directamente y fallan si faltan. La omisión nunca es un PASS. |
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

- Mapa versionado `tools/ci/mapa_pruebas.json`, derivado de A1–A21. Su estado es experimental: no convierte la matriz propuesta en política aprobada ni gobierna la ejecución real.
- Motor `tools/ci/seleccionar_pruebas.py`: calcula rutas con `git diff --name-status -z --no-renames`; en ramas usa el ancestro común con `origin/main`, y en push a `main` usa el SHA anterior del evento. Una referencia inválida, una base que no sea ancestro del HEAD, ausencia de ancestro común, ruta no clasificada o regla dinámica sin correspondencia produce `INDETERMINADO` y selección global conservadora.
- La salida diferencia selección propuesta, `NO APLICA`, `OMITIDA`, `INDETERMINADO` y ejecución real. Los prerrequisitos `build.py` y `tools/gen_claves_pau.py` se muestran cuando hay pruebas seleccionadas.
- Prueba propia `tools/ci/test_seleccionar_pruebas.py`: **30 casos** sobre las 21 reglas A1–A21, rutas F1/F2/compartidas, dependencias PAU y enlaces simbólicos, rutas mixtas/desconocidas, renombres, referencias ausentes/inválidas/no ancestrales/sin ancestro común, cobertura de las pruebas de `test_all.sh` y comparación real. Verifica los 24 tests obligatorios y sus archivos; `test_equiv` queda explícitamente como condicional fuera de CI.
- `pages.yml` añade el paso de pruebas del selector, calcula e informa el plan y captura el log xtrace de la suite global para comparar los comandos realmente ejecutados. El informe JSON se conserva como artefacto y el resumen se publica en `GITHUB_STEP_SUMMARY`.
- **La suite global sigue ejecutándose completa en todas las ramas y en `main`.** `tools/test_all.sh`, las pruebas existentes, los triggers, los filtros de rutas y la política de publicación no se han modificado. `sh -x` añade trazabilidad de comandos, sin cambiar el conjunto de pruebas.
- **Evidencia CI final de fase 1:** run [#47786326878](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47786326878), #336, sobre HEAD `b4af9050e3a9ddd856695d5cab260ed01b20244f` y base `04f06add55d520889c475edeb778db552849e4e6`: 30/30 pruebas específicas del selector `PASS` (0,178 s); selección sombra `GLOBAL`; suite global real `PASS` (24/24 pruebas obligatorias ejecutadas, 0 fallidas); comparación propuesta/real completa (24 `SELECCIONADA_Y_EJECUTADA`); verificación de integridad del informe `PASS`. `test_equiv` figura como `OMITIDA_CONDICIONAL`, fuera de CI y nunca PASS. La suite global tardó aproximadamente 34 min 30 s y el run completo 35 min 01 s. El artefacto `ci-opt-01-shadow-47786326878` se descargó y revisó; `deploy` se omitió correctamente por tratarse de una PR.
- **Revalidación tras sincronización con `main`:** run [#47800538683](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47800538683), #339, sobre HEAD `c7ef1aba41a5424ae17cb18d6caf28d943b39091` y base `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: 30/30 pruebas específicas del selector `PASS` (0,168 s); plan sombra `GLOBAL`; suite global real `PASS` (24/24 obligatorias, 0 fallidas); comparación completa (24 `SELECCIONADA_Y_EJECUTADA`); integridad del informe `PASS`; artefacto `ci-opt-01-shadow-47800538683` descargado y revisado. `test_equiv` figura como `OMITIDA_CONDICIONAL`, nunca PASS. Duración aproximada: 37 min 18 s para la suite y 37 min 49 s para el job. Deploy omitido correctamente en PR.
- **CI #340, validación final del HEAD `59a1bea`:** run [#47808634882](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47808634882), sobre base `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: 30/30 pruebas del selector `PASS` (0,137 s); suite global `PASS` (24/24 obligatorias, 0 fallidas); comparación completa (24 `SELECCIONADA_Y_EJECUTADA`); integridad del informe `PASS`; artefacto `ci-opt-01-shadow-47808634882` descargado y revisado. `test_equiv` `OMITIDA_CONDICIONAL`, nunca PASS; deploy omitido por tratarse de una PR. La suite global duró aproximadamente 28 min 16 s.
- **CI de `main` tras la integración F2 PR-B:** run [#47793250488](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47793250488), #338, sobre HEAD `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: `build SUCCESS`.
- La rama se sincronizó con el nuevo `main` mediante PR #31, fusionada exclusivamente en `ci/ci-opt-01-shadow-selector`; no se integró en `main`. PR #24 conserva ocho archivos de alcance y queda `behind_by: 0`.
- Los runs #299 (`47713312710`) y #305 (`47780787640`) no cuentan como PASS: detectaron respectivamente el solapamiento A8/A21 y la primera corrección incompleta (29/30 tests del selector); en ambos la suite global completó 24/24 sin fallos, pero el selector bloqueó correctamente el workflow. El arreglo de prioridad A21 y conservación de coberturas solapadas se valida en #336. Los runs #274 y #287 siguen siendo evidencia histórica de iteraciones anteriores, no de la versión final. El paso a fase 2 requerirá observar 15–20 ejecuciones de ramas de trabajo después de integrar esta fase y demostrar que todo fallo de la suite global queda cubierto por la selección propuesta; cualquier excepción obliga a corregir el mapa antes de avanzar.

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

## 6. Próximas decisiones y límites

1. Fase 1 revalidada sobre el HEAD funcional `59a1bea` de PR #24 mediante CI #340: 30/30 tests del selector, suite global 24/24, comparación e integridad PASS; artefacto descargado y revisado. El commit documental actual es `92534feb`; su CI #341 debe terminar correctamente antes de solicitar la integración. La PR sigue en Draft y sin fusionar; la observación de 15–20 ejecuciones comenzará únicamente después de integrar esta fase.
2. Acordar el periodo de observación y el criterio de salida (referencia inicial: 15–20 ejecuciones de ramas de trabajo).
3. Decidir por separado si se autoriza la fase 2. La implementación actual no omite ni sustituye pruebas. La observación de 15–20 ejecuciones debe comenzar tras integrar esta fase.
4. Decidir por separado si `cancel-in-progress` debe dejar de aplicarse a `main` (R12).
5. Valorar en un scope independiente las correcciones R1–R3, R6 y R7; no forman parte de esta fase.
6. Propuesta de activación parcial (fase 2 en ramas, puerta antes de fusionar) y prioridad de la fase 3: [`CI-OPT-01_ACTIVACION_PARCIAL.md`](CI-OPT-01_ACTIVACION_PARCIAL.md) (11-12-2026, sin implementar).
7. Diseño detallado de la fase 3 (paralelización por grupos, puerta, equivalencia con `test_all.sh` y plan en tres pasos): [`CI-OPT-01_FASE3_PARALELIZACION.md`](CI-OPT-01_FASE3_PARALELIZACION.md) (11-12-2026, sin implementar).
8. **Criterio de salida del modo sombra cumplido (13-12-2026):** [`CI-OPT-01_REVISION_SOMBRA.md`](CI-OPT-01_REVISION_SOMBRA.md). Se revisaron 159 runs comparables (112 de ramas): las 27 pruebas `FAIL` estaban todas dentro de la selección propuesta y no hubo ninguna excepción. La activación de las fases 2 y 3 sigue pendiente de la decisión del usuario.
9. **Decisiones del 13-12-2026:**
   - Fase 3 activada (paso 2: matriz de grupos, `puerta` y `equivalencia`; ver [`CI-OPT-01_FASE3_PARALELIZACION.md`](CI-OPT-01_FASE3_PARALELIZACION.md) §6).
   - Fase 2 aplazada.
   - Equivalencia en 5 ejecuciones seguidas, al menos una en `main`.
   - La suite secuencial se retira después en una PR propia.
   - `cancel-in-progress` solo fuera de `main` (R12, aplicado).
10. **Paso 3 de la fase 3 (13-12-2026):** periodo de equivalencia cumplido (5/5 runs EQUIVALENTE, 47/47 pruebas cada uno; [`CI-OPT-01_FASE3_PARALELIZACION.md`](CI-OPT-01_FASE3_PARALELIZACION.md) §7). Se retira la suite secuencial de la CI. La suite global sigue completa y la ejecutan los grupos paralelos con su puerta.
