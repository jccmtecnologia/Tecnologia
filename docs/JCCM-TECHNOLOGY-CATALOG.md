# Matriz de materias y catálogos curriculares — Castilla-La Mancha

**Estado:** matriz de referencia cerrada para las materias y catálogos identificados en el alcance actual de EducApp.  
**Corte de revisión:** 8 de diciembre de 2026.  
**Alcance:** inventario de las materias tecnológicas y relacionadas revisadas, y estado verificable de los siete catálogos curriculares incorporados al repositorio. No constituye un inventario exhaustivo de toda la oferta educativa de Castilla-La Mancha, especialmente en Formación Profesional.

## 1. Criterios de lectura

- **Materia/módulo** identifica la unidad curricular oficial. Los códigos DESD, DSDO, DASP, PROR y TECD son códigos locales de EducApp, no identificadores oficiales.
- **Catálogo en repositorio** indica si existe un JSON curricular independiente y cuál es su estado técnico.
- **Publicado** significa que el catálogo ha alcanzado el estado técnico definido por el esquema; no equivale por sí solo a conformidad docente ni a una certificación jurídica.
- **Desplegado en PWA** se refiere exclusivamente a las materias declaradas en `src/platform.json`. La presencia de un catálogo en el repositorio no implica que esté desplegado ni que disponga de laboratorios.
- Los catálogos se mantienen independientes por materia y versión. No se fusionan materias con nombres similares ni se inventan criterios diferenciados por curso cuando la norma define un currículo de etapa.

## 2. Matriz de materias y catálogos

| Código local | Materia / módulo | Etapa, curso y naturaleza | Referencia curricular principal | Catálogo en el repositorio | Contenido registrado | Estado técnico | PWA |
|---|---|---|---|---|---:|---|---|
| DESD | Desarrollo Digital | 2.º ESO; optativa autonómica | Decreto 82/2022, anexo II; Decreto 31/2024; Orden 179/2025 | `src/curriculo/clm-d82-2022/desd.json` | 4 competencias, 12 criterios, 4 bloques, 16 saberes | `publicado` v0.2.0 | Sí (cinco laboratorios en `src/desd/` y F2: mapa curricular, calculadora, Mis evaluaciones y plantilla) |
| PROR | Proyectos de Robótica | 4.º ESO; optativa autonómica | Decreto 82/2022, anexo II; Decreto 31/2024; Orden 179/2025 | `src/curriculo/clm-d82-2022/pror.json` | 5 competencias, 12 criterios, 6 bloques, 22 saberes | `publicado` v0.2.0 | Sí (seis laboratorios en `src/pror/` y F2: mapa curricular, calculadora, Mis evaluaciones y plantilla) |
| TECD | Tecnología y Digitalización | ESO; materia de etapa ofertada en 1.º y 3.º | Decreto 82/2022, anexo II; corrección de errores; Decreto 31/2024 | `src/curriculo/clm-d82-2022/tecd.json` | 7 competencias, 16 criterios, 5 bloques, 26 saberes | `publicado` v0.2.0 | Sí (ocho laboratorios en `src/tecd/` y F2: mapa curricular, calculadora, Mis evaluaciones y plantilla) |
| DSDO | Desarrollo Digital | 1.º Bachillerato; optativa autonómica | Decreto 83/2022, anexo II; corrección de errores; Decreto 19/2024 | `src/curriculo/clm-d83-2022/dsdo.json` | 6 competencias, 15 criterios, 6 bloques, 25 saberes | `publicado` v0.2.0 | | Sí (seis laboratorios en `src/dsdo/` y F2: mapa curricular, calculadora, Mis evaluaciones y plantilla) |
| TIN1 | Tecnología e Ingeniería I | 1.º Bachillerato; materia específica de modalidad | Decreto 83/2022, anexo II; corrección de errores; Decreto 19/2024 | `src/curriculo/clm-d83-2022/ti1.json` | 6 competencias, 17 criterios, 7 bloques, 22 saberes | `publicado` v0.2.0 | Sí |
| TIN2 | Tecnología e Ingeniería II | 2.º Bachillerato; materia específica de modalidad | Decreto 83/2022, anexo II; Decreto 19/2024; marco estatal RD 243/2022 | `src/curriculo/clm-d83-2022/ti.json` | 6 competencias, 14 criterios, 7 bloques, 16 saberes | `publicado` v0.2.0 | Sí |
| DASP | Digitalización aplicada a los sectores productivos (GS), módulo 1665 | 1.º CFGS Mecatrónica Industrial; módulo profesional | RD 659/2023, anexo VII; RD 658/2024; Decreto 80/2024 y corrección | `src/curriculo/clm-rd659-2023/dasp.json` | 6 resultados de aprendizaje, 45 criterios | `publicado` v0.2.0 | Sí (seis laboratorios en `src/dasp/` y F2 con la calculadora bloqueada) |

