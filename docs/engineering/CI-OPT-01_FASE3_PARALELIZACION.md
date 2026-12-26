# CI-OPT-01 · Fase 3 — paralelización por trabajos aislados (diseño)

**Estado:** pasos 1, 2 y 3 implementados (13-12-2026, §6 y §7). La CI ejecuta la suite global solo en grupos paralelos. `tools/test_all.sh` y las pruebas no cambian.
**Fecha:** 11-12-2026 · **Base:** [`CI-OPT-01_PROPUESTA.md`](CI-OPT-01_PROPUESTA.md) §3 (fase 3) y [`CI-OPT-01_ACTIVACION_PARCIAL.md`](CI-OPT-01_ACTIVACION_PARCIAL.md) §2.

## 1. Motivo y urgencia [Observado]

| Run | PR | Job `build` |
|---|---|---|
| [48759311089](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48759311089) | #65 (FAIL por el mapa de pruebas) | ≈ 43 min |
| [48768016216](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48768016216) | #65 | 47 min 51 s |
| [48777217196](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48777217196) | #66 | ≈ 49 min 46 s |
| [48791020599](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48791020599) | #68 | ≈ 50 min |

- El job tiene `timeout-minutes: 60` (`pages.yml`). En un solo día, la duración ha pasado de unos 43 a unos 50 minutos. Si sigue ese ritmo, **la suite global superará el límite en pocas PR**. Entonces fallaría por tiempo, también en `main`, y bloquearía la publicación.
- Subir el límite solo aplaza el problema y alarga cada espera. La paralelización reduce el tiempo de reloj de **todas** las ejecuciones globales, que son la mayoría en este flujo de trabajo (ACTIVACION_PARCIAL §2).

## 2. Diseño

### 2.1 Grupos (runners distintos, sin modificar pruebas)

Cada grupo es un trabajo con su propio checkout (`fetch-depth: 0`), sus dependencias, `build.py`, `gen_claves_pau.py` y sus pruebas. Así cada uno tiene su `dist/`, su `out/`, su `shots/` y sus puertos, y R1–R5 y R7 quedan evitados sin tocar las pruebas (PROPUESTA §2).

| Grupo | Pruebas | Dependencias extra | Referencia de duración |
|---|---|---|---|
| L1 | `test_neumatica`, `test_automaticos`, `test_materiales`, `test_alterna` | Playwright | ≈ 595 s (histórico) |
| L2 | `test_digital`, `test_estructuras`, `test_secuencial` | Playwright | ≈ 476 s (histórico) |
| L3 | `test_ligeros`, `test_func` | Playwright | ≈ 304 s + `test_func` (histórico) |
| PAU | `test_nucleo`, `test_validar_pau`, `test_convocatorias`, `test_pau_v1`, `test_makeexam`, `test_pau_multiconv`, `test_backup`, `test_pau_store`, `test_pau_v2`, `test_pau_v2_validator` | Playwright, axe-core, poppler | sin medir |
| F2 | `test_curriculo`, `test_catalogos`, `test_inventario_docencia`, `test_fuentes`, `test_fuentes_enlaces`, `test_guarda_f2`, `test_profesorado`, `test_portales_docencia`, `test_contexto_navegacion`, `test_motor_evaluacion`, `test_pesos`, `test_calculadora`, `test_plantilla`, `test_plantilla_fp`, `test_evaluaciones`, `test_modelo_evaluacion`, `test_copia` | Playwright, axe-core, **LibreOffice** (solo aquí) | ≈ 90 s en local (11-12-2026) |
| TI1 | `test_tei1_cc`, `test_tei1_mec`, `test_tei1_prog`, `test_aislamiento`, `test_build_seguro` | Playwright | `test_aislamiento` 27 s y `test_build_seguro` 9 s en local |

Los grupos se declaran **una sola vez** en `tools/ci/mapa_pruebas.json` (clave nueva `grupos_ci`), no en el workflow.

