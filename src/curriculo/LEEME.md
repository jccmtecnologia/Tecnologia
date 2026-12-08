# Catálogos curriculares F2

## Alcance y fuentes

Los catálogos representan los elementos curriculares publicados en las normas oficiales aplicables. La fuente curricular es la normativa estatal y autonómica vigente; las fichas informativas oficiales pueden ayudar a contrastar datos de oferta u horario, pero no sustituyen a la norma.

Los documentos Excel aportados como ejemplos no son fuente curricular, no definen competencias, criterios, saberes, porcentajes ni relaciones y no se usan como plantilla.

Los catálogos se mantienen independientes por materia y norma. No se fusionan materias con nombres similares ni se crean criterios por curso si la norma no los diferencia.

## Catálogos incluidos

| Materia | Archivo | Alcance curricular |
|---|---|---|
| Desarrollo Digital, 2.º ESO (DESD) | `clm-d82-2022/desd.json` | Currículo de la materia ofertada en 2.º ESO. |
| Desarrollo Digital, 1.º Bachillerato (DSDO) | `clm-d83-2022/dsdo.json` | Currículo de la materia de 1.º Bachillerato. |
| Proyectos de Robótica, 4.º ESO (PROR) | `clm-d82-2022/pror.json` | Currículo de la materia optativa de 4.º ESO. |
| Tecnología y Digitalización, 1.º ESO (TECD) | `clm-d82-2022/tecd.json` | Currículo de materia de etapa; se aplica en los cursos que determina la norma. No se inventa una versión de criterios exclusiva de 1.º ESO. |
| Digitalización aplicada a los sectores productivos, GS (DASP) | `clm-rd659-2023/dasp.json` | Módulo 1665, 1.º CFGS Mecatrónica Industrial; resultados de aprendizaje y criterios del currículo básico estatal incorporados por la normativa autonómica. |
| Tecnología e Ingeniería I, 1.º Bachillerato (TIN1) | `clm-d83-2022/ti1.json` | Borrador v0.1.0 (6 competencias, 17 criterios, 7 bloques, 22 saberes) obtenido por extracción automática del DOCM y comparación literal asistida; pendiente de cotejo y conformidad docente. Catálogo propio, independiente del de TIN2. |
| Tecnología e Ingeniería II, 2.º Bachillerato (TIN2) | `clm-d83-2022/ti.json` | Catálogo existente, mantenido sin cambios en este scope. |

## Identificadores y estructura

El identificador raíz combina norma y materia. Los elementos añaden su tipo y código, con el curso cuando procede.

- Competencia: `clm-d82-2022.desd.ce.1`.
- Criterio: `clm-d82-2022.desd.2.cr.1.1`.
- Bloque: `clm-d82-2022.desd.2.sb.A`.
- Saber: `clm-d82-2022.desd.2.sb.A.01`.
- Resultado de aprendizaje de FP: `clm-rd659-2023.dasp.ra.1`.
- Criterio de FP: `clm-rd659-2023.dasp.ra.1.cr.a`.

Tipos admitidos: `competencia`, `resultado-aprendizaje`, `criterio` y `bloque`. Los saberes se conservan anidados en su bloque y mantienen su orden original. En FP, el currículo básico de DASP se estructura mediante resultados de aprendizaje y criterios; no se inventan bloques de saberes que no figuran en el anexo.

Un identificador no se reutiliza con otro significado. Una modificación normativa crea una versión nueva con trazabilidad de la fuente.

### Anomalías y alcance

- DESD: el DOCM imprime literalmente el código «1.1» bajo la Competencia específica 2. Se conserva el código de la fuente y se usa un identificador técnico diferenciado para evitar colisión con el criterio 1.1 de la Competencia específica 1.
- TECD: el currículo publicado es de materia para la etapa. La oferta en 1.º y 3.º ESO no crea dos catálogos ni dos conjuntos de criterios.
- DASP: el Anexo VII del RD 659/2023 fija 30 horas de currículo básico estatal. El Anexo IA-3.18 del Decreto 80/2024 asigna 50 horas al módulo 1665 en Mecatrónica Industrial. Ambos datos corresponden a ámbitos normativos distintos y se registran por separado.

## Estados y cotejo

- `pendiente-cotejo`: texto aún no comparado con la publicación oficial; el campo `texto` debe ser null.
- `cotejado`: texto literal comparado con la fuente oficial; exige fecha, persona y referencia verificable.
- `rechazado`: elemento no presente o incorrecto; se conserva por trazabilidad y no se muestra por defecto.
- `borrador`: catálogo en preparación, incluso si sus elementos ya tienen cotejo documental, mientras queden revisiones normativas o conformidad docente pendientes.
- `publicado`: solo cuando todos los elementos y saberes estén cotejados y las correcciones normativas aplicables estén revisadas. La conformidad docente se registra por separado y no queda implícita por el estado `publicado`.

Una versión publicada no se edita: cualquier corrección crea otra versión. El cotejo documental asistido no equivale a aprobación docente.

