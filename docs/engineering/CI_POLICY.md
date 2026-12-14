# Política de ingeniería, validación y CI de EducApp

**Versión:** 1.0 · **Estado:** traslado documental; apartados 1–6 aprobados, apartado 7 propuesto para revisión  
**Repositorio:** `jccmtecnologia/Tecnologia` · **Referencia observada:** `main` en `3c2746766bbc7d5a117445e9e60ccc341c73bacf` (7-12-2026)  
**Origen:** política transversal aprobada por el usuario e incorporada a las instrucciones de los proyectos de ChatGPT y Claude («EducApp — metodología de trabajo y validación»). Este documento la traslada al repositorio y la concreta para su estructura real.

Documentos relacionados:

- [`PROTOCOLO_TRABAJO_EDUCAPP.md`](../../PROTOCOLO_TRABAJO_EDUCAPP.md): roles, autoridad de las decisiones, autorizaciones y flujo de trabajo. Esta política **no lo sustituye**: lo complementa en lo técnico (cómo se valida y cómo se usa la CI).
- [`CLAUDE.md`](../../CLAUDE.md): resumen operativo de estas reglas para las sesiones de Claude (rama, guarda F1/F2, pruebas nuevas, fusión, paradas y delegación entre modelos).
- [`INVENTARIO_PRUEBAS.md`](INVENTARIO_PRUEBAS.md): inventario de pruebas, clasificación y matriz de activación por archivos modificados.
- [`CI-OPT-01_PROPUESTA.md`](CI-OPT-01_PROPUESTA.md): riesgos de paralelización y estado de la fase 1 en modo sombra; las fases de ejecución selectiva y paralelización siguen pendientes.
- [`../DIAGRAMA_DEPENDENCIAS.md`](../DIAGRAMA_DEPENDENCIAS.md): ramas, PR, módulos y dependencias.

## 0. Cómo leer este documento

| Marca | Significado |
|---|---|
| **[Aprobado]** | Criterio de la política aprobada por el usuario. Vigente. |
| **[Observado]** | Hecho comprobado en el repositorio o en GitHub en la fecha de referencia. |
| **[Propuesta]** | Concreción operativa que necesita revisión y autorización antes de aplicarse. |

Los puntos 1–6 reproducen la política aprobada; los ejemplos y concreciones para este repositorio se marcan aparte.

## 1. Trabajo modular [Aprobado]

- Respetar la separación entre las líneas **F1** (núcleo, laboratorios, simulacro PAU y adaptación a la PAU UCLM 2026-27) y **F2** (evaluación docente: catálogo curricular, correspondencias y página del profesorado).
- Identificar los archivos y dependencias afectados **antes** de modificar código.
- No introducir cambios fuera del scope autorizado.
- Comprobar contratos y dependencias compartidas.
- No asumir que la modificación de un módulo afecta automáticamente a todos los demás, ni tampoco lo contrario: decidirlo con el mapa de dependencias.

Concreción en este repositorio [Observado]:

- La separación F2/F1 ya está protegida por código: `tools/guarda_f2.py` (ejecutada desde `tools/test_profesorado.py` y probada por `tools/test_guarda_f2.py`). Una rama que toca rutas de F2 no puede tocar `src/core/`, `src/tei2/asignatura.json`, `src/tei2/pau/`, `tools/fixtures/` ni ningún `lab.json`, ni cambiar a la vez la página F2 (`src/f2/`) y sus datos (`src/curriculo/`, `src/tei2/f2/`).
- Hay archivos compartidos que rompen la independencia aparente de los laboratorios (enlaces simbólicos a `digital-combinacional/` e `informaticos/`, y el banco de cada laboratorio, que alimenta el simulacro PAU, el buscador y el portal). Están detallados en el inventario.

## 2. Validación proporcional [Aprobado]

Cuatro niveles:

