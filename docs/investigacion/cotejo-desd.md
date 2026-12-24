# Cotejo literal del catálogo DESD — Decreto 82/2022

**Estado:** listo para revisión.  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/cotejo-desd`  
**Base:** `main` en `5290b1c95c102ab9ba58d22298d30f121888d5fa` (13-12-2026).  
**Alcance:** catálogo de Desarrollo Digital, 2.º ESO. Comparación de competencias, criterios, bloques, saberes, numeración, curso y páginas DOCM.  
**Límite:** cotejo documental asistido; no constituye conformidad docente ni dictamen jurídico.

## Fuentes consultadas

| Norma | Boletín | Fecha de publicación | Páginas | URL oficial | Fecha de consulta |
|---|---|---:|---:|---|---:|
| Decreto 82/2022, de 12 de julio, anexo II y anexo IV | DOCM n.º 134 | 14-07-2022 | DESD, 24521–24525; horario, 24710–24712 | https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2082-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Educaci%C3%B3n%20Secundaria%20Obligatoria.pdf | 13-12-2026 |
| Corrección de errores del Decreto 82/2022 | DOCM n.º 31 | 13-02-2024 | 5381–5382 | https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decreto%2082-2022.pdf | 13-12-2026 |
| Decreto 31/2024, de 25 de junio, modificación del Decreto 82/2022 | DOCM n.º 126 | 02-07-2024 | 20763–20769; modificaciones DESD, 20768–20769 | https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2031-2024%20modifica%20DECRETO%2082-20224.pdf | 13-12-2026 |

## Resultado

### Encuadre, curso y estructura

- El anexo II del Decreto 82/2022 contiene la materia Desarrollo Digital y su currículo.
- El anexo IV sitúa Desarrollo Digital en 2.º ESO (p. DOCM 24710). Se confirma el curso registrado en el catálogo.
- La materia presenta cuatro competencias específicas, doce criterios de evaluación y cuatro bloques de saberes básicos, con dieciséis saberes en total. La estructura del JSON coincide con el anexo II (pp. 24522–24525).
- La corrección de errores de 13-02-2024 fue consultada como norma rectificadora. No se ha localizado en ella rectificación de los elementos DESD del anexo II.
- El Decreto 31/2024 modifica los párrafos explicativos de las competencias específicas 3 y 4 de Desarrollo Digital (DOCM pp. 20768–20769). No modifica los enunciados numerados de esas dos competencias, los doce criterios ni los saberes. El catálogo JSON solo almacena el enunciado numerado de cada competencia, no esos párrafos explicativos; por ello no se añade contenido que no forma parte de su estructura actual.

### Competencias específicas

| Identificador | Curso | Página DOCM | Resultado |
|---|---|---:|---|
| `clm-d82-2022.desd.ce.1` | 2.º ESO | 24522 | Coincide literalmente. |
| `clm-d82-2022.desd.ce.2` | 2.º ESO | 24522 | Coincide literalmente. Se corrige el localizador, que antes incluía indebidamente 24523. |
| `clm-d82-2022.desd.ce.3` | 2.º ESO | 24523 | Coincide literalmente. El párrafo explicativo fue actualizado por el Decreto 31/2024, pero no está almacenado en el campo `texto`. |
| `clm-d82-2022.desd.ce.4` | 2.º ESO | 24523 | Coincide literalmente. Se corrige el localizador, que antes incluía indebidamente 24524. El párrafo explicativo fue actualizado por el Decreto 31/2024, pero no está almacenado en el campo `texto`. |

### Criterios de evaluación

Todos los criterios se cotejan con el texto del anexo II, p. DOCM 24524. Curso: 2.º ESO.

| Identificador | Código oficial | Resultado |
|---|---:|---|
| `clm-d82-2022.desd.2.cr.1.1` | 1.1 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.1.2` | 1.2 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.1.3` | 1.3 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.2.1` | 2.1 | El texto coincide. **Código corregido el 24-12-2026:** el catálogo decía «1.1» (ver «Revisión del 24-12-2026»). |
| `clm-d82-2022.desd.2.cr.2.2` | 2.2 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.2.3` | 2.3 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.3.1` | 3.1 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.3.2` | 3.2 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.3.3` | 3.3 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.4.1` | 4.1 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.4.2` | 4.2 | Coincide literalmente. |
| `clm-d82-2022.desd.2.cr.4.3` | 4.3 | Coincide literalmente. |

### Bloques de saberes básicos

Los cuatro encabezados están en la p. DOCM 24525. Curso: 2.º ESO.

| Identificador | Encabezado oficial | Resultado |
|---|---|---|
| `clm-d82-2022.desd.2.sb.A` | A. Uso de entornos virtuales en el aula. | Coincide. |
| `clm-d82-2022.desd.2.sb.B` | B. Búsquedas en Internet. | Coincide. |
| `clm-d82-2022.desd.2.sb.C` | C. Diseño y producción digital | Se elimina el punto final añadido en el JSON: no aparece en el encabezado oficial. |
| `clm-d82-2022.desd.2.sb.D` | D. Programación creativa. | Coincide. |

### Saberes básicos

Los dieciséis saberes siguientes se cotejan literalmente con el anexo II, p. DOCM 24525. Curso: 2.º ESO.

