# CI-OPT-01 · Activación parcial (fase 2) — propuesta de diseño

**Estado:** propuesta, sin implementar. No modifica `.github/workflows/pages.yml`, `tools/test_all.sh` ni ninguna prueba. Su implementación requiere autorización expresa.
**Fecha:** 11-12-2026 · **Base:** [`CI-OPT-01_PROPUESTA.md`](CI-OPT-01_PROPUESTA.md) §3 (fases 2 y 3) y [`CI_POLICY.md`](CI_POLICY.md) §7.3.

## 1. Motivo [Observado]

- Cada push a cualquier rama ejecuta la suite global completa en serie. Run [48759311089](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48759311089) (PR #65, 11-12-2026): job `build` de 09:59:31 a 10:42:07 UTC, unos **43 min**.
- En el trabajo por fases (EV-A … EV-E), cada corrección de una PR cuesta otro ciclo completo antes de poder fusionar o encadenar la fase siguiente.

## 2. Qué ganaría cada fase de CI-OPT-01 [Observado + estimación]

Revisión de los últimos 16 merges de PR en `main` (de `#41` a `#63`, sin contar los merges de sincronización con `main`). La clasificación se comprobó pasando el diff de cada merge por `tools/ci/seleccionar_pruebas.py` con el mapa actual (rama de la PR #65): las siete «selectivas» seleccionan de 1 a 5 pruebas, y #62 y #63 dan GLOBAL (37 pruebas).

| Tipo de PR | PR | Selector (A1/A20) |
|---|---|---|
| Tocan `build.py`, `tools/test_all.sh`, `tools/ci/`, `.github/` o `src/core/` | #41, #45, #48, #52, #59, #60, #61, #62, #63 | **GLOBAL** |
| Solo laboratorios, catálogos, F2 o documentación | #47, #49, #50, #51, #53, #54, #58 | Selectiva |

- **Fase 2 (selectiva en ramas):** beneficia a unas 7 de 16 PR (≈ 45 %). Las PR que añaden una prueba nueva siempre tocan `tools/test_all.sh` y siguen siendo globales; también las de EV-A y EV-B1, que modifican `build.py`.
- **Fase 3 (paralelización en runners aislados):** reduce **todas** las ejecuciones globales. La estimación previa (11–14 min frente a 27–31 min) **no está medida** (PROPUESTA §5).

Conclusión: la fase 2 ayuda poco a este flujo de trabajo, que toca a menudo el build; la fase 3 es la que acorta las esperas de las PR globales.

## 3. Propuesta

### 3.1 Paso 1 · fase 2 limitada a ramas de trabajo

Cambios futuros en `pages.yml` (no aplicados):

1. En ramas distintas de `main`, ejecutar el plan del selector (`build.py` + `gen_claves_pau.py` + pruebas seleccionadas) en lugar de `test_all.sh`.
2. Ejecución global sin cambios cuando:
   - el push es a `main` (publicación);
   - el selector da `GLOBAL` o `INDETERMINADO` (A1, A2, A20 o duda);
   - se lanza `workflow_dispatch` con `global: true`.
3. **Puerta antes de fusionar:** si la última ejecución del SHA final de la rama no fue global, se lanza `workflow_dispatch global: true` sobre ese SHA, o se justifica N1–N3 según `CI_POLICY.md` §7.3 en la PR.
4. Informe con tres listas: ejecutadas (PASS/FAIL), `NO APLICA` (con regla) y `OMITIDA` (con motivo). Una prueba seleccionada que no se ejecuta hace fallar el trabajo.
5. `cancel-in-progress` solo fuera de `main` (R12): `${{ github.ref != 'refs/heads/main' }}`.

### 3.2 Paso 2 · fase 3 (diseño propio posterior)

Matriz de trabajos aislados L1, L2, L3 y N (PROPUESTA §3, fase 3) con un trabajo «puerta» del que depende `deploy`. Requiere medir los grupos con las pruebas actuales (la tabla histórica no incluye las pruebas F2 ni las de TI I).

## 4. Prerrequisitos antes de implementar el paso 1

1. **Criterio de salida del modo sombra** (PROPUESTA §6.2): revisar los artefactos `ci-opt-01-shadow-*` de 15–20 ejecuciones de ramas y comprobar que todo fallo de la suite global estaba dentro de la selección propuesta. **Hecho el 13-12-2026** leyendo los registros de los runs en lugar de los artefactos: [`CI-OPT-01_REVISION_SOMBRA.md`](CI-OPT-01_REVISION_SOMBRA.md) (159 runs comparables y ninguna excepción).
2. Que el mapa esté al día: la PR #65 corrigió la falta de `test_inventario_docencia`, detectada por `test_seleccionar_pruebas`. Toda prueba nueva debe mapearse en su misma PR (`CI_POLICY.md` §7.5).
3. Autorización expresa para modificar `pages.yml`.

## 5. Garantías que se mantienen

- `main` siempre ejecuta la suite global y `deploy` depende de ella.
- `tools/test_all.sh` sigue siendo la entrada única de la suite global; ninguna prueba se elimina.
- `OMITIDA` y `NO APLICA` nunca cuentan como PASS.
- Ante cualquier duda del selector, la ejecución es global.

## 6. Decisiones pendientes del usuario

- Aprobar o no el paso 1 (fase 2 en ramas) y su puerta antes de fusionar.
- Priorizar o no el diseño del paso 2 (fase 3), que es el que reduce las esperas de las PR globales.
- Quién revisa los artefactos del modo sombra para cumplir el criterio de salida.