| Nivel | Qué cubre | Ejemplo en este repositorio [Observado] |
|---|---|---|
| N1 · Específicas del cambio | Las pruebas que ejercitan directamente lo modificado. | `test_alterna.py` para un cambio en `src/tei2/alterna/`. |
| N2 · Regresión del módulo | El resto de pruebas del módulo afectado. | Para un cambio en el motor PAU: `test_validar_pau`, `test_convocatorias`, `test_pau_v1`, `test_makeexam`, `test_backup`. |
| N3 · Integración y contratos | Los contratos entre módulos: datos compartidos, congelaciones, fixtures, guarda F2/F1. | `test_pau_v1` (manifiesto de los 11 bancos), `gen_claves_pau.py`, `test_curriculo`, `test_catalogos`, `test_guarda_f2`, `test_pau_v2_validator` y validaciones del build. |
| N4 · Regresión global | La suite completa. | `sh tools/test_all.sh`. |

- Las pruebas se seleccionan según los archivos modificados, sus dependencias y el riesgo.
- Para un scope de N acciones se validan las N acciones, sus interacciones y las regresiones necesarias, sin recorrer indiscriminadamente todos los módulos.

## 3. CI y eficiencia [Aprobado]

- Evitar ejecutar suites completas innecesariamente.
- Utilizar detección de cambios.
- Aprovechar la paralelización cuando exista aislamiento.
- Evitar duplicidades.
- No eliminar pruebas sin justificar qué riesgos cubren.
- **Conservar la suite global antes de publicar.**
- **Ejecutar también la suite global periódicamente**, en los hitos de validación establecidos para el proyecto.
- **Una prueba omitida nunca es un PASS.**

Situación actual [Observado]: `.github/workflows/pages.yml` ejecuta la suite global en **cada push a cualquier rama** (también en ramas solo documentales), repartida en los grupos de `grupos_ci` (`tools/ci/mapa_pruebas.json`), cada uno en su runner. Un trabajo `puerta` exige que pasen todos (CI-OPT-01, fase 3). La unión de los grupos es exactamente la lista de `tools/test_all.sh`, que sigue siendo la entrada de la suite global en local. Se publica en GitHub Pages solo desde `main` y solo si la puerta pasa. La duración varía entre ejecuciones. La referencia de medidas, con SHA, alcance y pruebas ejecutadas, se mantiene en `INVENTARIO_PRUEBAS.md`; no se usa una duración histórica como garantía ni como objetivo de rendimiento. CI-OPT-01 fase 1 detecta y clasifica cambios y calcula una selección propuesta en modo sombra. La fase 3 (paralelización) está activa desde el 13-12-2026, tras un periodo de equivalencia de 5 ejecuciones con el mismo PASS/FAIL prueba a prueba que la suite secuencial. La ejecución selectiva (fase 2) está aplazada.

## 4. Disciplina de trabajo [Aprobado]

Antes de modificar:

- Inspeccionar la rama y el estado del repositorio.
- Consultar la PR y su diff.
- Comprobar los commits de referencia.
- Identificar el alcance y las pruebas necesarias.

Después de modificar:

- Ejecutar las pruebas pertinentes.
- Revisar el diff completo.
- Identificar regresiones y efectos secundarios.
- Informar de los resultados **observados**, no supuestos.

## 5. Comunicación [Aprobado]

Se distinguen siempre estos estados, que no son intercambiables:

1. Propuesta.
2. Implementación.
3. Validación local.
4. Validación CI.
5. PR abierta.
6. PR aprobada.
7. PR fusionada.
8. Publicación.

- No se declara una validación exitosa sin evidencia verificable.
- No se fusiona, publica, despliega ni se modifican ramas ajenas al trabajo autorizado.

## 6. Criterio rector [Aprobado]

Trabajar de forma incremental, modular y eficiente. Priorizar cambios pequeños, pruebas específicas y garantías explícitas de aislamiento. **La suite global es una garantía de integración, no una obligación indiscriminada ante cada modificación.**

## 7. Concreciones operativas para este repositorio [Propuesta]

