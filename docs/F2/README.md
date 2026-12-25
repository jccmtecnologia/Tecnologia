# F2/C2 — Currículo y herramientas docentes

**Estado:** propuesta revisada para deliberación. No constituye decisión aprobada ni autoriza implementación.

F2 agrupa capacidades de apoyo al trabajo docente. C2 identifica la línea de herramientas propias de evaluación y trabajo curricular. Debe ser independiente de F1 y útil aunque el docente no utilice los laboratorios. EducApp no es un sistema de gestión académica ni sustituye las plataformas oficiales.

## Situación existente
- F2.1 dispone de siete catálogos curriculares, todos en v0.2.0 y `publicado`: TIN2, TIN1, DSDO, DASP, PROR, TECD y DESD. Salvo TIN2, se publicaron con conformidad docente general y sin cotejo elemento a elemento; TIN2 mantiene pendiente la conformidad docente final de su cotejo documental asistido.
- F2.3 ya está implementado como página estática e independiente de consulta docente. Su alcance y límites están descritos en `docs/F2_PR03_ALCANCE.md`, `docs/F2_PR03_ESPECIFICACION.md` y `docs/F2_PR03_USO.md`.
- F2.3 es consulta y orientación; no es cuaderno de evaluación, motor de cálculo, libro de calificaciones ni sistema de gestión docente.
- Las correspondencias actuales entre laboratorios y criterios son propuestas, no relaciones validadas, salvo las 45 de DASP, que el docente validó el 25-12-2026.
- El validador específico de TIN2 (`tools/validar_curriculo.py`) se mantiene separado del validador estructural de los otros seis catálogos (`tools/validar_catalogos.py`); sus pruebas específicas se ejecutan desde `tools/test_all.sh`.

## Líneas funcionales
1. Catálogo curricular oficial, versionado y trazable.
2. Método C2 propio de EducApp, separado del currículo.
3. Configuración docente de criterios, instrumentos y parámetros.
4. Intercambio, priorizando CSV.
5. Integración opcional F1 mediante contratos explícitos y pruebas específicas.

## Fuente curricular
La normativa oficial vigente aplicable de JCCM, dentro del marco estatal correspondiente, es la fuente de verdad curricular. Los Excel facilitados como ejemplo solo ilustran el tipo de herramienta deseada. No acreditan vigencia ni aplicabilidad y no determinan elementos curriculares, ponderaciones, descriptores, relaciones ni estructuras de datos. EducApp diseñará su propio método a partir del currículo oficial verificado; no copiará ni replicará hojas Excel.

## Límites
Sin identidades, expedientes, grupos, matrículas, horarios, actas, calificaciones oficiales, comunicación institucional ni almacenamiento centralizado de datos personales del alumnado. No exigir F1 para C2 ni convertir automáticamente resultados de laboratorios en evidencias o logros curriculares.

## Documentos
- [Auditoría técnica](AUDITORIA_TECNICA.md)
- [Propuesta funcional](PROPUESTA_FUNCIONAL.md)
- [Especificación técnica](ESPECIFICACION_TECNICA.md)
- [Roadmap y decisiones](ROADMAP_Y_DECISIONES.md)
- [Motor de evaluación bidireccional · especificación (borrador)](MOTOR_BIDIRECCIONAL.md)

El protocolo `PROTOCOLO_TRABAJO_EDUCAPP.md` sigue siendo la referencia para roles, autorizaciones y coordinación; esta carpeta no lo duplica.
