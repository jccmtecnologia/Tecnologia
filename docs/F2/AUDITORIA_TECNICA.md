# F2 · Auditoría técnica del estado existente

**Base de auditoría:** `main`, commit de referencia `136187d` (4-12-2026).  
**Método:** lectura de archivos y arquitectura remota. No se ejecutó `tools/test_all.sh` durante esta auditoría.

## 1. Plataforma
- `src/platform.json` declaraba únicamente `subjects: ["tei2"]`.
- El proyecto genera PWA, HTML autónomo/single-file y paquetes SCORM mediante `build.py`.
- Hosting estático, con GitHub Pages como destino configurado/documentado.
- Licencia observada en el README: CC BY-NC-SA 4.0.
- F2 debe diseñarse para varias asignaturas, pero la plataforma actual no está aún configurada como multi-asignatura.

## 2. Laboratorios TEI2 observados
| ID | Bloque | Criterio en metadatos |
|---|---|---|
| maquinas-termicas | C.2 | 4.2 |
| neumatica | C.3 | 4.3 |
| automaticos | F.1 | 5.1 |
| materiales | B.1 | 2.1 |
| alterna | D.1 | 4.4 |
| digital-combinacional | D.2 | 4.5 |
| digital-secuencial | D.3 | 4.5 |
| estructuras | C.1 | 4.1 |
| informaticos | E | 5.2 |
| sostenible | G | 2.2 y 6.1 |
| proyectos | A | 1.1, 1.2 y 1.3 |

Los archivos `lab.json` contienen campos como `subject`, `id`, `block`, `saberes`, `criterio` y `tabs`. Los criterios y saberes están en texto, no normalizados como entidades curriculares. `src/tei2/asignatura.json` organiza bloques y laboratorios, pero no es un catálogo curricular completo.

## 3. Evaluación y persistencia actuales
- `src/core/js/quiz.js`: autoevaluación tipo test; corrige y conserva localmente la mejor nota. No es un historial normalizado completo de evidencias.
- `src/core/js/theory.js`: progreso local de teoría/saberes.
- Los retos pueden generar puntuaciones en memoria; no hay contrato general persistente de evidencias.
- `src/core/js/plat.js`: núcleo y almacenamiento `PLAT.store` basado en `localStorage`, con claves por asignatura/laboratorio.
- `src/core/js/backup.js`: copia y restauración del progreso; no es un sistema centralizado de notas.
- `src/core/js/scorm.js`: SCORM 1.2; marca completion al abrir y puede enviar la mejor nota de 0–100 de la prueba general de laboratorio o del simulacro PAU guardado. No ofrece una API genérica F2.

## 4. PAU: subsistema separado
- `src/core/js/pau.js`, `pau_conv.js` y `pau_auto.js` constituyen el subsistema PAU.
- `pau_conv.js` genera exámenes; `pau.js` gestiona simulacro y corrección.
- Persistencia bajo `C.subject+'.pau.'` en `localStorage`.
- `pau.convocatorias[].config.criteria` son criterios de corrección PAU, no criterios curriculares oficiales.
- F2 no debe reutilizar ni alterar el motor PAU como motor curricular.

## 5. Heterogeneidad de laboratorios
Los scripts de laboratorio son heterogéneos y no hay un contrato común de resultados de simulación. Por tanto, la integración debe ser incremental, mediante adaptadores específicos. No toda interacción tiene valor evaluativo.

## 6. Puntos de reutilización
Evaluar adaptadores sobre:
- `LAB.quizBank`, `LAB.quiz()`, `LAB.theory()`, `LAB.meta`
- `PLAT.store`, `backup.js`, `print.js`
- `build.py`, `scorm.js`

No modificar directamente estos motores salvo necesidad concreta, análisis de regresión y PR independiente.

## 7. Build y pruebas
- `build.py` genera PWA, HTML autónomo/single-file y SCORM.
- `tools/test_all.sh` orquesta build y pruebas Python, incluido `test_backup`.
- CI documentado con Node 24 y Python 3.
- Esta auditoría no ejecutó la batería; no se declara ningún resultado PASS.

## 8. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| Confundir criterio PAU y criterio curricular | Modelos y namespaces separados |
| Datos oficiales sin fuente | Procedencia obligatoria y validación |
| Adaptadores acoplados a un laboratorio | Contrato versionado y pruebas por adaptador |
| Convertir cualquier interacción en evidencia | Lista explícita de eventos evaluables |
| Datos personales en localStorage o exportaciones | No incluirlos en primera fase |
| Cambios colaterales en PAU | F2 independiente y pruebas de regresión |
| Multi-asignatura solo nominal | Catálogo y configuración por asignatura versionados |

## 9. Límites de la auditoría
Los hallazgos describen el código inspeccionado en la base indicada. Antes de implementar, volver a inspeccionar la rama destino y los archivos concretos, porque el repositorio puede haber evolucionado.