Pendientes de revisión. No cambian por sí mismas ningún workflow ni script.

### 7.1 Resultado de una comprobación

Cada comprobación se informa con uno de estos estados:

| Estado | Uso |
|---|---|
| `PASS` | Ejecutada y superada, con evidencia (salida, run de CI o commit). |
| `FAIL` | Ejecutada y no superada. |
| `OMITIDA` | No ejecutada, con su motivo. **No cuenta como PASS.** Ya lo aplican `guarda_f2.py` y `test_profesorado.py`. |
| `NO APLICA` | Fuera del alcance del cambio según el mapa de activación, con la regla que lo justifica. Tampoco es un PASS: indica que no se ha validado porque no correspondía. |

### 7.2 Evidencia mínima

- **Validación local:** commit probado, comando ejecutado, recuento `✔/✘`, líneas finales (`TODAS LAS PRUEBAS OK` o `FALLAN: …`) y comprobaciones omitidas.
- **Validación CI:** identificador del run, SHA, conclusión del trabajo y, si se citan cifras, de qué registro salen.
- Una validación local no se presenta como validación CI, ni al revés.

### 7.3 Validación exigible antes de fusionar y cuándo es obligatoria la suite global (N4)

Antes de pedir la autorización de fusión, el último SHA de la rama debe tener en verde la validación que corresponda al **riesgo y a las dependencias** del cambio, según el análisis de impacto y la matriz de activación del inventario. Cuando N1–N3 sean suficientes, basta con ellos, siempre que la selección esté **justificada** (archivos modificados, reglas aplicadas y pruebas que quedan fuera, con su motivo). La suite global no es un requisito automático para toda PR de código.

La suite global (N4) es obligatoria solo en estos casos:

1. Antes de publicar en producción: todo push a `main` (es lo que ya hace `pages.yml`).
2. Cambios no clasificables: el mapa de activación no sabe clasificar algún archivo modificado (regla de seguridad: ante la duda, global).
3. Cambios de arquitectura, build o infraestructura global: el build, el núcleo, `asignatura.json`, la infraestructura de pruebas o el workflow.
4. Cuando el análisis de impacto del cambio lo requiera.

**Límite actual de CI-OPT-01:** la fase 1 calcula una selección propuesta en modo sombra. Hasta que la fase 2 se autorice e integre expresamente, esa propuesta no sustituye el análisis de impacto ni puede justificar omitir pruebas. `pages.yml` ejecuta siempre la suite global completa, repartida en grupos paralelos (fase 3).

### 7.4 Cambios solo documentales

Un cambio limitado a `docs/**`, `README.md`, `PROTOCOLO_TRABAJO_EDUCAPP.md`, `CLAUDE.md` o `LICENSE` no altera la salida del build (por inspección de `build.py`: no lee esos archivos). Su validación es: diff limitado a esas rutas, enlaces relativos existentes y revisión del contenido. Con la fase 1 de CI-OPT-01 en modo sombra, la CI sigue ejecutando la suite global completa también en estas ramas. El selector puede informar `NO APLICA` para pruebas funcionales, pero ese estado solo describe la propuesta y no convierte la suite real ni las pruebas no ejecutadas en PASS.

### 7.5 Pruebas nuevas

Toda prueba nueva debe registrarse en el mecanismo global correspondiente (hoy, `tools/test_all.sh`) y declararse en el inventario con su módulo, nivel y archivos que la activan.

Además, solo cuando le sean aplicables:

- si levanta un servidor, usar un puerto propio no repetido;
- si genera capturas u otros artefactos en `shots/`, escribirlos con un prefijo o en un espacio propio.

Estos dos requisitos no se exigen a las pruebas que no levantan servidores ni escriben en `shots/`.

## 8. Mantenimiento

Actualizar este documento cuando cambie la política aprobada o cuando se implemente una propuesta del apartado 7 o de CI-OPT-01. Toda modificación pasa por PR y requiere la autorización del usuario.