### 2.2 Garantía de equivalencia con la suite global

- **Nuevo ejecutor `tools/ci/ejecutar_grupo.py <grupo>`.** Aplica exactamente las reglas de `test_all.sh`: una prueba obligatoria ausente es FALLO; `OMITIDA` nunca cuenta como PASS; resumen PASS/FAIL/OMITIDA. Además deja la duración de cada prueba en `GITHUB_STEP_SUMMARY`.
- **Prueba de cobertura en `test_seleccionar_pruebas.py`.** Comprueba que la unión de `grupos_ci` es **igual** a la lista de `test_all.sh` (sin huecos ni duplicados). Una prueba nueva que no se asigne a un grupo hace fallar la CI, igual que hoy si no está en el mapa.
- **`tools/test_all.sh` no cambia** y sigue siendo la entrada única para ejecutar la suite global en local.

### 2.3 Puerta y publicación

- Un trabajo **`puerta`** con `needs:` a todos los grupos y `if: always()` falla si algún grupo falla, se cancela o se omite.
- **`deploy`** pasa a depender de `puerta`. La publicación desde `main` sigue exigiendo la suite global completa y en verde.
- `cancel-in-progress` solo fuera de `main` (R12).

### 2.4 Estimación [no medida]

El grupo más largo (L1, unos 10 min históricos) más la preparación de cada runner (unos 1–2 min; LibreOffice solo en F2) daría **unos 12–15 min** de reloj, frente a los 50 actuales. Debe medirse en la propia fase 3. A cambio se consumen más minutos de runner en total por la preparación repetida. En un repositorio público, los minutos de Actions en runners estándar no se facturan.

## 3. Plan de implementación propuesto (cuando se autorice)

1. **Medir sin cambiar nada.** Primero, una PR con el ejecutor de grupos y `grupos_ci`, y un paso informativo que solo registre duraciones por prueba. El job sigue ejecutando `test_all.sh` completo.
2. **Activar la matriz.** Después, una PR con los grupos, la `puerta` y `deploy` dependiendo de ella. Durante un periodo de observación se conserva también el job serie actual, y la PR se integra tras 5–10 ejecuciones con resultados idénticos (mismas pruebas PASS/FAIL).
3. **Retirar el job serie.** Por último, una PR que lo retire y que actualice `CI_POLICY.md` §7.3 e `INVENTARIO_PRUEBAS.md`.

## 4. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Prueba sin grupo | Prueba de cobertura (§2.2): FAIL explícito |
| Diferencias entre runners (imagen, Chrome, R13) | Misma imagen y pasos de instalación compartidos con una acción compuesta |
| `gen_claves_pau.py` reescribe un archivo versionado (R5) | Cada runner lo ejecuta en su propio checkout; no se comparten artefactos |
| Build no determinista (R9) | No se comparte `dist/` entre trabajos: cada grupo construye el suyo |
| La guarda F2 necesita historia (R8) | `fetch-depth: 0` en todos los grupos |
| Más minutos de runner | Aceptable en repositorio público; medir en el paso 1 |

## 5. Decisiones pendientes del usuario

- Autorizar el paso 1 (solo medición, sin cambio de comportamiento de la CI).
- ~~Subida temporal de `timeout-minutes`~~ **Decidido (11-12-2026):** 90 min como medida temporal hasta la fase 3 (PR «CI: timeout temporal de 90 min»).
- **Paso 1 autorizado (11-12-2026) e implementado** en la PR «CI-OPT-01 fase 3, paso 1»: `grupos_ci` en `tools/ci/mapa_pruebas.json`; `tools/ci/ejecutar_grupo.py` (`--cobertura`, `--listar`, `--ejecutar` con `--dry-run`, `--duraciones`); registro con marca de tiempo de la misma ejecución de `test_all.sh`; paso informativo de duraciones (no hace fallar la CI); paso de cobertura (sí falla si una prueba queda sin grupo) y 5 pruebas unitarias nuevas en `test_seleccionar_pruebas.py`. La CI sigue ejecutando `test_all.sh` completo y con el mismo resultado.

