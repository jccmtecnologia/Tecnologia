# Propuesta de fuentes de consulta — Tecnología e Ingeniería I (1.º Bachillerato)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `tin1`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-tin1`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 6 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **University Physics, Volumes 1–3** — OpenStax · Rice University | https://openstax.org/books/university-physics-volume-1/pages/preface | 13-12-2026 | C. Sistemas mecánicos; D. Sistemas eléctricos; G. Tecnología sostenible. | Texto universitario abierto de mecánica, fluidos, energía, termodinámica y electricidad, con explicaciones y problemas resueltos. |
| **Introduction to Electrical Engineering and Computer Science I — Unit 3: Circuits** — MIT OpenCourseWare · Massachusetts Institute of Technology | https://ocw.mit.edu/courses/6-01sc-introduction-to-electrical-engineering-and-computer-science-i-spring-2011/pages/unit-3-circuits/ | 13-12-2026 | D. Sistemas eléctricos y electrónicos; F. Sistemas automáticos. | Curso abierto de circuitos, leyes de Kirchhoff, sensores y diseño de sistemas físicos. |
| **Design and Manufacturing II (Spring 2025)** — MIT OpenCourseWare · Massachusetts Institute of Technology | https://ocw.mit.edu/courses/2-008-design-and-manufacturing-ii-spring-2025/ | 13-12-2026 | A. Proyectos; B. Materiales y fabricación. | Curso de fabricación y diseño para fabricación: procesos, equipos, control, calidad, coste y sistemas productivos. |
| **Arduino Tutorials** — Arduino | https://docs.arduino.cc/tutorials/ | 13-12-2026 | D. Electrónica; E. Programación; F. Automatización. | Tutoriales oficiales de circuitos, microcontroladores, sensores, actuadores e IoT para prácticas y prototipos. |
| **Guías técnicas y formación sobre autoconsumo** — Instituto para la Diversificación y Ahorro de la Energía (IDAE) | https://www.idae.es/tecnologias/energias-renovables/oficina-de-autoconsumo/guias-tecnicas-sobre-autoconsumo | 13-12-2026 | G. Tecnología sostenible; instalaciones y energía. | Guías IDAE sobre autoconsumo, generación renovable, tramitación y eficiencia energética. |
| **Guide to Operational Technology (OT) Security — NIST SP 800-82 Rev. 3** — National Institute of Standards and Technology (NIST) | https://csrc.nist.gov/pubs/sp/800/82/r3/final | 13-12-2026 | F. Sistemas automáticos; redes y control industrial. | Guía técnica de seguridad OT/ICS para introducir arquitecturas, controladores y riesgos en sistemas automatizados. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-tin1.md`: incorporación de la propuesta de fuentes.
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