**Lectura del estado:** los siete catálogos están en estado técnico `publicado`. Todos salvo TIN2, con conformidad docente general y sin cotejo elemento a elemento. Un catálogo no se promociona por el mero hecho de estar incorporado o de superar validaciones estructurales. La conformidad docente y el cotejo completo de fuentes deben registrarse expresamente.

## 3. Materias identificadas aún sin catálogo propio en este alcance

| Materia | Ámbito | Situación |
|---|---|---|
| Tecnología | 4.º ESO; materia de elección | Identificada en el inventario normativo, sin catálogo propio incorporado en este alcance. No confundir con Tecnología y Digitalización. |
| Digitalización | 4.º ESO; materia de elección | Identificada en el inventario normativo, sin catálogo propio incorporado en este alcance. |
| Investigación y Desarrollo Científico | 2.º Bachillerato; optativa autonómica de ámbito STEM interdisciplinar | Identificada en el Decreto 19/2024, sin catálogo propio incorporado en este alcance. No clasificarla como exclusivamente tecnológica. |

La ausencia de catálogo en esta matriz no significa que la materia carezca de currículo oficial; significa únicamente que no se ha incorporado un catálogo independiente a este conjunto de trabajo.

## 4. Particularidades normativas que deben conservarse

### ESO

- **Tecnología y Digitalización (TECD):** el catálogo representa el currículo de la materia para la etapa. Su oferta en 1.º y 3.º ESO no crea dos catálogos ni dos conjuntos de criterios.
- **Desarrollo Digital (DESD):** materia distinta de Desarrollo Digital de Bachillerato; su oferta identificada corresponde a 2.º ESO.
- **Proyectos de Robótica (PROR):** materia optativa propia de 4.º ESO, independiente de Tecnología y Digitalización y de Tecnología.
- **Tecnología** y **Digitalización** de 4.º ESO son materias diferenciadas; no se deben mezclar con TECD.

### Bachillerato

- **Tecnología e Ingeniería I (TIN1)** y **Tecnología e Ingeniería II (TIN2)** son catálogos independientes por curso y materia.
- **Desarrollo Digital (DSDO)** es una materia optativa de 1.º Bachillerato y no comparte catálogo con DESD.
- **Investigación y Desarrollo Científico** es una optativa de 2.º Bachillerato de ámbito STEM interdisciplinar; no se presupone que sea una materia exclusivamente tecnológica.
- El RD 243/2022 establece el marco estatal de enseñanzas mínimas; el Decreto 83/2022 concreta el currículo autonómico. La Orden 187/2022 regula la evaluación en Bachillerato y no debe confundirse con una fuente curricular de competencias o saberes.

### Formación Profesional — DASP

- El catálogo corresponde al módulo profesional **1665** del CFGS de Mecatrónica Industrial, no a todo el ciclo.
- El Anexo VII del RD 659/2023 recoge **30 horas** de currículo básico estatal; el Anexo IA-3.18 del Decreto 80/2024 asigna **50 horas** al módulo 1665 en Mecatrónica Industrial. Se mantienen ambos datos con su procedencia y ámbito normativo; no se infieren 20 horas de contenidos curriculares adicionales.
- La ficha informativa oficial de JCCM es una referencia administrativa de oferta/horario, no sustituye a la norma curricular.
- El inventario de FP sigue siendo parcial y debe ampliarse por familia, ciclo y módulo cuando se incorporen nuevos ámbitos.