## 6. Paso 2 · matriz, puerta y equivalencia [Implementado, 13-12-2026]

**Decisiones del usuario (13-12-2026), tomadas tras la revisión del modo sombra ([`CI-OPT-01_REVISION_SOMBRA.md`](CI-OPT-01_REVISION_SOMBRA.md)):**

- Se activa la fase 3 y la fase 2 queda aplazada.
- Periodo de equivalencia de **5 ejecuciones**.
- La suite secuencial se retira después en una PR propia, que se fusiona con CI verde.
- `cancel-in-progress` deja de aplicarse en `main` (R12).

Cambios en `.github/workflows/pages.yml`:

| Trabajo | Qué hace |
|---|---|
| `build` | Suite secuencial de siempre (`tools/test_all.sh`), selector en modo sombra, duraciones y artefacto `dist/` para Pages. Solo cambia la instalación: ahora usa la acción compuesta `.github/actions/preparar-pruebas`. |
| `grupos_plan` | Comprueba la cobertura de `grupos_ci` y publica la lista de grupos para la matriz. Un grupo nuevo en el mapa entra solo. |
| `grupo` (matriz, `fail-fast: false`) | Un runner por grupo con su checkout (`fetch-depth: 0`), las mismas dependencias (LibreOffice solo en F2), `F2_GUARDA_ESTRICTA=1` y `ejecutar_grupo.py --ejecutar G --resultado …`. Artefacto `ci-opt-01-grupo-G`. |
| `puerta` | `ejecutar_grupo.py --puerta`: exige que cada grupo de `grupos_ci` tenga resultado y todas sus pruebas en `PASS`, y que la matriz haya terminado en `success`. Si un grupo falla, se cancela o se omite, la puerta falla. |
| `equivalencia` | `ejecutar_grupo.py --equivalencia`: compara prueba a prueba el resultado de los grupos con el de la suite secuencial (`actual_execution` del informe sombra). Si alguna difiere o falta un dato, falla. Artefacto `ci-opt-01-equivalencia-<run_id>`. |
| `deploy` | Solo en `main`. Depende de `build`, `puerta` y `equivalencia`. |

Mientras dure el periodo, el tiempo de espera lo sigue marcando la suite secuencial (unos 50 min): los grupos corren a la vez y no añaden espera.

### 6.1 Cómo se cuenta la equivalencia

- Cuenta un run cuyo trabajo `equivalencia` termina en **EQUIVALENTE**, es decir, con las 47 pruebas y el mismo `PASS`/`FAIL` en las dos ejecuciones.
- Hacen falta **5 runs seguidos**, al menos uno en `main`. Un run cancelado no cuenta. Uno **NO EQUIVALENTE** reinicia la cuenta y obliga a investigar la diferencia antes de seguir: dependencia de orden entre pruebas, entorno o duración.
- Cumplido el periodo, una PR propia retira la ejecución secuencial de `build`. `build` queda con el selector, la cobertura y el artefacto de Pages, y `deploy` pasa a depender de `puerta`. La misma PR actualiza `CI_POLICY.md` §7.3 e `INVENTARIO_PRUEBAS.md`. `tools/test_all.sh` sigue siendo la entrada única de la suite global en local.

### 6.2 Validación del paso 2

- Local:
  - `tools/ci/test_seleccionar_pruebas.py` (70 pruebas, 6 nuevas: resultado por prueba, prerrequisito fallido, puerta, lectura de artefactos, equivalencia y lista de grupos);
  - `actionlint` sobre `pages.yml`;
  - grupo PAU ejecutado de verdad con `--resultado`: 10/10 PASS.
- CI: los runs de la propia PR son los primeros de la cuenta.

