# F2 · Especificación técnica inicial

**Estado:** propuesta de arquitectura y contratos; no constituye implementación ni migración de datos.

## 1. Principios de diseño
- Capa F2 desacoplada de PAU y de los motores internos de los laboratorios.
- Modelo curricular versionado e inmutable por versión publicada.
- Relaciones muchos-a-muchos explícitas.
- Procedencia y estado de validación como atributos de primera clase.
- Adaptadores como frontera entre legado y F2.
- Persistencia inicial local, sin datos personales de alumnado.

## 2. Modelo lógico

### CurriculumVersion
- `id`: identificador estable.
- `subjectId`, `academicYear`, `jurisdiction`, `stage`.
- `sourceRefs[]`: referencia documental, URL/identificador, fecha de consulta y localizador.
- `version`, `validFrom`, `validTo`, `status`.
- `elements[]`: referencias a elementos de esa versión.

### CurriculumElement
- `id`, `versionId`, `type` (competencia, criterio, saber u otro tipo normativo).
- `code`, `label`, `description`, `parentIds[]`.
- `sourceRef`, `validationStatus`, `notes`.
- El identificador debe ser estable dentro de la versión; no asumir que los códigos son globalmente únicos entre normas.

### DidacticPlan
- `id`, `subjectId`, `academicYear`, `title`, `status`.
- `units[]`, `learningSituations[]`, `activities[]`.
- Es una propuesta docente, no un dato normativo.

### AssessmentInstrument
- `id`, `kind` (rubric, checklist, scale, test, observation, other).
- `origin` (official, proposal), `status`, `sourceRefs[]`.
- `criteria[]`, `levels[]`, `weights`, `calculationRules`, `version`.
- Para `origin=official`, exigir fuente verificable y estado validado.

### Evidence
- `id`, `sourceType` (adapter, manual), `sourceId`, `activityId`.
- `occurredAt`, `contentVersion`, `payload`, `relatedElementIds[]`.
- `instrumentId`, `validationStatus` (pending, accepted, rejected, amended).
- `reviewedAt`, `reviewNote`, `provenance`.
- No incluir nombre, correo, identificador escolar ni otro dato personal de alumno en esta fase.

### Assessment
- `id`, `instrumentId`, `evidenceIds[]`, `rulesVersion`.
- `computedResult`, `breakdown[]`, `missingInputs[]`, `reviewStatus`.
- El resultado calculado es una ayuda revisable, no una calificación oficial automática.

### Relation
Relaciones N:M entre elementos curriculares, unidades, actividades, instrumentos y evidencias. Cada relación incluye `fromId`, `toId`, `relationType`, `rationale` y opcionalmente `weight`.

## 3. Contratos de integración

### Adapter contract (conceptual)
```js
{
  adapterId: "tei2.quiz.v1",
  subjectId: "tei2",
  labId: "maquinas-termicas",
  contentVersion: "…",
  listEvidence: () => [],
  normalize: (rawResult) => ({
    schemaVersion: "f2.evidence.v1",
    sourceType: "adapter",
    sourceId: "…",
    activityId: "…",
    occurredAt: "ISO-8601",
    payload: {},
    relatedElementIds: [],
    provenance: {}
  })
}
```

El contrato es orientativo: antes de codificar, concretar campos obligatorios, tipos, validación y compatibilidad en tests. No añadir hooks intrusivos a cada simulación.

### F2 Evidence API (conceptual)
- `registerEvidence(input)`
- `listEvidence(filters)`
- `validateEvidence(id, decision, note)`
- `linkEvidence(id, relation)`
- `exportEvidence(filters, format)`

### Assessment engine
- Motor directo: calcula solo con evidencias aceptadas y reglas versionadas.
- Motor inverso: resuelve escenarios/horquillas sobre variables y reglas explícitas; no altera resultados registrados.
- Ambos devuelven desglose, entradas usadas, exclusiones y versión de reglas.

## 4. Persistencia
Primera etapa: almacenamiento local bajo namespace F2, con versión de esquema y migraciones explícitas. No reutilizar claves PAU ni modificar sus estructuras. La exportación/importación debe validar esquema, versión, integridad y origen. No sincronizar entre dispositivos ni centralizar hasta diseñar privacidad y control de acceso.

## 5. Versionado y procedencia
- Las versiones curriculares publicadas no se editan: una corrección crea una nueva versión.
- Conservar fuente, artículo/anexo/página o localizador, fecha de consulta, ámbito y vigencia.
- Estados de validación: draft, pending-review, verified, rejected, archived.
- Las propuestas didácticas no pueden marcarse como oficiales.
- Mantener un registro de cambios de instrumentos y reglas.

## 6. Seguridad y privacidad
- No incluir datos personales de alumnos.
- No enviar evidencias a servicios externos.
- No registrar texto libre sensible.
- Validar y sanear datos de importación.
- Separar datos de configuración docente de datos de progreso local existentes.

## 7. Exportación
- PDF/HTML: documentos legibles e imprimibles.
- XLSX: hojas separadas (currículo, relaciones, instrumentos, evidencias agregadas, cobertura).
- CSV: exportaciones normalizadas por entidad o relación, con identificadores estables.
- Todas las salidas incluyen versión de esquema, fecha y procedencia.

## 8. Compatibilidad con el código actual
Usar adaptadores sobre `LAB.quizBank`, `LAB.quiz()`, `LAB.theory()`, `LAB.meta`, `PLAT.store`, `backup.js`, `print.js`, `build.py` y SCORM cuando proceda. No asumir que todas las APIs tienen la misma forma en todos los laboratorios. SCORM no sustituye al modelo de evidencias F2.

## 9. Pruebas técnicas requeridas
- Validación de esquema y migraciones.
- Tests unitarios de normalización por adaptador.
- Tests de procedencia y estados.
- Tests de relaciones N:M y cobertura.
- Tests del motor directo/inverso con casos límite.
- Tests de exportación PDF/XLSX/HTML/CSV.
- Pruebas de regresión de PAU y build completo.
