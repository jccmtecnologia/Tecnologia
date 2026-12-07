# Inventario preliminar de materias tecnológicas y relacionadas — JCCM

**Estado:** inventario de alcance revisado con fuentes oficiales localizadas. Cinco catálogos nuevos se han incorporado como borradores, y después TIN1 (Tecnología e Ingeniería I), también en borrador; queda pendiente la conformidad docente y la ampliación del inventario general de FP.

## ESO
| Materia | Curso | Observación |
|---|---:|---|
| Tecnología y Digitalización | 1.º y 3.º | Materia común en esos cursos según Decreto 31/2024 |
| Desarrollo Digital | 2.º | Optativa autonómica para el curso sin Tecnología y Digitalización |
| Digitalización | 4.º | Materia de elección |
| Tecnología | 4.º | Materia de elección, distinta de Digitalización |
| Proyectos de Robótica | 4.º | Optativa autonómica con currículo propio |

No mezclar Tecnología y Digitalización con las materias diferenciadas de 4.º. Proyectos de Robótica es independiente. El currículo de Tecnología y Digitalización se establece para la materia en la etapa; la concreción por cursos corresponde al centro dentro del marco normativo. No inventar criterios exclusivos de 1.º.

## Bachillerato
| Materia | Curso | Observación |
|---|---:|---|
| Tecnología e Ingeniería I | 1.º | Materia específica de modalidad Ciencias y Tecnología |
| Tecnología e Ingeniería II | 2.º | Materia específica de modalidad Ciencias y Tecnología |
| Desarrollo Digital | 1.º | Optativa autonómica de primer curso; catálogo separado del de ESO |
| Investigación y Desarrollo Científico | 2.º | Optativa autonómica de segundo curso, ámbito STEM interdisciplinar |

Los dos currículos llamados Desarrollo Digital requieren IDs y ficheros distintos. Investigación y Desarrollo Científico no es exclusivamente tecnológica.

## FP
La Formación Profesional se incorpora al inventario por ciclos y módulos, no como una lista genérica de asignaturas. Para Mecatrónica Industrial, el módulo 1665 aparece en la ficha oficial autonómica con 50 horas totales y 2 horas semanales en primer curso. El currículo básico estatal del módulo GS indica 30 horas. Se conservan ambos datos con su procedencia y queda pendiente verificar formalmente cómo se articula la ampliación autonómica; no se debe sustituir uno por otro ni ocultar la diferencia.

## Comprobación de las entradas solicitadas (seis iniciales y TIN1)
Los códigos DSDO, DESD, DASP, PROR y TECD se tratan como códigos locales de oferta/centro, no como identificadores curriculares oficiales. «Incluida en inventario» no significa que el currículo esté transcrito, cotejado o publicado en el repositorio.

| Código | Materia y curso | Inclusión en alcance | Fuente curricular principal localizada | Catálogo en el repositorio | Situación |
|---|---|---|---|---|---|
| DSDO | Desarrollo Digital · 1.º Bachillerato (1BACCIETEC) | Sí | Decreto 83/2022, anexo II; optativa autonómica confirmada por Decreto 19/2024, art. 15 | Sí: `src/curriculo/clm-d83-2022/dsdo.json` | Catálogo incorporado en estado `borrador`; pendiente conformidad docente. Independiente de DESD. |
| DESD | Desarrollo Digital · 2.º ESO | Sí | Decreto 82/2022, anexo II; Decreto 31/2024, art. 9; Orden 179/2025 | Sí: `src/curriculo/clm-d82-2022/desd.json` | Catálogo incorporado en estado `borrador`; pendiente conformidad docente. No fusionar con DSDO. |
| DASP | Digitalización aplicada al sector productivo (GS), módulo 1665 · 1.º CFGS Mecatrónica Industrial | Sí | RD 659/2023, anexo VII; RD 658/2024; Decreto 80/2024 y su corrección; documento curricular JCCM | Sí: `src/curriculo/clm-rd659-2023/dasp.json` | Catálogo incorporado en estado `borrador`. Registra por separado las 30 h del currículo básico estatal y las 50 h asignadas al módulo 1665 en Mecatrónica Industrial; no se infieren 20 h de contenido curricular adicional. Pendiente conformidad docente. |
| PROR | Proyectos de Robótica · 4.º ESO | Sí | Decreto 82/2022, anexo II; Decreto 31/2024, art. 10; Orden 179/2025 | Sí: `src/curriculo/clm-d82-2022/pror.json` | Catálogo incorporado en estado `borrador`; pendiente conformidad docente. |
| TIN1 | Tecnología e Ingeniería I · 1.º Bachillerato | Sí | Decreto 83/2022, anexo II; corrección de errores y Decreto 19/2024 revisados sin impacto (revisión asistida) | Sí: `src/curriculo/clm-d83-2022/ti1.json`, v0.1.0, estado `borrador` | 6 competencias, 17 criterios, 7 bloques y 22 saberes: extracción automática del DOCM y comparación literal asistida. Pendiente de cotejo y conformidad docente. |
| TIN2 | Tecnología e Ingeniería II · 2.º Bachillerato | Sí | Decreto 83/2022, anexo II; Decreto 19/2024 y corrección aplicable | Sí: `src/curriculo/clm-d83-2022/ti.json`, v0.2.0, estado `publicado` | Única de las seis con catálogo existente. Cotejo documental asistido pendiente de conformidad docente final. |
| TECD | Tecnología y Digitalización · 1.º ESO | Sí | Decreto 82/2022, anexo II y corrección; Decreto 31/2024, art. 9 | Sí: `src/curriculo/clm-d82-2022/tecd.json` | Catálogo incorporado en estado `borrador`; conserva el currículo de materia de etapa. No crear criterios distintos para 1.º sin base normativa. |

### Resultado
- 6 entradas revisadas inicialmente y TIN1 añadida el 7-12-2026; las siete forman parte del alcance curricular de EducApp.
- 7 catálogos curriculares en el repositorio: TIN2, cinco catálogos nuevos (DSDO, DESD, PROR, TECD y DASP) y TIN1.
- TIN2 conserva la versión 0.2.0 y el estado `publicado`; su cotejo documental asistido sigue pendiente de conformidad docente final.
- Los cinco catálogos nuevos y TIN1 permanecen en estado `borrador`, pendientes de conformidad docente.
- La revisión de las correcciones de errores de los Decretos 82/2022 y 83/2022 se registra sin impacto en los elementos incorporados. En DASP también se registra la corrección del Decreto 80/2024, sin impacto sobre el módulo 1665 ni su asignación horaria.

Esta matriz es una comprobación de alcance y localización de fuentes, no una declaración de conformidad docente ni de exhaustividad del inventario FP. Los cinco catálogos nuevos y TIN1 están en borrador y no deben pasar a `publicado` hasta completar las revisiones y aprobaciones exigidas. El inventario FP sigue siendo parcial. No derivar criterios, ponderaciones ni estructuras de códigos locales u hojas Excel de ejemplo.

## Modelo
Un fichero por materia/módulo y versión, con ID, etapa/tipo de oferta, curso cuando proceda, naturaleza, fuentes, modificaciones, texto literal, localizadores y estado de cotejo. El índice general será solo de descubrimiento. Para FP se conservarán además el código oficial del módulo, el ciclo asociado, el curso de impartición y las horas según cada fuente, sin confundir duración básica estatal con distribución autonómica.