## Normalización editorial de expresiones equivalentes

EducApp considera semánticamente equivalentes las expresiones «ámbitos de la ingeniería» y «ámbitos de ingeniería». La diferencia gramatical no representa una diferencia curricular ni competencial.

- **Redacción canónica visible en la APP:** «ámbitos de la ingeniería».
- **Trazabilidad:** los campos `texto` de los catálogos JSON conservan la transcripción literal de la fuente normativa. La normalización se aplica únicamente a la presentación y a las exportaciones generadas desde la interfaz; no reescribe el dato original.
- **Aclaración contextual:** cuando aparece la expresión en la interfaz, se ofrece una nota accesible mediante hover y foco (teclado y dispositivos táctiles) que explica la equivalencia.
- **Alcance actual:** la vista curricular F2.3 de TIN2 aplica esta regla. La función de presentación es reutilizable por cualquier catálogo que se incorpore a esa vista; TIN1 todavía no genera una página F2.3 propia.

Esta decisión editorial no sustituye el cotejo de la fuente ni autoriza a alterar su literal en el registro curricular.

## Fuentes normativas por catálogo

- DESD, PROR y TECD: Decreto 82/2022, corrección de errores y Decreto 31/2024. La corrección de errores del Decreto 82/2022 se ha revisado para cada catálogo y se registra sin impacto en los elementos curriculares incorporados.
- DSDO: Decreto 83/2022, corrección de errores y Decreto 19/2024. La corrección de errores del Decreto 83/2022 se ha revisado y se registra sin impacto en los elementos curriculares incorporados. El Decreto 19/2024 modifica la ordenación de materias optativas; no se presume que cambie el texto de las competencias, criterios o saberes de Desarrollo Digital.
- TIN1: Decreto 83/2022 (DOCM n.º 134, pp. 25059-25065), corrección de errores y Decreto 19/2024. Revisión asistida del 7-12-2026: la corrección de errores afecta a páginas ajenas a Tecnología e Ingeniería y el Decreto 19/2024 solo sustituye el anexo IV (horario); ninguno cambia el texto curricular de TI I. Pendiente de conformidad docente (ver `docs/F2/GUIA_REVISION_DOCENTE_CATALOGOS.md`, ficha 4.7).
- DASP: RD 659/2023, Anexo VII (BOE, pp. 106430-106432); RD 658/2024, que actualiza la identificación del módulo; Decreto 80/2024, que incorpora al currículo autonómico los resultados de aprendizaje y criterios del Anexo VII; y corrección de errores del Decreto 80/2024 (DOCM n.º 31, 14-02-2025, p. 6099). Esta corrección afecta a una referencia de la disposición adicional segunda, no al Anexo IA-3.18 ni a las 50 horas del módulo 1665. Las horas básicas estatales y la asignación del ciclo se documentan separadamente.

## Validación

- `python3 tools/validar_curriculo.py`: validador específico del catálogo TIN2 existente. No es un validador genérico.
- `python3 tools/validar_catalogos.py`: validador estructural de los catálogos en borrador (los cinco iniciales y TIN1).
- `python3 tools/test_catalogos.py`: pruebas específicas de recuentos, estructura, jerarquía, referencias y anomalías.
- `tools/test_all.sh` ejecuta la nueva prueba junto con las pruebas ya existentes. No se elimina ni sustituye ninguna prueba anterior.

La validación estructural comprueba consistencia del JSON y sus relaciones internas; no sustituye la lectura y cotejo jurídico de las publicaciones oficiales ni la conformidad docente.

## Compatibilidad del esquema e interpretación de la validación

El patrón de identificadores consolidado es `<norma>.<materia>[.<curso>].<tipo>.<código>`. Ejemplos del catálogo TIN2 existente: `clm-d83-2022.ti`, `clm-d83-2022.ti.2`, `clm-d83-2022.ti.ce.4`, `clm-d83-2022.ti.2.cr.4.2` y `clm-d83-2022.ti.2.sb.C.03`. Los códigos curriculares pueden repetirse entre materias; la identidad técnica se obtiene del identificador completo, no del código aislado.

El catálogo TIN2 v0.2.0 mantiene como referencias de su cotejo el Decreto 83/2022 (DOCM n.º 134, 14-7-2022, pp. 25059-25067), su corrección de errores (DOCM n.º 30, 12-2-2024, p. 5141), y el Decreto 19/2024 en el alcance que consta en sus registros. El RD 243/2022 y la Orden 187/2022 se conservan como referencias de contexto/no consultadas según cada registro. No extender el alcance de esas revisiones a otras materias sin evidencia específica.

Las pruebas automáticas verifican estructura y consistencia interna, pero no demuestran por sí mismas la fidelidad literal ni la vigencia jurídica de los textos curriculares. Se requiere cotejo humano con las publicaciones oficiales. El inventario general de FP sigue siendo parcial, aunque DASP ya disponga de catálogo para el módulo y ciclo identificados en este scope.
