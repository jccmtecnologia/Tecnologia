# Propuesta de fuentes de consulta — Proyectos de Robótica (4.º ESO)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `pror`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-pror`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 7 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **Código Escuela 4.0 Castilla-La Mancha** — Consejería de Educación de Castilla-La Mancha | https://educacion.castillalamancha.es/centros-educativos/innovacion-educativa/innovacion-educativa/codigo-escuela-40 | 13-12-2026 | A. Resolución de problemas; D. Programación; E. Automatización y robótica. | Marco regional y materiales para diseñar actividades de robótica, programación y proyectos tecnológicos. |
| **Alvik User Manual** — Arduino | https://docs.arduino.cc/tutorials/alvik/user-manual?queryID=73f9926729f0d7bbcbad0e214eb326d8 | 13-12-2026 | C. Electrónica; D. Programación; E. Automatización y robótica. | Manual de un robot educativo real con sensores, actuadores, movimiento y programación en varios lenguajes. |
| **Arduino Tutorials** — Arduino | https://docs.arduino.cc/tutorials/ | 13-12-2026 | C. Electrónica analógica/digital; D. Programación; E. Automatización. | Tutoriales de circuitos, entradas/salidas, sensores, motores y control mediante microcontroladores. |
| **Start teaching with the micro:bit** — Micro:bit Educational Foundation | https://www.microbit.org/get-started/getting-started/start-teaching/ | 13-12-2026 | A. Resolución de problemas; D. Programación; E. Robótica. | Proyectos guiados de computación física, sensores, control y programación adaptables a prototipos. |
| **Tinkercad Learning Center** — Autodesk | https://www.tinkercad.com/learn/ | 13-12-2026 | B. Diseño 3D; C. Electrónica; D. Programación. | Herramienta de simulación para diseñar piezas, circuitos y programas antes de construir el robot. |
| **MIT App Inventor — tutorials and getting started** — Massachusetts Institute of Technology | https://appinventor.mit.edu/explore/library.html | 13-12-2026 | D. Programación de aplicaciones móviles; E. Control remoto/IoT. | Permite desarrollar interfaces móviles y aplicaciones conectadas como complemento de proyectos robóticos. |
| **Guías técnicas y formación sobre autoconsumo** — Instituto para la Diversificación y Ahorro de la Energía (IDAE) | https://www.idae.es/tecnologias/energias-renovables/oficina-de-autoconsumo/guias-tecnicas-sobre-autoconsumo | 13-12-2026 | F. Desarrollo sostenible en la robótica. | Aporta criterios de autoconsumo, energía renovable y eficiencia para discutir el consumo energético y sostenibilidad de prototipos. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-pror.md`: incorporación de la propuesta de fuentes.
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

## Respuesta del profesor (formulario del 18-12-2026)

1. Las referencias de fabricante y universidad (Arduino, micro:bit, Autodesk Tinkercad y MIT App Inventor) se mantienen como consulta ampliada, no como fuente normativa.
2. Sí: las 7 referencias se incorporan a `src/pror/consulta.json` en la PR que crea la asignatura, tras comprobar los enlaces.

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
