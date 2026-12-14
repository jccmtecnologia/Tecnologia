# EducApp — Arquitectura y límites del producto

**Estado:** propuesta para revisión; no autoriza implementación.

EducApp ofrece laboratorios interactivos para el aprendizaje (F1) y herramientas de apoyo al trabajo docente (F2/C2). Convive con las plataformas oficiales y no las sustituye.

## Ámbitos
- **F1:** laboratorios, actividades y recursos de aprendizaje; interoperabilidad, incluido SCORM cuando proceda.
- **F2/C2:** consulta curricular y herramientas docentes propias de evaluación, configurables e interoperables. C2 debe funcionar sin F1.
- **Transversal:** contratos compartidos, build, seguridad, accesibilidad y CI.

## Límites
No gestionar identidades, expedientes, grupos, matrículas, horarios, actas, calificaciones oficiales, comunicación institucional ni cierres administrativos. No crear un repositorio central de datos personales del alumnado.

## Principios
Modularidad; independencia F1/F2 demostrada con contratos; integración opcional; interoperabilidad; minimización de datos; trazabilidad normativa; cambios pequeños y reversibles; validación proporcional.

La concreción técnica de la modularidad (independencia de laboratorios, de asignaturas y F1/F2, reutilización frente a duplicación, contratos del núcleo, builds selectivos, límites de publicación, garantías demostradas y limitaciones) está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md), que es su referencia canónica.

## Fuente curricular y método
La normativa oficial vigente aplicable de JCCM, dentro del marco estatal correspondiente, es la fuente curricular de referencia. Los Excel aportados son ejemplos funcionales: no acreditan vigencia o aplicabilidad y no determinan elementos curriculares, ponderaciones, descriptores, relaciones o estructuras. El método de evaluación se diseñará desde cero a partir del currículo oficial verificado.

## Interoperabilidad y gobernanza
F1 podrá ofrecer SCORM. C2 priorizará CSV. Un resultado de laboratorio no es automáticamente evidencia curricular ni evaluación. `PROTOCOLO_TRABAJO_EDUCAPP.md` regula roles y autorizaciones. Una propuesta no equivale a aprobación; ninguna PR se fusiona ni publica sin autorización expresa.
