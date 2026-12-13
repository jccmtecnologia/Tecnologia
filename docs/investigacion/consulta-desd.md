# Propuesta de fuentes de consulta — Desarrollo Digital (2.º ESO)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `desd`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-desd`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 6 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **Plan Digital de Centro** — Consejería de Educación de Castilla-La Mancha | https://educacion.castillalamancha.es/centros-educativos/innovacion-educativa/plan-digital-de-centro | 13-12-2026 | A. Uso de entornos virtuales; B. Búsqueda en Internet; C. Producción digital; D. Programación creativa. | Contextualiza el uso responsable y pedagógico de dispositivos, plataformas y recursos digitales en centros CLM. |
| **Recursos — Code INTEF** — INTEF · Ministerio de Educación, Formación Profesional y Deportes | https://code.intef.es/recursos/ | 13-12-2026 | B. Búsquedas; C. Diseño y producción; D. Programación creativa. | Ofrece recursos de secundaria sobre pensamiento computacional, programación, IA, creación digital y competencia informacional. |
| **Código Escuela 4.0 Castilla-La Mancha** — Consejería de Educación de Castilla-La Mancha | https://educacion.castillalamancha.es/centros-educativos/innovacion-educativa/innovacion-educativa/codigo-escuela-40 | 13-12-2026 | D. Programación creativa; proyectos y colaboración. | Proporciona materiales regionales y experiencias de programación y robótica alineadas con las etapas educativas de CLM. |
| **All editions of DigComp and related JRC publications** — Joint Research Centre · Comisión Europea | https://joint-research-centre.ec.europa.eu/scientific-activities/key-competences-lifelong-learning/digital-competence-framework-digcomp/all-editions-digcomp-and-related-jrc-publications_en | 13-12-2026 | B. Búsquedas; C. Producción digital; seguridad y ciudadanía. | Permite relacionar los saberes con áreas europeas de alfabetización informacional, comunicación, creación, seguridad y resolución de problemas. |
| **Protección de datos en el ámbito educativo** — Agencia Española de Protección de Datos | https://www.aepd.es/guias/guia-proteccion-datos-ambito-educativo.pdf | 13-12-2026 | A. Entornos virtuales; B. Credibilidad/privacidad y huella digital. | Aclara el tratamiento de datos del alumnado, imágenes, plataformas, identidad y derechos digitales en el contexto escolar. |
| **Guía sobre el uso de la inteligencia artificial en el ámbito educativo. Versión 2.0 (septiembre 2026)** — INTEF · Ministerio de Educación, Formación Profesional y Deportes | https://intef.es/Noticias/nueva-version-de-la-guia-sobre-el-uso-de-la-inteligencia-artificial-en-el-ambito-educativo/ | 13-12-2026 | B. Información y evaluación crítica; C. Creación de contenidos; D. Programación/IA. | Aporta criterios actuales sobre IA, ética, sesgos, privacidad, impacto ambiental y uso crítico de herramientas generativas. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-desd.md`: incorporación de la propuesta de fuentes.
- Ningún archivo JSON, catálogo, laboratorio o código ha sido modificado.
- No se crea ni modifica `consulta.json`; la selección final corresponde al profesor.

## Cambios propuestos sin aplicar

- Ninguno en los archivos curriculares. Las referencias quedan como propuestas hasta que el profesor seleccione cuáles desea incorporar en una tarea posterior.

## Dudas para el profesor

1. ¿Qué tratamiento desea dar a las referencias de fabricante/universidad que incluyen documentación técnica más avanzada que el nivel de ESO/Bachillerato?
   - A. Mantenerlas como consulta ampliada para el profesorado.
   - B. Priorizar únicamente recursos de nivel escolar y organismos educativos.

2. ¿Autoriza que, en una fase posterior, se prepare una selección final para un futuro `consulta.json`?
   - A. Sí, después de revisar esta propuesta.
   - B. No, mantener únicamente los informes.

## Validación

| Comprobación | Estado | Motivo |
|---|---|---|
| `python3 build.py` | OMITIDA | Informe documental; no hay checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/validar_catalogos.py` | OMITIDA | No se modifican catálogos; sin checkout local. |
| `python3 tools/validar_fuentes.py` | OMITIDA | No se modifican fuentes JSON; sin checkout local. |
| `python3 tools/test_catalogos.py` | OMITIDA | No se modifican catálogos; sin checkout local. |
| `python3 tools/test_fuentes.py` | OMITIDA | No se modifican fuentes JSON; sin checkout local. |

- Revisión de enlaces y contenido: consulta de páginas oficiales y sus títulos/temas; no se han probado todas las rutas de descarga desde un navegador de centro.
- Validación CI: pendiente de la PR.
- Duración de pruebas locales: 0 s (no ejecutadas).
- Regresiones funcionales: no evaluadas; solo se añade documentación.
