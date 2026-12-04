# F2 · Roadmap, aceptación y decisiones

## 1. Roadmap propuesto

### F2.0 — Auditoría y diseño
**Estado:** auditoría read-only y propuesta documental completadas; documentación incorporada en esta rama.  
Entregables: auditoría, alcance funcional, especificación inicial, roadmap.  
Aceptación: separación PAU/F2 explícita; restricciones y puntos de integración documentados.

### F2.1 — Catálogo curricular
- Definir fuentes normativas aplicables y ámbito.
- Importar elementos solo desde fuentes verificadas.
- Versionar currículo por curso/ámbito.
- Interfaz de consulta y validación docente.
**Aceptación:** cada elemento oficial tiene fuente/localizador, versión, vigencia y estado.

### F2.2 — Trazabilidad y Evidence API
- Definir contrato definitivo de evidencia.
- Implementar almacenamiento local F2 versionado.
- Crear entrada manual y primeros adaptadores de test/retos.
- Crear relaciones N:M.
**Aceptación:** cada evidencia puede rastrearse a origen y actividad; validación docente operativa.

### F2.3 — Documentos
- Exportar PDF, Excel, HTML imprimible y CSV.
- Incorporar procedencia, versión y fecha.
**Aceptación:** exportaciones reproducibles y comprobadas con datos de prueba.

### F2.4 — Instrumentos
- Crear rúbricas, listas de cotejo y escalas.
- Diferenciar oficial verificada y propuesta.
- Configurar niveles, pesos y reglas.
**Aceptación:** instrumentos versionados, trazables y revisables.

### F2.5 — Planificación
- Unidades, situaciones, actividades y temporalización.
- Vinculación con catálogo e instrumentos.
**Aceptación:** planificación consultable y exportable.

### F2.6 — Cobertura y motores
- Cobertura planificada, trabajada y evaluada.
- Motor directo y escenarios inversos.
**Aceptación:** desglose explicable, entradas trazables y ninguna nota oficial autónoma.

## 2. Orden recomendado
F2.1 → F2.2 → F2.4 → F2.5 → F2.6 → F2.3 transversal. Se puede adelantar un prototipo de exportación con datos sintéticos, pero no consolidar formatos antes de estabilizar el modelo.

## 3. Decisiones registradas
| ID | Decisión |
|---|---|
| D-F2-01 | F2 se sitúa en el apartado profesor, separado de PAU |
| D-F2-02 | Tres capas: currículo oficial, propuesta didáctica e instrumentos |
| D-F2-03 | Criterios curriculares oficiales no se mezclan con criterios de corrección PAU |
| D-F2-04 | Rúbricas oficiales solo con fuentes verificables |
| D-F2-05 | Arquitectura preparada para asignaturas actuales y futuras |
| D-F2-06 | Datos curriculares versionados y relaciones muchos-a-muchos |
| D-F2-07 | Exportación PDF, Excel, HTML imprimible y CSV |
| D-F2-08 | Sin datos personales de alumnos en la primera fase |
| D-F2-09 | Sin APIs externas ni almacenamiento centralizado en primera fase |
| D-F2-10 | Docente valida evidencias y conserva responsabilidad evaluadora |
| D-F2-11 | No toda interacción de simulación constituye evidencia |
| D-F2-12 | Integración mediante adaptadores; no reescribir laboratorios |
| D-F2-13 | Mantener motor PAU, pools e históricos fuera del alcance F2 |

## 4. Gobernanza Git
- Desarrollar en rama F2, nunca directamente en `main`.
- PR en borrador para revisión; no fusionar sin autorización expresa.
- No tocar ramas F1/PAU.
- Antes de cambios comunes, analizar impacto cruzado.
- Registrar decisiones y cambios de esquema.
- No declarar pruebas PASS sin ejecución y resultado observado.

## 5. Condiciones de aceptación global
- El módulo F2 no altera la generación ni corrección PAU.
- Fuentes oficiales trazables y diferenciadas de propuestas.
- No se almacenan datos personales de alumnos.
- Evidencias normalizadas, versionadas y revisables.
- Instrumentos y reglas reproducibles.
- Exportaciones incluyen procedencia y versión.
- Cobertura distingue planificado, trabajado y evaluado.
- Tests de regresión del build y PAU ejecutados antes de integrar.

## 6. Riesgos pendientes
- Confirmar normativa y fuentes curriculares vigentes para cada asignatura y curso.
- Concretar el contrato definitivo de Evidence API con ejemplos reales por laboratorio.
- Diseñar importación/exportación y migraciones locales.
- Diseñar accesibilidad, navegación y compatibilidad móvil del panel docente.
- Definir criterios de selección de actividades que generen evidencia.
