# Diagrama de dependencias del repositorio

**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama de referencia:** `main`  
**SHA de referencia:** `d6f88a855b60575fe56695be232f8bc17b338822`  
**Fecha de revisión:** 4 de diciembre de 2026 (UTC)

Este documento registra las dependencias entre las PR de la línea F1/PAU y separa la línea de trabajo F2. Es una fotografía del estado observado en GitHub en la fecha indicada; debe actualizarse cuando cambien `main`, las PR o sus dependencias.

## 1. Estado de las Pull Requests

| PR | Identificador | Título resumido | Estado observado |
|---|---|---|---|
| [#1](https://github.com/jccmtecnologia/Tecnologia/pull/1) | PR-01 | Fixtures y regresión PAU 2025-26 | Fusionada |
| [#2](https://github.com/jccmtecnologia/Tecnologia/pull/2) | PR-03 | Validador v1, huella canónica y manifiesto | Fusionada |
| [#3](https://github.com/jccmtecnologia/Tecnologia/pull/3) | PR-04 | `makeExam` puro, RNG inyectable y compatibilidad v1 | Fusionada |
| [#4](https://github.com/jccmtecnologia/Tecnologia/pull/4) | PR-05a | Convocatorias versionadas y congelación en build | Fusionada |
| [#5](https://github.com/jccmtecnologia/Tecnologia/pull/5) | PR-02 | Corrección de persistencia del estado `.xcur` | Fusionada |
| [#6](https://github.com/jccmtecnologia/Tecnologia/pull/6) | F2.0 | Auditoría y diseño del módulo docente | Abierta · Draft |
| [#7](https://github.com/jccmtecnologia/Tecnologia/pull/7) | PR-05b | Uso de listas congeladas en el motor del simulacro | Fusionada |

Los números de PR son los asignados por GitHub; los identificadores PR-xx son los nombres funcionales utilizados en el trabajo. Por ello, el orden numérico de GitHub no coincide necesariamente con el orden funcional.

## 2. Dependencias funcionales

```mermaid
flowchart TD
    P1["PR #1 · PR-01<br/>Fixtures PAU 2025-26<br/>MERGED"]
    P2["PR #2 · PR-03<br/>Validador v1<br/>MERGED"]
    P3["PR #3 · PR-04<br/>makeExam puro<br/>MERGED"]
    P5["PR #5 · PR-02<br/>Corrección .xcur<br/>MERGED"]
    P4["PR #4 · PR-05a<br/>Convocatorias y congelación en build<br/>MERGED"]
    P7["PR #7 · PR-05b<br/>Listas congeladas en motor<br/>MERGED"]
    MAIN["main · d6f88a8"]

    P1 --> P2 --> P3 --> P5 --> P4 --> P7 --> MAIN

    subgraph F2["Línea independiente F2"]
      F2PR["PR #6 · F2.0<br/>Auditoría y diseño docente<br/>OPEN · DRAFT"]
    end
    BASE["Base declarada de PR #6<br/>136187d · main tras PR-05a"]
    BASE -.-> F2PR
```

La cadena representa el orden de integración observado en la línea F1/PAU. PR-05a incorporó la corrección de PR-02 y los cambios previos de la línea. PR-05b se construyó sobre el resultado de PR-05a.

F2 no forma parte de esa cadena funcional: PR #6 añade documentación de diseño y auditoría en `docs/F2/`, sin implementar funcionalidad ni modificar PAU.

## 3. Estado de main y CI

- **HEAD de main:** `d6f88a855b60575fe56695be232f8bc17b338822`.
- **Última integración:** PR #7 (PR-05b), fusionada el 4-12-2026 a las 08:55:24 UTC.
- **GitHub Actions:** ejecución [#47301773201](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47301773201), evento `push` sobre ese SHA.
- **Resultado:** `build` correcto y `deploy` correcto; ejecución completada a las 09:28 UTC.
- **Protección de main:** en la consulta realizada, `protected: false`.

El resultado de Actions confirma la ejecución del workflow y el despliegue. No se atribuye a este documento una ejecución local de `tools/test_all.sh`.

## 4. Situación de F2

PR #6 (`f2/evaluacion-docente-bidireccional`) permanece abierta y en borrador, con destino `main`. Su base declarada es `136187d`, correspondiente a `main` tras PR-05a.

En la comparación consultada con el HEAD actual de `main`:

- La rama F2 está **5 commits por delante** y **2 por detrás**.
- Los cinco archivos añadidos están bajo `docs/F2/`.
- GitHub indicaba `mergeable: true` en la consulta de PR; esto no sustituye una actualización de base ni la revisión del contenido.

No se ha actualizado ni modificado la rama F2 al preparar este documento.

## 5. Próximo paso recomendado

1. Revisar esta documentación y aprobar la PR documental.
2. Una vez integrada, actualizar la rama F2 con el `main` vigente mediante una integración explícita (merge, sin reescribir historia) y volver a revisar su diff.
3. Continuar la revisión de F2.0 sin fusionarla hasta que se apruebe expresamente.
4. Mantener la línea F1/PAU separada; cualquier siguiente cambio funcional debe partir del `main` actualizado y contar con sus propias pruebas y PR.

## 6. Mantenimiento

Actualizar este documento cuando se fusione o cierre una PR relevante, cambie el HEAD de `main`, se altere una dependencia entre líneas o cambie el estado de CI/protección. Distinguir siempre entre estado observado, propuesta y trabajo pendiente.