## 7. Paso 3 · retirada de la suite secuencial [Implementado, 13-12-2026]

### 7.1 Periodo de equivalencia cumplido [Observado]

Cinco runs seguidos con el trabajo `equivalencia` en **EQUIVALENTE**: las 47 pruebas tuvieron el mismo `PASS`/`FAIL` en la suite secuencial y en los grupos. Ninguna discrepancia y ningún run cancelado entre medias.

| # | Run | Evento · rama | SHA | Secuencial (`build`) | Grupos: de `grupos_plan` al final de `puerta` | Grupo más lento | Equivalencia |
|---|---|---|---|---|---|---|---|
| 1 | [49095585542](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49095585542) | push · PR #95 | `3dac0b5` | 43,2 min | 14,0 min | L1 13,7 min | 47/47 |
| 2 | [49099877338](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49099877338) | push · PR #95 | `3c076d0` | 54,2 min | 13,4 min | L1 13,1 min | 47/47 |
| 3 | [49105045125](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49105045125) | push · `main` (fusión de #95) | `5290b1c` | 53,6 min | 14,5 min | L1 14,3 min | 47/47 |
| 4 | [49105087281](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49105087281) | workflow_dispatch · `main` | `5290b1c` | 45,6 min | 12,4 min | L2 12,1 min | 47/47 |
| 5 | [49110360136](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49110360136) | workflow_dispatch · `main` | `5290b1c` | 44,2 min | 12,8 min hasta el último grupo (la `puerta` esperó 7 min a un runner libre) | DSDO 12,6 min | 47/47 |

En el run 5, la `puerta` y la `equivalencia` esperaron un runner libre porque la cola estaba saturada por runs de otras ramas (16 PR abiertas a la vez). Se cancelaron esos runs, y con la suite secuencial retirada cada run ocupa muchos menos minutos de runner. Los tiempos de cada grupo incluyen la preparación del runner (checkout, dependencias, `build.py` y claves PAU): entre 1,5 y 2 min. Las cifras salen de los tiempos de los trabajos en la API de Actions.

### 7.2 Cambios

- `pages.yml`:
  - `build` deja de ejecutar `tools/test_all.sh`. Conserva las pruebas del selector, el plan en modo sombra, `python3 build.py` (para `dist/`) y el artefacto de Pages. Su límite baja a 20 min.
  - Se retiran el trabajo `equivalencia` y los pasos que dependían del registro secuencial: la comparación sombra con la ejecución real y las duraciones a partir de ese registro.
  - `deploy` depende de `build` y `puerta`.
- La `puerta` publica una tabla de pruebas y segundos por grupo y el artefacto `ci-opt-01-puerta-<run_id>` (`ejecutar_grupo.py --puerta … --output`).
- `ejecutar_grupo.py --equivalencia` se conserva para repetir la comparación si alguna vez hace falta.
- `tools/test_all.sh` no cambia: sigue siendo la entrada de la suite global en local, y la cobertura de `grupos_plan` exige que la unión de `grupos_ci` sea exactamente su lista.
- `test_aislamiento` (sección del contrato de publicación): antes comprobaba que `pages.yml` ejecutaba `tools/test_all.sh`. Ahora comprueba el mismo riesgo con el workflow nuevo: el único `python3 build.py` del workflow va sin opciones, se publica `dist/` y `deploy` depende de la `puerta`. Se detectó en el primer run de esta PR (49120876498, grupo TI1 en FAIL).
- Se actualizan `CI_POLICY.md` (§3 y §7.3), `INVENTARIO_PRUEBAS.md` (§1), `README.md` y `CLAUDE.md` (§4 y el §7 nuevo, sobre el trabajo preparado por otros asistentes).

### 7.3 Pendiente

- Repartir L1 (unos 12–14 min, el grupo más largo) si crece. Basta con mover una prueba de grupo en `grupos_ci`.
- Fase 2 (selectiva en ramas): aplazada por decisión del 13-12-2026.
