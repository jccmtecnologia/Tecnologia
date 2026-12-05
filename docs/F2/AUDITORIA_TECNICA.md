# F2 — Auditoría técnica y estado conocido

**Estado:** resumen documental. Los datos históricos deben revalidarse antes de usarlos como evidencia de estado actual.

## Base
La auditoría inicial de PR #6 se basó en un `main` antiguo (`136187d`) y no ejecutó `tools/test_all.sh`; no es inventario actualizado de main. Antes de implementar, volver a inspeccionar rama, commit y archivos afectados.

## Componentes F2 existentes
- `src/curriculo/clm-d83-2022/ti.json`: catálogo inicial de Tecnología e Ingeniería II, esquema `f2.curriculo.v1`, versión 0.2.0, estado `publicado`.
- `src/curriculo/LEEME.md`: patrón de IDs, estados, fuentes y validación.
- `src/tei2/f2/correspondencias.json`: versión 0.1.0, estado `borrador`; las relaciones son propuestas no validadas.
- `src/f2/profesorado.js` y recursos asociados: página de consulta docente integrada mediante PR #13.
- `docs/F2_PR03_ALCANCE.md`, `docs/F2_PR03_ESPECIFICACION.md`, `docs/F2_PR03_USO.md`: alcance y límites de F2.3.

## Límite F2.3
Página estática de consulta curricular y orientación. No es cuaderno de evaluación, no calcula calificaciones, no recoge evidencias individuales y no gestiona datos personales. No duplicarla ni ampliarla implícitamente como parte de C2.

## Cautelas curriculares
El catálogo TEI II declara 6 competencias, 14 criterios, 7 bloques y 16 saberes. El registro indica cotejo documental asistido pendiente de conformidad docente. La fuente D83/2022 figura cotejada; la corrección revisada sin afectar a TEI II; D19/2024 revisado; RD243/2022 no consultado y Orden 187/2022 como contexto. No convertir esos estados en más de lo que acreditan.

## Pruebas, privacidad y riesgos
Esta auditoría documental no ejecuta pruebas. No confundir F2.3 con motor C2, ni relaciones propuestas con validadas, ni cotejo asistido con validación docente. Mantener separación F1/F2/PAU y no introducir datos personales ni persistencia centralizada. Para cada cambio futuro registrar rama, commit, archivos, pruebas ejecutadas/omitidas, resultado, duración y riesgos.

## Actualización tras PR #18
PR #18 incorpora cinco catálogos curriculares en estado `borrador`: DESD, DSDO, PROR, TECD y DASP. El catálogo TIN2 existente se mantiene sin cambios. Se añade `tools/validar_catalogos.py` y `tools/test_catalogos.py`, integrados en `tools/test_all.sh`; el validador específico de TIN2 no se sustituye. Los borradores requieren conformidad docente y el cotejo automatizado no acredita por sí mismo fidelidad jurídica. El inventario general de FP sigue siendo parcial. Esta actualización describe el estado documental/técnico tras la fusión y no constituye una nueva ejecución local de pruebas.