| Identificador | Resultado |
|---|---|
| `clm-d82-2022.desd.2.sb.A.01` | Coincide: «Presentación del entorno. Seguridad de las contraseñas.» |
| `clm-d82-2022.desd.2.sb.A.02` | Coincide: «Acceso a los contenidos de las aulas virtuales.» |
| `clm-d82-2022.desd.2.sb.A.03` | Coincide: «Actividades, tareas y otros recursos.» |
| `clm-d82-2022.desd.2.sb.A.04` | Coincide: «Comunicaciones y mensajería.» |
| `clm-d82-2022.desd.2.sb.B.01` | Coincide: «Motores de búsqueda.» |
| `clm-d82-2022.desd.2.sb.B.02` | Coincide: «Configuraciones avanzadas.» |
| `clm-d82-2022.desd.2.sb.B.03` | Coincide: «Credibilidad y contraste de la información.» |
| `clm-d82-2022.desd.2.sb.B.04` | Coincide: «Propiedad intelectual en el ámbito digital.» |
| `clm-d82-2022.desd.2.sb.C.01` | Coincide: «Procesadores de textos.» |
| `clm-d82-2022.desd.2.sb.C.02` | Coincide: «Elaboración de presentaciones.» |
| `clm-d82-2022.desd.2.sb.C.03` | Coincide: «Programas de edición de imagen, sonido y vídeo.» |
| `clm-d82-2022.desd.2.sb.D.01` | Coincide: «Introducción a la programación. Entornos y herramientas de programación.» |
| `clm-d82-2022.desd.2.sb.D.02` | Coincide: «Tipos de instrucciones en un programa. Secuencia de ejecución.» |
| `clm-d82-2022.desd.2.sb.D.03` | Coincide: «Cambio en la ejecución de un programa: sentencias condicionales y repetitivas.» |
| `clm-d82-2022.desd.2.sb.D.04` | Coincide: «Sentencias para el manejo de imágenes, sonidos y animación de objetos.» |
| `clm-d82-2022.desd.2.sb.D.05` | Coincide: «Colaboración en el desarrollo de proyectos de programación.» |

## Cambios aplicados en la PR

- `src/curriculo/clm-d82-2022/desd.json`:
  - Corrección de la página de referencia de `ce.2`: 24522.
  - Corrección de la página de referencia de `ce.4`: 24523.
  - Corrección del encabezado del bloque C, retirando el punto final no presente en el DOCM.
  - Corrección de las referencias de página de los cuatro bloques y los dieciséis saberes: 24525.
  - Sin cambios en los identificadores, códigos curriculares, textos de competencias o criterios, estructura, `estado` ni `version`.
  - Se actualiza la fecha de verificación documental a 2026-12-13 en los 22 elementos afectados.
- `src/curriculo/clm-d82-2022/desd.json`: rango de la fuente D82 acotado a pp. 24521–24525.
- `src/curriculo/fuentes.json`: alias `clm-d82-2022.desd` sincronizado con pp. 24521–24525.
- `docs/investigacion/cotejo-desd.md`: este informe.

## Cambios propuestos sin aplicar

- Ninguno en los archivos curriculares permitidos.
- Los párrafos explicativos actualizados por el Decreto 31/2024 no se incorporan al JSON porque el catálogo no almacena esos párrafos y la tarea no autoriza ampliar su estructura.

## Dudas para el profesor

1. Resuelta el 24-12-2026: el código es «2.1», no un «1.1» repetido (ver la revisión siguiente).

2. El Decreto 31/2024 actualiza los párrafos explicativos de las competencias 3 y 4, que no forman parte del campo `texto` del catálogo. ¿Conforme con mantener el JSON limitado a los enunciados numerados?
   - A. Sí, mantener el alcance actual.
   - B. Solicitar en otra tarea una ampliación documental del esquema para recoger las explicaciones normativas.

## Revisión del 24-12-2026 (Claude, con autorización del profesor)

- **Código 2.1.** La primera versión de este informe afirmaba que el DOCM repite «1.1» bajo la competencia específica 2. Es un error: tres lecturas del texto del PDF oficial dan «2.1» en la p. 24524, y un solo «1.1» en la materia. La corrección de errores de 2024 no menciona Desarrollo Digital.
- **Cambio:** `codigo` pasa a «2.1» y el identificador `cr.ce2.01` a `cr.2.1`, según el patrón del catálogo. Ninguna correspondencia usaba el anterior. Se retiran la nota y la observación normativa.
- **Páginas y bloque C:** la misma lectura confirma las pp. 24521–24525, el reparto por páginas de este informe y el encabezado del bloque C sin punto final.
- **Límite:** lectura del texto extraído del PDF con una herramienta asistida. No se ha visto la página impresa, no se ha repetido el cotejo de todos los textos ni se ha revisado de nuevo el anexo IV.
- **Párrafos explicativos del Decreto 31/2024 (duda 2):** se mantiene el JSON limitado a los enunciados numerados.

## Validación

La tabla recoge el estado del 13-12-2026. La validación posterior consta en la PR #96.

Las comprobaciones siguientes no se han ejecutado en un checkout local: el entorno disponible permite consultar y editar archivos mediante la conexión GitHub, pero no dispone de un árbol de trabajo local del repositorio ni de ejecución de sus scripts.

| Comprobación | Estado | Motivo |
|---|---|---|
| `python3 build.py` | OMITIDA | Sin checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/validar_catalogos.py` | OMITIDA | Sin checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/validar_fuentes.py` | OMITIDA | Sin checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/test_catalogos.py` | OMITIDA | Sin checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/test_fuentes.py` | OMITIDA | Sin checkout local ni entorno de ejecución del proyecto. |

- Comprobación adicional de sintaxis JSON tras la edición: correcta mediante análisis JSON en la operación de actualización; no sustituye a los validadores del repositorio.
- Validación CI: pendiente de la PR.
- Duración de validación local: 0 s de ejecución de pruebas (no ejecutadas).
- Regresión funcional: no evaluada localmente; el cambio se limita al catálogo JSON y al informe documental.
