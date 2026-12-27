> **Nota de vigencia — 27-12-2026.** Este documento conserva una investigación realizada el 13-12-2026 en la PR #104. Se incorpora como material documental reutilizable, no como decisión docente ni como autorización para modificar laboratorios o catálogos. Los datos dinámicos, enlaces y versiones deben revalidarse antes de aplicarlos. La correspondencia entre SID docente `tei2` y catálogo técnico `ti` queda documentada; no se crea `consulta.json`.

# Propuesta de fuentes de consulta — Tecnología e Ingeniería II (2.º Bachillerato; catálogo técnico `clm-d83-2022.ti`)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `tei2`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-tei2`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 8 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **Información de Tecnología e Ingeniería II — PAU 2026–2027** — Universidad de Castilla-La Mancha | https://www.uclm.es/-/media/Files/A04-Gestion-Academica/PDFEstudiantes/PDFEvAU/ReunionesMateria2627/InformacionMaterias/INFORMACION-TenologiaIngenieraII_26-27.ashx?la=la | 13-12-2026 | Apoyo transversal a los bloques de TI II y preparación de PAU. | Documento UCLM de información de materia 2026–2027; orienta sobre el marco de prueba, no es fuente curricular ni reemplaza el DOCM. |
| **Modelos propuestos y criterios de corrección PAU** — Universidad de Castilla-La Mancha | https://ier.uclm.es/home/perfiles/preuniversitario/acceso/pau/modelosycriteriosdecorreccion/modelospropuestos?sc_lang=es | 13-12-2026 | Apoyo a ejercicios y práctica de examen. | Repositorio UCLM de modelos y criterios; incluye Tecnología Industrial II en su histórico. Úsese como práctica, no como norma ni como especificación curricular vigente. |
| **University Physics, Volumes 1–3** — OpenStax · Rice University | https://openstax.org/books/university-physics-volume-1/pages/preface | 13-12-2026 | C. Mecánica; D. Electricidad/electrónica; G. Tecnología sostenible. | Texto abierto de mecánica, fluidos, termodinámica, corriente alterna, electricidad y magnetismo para fundamentar cálculos. |
| **Introduction to Electrical Engineering and Computer Science I — Unit 3: Circuits** — MIT OpenCourseWare · Massachusetts Institute of Technology | https://ocw.mit.edu/courses/6-01sc-introduction-to-electrical-engineering-and-computer-science-i-spring-2011/pages/unit-3-circuits/ | 13-12-2026 | D. Sistemas eléctricos; F. Sistemas automáticos. | Material universitario abierto de análisis de circuitos y diseño de sistemas con sensores y control. |
| **Guide to Operational Technology (OT) Security — NIST SP 800-82 Rev. 3** — National Institute of Standards and Technology (NIST) | https://csrc.nist.gov/pubs/sp/800/82/r3/final | 13-12-2026 | F. Sistemas automáticos; E. Sistemas informáticos emergentes y ciberseguridad. | Referencia técnica de OT, PLC, SCADA, redes y seguridad de sistemas de control. |
| **OPC UA — Part 1: Overview and Concepts** — OPC Foundation | https://reference.opcfoundation.org/specs/OPC-10000-1/full | 13-12-2026 | E. Sistemas informáticos emergentes; F. Automatización. | Estándar industrial abierto sobre interoperabilidad, modelos de datos y comunicaciones entre equipos y sistemas de planta. |
| **Guías técnicas y formación sobre autoconsumo** — Instituto para la Diversificación y Ahorro de la Energía (IDAE) | https://www.idae.es/tecnologias/energias-renovables/oficina-de-autoconsumo/guias-tecnicas-sobre-autoconsumo | 13-12-2026 | G. Tecnología sostenible; energía e instalaciones. | Guías oficiales de autoconsumo y eficiencia energética para analizar instalaciones, renovables y sostenibilidad. |
| **AI Risk Management Framework (AI RMF 1.0)** — National Institute of Standards and Technology (NIST) | https://www.nist.gov/itl/ai-risk-management-framework | 13-12-2026 | E. Sistemas informáticos emergentes (IA y datos). | Marco de riesgos y confiabilidad de IA; la versión 1.0 sigue disponible mientras NIST revisa su actualización. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-tei2.md`: incorporación de la propuesta de fuentes.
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
