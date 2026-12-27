> **Nota de vigencia — 27-12-2026.** Este documento conserva una investigación realizada el 13-12-2026 en la PR #102. Se incorpora como material documental reutilizable, no como decisión docente ni como autorización para modificar laboratorios o catálogos. Los datos dinámicos, enlaces y versiones deben revalidarse antes de aplicarlos. No se ha seleccionado ninguna referencia para `consulta.json`.

# Propuesta de fuentes de consulta — Desarrollo Digital (1.º Bachillerato)

**Estado:** listo para revisión docente.  
**Asignatura / SID:** `dsdo`  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/consulta-dsdo`  
**Fecha de consulta:** 13-12-2026.  
**Alcance:** propuesta de referencias públicas, estables y de instituciones para apoyar los laboratorios y la consulta docente. No se modifican catálogos ni se crea `consulta.json`.

## Referencias propuestas

Se incluyen 7 referencias. Son recursos de consulta, no fuentes normativas del currículo. La norma DOCM/BOE sigue siendo la referencia para el texto curricular.

| Título e institución | URL | Fecha de consulta | Bloque o laboratorio al que sirve | Motivo de inclusión |
|---|---|---:|---|---|
| **Plan Digital de Centro** — Consejería de Educación de Castilla-La Mancha | https://educacion.castillalamancha.es/centros-educativos/innovacion-educativa/plan-digital-de-centro | 13-12-2026 | A. Dispositivos; B. Sistemas interconectados; C. Producción digital. | Marco regional para el Plan Digital de Centro, gestión de dispositivos, recursos, competencia digital y uso responsable. |
| **All editions of DigComp and related JRC publications** — Joint Research Centre · Comisión Europea | https://joint-research-centre.ec.europa.eu/scientific-activities/key-competences-lifelong-learning/digital-competence-framework-digcomp/all-editions-digcomp-and-related-jrc-publications_en | 13-12-2026 | B. Sistemas interconectados; C. Producción; E. Seguridad; F. Ciudadanía. | Marco de competencia digital ciudadana para contrastar información, comunicar, crear, protegerse y resolver problemas. |
| **Protección de datos en el ámbito educativo** — Agencia Española de Protección de Datos | https://www.aepd.es/guias/guia-proteccion-datos-ambito-educativo.pdf | 13-12-2026 | E. Seguridad digital; F. Ciudadanía digital; B. Plataformas. | Guía reciente sobre privacidad, datos, imágenes, plataformas educativas, IA y derechos del alumnado. |
| **Guía sobre el uso de la inteligencia artificial en el ámbito educativo. Versión 2.0 (septiembre 2026)** — INTEF · Ministerio de Educación, Formación Profesional y Deportes | https://intef.es/Noticias/nueva-version-de-la-guia-sobre-el-uso-de-la-inteligencia-artificial-en-el-ambito-educativo/ | 13-12-2026 | D. Programación; E. Seguridad; F. Ciudadanía e IA. | Guía 2.0 (2026) para alfabetización en IA, sesgos, ética, privacidad, bienestar e impacto ambiental. |
| **Orientaciones para la integración de la inteligencia artificial en los centros educativos** — INTEF · Ministerio de Educación, Formación Profesional y Deportes | https://intef.es/Noticias/orientaciones-integracion-ia/ | 13-12-2026 | F. Ciudadanía digital; selección y uso responsable de herramientas IA. | Ayuda a traducir la IA en una estrategia de centro con regulación, alfabetización y colaboración. |
| **Generación y emisiones de CO₂ equivalente del sistema eléctrico** — Red Eléctrica de España | https://www.ree.es/es/datos/generacion/no-renovables-detalle-emisiones-CO2 | 13-12-2026 | F. Huella de carbono digital; energía eléctrica. | Proporciona datos dinámicos de generación y factor de emisión del sistema eléctrico. No da consumos por servicio digital, pero permite contextualizar la electricidad. |
| **Registro de huella de carbono: factores de emisión y guía de cálculo** — Ministerio para la Transición Ecológica y el Reto Demográfico | https://www.miteco.gob.es/es/cambio-climatico/temas/registro-huella/huella-de-carbonoinscripcion.html | 13-12-2026 | F. Huella de carbono digital; factores de emisión. | Guía y factores oficiales para calcular emisiones eléctricas y de otros alcances; útil para explicar límites y metodología de la huella. |

## Criterios de selección y cautelas

- Se priorizan instituciones públicas, universidades, organismos técnicos y documentación oficial de fabricantes de tecnología educativa.
- Se favorecen recursos abiertos y mantenidos, con URL estable y contenido útil para más de un curso.
- Los manuales de fabricantes y herramientas (Arduino, micro:bit, Autodesk) se proponen como documentación técnica de sus plataformas, no como autoridad curricular ni como única fuente para definir contenidos.
- Las publicaciones técnicas NIST/CISA y las especificaciones OPC UA son referencias de consulta profesional; el profesorado deberá seleccionar y adaptar los apartados adecuados al nivel educativo.
- Los documentos UCLM de PAU y los modelos históricos se proponen solo para orientar la preparación y la práctica; no sustituyen al currículo oficial ni determinan por sí mismos los criterios de evaluación.
- En materia de huella de carbono, REE y MITECO aportan datos/factores eléctricos oficiales, pero no proporcionan por sí solos el consumo energético específico de cada servicio digital; cualquier valor por servicio requiere una fuente y metodología separadas.

## Cambios aplicados en la PR

- `docs/investigacion/consulta-dsdo.md`: incorporación de la propuesta de fuentes.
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
