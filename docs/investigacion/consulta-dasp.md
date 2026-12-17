# Propuesta de fuentes de consulta — Digitalización aplicada a los sectores productivos (GS, módulo 1665)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `dasp`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-dasp`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 6 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **Currículo básico del módulo profesional de Digitalización aplicada a los sectores productivos (GS), código 1665** — Consejería de Educación de Castilla-La Mancha | https://educacion.castillalamancha.es/sites/default/files/2025-02/Modulo%20GS%20-%20Digitalizaci%C3%B3n%20aplicada%20a%20los%20sectores%20productivos.pdf | 13-12-2026 | RA1–RA6; todos los laboratorios del módulo. | Es el documento oficial regional que reúne los resultados de aprendizaje y criterios del módulo 1665; sirve para orientar los laboratorios sin reemplazar el RD o decreto aplicable. |
| **Guide to Operational Technology (OT) Security — NIST SP 800-82 Rev. 3** — National Institute of Standards and Technology (NIST) | https://csrc.nist.gov/pubs/sp/800/82/r3/final | 13-12-2026 | RA1 IT/OT; RA2 tecnologías habilitadoras; RA5 ciberseguridad; RA6 proyecto. | Referencia técnica de OT, ICS, PLC y SCADA con amenazas, arquitecturas y salvaguardas industriales. |
| **OPC UA — Part 1: Overview and Concepts** — OPC Foundation | https://reference.opcfoundation.org/specs/OPC-10000-1/full | 13-12-2026 | RA1 IT/OT; RA2 interoperabilidad; RA6 integración de sistemas. | Describe el estándar OPC UA y los modelos de información y comunicación entre dispositivos de planta y sistemas empresariales. |
| **ICS Recommended Practices** — Cybersecurity and Infrastructure Security Agency (CISA) | https://www.cisa.gov/resources-tools/resources/ics-recommended-practices | 13-12-2026 | RA5 seguridad y ciberseguridad; RA6 proyecto de transformación. | Recomendaciones operativas para segmentación, accesos, copias, monitorización y respuesta ante incidentes industriales. |
| **The NIST Definition of Cloud Computing — SP 800-145** — National Institute of Standards and Technology (NIST) | https://csrc.nist.gov/pubs/sp/800/145/final | 13-12-2026 | RA3 cloud/nube; RA2 tecnologías habilitadoras. | Define con precisión cloud, sus cinco características y modelos SaaS, PaaS e IaaS para evitar usos ambiguos del término. |
| **AI Risk Management Framework (AI RMF 1.0)** — National Institute of Standards and Technology (NIST) | https://www.nist.gov/itl/ai-risk-management-framework | 13-12-2026 | RA4 IA; RA2 tecnologías habilitadoras; RA6 evaluación de riesgos. | Marco de gestión de riesgos y confiabilidad de IA. A 13-12-2026 NIST mantiene AI RMF 1.0 y trabaja en una revisión; consultar siempre el estado de versión. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-dasp.md`: incorporación de la propuesta de fuentes.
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

## Respuesta del profesor (formulario del 17-12-2026)

1. Las referencias técnicas avanzadas (NIST, OPC Foundation y CISA) se mantienen como consulta ampliada.
2. Sí: las 6 referencias se incorporan a `src/dasp/consulta.json` en la PR que crea la asignatura.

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
