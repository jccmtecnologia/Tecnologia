# Diagrama de dependencias del repositorio

**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama de referencia:** `main`  
**SHA de referencia:** `aae5b6a14b6f7a6f1086fc8cd9dcb7fbf1cd8829`  
**Fecha de revisión:** 4 de diciembre de 2026, hacia las 20:00 UTC (consulta a la API de GitHub)  
**Versión anterior:** fotografía sobre `d6f88a8` (PR #8).

Este documento registra el estado de las PR y ramas, las dependencias entre las líneas F1/PAU y F2, y las dependencias entre módulos del código. Es una fotografía del estado **observado** en la fecha indicada; las propuestas y los pendientes están marcados como tales en las secciones 7 y 8. Debe actualizarse cuando cambien `main`, las PR o sus dependencias.

Documentos relacionados: [`engineering/CI_POLICY.md`](engineering/CI_POLICY.md), [`engineering/INVENTARIO_PRUEBAS.md`](engineering/INVENTARIO_PRUEBAS.md), [`engineering/CI-OPT-01_PROPUESTA.md`](engineering/CI-OPT-01_PROPUESTA.md).

## 1. Estado de las Pull Requests [Observado]

| PR | Identificador | Rama | Título resumido | Estado | Commit en `main` |
|---|---|---|---|---|---|
| [#1](https://github.com/jccmtecnologia/Tecnologia/pull/1) | PR-01 | `f1p04/pr-01-fixtures-v1` | Fixtures y regresión PAU 2025-26 | Fusionada 3-12 10:41 UTC | — |
| [#2](https://github.com/jccmtecnologia/Tecnologia/pull/2) | PR-03 | `f1p04/pr-03-validador-v1` | Validador v1, huella canónica y manifiesto | Fusionada 3-12 13:46 | — |
| [#3](https://github.com/jccmtecnologia/Tecnologia/pull/3) | PR-04 | `f1p04/pr-04-makeexam-v1` | `makeExam` puro, RNG inyectable, compatibilidad v1 | Fusionada 3-12 17:43 | — |
| [#5](https://github.com/jccmtecnologia/Tecnologia/pull/5) | PR-02 | `f1p04/pr-02-xcur` | `.xcur` no se mezcla al restaurar copias (D-18) | Fusionada 3-12 22:54 | `38c6e68` |
| [#4](https://github.com/jccmtecnologia/Tecnologia/pull/4) | PR-05a | `f1p04/pr-05a-congelacion-build` | Convocatorias versionadas y congelación en el build | Fusionada 4-12 06:32 | `136187d` |
| [#7](https://github.com/jccmtecnologia/Tecnologia/pull/7) | PR-05b | `f1p04/pr-05b-congelacion-motor` | El simulacro usa las listas congeladas | Fusionada 4-12 08:55 | `d6f88a8` |
| [#8](https://github.com/jccmtecnologia/Tecnologia/pull/8) | Docs | `docs/diagrama-dependencias-f1-2026-12-04` | Diagrama de dependencias F1 y F2 | Fusionada 4-12 10:15 | `9c05995` |
| [#9](https://github.com/jccmtecnologia/Tecnologia/pull/9) | F2.1/F2.2 | `f2/pr-01-catalogo` | Catálogo curricular y correspondencias iniciales | Fusionada 4-12 12:20 | `a832eaf` |
| [#12](https://github.com/jccmtecnologia/Tecnologia/pull/12) | F2.1 cotejo | `f2/pr-02-cotejo-curricular` | Cotejo con el Decreto 83/2022 | Fusionada 4-12 13:52 | `d7c0113` |
| [#14](https://github.com/jccmtecnologia/Tecnologia/pull/14) | Docs | `docs/protocolo-trabajo-educapp` | Protocolo de trabajo EducApp | Fusionada 4-12 15:23 | `519140d` |
| [#13](https://github.com/jccmtecnologia/Tecnologia/pull/13) | F2.3 | `f2/pr-03-pagina-profesorado` | Página de consulta para el profesorado | Fusionada 4-12 15:33 | `dc6765e` |
| [#15](https://github.com/jccmtecnologia/Tecnologia/pull/15) | Guarda F2/F1 | `fix/f2-guarda-test-profesorado` | La guarda de `test_profesorado` solo se aplica a ramas de F2 | Fusionada 4-12 19:26 | `aae5b6a` |
| [#6](https://github.com/jccmtecnologia/Tecnologia/pull/6) | F2.0 | `f2/evaluacion-docente-bidireccional` | Auditoría y diseño del módulo docente | **Abierta · borrador** | — |
| [#10](https://github.com/jccmtecnologia/Tecnologia/pull/10) | PR-06 | `f1p04/pr-06-pau-store-convocatorias` | Aislar el almacenamiento PAU por convocatoria | **Abierta · borrador** | — |
| [#11](https://github.com/jccmtecnologia/Tecnologia/pull/11) | PR-07 | `f1p04/pr-07-motor-v2-codigos` | Motor PAU v2, códigos y validador | **Abierta · borrador**, base `f1p04/pr-06-pau-store-convocatorias` | — |

Los números de PR son los de GitHub; los identificadores PR-xx son los nombres funcionales. Desde `a832eaf` las fusiones aparecen en `main` como un único commit (un padre), no como commits de merge.

## 2. Dependencias entre PR y líneas de trabajo [Observado]

```mermaid
flowchart TD
    subgraph F1["Línea F1 · adaptación PAU UCLM 2026-27"]
      P1["#1 · PR-01<br/>Fixtures 2025-26"] --> P2["#2 · PR-03<br/>Validador v1"] --> P3["#3 · PR-04<br/>makeExam puro"]
      P3 --> P5["#5 · PR-02<br/>.xcur (D-18)"] --> P4["#4 · PR-05a<br/>Convocatorias y congelación"] --> P7["#7 · PR-05b<br/>Listas congeladas en el motor"]
      P10["#10 · PR-06<br/>Almacén por convocatoria<br/>OPEN · DRAFT"]
      P11["#11 · PR-07<br/>Motor v2 y códigos<br/>OPEN · DRAFT"]
      P10 --> P11
    end
    subgraph F2["Línea F2 · evaluación docente"]
      P6["#6 · F2.0<br/>Auditoría y diseño (docs/F2)<br/>OPEN · DRAFT"]
      P9["#9 · F2.1/F2.2<br/>Catálogo y correspondencias"] --> P12["#12 · F2.1<br/>Cotejo DOCM"] --> P13["#13 · F2.3<br/>Página del profesorado"] --> P15["#15<br/>Guarda F2/F1"]
    end
    subgraph DOC["Documentación"]
      P8["#8<br/>Diagrama"]
      P14["#14<br/>Protocolo"]
    end
    BASE["main · 9c05995<br/>(tras #8)"]
    MAIN["main · aae5b6a"]
    P7 --> BASE
    P8 --> BASE
    BASE -.->|base de las ramas| P6
    BASE -.->|base de las ramas| P10
    BASE --> P9
    P14 --> MAIN
    P15 --> MAIN
```

- La cadena F1 fusionada (PR-01 → PR-05b) no ha cambiado desde la versión anterior de este documento.
- PR-07 está **apilada** sobre PR-06 (su base es la rama de PR-06), y PR-06 parte de `main` en `9c05995`.
- F2 se ha integrado en `main` en cuatro PR (#9, #12, #13 y #15). La PR #6 (F2.0) solo contiene documentación de diseño en `docs/F2/` y no se ha fusionado.
- #15 cambió infraestructura común de pruebas (`pages.yml`: `fetch-depth: 0` y `F2_GUARDA_ESTRICTA=1`; `tools/test_all.sh`; `tools/guarda_f2.py`, `tools/test_guarda_f2.py`, `tools/test_profesorado.py`).

## 3. Estado de `main` y CI [Observado]

- **HEAD de `main`:** `aae5b6a` («test(F2): corregir y verificar la guarda F2/F1», PR #15), 4-12-2026 19:26:54 UTC.
- **GitHub Actions:** run [47408399724](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47408399724), `push` sobre `aae5b6a`: trabajo `build` correcto (19:26:59 → 19:54:36 UTC; 1104 `✔`, 0 `✘`; «TODAS LAS PRUEBAS OK»; guarda F2/F1 `PASS` «no aplica»), trabajo `deploy` correcto (19:54:53 UTC).
- Run anterior en `main` cancelado: [47364361478](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47364361478) (`519140d`, PR #14) por `cancel-in-progress` al llegar `dc6765e`; `dc6765e` pasó en [47366154322](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47366154322).
- **Protección de `main`:** la API responde «Branch not protected» (`protected: false` en la lista de ramas).

## 4. Ramas abiertas respecto a `main` [Observado]

| Rama | PR | Por delante | Por detrás | Ancestro común | Último run de CI | Archivos que cambia respecto a `main` |
|---|---|---|---|---|---|---|
| `f2/evaluacion-docente-bidireccional` | #6 | 6 | 5 | `9c05995` | [47314213519](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47314213519) · `249402a` · correcto | 5 archivos nuevos en `docs/F2/` |
| `f1p04/pr-06-pau-store-convocatorias` | #10 | 8 | 5 | `9c05995` | [47333918951](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47333918951) · `e03de42` · correcto | `build.py`, `src/core/js/pau.js`, `src/core/js/pau_store.js` (nuevo), `tools/test_all.sh`, `tools/test_makeexam.py`, `tools/test_pau_store.mjs` (nuevo) |
| `f1p04/pr-07-motor-v2-codigos` | #11 | 38 | 5 | `9c05995` | [47356832514](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47356832514) · `ca936df` · correcto | Lo de PR-06 más `src/core/js/pau_conv.js`, `tools/validar_pau.py`, `tools/test_convocatorias.py`, `tools/fixtures/conv_v2_valid.json`, `tools/test_pau_v2.mjs`, `tools/test_pau_v2_validator.py` |

- Respecto a su base (`f1p04/pr-06-pau-store-convocatorias`), PR-07 va 31 commits por delante y **1 por detrás**: no contiene `e03de42` («test: actualizar orden de módulos PAU con store»), el último commit de PR-06.
- Las tres ramas van 5 commits por detrás de `main` (`a832eaf`, `d7c0113`, `519140d`, `dc6765e`, `aae5b6a`). Su último run de CI es anterior a esos commits: **no hay validación de CI de ninguna de ellas sobre el `main` actual**.
- GitHub indica `mergeable: true` / `clean` en las tres; eso no sustituye una actualización de base ni la revisión del diff.
- PR-06 y PR-07 modifican `tools/test_all.sh`, `tools/test_makeexam.py` y `build.py`, que también usa cualquier cambio de CI (ver CI-OPT-01, R11). PR-06 añade `src/core/js/pau_store.js` en la línea de carga del simulacro.
- Ramas sin PR abierta, ya integradas (0 commits por delante de `main`): `ci-node24`, `fase4-secuencial`, `fase6-ligeros`, `progreso-estilos` y las de las PR fusionadas. No se han tocado.

## 5. Mapa de módulos y dependencias del código [Observado]

```mermaid
flowchart LR
    subgraph ENTRADA["Datos y código fuente"]
      PLAT["src/platform.json"]
      CORE["src/core/**<br/>(js, css, sw.template.js)"]
      ASIG["src/tei2/asignatura.json<br/>labs + pau.convocatorias"]
      LABS["src/tei2/LAB/**<br/>11 laboratorios"]
      PAU["src/tei2/pau/2025-26.json<br/>congelación"]
      CLAVES["src/tei2/pau_claves.json"]
      CUR["src/curriculo/**<br/>catálogo F2"]
      CORR["src/tei2/f2/**<br/>correspondencias F2"]
      F2P["src/f2/**<br/>página profesorado"]
    end
    subgraph HERR["tools/ usados por el build"]
      PD["pau_data.js"]
      SI["search_index.js"]
      ST["stats.js"]
      VP["validar_pau.py"]
      VC["validar_curriculo.py<br/>validar_correspondencias.py"]
    end
    BUILD["build.py"]
    DIST["dist/ + out/"]
    GC["gen_claves_pau.py"]

    PLAT --> BUILD
    CORE --> BUILD
    ASIG --> BUILD
    LABS --> PD & SI & ST
    CLAVES --> PD
    PD & SI & ST --> BUILD
    ASIG & PAU --> VP --> BUILD
    CUR & CORR --> VC --> BUILD
    ASIG & LABS -.->|nombres, bloques| VC
    F2P --> BUILD
    BUILD --> DIST
    LABS --> GC -->|reescribe| CLAVES
```

Dependencias relevantes:

- **Build único:** todas las páginas, descargas, SCORM y `sw.js` salen de `build.py`; la versión de `sw.js` es la huella de todo `dist/`.
- **Bancos → simulacro PAU:** `pau_data.js` reúne los bancos de los 11 laboratorios; los de A, E y G quedan fuera del simulacro (`"simulacro": false`) pero sí en el manifiesto, el buscador y la regresión `test_pau_v1`.
- **Enlaces simbólicos:** `digital-combinacional/util.js` lo comparten `digital-secuencial`, `informaticos`, `proyectos` y `sostenible`; `logic.js`, `dl.js` y `figs.js` (como `gates.js`) los comparte `digital-secuencial`; `kit.js`, `pauq.js` y `lab.css` de `informaticos` los comparten `proyectos` y `sostenible`.
- **F2 → F1 solo en lectura:** los validadores y la página F2 leen `asignatura.json` y los `lab.json`; F1 no lee nada de F2. La separación la verifica `tools/guarda_f2.py`.
- **Pruebas:** el inventario completo, con la correspondencia entre rutas y pruebas, está en [`engineering/INVENTARIO_PRUEBAS.md`](engineering/INVENTARIO_PRUEBAS.md).

## 6. Discrepancias con la documentación anterior [Observado]

- La versión anterior de este documento (sobre `d6f88a8`) no incluía las PR #8–#15. Queda sustituida.
- La hoja de ruta del proyecto en claude.ai indica que en CI «el clon es superficial y no hay referencia de main». Desde `aae5b6a` (PR #15) `pages.yml` usa `fetch-depth: 0`, y el run 47408399724 encontró `origin/main` (guarda F2/F1 `PASS`).

## 7. Próximos pasos recomendados [Propuesta]

1. Revisar y, si procede, aprobar la PR documental que introduce `docs/engineering/` y esta actualización.
2. Antes de seguir con PR-06/PR-07: actualizar sus ramas con el `main` vigente mediante una integración explícita (sin reescribir historia), incorporar `e03de42` a PR-07 y volver a pasar la suite global.
3. Decidir el orden entre PR-06/PR-07 y la fase 1 de CI-OPT-01, porque ambas tocan la infraestructura de pruebas.
4. Mantener F2.0 (#6) sin fusionar hasta su aprobación expresa; si se mantiene, actualizarla con `main`.

## 8. Pendiente [Pendiente]

- Decisión del usuario sobre `CI_POLICY.md` y CI-OPT-01 (ver su sección 6).
- Decidir qué hacer con las ramas ya integradas que siguen existiendo (no se ha borrado ninguna).

## 9. Mantenimiento

Actualizar este documento cuando se fusione o cierre una PR relevante, cambie el HEAD de `main`, se altere una dependencia entre líneas o módulos, o cambie el estado de la CI o de la protección. Distinguir siempre entre estado observado, propuesta y trabajo pendiente.
