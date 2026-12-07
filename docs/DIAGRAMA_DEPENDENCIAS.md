# Diagrama de dependencias del repositorio

**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama de referencia:** `main`  
**SHA de referencia:** `3c2746766bbc7d5a117445e9e60ccc341c73bacf`  
**Fecha de revisión:** 7 de diciembre de 2026 (UTC)

Este documento registra una fotografía del estado observado de las PR, CI y dependencias de módulos. No sustituye a la consulta del estado actual de GitHub: antes de cada actuación se deben volver a comprobar rama, commits, PR y CI.

Documentos relacionados: [`engineering/CI_POLICY.md`](engineering/CI_POLICY.md), [`engineering/INVENTARIO_PRUEBAS.md`](engineering/INVENTARIO_PRUEBAS.md), [`engineering/CI-OPT-01_PROPUESTA.md`](engineering/CI-OPT-01_PROPUESTA.md), [`F2/README.md`](F2/README.md), [`EDUCAPP-ARCHITECTURE.md`](EDUCAPP-ARCHITECTURE.md).

## 1. Estado de las PR relevantes [Observado]

| PR | Línea | Estado observado al 7-12-2026 | Resultado / relación |
|---|---|---|---|
| [#6](https://github.com/jccmtecnologia/Tecnologia/pull/6) | F2.0 documentación inicial | Cerrada, no fusionada | Supersedida por la documentación F2 posterior integrada en `main`; rama conservada. |
| [#10](https://github.com/jccmtecnologia/Tecnologia/pull/10) | F1 · PAU store por convocatoria | Fusionada | Añade `test_pau_store.mjs` y aislamiento/compatibilidad de claves. |
| [#11](https://github.com/jccmtecnologia/Tecnologia/pull/11) | F1 · motor PAU v2 | Fusionada | Añade motor, validador, fixtures y pruebas PAU v2; no activa un escenario real. |
| [#15](https://github.com/jccmtecnologia/Tecnologia/pull/15) | Infraestructura F1/F2 de pruebas | Fusionada | Introduce guarda F2/F1 y checkout completo (`fetch-depth: 0`) en CI. |
| [#17](https://github.com/jccmtecnologia/Tecnologia/pull/17) | Documentación transversal / F2 | Fusionada | Incorpora arquitectura, alcance, inventario de materias y fuentes oficiales. |
| [#18](https://github.com/jccmtecnologia/Tecnologia/pull/18) | F2.1 catálogos | Fusionada | Incorpora DESD, DSDO, PROR, TECD y DASP; conserva TIN2. |
| [#19](https://github.com/jccmtecnologia/Tecnologia/pull/19) | F2.1 correcciones curriculares | Fusionada | Cierra el cotejo de impacto de correcciones en DESD, DSDO, PROR y TECD; no acredita conformidad docente. |
| [#16](https://github.com/jccmtecnologia/Tecnologia/pull/16) | Documentación CI antigua | Cerrada, no fusionada | Supersedida; rama e historial conservados. |
| [#20](https://github.com/jccmtecnologia/Tecnologia/pull/20) | F2.1 guía docente | Fusionada | Añade la guía de revisión docente; no cambia estados ni contenido curricular. |
| [#21](https://github.com/jccmtecnologia/Tecnologia/pull/21) | Saneamiento documental CI | Fusionada | Integra el saneamiento documental; merge commit `7741a10`. |

| [#22](https://github.com/jccmtecnologia/Tecnologia/pull/22) | F2 · diseño de fuentes oficiales y bibliografía | Fusionada | Diseño documental integrado mediante merge commit `1a2dbd98a913a6f6dfa59b60584c3b0380f68207`; no implementa por sí mismo el registro. |
| [#23](https://github.com/jccmtecnologia/Tecnologia/pull/23) | F2 · registro común inicial de fuentes | Fusionada | Merge commit `ab9c8a71a23f4eada50c1fdea884310536500835`; añade `test_fuentes` y el adaptador compatible del build. |
| [#24](https://github.com/jccmtecnologia/Tecnologia/pull/24) | CI-OPT-01 · selector sombra (fase 1) | Abierta · Draft · CI #336, #339 y #340 SUCCESS | Rama `ci/ci-opt-01-shadow-selector`, HEAD `92534febde5f7f267cd281028798ceb1818f01b7`, base `3c2746766bbc7d5a117445e9e60ccc341c73bacf`; CI #340 valida el HEAD funcional previo `59a1bea` (30/30 tests selector, suite global 24/24, comparación e integridad PASS); commit actual solo documental, CI #341 pendiente; sin fusionar. |
| [#25](https://github.com/jccmtecnologia/Tecnologia/pull/25) | Sincronización inicial de `main` en rama CI-OPT-01 | Fusionada en rama de trabajo | Merge commit `26e5f95c921e68f4549cfe99cdbccf4e29c538ae`; no se integró en `main`. |
| [#26](https://github.com/jccmtecnologia/Tecnologia/pull/26) | F2 · ventanas Fuentes oficiales y Fuentes de consulta (PR-A) | Fusionada | Merge commit `04f06add55d520889c475edeb778db552849e4e6`; incorpora `test_fuentes_enlaces` a la suite global. |
| [#31](https://github.com/jccmtecnologia/Tecnologia/pull/31) | Sincronización de `main` en rama CI-OPT-01 | Fusionada en `ci/ci-opt-01-shadow-selector`, no en `main` | Incorpora los cambios de `main` en la rama de trabajo; validada por CI #339. |
| [#27](https://github.com/jccmtecnologia/Tecnologia/pull/27) | Sincronización de PR #26 en rama CI-OPT-01 | Fusionada en rama de trabajo | Merge commit `d0dfa1a3cf99692bab474e320b468e5376453093`; no se integró en `main`. |

PR #19 se fusionó mediante squash en `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. PR #20 se fusionó mediante squash en `35c4810aeef870081e4bcd1ba39658302ab94fcc`. PR #21 se fusionó en `7741a10eeb80997e0b4f4e141811daedb7ae0941`.

## 2. Estado de `main` y CI [Observado]

- **HEAD de `main` observado:** `3c2746766bbc7d5a117445e9e60ccc341c73bacf` (merge de PR #26 y actualización F2 PR-B; incluye fuentes oficiales en profesorado).
- **CI de `main` tras PR #19:** run [47628136285](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47628136285), #206, `build` SUCCESS y `deploy` SUCCESS.
- **CI del HEAD final de PR #20:** run [47638182751](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47638182751), #220, `build` SUCCESS, «TODAS LAS PRUEBAS OK» y `deploy` SKIPPED (rama de PR).
- **CI previo de PR #21:** run [47629438057](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47629438057), #219, `build` SUCCESS, «TODAS LAS PRUEBAS OK» y `deploy` SKIPPED. Corresponde al HEAD anterior a la sincronización con PR #20 y a esta actualización; no sustituye al CI del nuevo HEAD.
- **CI de `main` tras PR #21:** run [47643199388](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47643199388), #230: `build SUCCESS` y `deploy SUCCESS`; la suite global terminó correctamente.
- **Ejecución posterior de `main`:** run [47646569682](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47646569682), #231, `build CANCELLED`; no cuenta como validación superada.
- **CI histórico de PR #24:** run [47684015484](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47684015484), #294, HEAD `1ecccea9828b31909f864cbb9207e40ceebef22b`, base `ab9c8a7`: 29 pruebas selector PASS; suite y comparación 23/23 PASS; artefacto descargado y revisado. Es anterior a PR #26 y no valida la suite vigente.
- **CI de `main` tras PR #26:** run [47705988145](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47705988145), #296, HEAD `04f06add55d520889c475edeb778db552849e4e6`: `build SUCCESS`, suite global vigente correcta y `deploy SUCCESS`.
- **CI de `main` tras la actualización F2 PR-B:** run [47793250488](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47793250488), #338, HEAD `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: `build SUCCESS`.
- **CI de revalidación de la rama CI-OPT-01 tras sincronizar `main`:** run [47800538683](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47800538683), #339, HEAD `c7ef1aba41a5424ae17cb18d6caf28d943b39091`, base `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: 30/30 tests selector PASS; suite global 24/24 PASS; comparación e integridad PASS; artefacto descargado y revisado; suite 37 min 18 s y job 37 min 49 s.
- **CI #340 de PR #24:** run [47808634882](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47808634882), HEAD `59a1bea892610143a3ec4f96b62853eb37d96535`, base `3c2746766bbc7d5a117445e9e60ccc341c73bacf`: build SUCCESS; 30/30 pruebas del selector PASS (0,137 s); suite global 24/24 PASS, 0 fallidas; comparación 24/24 `SELECCIONADA_Y_EJECUTADA`; integridad PASS; artefacto descargado y revisado. `test_equiv` `OMITIDA_CONDICIONAL`, nunca PASS; deploy SKIPPED por ser PR. El paso de suite global duró aproximadamente 28 min 16 s. #299 y #305 fallaron en pruebas del selector y no se contabilizan como PASS.
- `tools/test_all.sh` ejecuta build, generación de claves, 20 pruebas Python, `test_backup` y tres pruebas PAU v2 adicionales (dos Node y una Python). `test_equiv` depende de una copia local y no forma parte de la suite acreditada por CI.

## 3. Dependencias funcionales entre líneas [Observado]

```mermaid
flowchart TD
  subgraph F1["F1 · núcleo, laboratorios y PAU"]
    LABS["Laboratorios TEI2"] --> BANKS["Bancos y metadatos"]
    BANKS --> PAU["Simulacro PAU / motor v1 y v2"]
    PAU --> SCORM["Paquetes SCORM"]
    STORE["Almacenamiento PAU por convocatoria"] --> PAU
  end
  subgraph F2["F2/C2 · currículo y herramientas docentes"]
    CUR["Catálogos curriculares oficiales"] --> TEACH["Consulta docente F2.3"]
    CORR["Correspondencias propuestas F1 ↔ currículo"] --> TEACH
    METHOD["Método propio C2 · pendiente de caso de uso"]
  end
  BANKS -. "lectura limitada: nombres / bloques" .-> CORR
  BANKS -. "lectura para consulta" .-> TEACH
```

- F1 y F2 son ámbitos funcionales independientes. F2 debe poder funcionar sin F1; la consulta docente existente puede leer metadatos de laboratorios para presentar las correspondencias propuestas.
- F1 no consume los catálogos ni las páginas F2. La guarda `tools/guarda_f2.py` comprueba las rutas mixtas prohibidas en las ramas de F2.
- Las 14 correspondencias actuales de TIN2 continúan en estado `propuesta`; no son relaciones validadas ni evidencias curriculares aceptadas.
- La página F2.3 existente es una consulta estática; no es un portal independiente completo, cuaderno de evaluación ni motor C2.
- PAU y SCORM permanecen en F1. SCORM no constituye una API genérica de evidencias F2.

## 4. Dependencias de build y pruebas [Observado]

- `build.py` mantiene un build común para portal, laboratorios, PAU, consulta docente, descargas y SCORM; no se ha separado en `build_f1` y `build_f2`.
- `tools/test_all.sh` es la entrada única de la suite global y se ejecuta en cada push a cualquier rama. El workflow solo despliega desde `main` cuando el trabajo `build` termina correctamente.
- La suite se ejecuta en serie. Hay puertos compartidos entre pruebas que impiden asumir paralelización segura dentro de un mismo runner.
- `gen_claves_pau.py` reescribe `src/tei2/pau_claves.json` después del build; debe conservarse el orden build → claves → pruebas.
- La matriz de activación de `INVENTARIO_PRUEBAS.md` conserva carácter experimental/propuesta. CI-OPT-01 fase 1 sí está conectada al workflow exclusivamente en modo sombra: informa la selección y la compara con la suite global, sin decidir qué pruebas se ejecutan ni autorizar CI selectiva.

## 5. Saneamiento de PR #6 y #16 [Observado / Pendiente]

### PR #6

Se cerró como supersedida después de comparar sus cinco documentos con las versiones posteriores ya integradas en `docs/F2/`. No se fusionó ni se borró su rama. Las ideas antiguas de Evidence API universal, motor directo/inverso, persistencia general y exportaciones complejas no se trasladan como decisiones aprobadas: el roadmap actual las aplaza hasta disponer de un caso de uso concreto.

### PR #16

PR #16 se cerró sin fusionar y su rama histórica se conserva. El contenido documental aprovechable se saneó en una rama independiente y llegó a `main` mediante PR #21 (merge commit `7741a10eeb80997e0b4f4e141811daedb7ae0941`). No se reutiliza ni se integra directamente la rama antigua de PR #16. La matriz de activación conserva su carácter experimental/propuesta; la fase 1 de CI-OPT-01 está implementada y validada en la PR #24, exclusivamente en modo sombra. La PR #24 permanece abierta en Draft y sin fusionar, a la espera de revisión técnica.

## 6. Próximos pasos [Propuesta]

1. PR #24 validada por CI #336, #339 y #340; revisión técnica final completada, permanece Draft y sin fusionar hasta autorización expresa de integración. La observación de 15–20 ejecuciones en modo sombra comenzará después de integrar esta fase.
2. Mantener PR #22 independiente, sin mezclar sus cambios con CI-OPT-01.
3. Observar el selector en modo sombra durante un periodo acordado (referencia inicial: 15–20 ejecuciones) y registrar discrepancias antes de proponer la fase 2.
4. No activar ejecución selectiva efectiva ni paralelización sin una decisión y autorización específicas.
5. Mantener la suite global obligatoria antes de publicar en producción y no convertir ninguna prueba omitida en PASS.

## 7. Mantenimiento

Actualizar esta fotografía cuando cambie `main`, se fusione o cierre una PR relevante, se alteren dependencias entre módulos o cambie la ejecución de CI. Indicar SHA y fecha de cada actualización.