# Inventario preliminar de materias tecnológicas y relacionadas — JCCM

**Estado:** inventario de alcance revisado con fuentes oficiales localizadas; los catálogos de materia pendientes aún no están transcritos ni cotejados íntegramente.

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

## Comprobación de las seis entradas solicitadas
Los códigos DSDO, DESD, DASP, PROR y TECD se tratan como códigos locales de oferta/centro, no como identificadores curriculares oficiales. «Incluida en inventario» no significa que el currículo esté transcrito, cotejado o publicado en el repositorio.

| Código | Materia y curso | Inclusión en alcance | Fuente curricular principal localizada | Catálogo en el repositorio | Situación |
|---|---|---|---|---|---|
| DSDO | Desarrollo Digital · 1.º Bachillerato (1BACCIETEC) | Sí | Decreto 83/2022, anexo II; optativa autonómica confirmada por Decreto 19/2024, art. 15 | No consta | Pendiente de transcripción y cotejo. Catálogo independiente de DESD. |
| DESD | Desarrollo Digital · 2.º ESO | Sí | Decreto 82/2022, anexo II; Decreto 31/2024, art. 9; Orden 179/2025 | No consta | Optativa de 2.º ESO. Pendiente de transcripción y cotejo. No fusionar con DSDO. |
| DASP | Digitalización aplicada al sector productivo (GS), módulo 1665 · 1.º CFGS Mecatrónica Industrial | Sí | RD 659/2023, art. 99 y anexo VII; documento curricular JCCM del módulo GS; ficha autonómica del ciclo y Decreto 80/2024 | No consta | Incluida en la línea FP. Pendiente de verificar el encaje normativo de las 30 h del currículo básico estatal frente a las 50 h de distribución autonómica y de cotejar el currículo aplicable. |
| PROR | Proyectos de Robótica · 4.º ESO | Sí | Decreto 82/2022, anexo II; Decreto 31/2024, art. 10; Orden 179/2025 | No consta | Optativa de 4.º con currículo propio. Pendiente de transcripción y cotejo. |
| TIN2 | Tecnología e Ingeniería II · 2.º Bachillerato | Sí | Decreto 83/2022, anexo II; Decreto 19/2024 y corrección aplicable | Sí: `src/curriculo/clm-d83-2022/ti.json`, v0.2.0, estado `publicado` | Única de las seis con catálogo existente. Cotejo documental asistido pendiente de conformidad docente final. |
| TECD | Tecnología y Digitalización · 1.º ESO | Sí | Decreto 82/2022, anexo II y corrección; Decreto 31/2024, art. 9 | No consta | Materia común de 1.º y 3.º. Pendiente de transcripción y cotejo. No crear un currículo distinto para 1.º sin base normativa. |

### Resultado
- 6 entradas revisadas; las seis forman parte del alcance curricular de EducApp.
- 1 catálogo curricular existente: TIN2.
- 4 materias ESO/Bachillerato sin catálogo propio: DSDO, DESD, PROR y TECD.
- 1 módulo FP sin catálogo propio: DASP.
- 5 catálogos pendientes de elaborar y cotejar.
- «Reunión de Departamento» queda expresamente fuera del inventario y del alcance curricular.

Esta matriz es una comprobación de alcance y localización de fuentes, no una declaración de que los cinco currículos pendientes estén ya cotejados ni de exhaustividad del inventario FP. Antes de publicar cada catálogo, cotejar todos sus elementos con la versión oficial vigente, registrar páginas/anexos y revisar modificaciones y correcciones. No derivar criterios, ponderaciones ni estructuras de códigos locales u hojas Excel de ejemplo.

## Modelo
Un fichero por materia/módulo y versión, con ID, etapa/tipo de oferta, curso cuando proceda, naturaleza, fuentes, modificaciones, texto literal, localizadores y estado de cotejo. El índice general será solo de descubrimiento. Para FP se conservarán además el código oficial del módulo, el ciclo asociado, el curso de impartición y las horas según cada fuente, sin confundir duración básica estatal con distribución autonómica.
