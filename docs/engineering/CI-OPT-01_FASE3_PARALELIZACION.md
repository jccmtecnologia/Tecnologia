# CI-OPT-01 · Fase 3 — paralelización por trabajos aislados (diseño)

**Estado:** diseño, sin implementar. No modifica `.github/workflows/pages.yml`, `tools/test_all.sh` ni ninguna prueba. Su implementación requiere autorización expresa.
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
| F2 | `test_curriculo`, `test_catalogos`, `test_inventario_docencia`, `test_fuentes`, `test_fuentes_enlaces`, `test_guarda_f2`, `test_profesorado`, `test_portales_docencia`, `test_contexto_navegacion`, `test_motor_evaluacion`, `test_pesos`, `test_calculadora`, `test_plantilla`, `test_evaluaciones`, `test_modelo_evaluacion`, `test_copia` | Playwright, axe-core, **LibreOffice** (solo aquí) | ≈ 90 s en local (11-12-2026) |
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