## 5. Despliegue actual de la PWA

En el corte de esta matriz, `src/platform.json` declara `tei2`, `tei1`, `dsdo`, `dasp`, `pror`, `tecd` y `desd`. Por tanto:

- TIN1, TIN2, DSDO, DASP, PROR, TECD y DESD son las únicas materias de esta matriz declaradas en la PWA. DSDO se declara con sus laboratorios (Redes y sistemas interconectados, bloque B; Dispositivos y sistemas operativos, bloque A; Programación de dispositivos, bloque D; Seguridad digital, bloque E; Producción digital de contenidos, bloque C; y Ciudadanía digital, bloque F; ver [DSDO_LABORATORIOS.md](DSDO_LABORATORIOS.md)); su catálogo curricular sigue en `borrador` y los laboratorios no lo consumen.
- La declaración de TIN1/TIN2 no implica que ambas dispongan de las mismas funcionalidades F2: la generación de profesorado/calculadora depende de que exista el contrato de correspondencias de la materia.
- DESD lo está con cinco laboratorios (aula virtual; buscar en internet; textos y presentaciones; imagen, sonido y vídeo; programación creativa; ver [DESD_LABORATORIOS.md](DESD_LABORATORIOS.md)), catálogo `publicado` v0.2.0 y F2 desde el 25-12-2026. TECD lo está con ocho laboratorios (electricidad y electrónica básica; estructuras y mecanismos; materiales y taller; comunicación y difusión de ideas; programación y robótica; entorno digital personal; tecnología sostenible; proyecto; ver [TECD_LABORATORIOS.md](TECD_LABORATORIOS.md)), catálogo `publicado` v0.2.0 y F2 desde el 24-12-2026. DASP sí lo está, con un laboratorio por resultado de aprendizaje y sin F2. PROR lo está desde PROR-1, con laboratorios por bloque (ver [PROR_LABORATORIOS.md](PROR_LABORATORIOS.md)), catálogo `publicado` v0.2.0 y F2 desde el 24-12-2026.
- DSDO dispone de F2 desde DSDO-7 (12-12-2026): catálogo publicado (v0.2.0, con conformidad docente general y sin cotejo elemento a elemento), correspondencias de sus seis laboratorios con los 15 criterios (`src/dsdo/f2/correspondencias.json`, en borrador) y las páginas de mapa curricular, calculadora, Mis evaluaciones y plantilla; sin vista PAU. TIN1 sigue sin F2.
- Los laboratorios son unidades didácticas o de aprendizaje; no son materias ni catálogos curriculares independientes.

## 6. Fuentes, validación y límites

El registro común está en `src/curriculo/fuentes.json`; el inventario de fuentes se amplía en [Registro de fuentes curriculares](JCCM-CURRICULUM-SOURCES.md). Los estados de cotejo, situación normativa y aplicabilidad son dimensiones distintas y no deben confundirse.

Validaciones técnicas relacionadas:

- `python3 tools/validar_fuentes.py`: coherencia del registro común y equivalencia de aliases con los siete catálogos.
- `python3 tools/validar_catalogos.py`: estructura de los seis catálogos incorporados mediante el esquema de catálogos.
- `python3 tools/validar_curriculo.py`: validación específica del catálogo TIN2; no es un validador genérico.
- `python3 tools/test_catalogos.py`, `tools/test_fuentes.py` y `tools/test_fuentes_enlaces.py`: pruebas de estructura, trazabilidad y presentación de fuentes.

Estas pruebas demuestran consistencia técnica y estructural, no vigencia jurídica, aplicabilidad legal exhaustiva ni conformidad docente. El estado curricular de cada catálogo debe mantenerse explícito y no puede deducirse solo de un PASS automatizado.

## 7. Decisión de alcance

Esta matriz queda cerrada como **referencia de alcance y estado del conjunto actual de EducApp**. No declara cerrado el inventario completo de materias de Castilla-La Mancha ni el de FP. Cualquier nueva materia, módulo o versión normativa deberá incorporarse mediante una actualización trazable de esta matriz y de su catálogo independiente, con fuente oficial y validaciones proporcionadas.
