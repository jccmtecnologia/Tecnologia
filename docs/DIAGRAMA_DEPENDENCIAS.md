# Diagrama de dependencias del repositorio

**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama de referencia:** `main`  
**SHA de referencia:** `600ad161473aea2bfdbe7e2a0bd6b6694122d195`  
**Fecha de revisión:** 6 de diciembre de 2026 (UTC)

Este documento registra una fotografía del estado observado de las PR, CI y dependencias de módulos. No sustituye a la consulta del estado actual de GitHub: antes de cada actuación se deben volver a comprobar rama, commits, PR y CI.

Documentos relacionados: [`engineering/CI_POLICY.md`](engineering/CI_POLICY.md), [`engineering/INVENTARIO_PRUEBAS.md`](engineering/INVENTARIO_PRUEBAS.md), [`engineering/CI-OPT-01_PROPUESTA.md`](engineering/CI-OPT-01_PROPUESTA.md), [`F2/README.md`](F2/README.md), [`EDUCAPP-ARCHITECTURE.md`](EDUCAPP-ARCHITECTURE.md).

## 1. Estado de las PR relevantes [Observado]

| PR | Línea | Estado observado al 6-12-2026 | Resultado / relación |
|---|---|---|---|
| [#6](https://github.com/jccmtecnologia/Tecnologia/pull/6) | F2.0 documentación inicial | Cerrada, no fusionada | Supersedida por la documentación F2 posterior integrada en `main`; rama conservada. |
| [#10](https://github.com/jccmtecnologia/Tecnologia/pull/10) | F1 · PAU store por convocatoria | Fusionada | Añade `test_pau_store.mjs` y aislamiento/compatibilidad de claves. |
| [#11](https://github.com/jccmtecnologia/Tecnologia/pull/11) | F1 · motor PAU v2 | Fusionada | Añade motor, validador, fixtures y pruebas PAU v2; no activa un escenario real. |
| [#15](https://github.com/jccmtecnologia/Tecnologia/pull/15) | Infraestructura F1/F2 de pruebas | Fusionada | Introduce guarda F2/F1 y checkout completo (`fetch-depth: 0`) en CI. |
| [#17](https://github.com/jccmtecnologia/Tecnologia/pull/17) | Documentación transversal / F2 | Fusionada | Incorpora arquitectura, alcance, inventario de materias y fuentes oficiales. |
| [#18](https://github.com/jccmtecnologia/Tecnologia/pull/18) | F2.1 catálogos | Fusionada | Incorpora DESD, DSDO, PROR, TECD y DASP; conserva TIN2. |
| [#19](https://github.com/jccmtecnologia/Tecnologia/pull/19) | F2.1 correcciones curriculares | Fusionada | Cierra el cotejo de impacto de correcciones en DESD, DSDO, PROR y TECD; no acredita conformidad docente. |
| [#16](https://github.com/jccmtecnologia/Tecnologia/pull/16) | Documentación CI | Abierta · Draft | Rama antigua, 5 commits por delante y 105 por detrás de `main`; requiere saneamiento y reconciliación, no fusión directa. |
| [#20](https://github.com/jccmtecnologia/Tecnologia/pull/20) | F2.1 guía docente | Abierta · Draft | Rama actualizada sobre PR #19; diff efectivo frente a `main` contiene la guía. CI del HEAD actualizado en curso. |
| [#21](https://github.com/jccmtecnologia/Tecnologia/pull/21) | Saneamiento documental CI | Abierta · Draft | Sustituye el contenido útil de PR #16 desde el `main` actual; CI pendiente sobre el HEAD de la rama. |

PR #19 se fusionó mediante squash en `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. PR #20 incorpora un commit de actualización de referencias y un commit de integración de la nueva base; su diff funcional frente al `main` actual es un único archivo documental.

## 2. Estado de `main` y CI [Observado]

- **HEAD de `main`:** `600ad161473aea2bfdbe7e2a0bd6b6694122d195` (fusión de PR #19).
- **CI de `main`:** run [47628136285](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47628136285), run number #206, sobre `600ad16`; `build` seguía en ejecución al preparar esta fotografía. No se declara PASS.
- **CI de PR #20:** run [47628245313](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47628245313), run number #207, sobre `372ed38d1481df432aafc2524eea25cf88f3275b`; `build` seguía en ejecución. No se declara PASS para el HEAD actualizado.
- **Último CI completo terminado consultado:** run [47580864848](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47580864848), sobre el HEAD anterior de la guía `75c0511`: `build` SUCCESS, «TODAS LAS PRUEBAS OK», deploy SKIPPED. No sustituye al run #206 ni al #207, que estaban en curso.
- `tools/test_all.sh` ejecuta build, generación de claves, 18 pruebas Python, `test_backup` y tres pruebas PAU v2 adicionales (dos Node y una Python). `test_equiv` depende de una copia local y no forma parte de la suite acreditada por CI.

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
- La matriz de activación de `INVENTARIO_PRUEBAS.md` y CI-OPT-01 son propuestas documentales; no están conectadas al workflow y no autorizan CI selectiva.

## 5. Saneamiento de PR #6 y #16 [Observado / Pendiente]

### PR #6

Se cerró como supersedida después de comparar sus cinco documentos con las versiones posteriores ya integradas en `docs/F2/`. No se fusionó ni se borró su rama. Las ideas antiguas de Evidence API universal, motor directo/inverso, persistencia general y exportaciones complejas no se trasladan como decisiones aprobadas: el roadmap actual las aplaza hasta disponer de un caso de uso concreto.

### PR #16

- La rama `docs/ci-policy-educapp` parte de `aae5b6a`, tiene cinco commits propios y está 105 commits por detrás del `main` de referencia.
- Sus aportaciones aprovechables son la política CI (secciones 1–6 alineadas con los criterios aprobados), el inventario de pruebas, la propuesta CI-OPT-01 y el diagrama.
- La documentación original contiene hechos desactualizados: `main`/PR de referencia, estado de PR #10/#11, lista de pruebas, duración y mapa de dependencias.
- El saneamiento se realiza en la rama nueva `docs/ci-docs-reconciled` y PR #21, basada en el `main` actual, sin fusionar PR #16 ni reescribir su historia. La matriz y CI-OPT-01 siguen marcadas como propuestas no implementadas.

## 6. Próximos pasos [Propuesta]

1. Esperar los resultados reales de CI #206 y #207; revisar el HEAD exacto antes de fusionar PR #20.
2. Revisar la nueva rama documental de saneamiento CI frente a `main`, comprobar enlaces y exactitud de los datos observados, y abrir una PR independiente.
3. Tras integrar el contenido útil de PR #16, cerrar esa PR antigua como supersedida, conservando su rama y su historial.
4. No implementar CI selectiva ni paralelización hasta aprobar explícitamente una fase, sus criterios de salida y sus pruebas de seguridad.
5. Mantener la suite global obligatoria antes de publicar en producción y no convertir ninguna prueba omitida en PASS.

## 7. Mantenimiento

Actualizar esta fotografía cuando cambie `main`, se fusione o cierre una PR relevante, se alteren dependencias entre módulos o cambie la ejecución de CI. Indicar SHA y fecha de cada actualización.