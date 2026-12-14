# F2/C2 — Especificación técnica inicial

**Estado:** borrador conceptual; no es contrato implementable aprobado.

## 1. Catálogo curricular
El catálogo existente `src/curriculo/clm-d83-2022/ti.json` utiliza `f2.curriculo.v1`, ID de materia, versión, estado, fuentes y elementos. Conservar compatibilidad o incluir migración y pruebas. Cada elemento debe conservar fuente oficial, URL, localizador, estado y verificación. No asumir que los códigos son globalmente únicos entre materias.

El estado `cotejado` debe interpretarse según el registro real: el cotejo documental asistido no equivale a conformidad docente final.

## 2. Configuración C2
Modelo conceptual pendiente de caso de uso: `methodId`, `methodVersion`, `subjectCatalogRef`, `selectedCriterionIds[]`, `instruments[]`, `rules[]`, fecha y nota de cambios. Instrumentos y reglas pertenecen al método/configuración docente, no al catálogo normativo. No importar ponderaciones ni descriptores desde Excel de ejemplo.

## 3. Intercambio
Definir CSV por caso de uso: columnas y tipos documentados, versión de esquema, codificación validada, previsualización, errores explícitos y protección frente a pérdida silenciosa. No diseñar un formato universal antes de validar un flujo real.

## 4. Persistencia
No prescribir persistencia permanente para la primera fase. Si se justifica almacenamiento local: namespace propio C2, versión de esquema y migraciones explícitas, aislamiento de F1/PAU, exportación y borrado controlables y pruebas de aislamiento. No reutilizar claves PAU ni alterar almacenamiento de laboratorios.

## 5. Integración F1/C2
No crear adaptadores generales aún. Un piloto debe especificar ID/versión de laboratorio, actividad, tipo y significado del resultado, esquema, validación, duplicados/ausencias, importación y revisión docente. SCORM no es una API genérica de evidencias.

## 6. Pruebas
Validar estructura/IDs/fuentes del catálogo, aislamiento entre currículo y configuración, importación/exportación implementada, entradas inválidas y regresión del módulo afectado. Contrato F1/C2 solo si se modifica una integración. El cotejo humano de la norma no se sustituye con pruebas automáticas.

## 7. Decisiones aplazadas
Motor general, Evidence API universal, persistencia multidispositivo, PDF/XLSX complejos y sincronización externa requieren caso de uso y análisis propios.

El motor de evaluación bidireccional (directo e inverso) ya tiene caso de uso y especificación en borrador: [MOTOR_BIDIRECCIONAL.md](MOTOR_BIDIRECCIONAL.md). Esa especificación no autoriza su implementación.
