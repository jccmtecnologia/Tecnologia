# F2 · Currículo, evaluación y recursos docentes

> Estado: diseño funcional y técnico inicial. Esta documentación no implica que el módulo esté implementado.

## Objetivo
Incorporar en el apartado del profesorado un módulo independiente de PAU para organizar currículo oficial, propuesta didáctica, instrumentos, evidencias, planificación y cobertura curricular.

## Principios
- Separación estricta entre currículo oficial y criterios de corrección PAU.
- Procedencia, versión, vigencia y estado de validación en los datos curriculares.
- Diferenciar contenido normativo, propuesta docente e instrumentos.
- Trazabilidad muchos-a-muchos.
- El docente mantiene la responsabilidad de validar evidencias e interpretar resultados.
- No introducir datos personales de alumnado ni almacenamiento centralizado en la primera fase.
- Integración con laboratorios mediante adaptadores, sin reescribirlos.

## Tres capas
1. **Currículo oficial:** elementos respaldados por normativa y fuentes verificables.
2. **Propuesta didáctica:** secuencias, unidades, situaciones de aprendizaje y actividades propuestas.
3. **Instrumentos de evaluación:** rúbricas, listas de cotejo, escalas, pruebas y registros.

## Submódulos
| Código | Nombre | Resultado |
|---|---|---|
| F2.1 | Catálogo curricular | Catálogo versionado y trazable |
| F2.2 | Trazabilidad | Relaciones currículo–actividad–instrumento–evidencia |
| F2.3 | Documentos | PDF, Excel, HTML imprimible y CSV |
| F2.4 | Instrumentos | Rúbricas oficiales verificadas y propuestas diferenciadas |
| F2.5 | Planificación | Secuenciación y planificación docente |
| F2.6 | Cobertura | Cobertura curricular trabajada y evaluada |

## Formatos de salida
PDF, Excel, HTML imprimible y CSV. Las exportaciones deben incluir fecha, versión de datos y procedencia cuando corresponda.

## Restricciones
- No inventar fuentes ni etiquetar como oficial un contenido sin respaldo documental.
- No confundir criterios curriculares con criterios PAU.
- No emitir automáticamente calificaciones oficiales ni juicios sobre expresión escrita.
- No convertir toda interacción de simulación en evidencia.
- No almacenar datos personales de estudiantes en esta fase.

## Arquitectura resumida
Adaptadores de laboratorio → F2 Evidence API → modelo de evaluación → motores directo/inverso → panel docente y exportadores. Se admite entrada manual de evidencias.

## Estado y alcance de esta entrega
Esta carpeta documenta F2.0. No implementa todavía el módulo ni cambia código de laboratorios, PAU o almacenamiento. La auditoría inicial se realizó por lectura remota del código; no se ejecutó la batería completa de pruebas en aquella auditoría.

## Documentos
- [Auditoría técnica](AUDITORIA_TECNICA.md)
- [Propuesta funcional](PROPUESTA_FUNCIONAL.md)
- [Especificación técnica](ESPECIFICACION_TECNICA.md)
- [Roadmap y decisiones](ROADMAP_Y_DECISIONES.md)
