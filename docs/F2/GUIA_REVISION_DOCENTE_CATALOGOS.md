# F2.1 — Guía de revisión docente de catálogos curriculares

**Estado:** instrumento de revisión; no constituye aprobación curricular ni autoriza a cambiar estados de catálogo.  
**Base técnica actualizada:** `main` en `9c37b2f9bfe5a391b76b0794f8c58f1347cf4c5f` (2026-12-08), tras la fusión de PR #41.  
**Ámbito:** revisión docente de los siete catálogos curriculares actualmente incorporados a F2.1.

## 1. Finalidad y límites

Esta guía permite que profesorado de las materias compruebe la fidelidad, integridad, alcance y trazabilidad de cada catálogo frente a las publicaciones oficiales.

La revisión debe responder a estas preguntas:

1. ¿Están incluidos todos y únicamente los elementos que corresponden al currículo oficial aplicable?
2. ¿El texto de competencias, criterios, resultados de aprendizaje y saberes coincide con la publicación oficial, respetando su literalidad, orden y estructura?
3. ¿Cada criterio está vinculado a la competencia o resultado de aprendizaje que le corresponde en la norma?
4. ¿Los bloques y saberes conservan su denominación, orden y pertenencia?
5. ¿El alcance de materia, etapa, curso, ciclo y módulo está descrito correctamente?
6. ¿Las referencias normativas, páginas y observaciones reflejan lo que realmente dispone la norma?

**No es objeto de esta revisión** diseñar instrumentos de evaluación, ponderaciones, rúbricas, relaciones con actividades de F1, métodos docentes ni un motor C2. Esos trabajos pertenecen a fases posteriores y no deben alterar el currículo oficial.

## 2. Criterio de autoridad y método

- La fuente curricular es la normativa oficial estatal y autonómica vigente que resulte aplicable a cada materia.
- Las fichas informativas oficiales pueden ayudar a contrastar datos de oferta u horario, pero no sustituyen a la norma curricular.
- Los Excel aportados como ejemplos no son fuente curricular, plantilla, modelo de datos ni autoridad para competencias, criterios, saberes, porcentajes o relaciones. No se deben importar ni reproducir sus estructuras.
- El cotejo documental asistido y las pruebas automáticas no equivalen a conformidad docente.
- Una observación debe identificar el catálogo, el ID afectado, la norma y página oficial, el texto actual y la corrección propuesta. No se debe corregir por intuición ni normalizar silenciosamente una anomalía de la publicación.
- No se cambia el JSON durante la revisión docente. Las observaciones se registran primero y se resuelven mediante un cambio separado, trazable y revisable.

## 3. Procedimiento común de revisión

Para cada catálogo:

1. Abrir el archivo JSON indicado y la norma oficial enlazada.
2. Comparar el texto elemento por elemento, no solo los recuentos.
3. Comprobar la inclusión y exclusión de elementos, los códigos, la jerarquía, los bloques, los saberes y el orden.
4. Verificar el ámbito educativo y cualquier particularidad señalada en la ficha.
5. Registrar cada discrepancia con evidencia documental.
6. Emitir uno de estos resultados:
   - **Conforme:** revisión completa sin discrepancias pendientes.
   - **Conforme con observaciones no bloqueantes:** la fidelidad curricular está confirmada; se documentan mejoras editoriales que no alteran el contenido.
   - **No conforme:** existe una discrepancia curricular, normativa, de alcance o trazabilidad que debe resolverse.
   - **No revisado:** revisión incompleta o falta de acceso a una fuente necesaria.

No usar “conforme” si solo se han comprobado algunos elementos. Una revisión parcial debe identificarse como parcial y enumerar los elementos no revisados.

## 4. Fichas por catálogo

### 4.1 DESD — Desarrollo Digital, 2.º ESO

- **Archivo:** `src/curriculo/clm-d82-2022/desd.json`
- **Versión/estado en main:** `0.1.0` / `borrador`.
- **Contenido registrado:** 4 competencias, 12 criterios, 4 bloques y 16 saberes.
- **Localizador curricular principal:** Decreto 82/2022, DOCM, Anexo II, pp. 24522–24525.
- **Normas asociadas:** Decreto 82/2022; corrección de errores; Decreto 31/2024.
- **Referencias:** [Decreto 82/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2082-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Educaci%C3%B3n%20Secundaria%20Obligatoria.pdf), [corrección de errores](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decreto%2082-2022.pdf), [Decreto 31/2024](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2031-2024%20modifica%20DECRETO%2082-20224.pdf).

**Punto específico de revisión:** el DOCM imprime literalmente el código «1.1» bajo la Competencia específica 2. El catálogo conserva ese código normativo y usa el ID técnico `clm-d82-2022.desd.2.cr.ce2.01` para evitar colisión con el criterio 1.1 de la Competencia específica 1. Comprobar que la transcripción respeta la fuente; no cambiar el código a «2.1» por deducción.

**Situación normativa:** el impacto de las correcciones de errores del Decreto 82/2022 y del Decreto 83/2022 quedó revisado y documentado en PR #19, fusionada en `main` mediante el commit `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. La revisión no modifica el contenido curricular ni sustituye la conformidad docente.

### 4.2 DSDO — Desarrollo Digital, 1.º Bachillerato

- **Archivo:** `src/curriculo/clm-d83-2022/dsdo.json`
- **Versión/estado en main:** `0.1.0` / `borrador`.
- **Contenido registrado:** 6 competencias, 15 criterios, 6 bloques y 25 saberes.
- **Localizador curricular principal:** Decreto 83/2022, DOCM, Anexo II, pp. 24810–24815.
- **Normas asociadas:** Decreto 83/2022; corrección de errores; Decreto 19/2024.
- **Referencias:** [Decreto 83/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf), [corrección de errores](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decret%2083-2022.pdf), [Decreto 19/2024](https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F04%2F16%2Fhtml%2F2024_2817.html&tipo=rutaDocm).

**Punto específico de revisión:** confirmar el alcance de la materia optativa en 1.º de Bachillerato y que la incorporación de los elementos curriculares se limita al texto normativo correspondiente. El Decreto 19/2024 debe interpretarse en su ámbito de ordenación de materias; no atribuirle modificaciones de competencias, criterios o saberes si no aparecen en la norma.

**Situación normativa:** el impacto de las correcciones de errores del Decreto 82/2022 y del Decreto 83/2022 quedó revisado y documentado en PR #19, fusionada en `main` mediante el commit `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. La revisión no modifica el contenido curricular ni sustituye la conformidad docente.

### 4.3 PROR — Proyectos de Robótica, 4.º ESO

- **Archivo:** `src/curriculo/clm-d82-2022/pror.json`
- **Versión/estado en main:** `0.1.0` / `borrador`.
- **Contenido registrado:** 5 competencias, 12 criterios, 6 bloques y 22 saberes.
- **Localizador curricular principal:** Decreto 82/2022, DOCM, Anexo II, pp. 24670–24674.
- **Normas asociadas:** Decreto 82/2022; corrección de errores; Decreto 31/2024.
- **Referencias:** [Decreto 82/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2082-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Educaci%C3%B3n%20Secundaria%20Obligatoria.pdf), [corrección de errores](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decreto%2082-2022.pdf), [Decreto 31/2024](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2031-2024%20modifica%20DECRETO%2082-20224.pdf).

**Punto específico de revisión:** confirmar que el catálogo corresponde a Proyectos de Robótica como materia optativa de 4.º ESO y que no se han mezclado elementos de Tecnología y Digitalización ni de Tecnología. Revisar la integridad de sus cinco competencias y la jerarquía de sus doce criterios.

**Situación normativa:** el impacto de las correcciones de errores del Decreto 82/2022 quedó revisado y documentado en PR #19, fusionada en `main` mediante el commit `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. La revisión no modifica el contenido curricular ni sustituye la conformidad docente.

### 4.4 TECD — Tecnología y Digitalización

- **Archivo:** `src/curriculo/clm-d82-2022/tecd.json`
- **Versión/estado en main:** `0.1.0` / `borrador`.
- **Contenido registrado:** 7 competencias, 16 criterios, 5 bloques y 26 saberes.
- **Localizador curricular principal:** Decreto 82/2022, DOCM, Anexo II, pp. 24701–24707.
- **Normas asociadas:** Decreto 82/2022; corrección de errores; Decreto 31/2024.
- **Referencias:** [Decreto 82/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2082-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Educaci%C3%B3n%20Secundaria%20Obligatoria.pdf), [corrección de errores](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decreto%2082-2022.pdf), [Decreto 31/2024](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2031-2024%20modifica%20DECRETO%2082-20224.pdf).

**Punto específico de revisión:** el catálogo es el currículo de la materia para la etapa, no un currículo independiente inventado para 1.º ESO. La oferta indicada por la normativa corresponde a 1.º y 3.º ESO; no se deben crear dos catálogos ni separar criterios por curso si la norma no lo hace.

**Situación normativa:** el impacto de las correcciones de errores del Decreto 82/2022 quedó revisado y documentado en PR #19, fusionada en `main` mediante el commit `600ad161473aea2bfdbe7e2a0bd6b6694122d195`. La revisión no modifica el contenido curricular ni sustituye la conformidad docente.

### 4.5 DASP — Digitalización aplicada a los sectores productivos (GS)

- **Archivo:** `src/curriculo/clm-rd659-2023/dasp.json`
- **Versión/estado en main:** `0.1.0` / `borrador`.
- **Ámbito:** módulo 1665, 1.º CFGS de Técnico Superior en Mecatrónica Industrial, familia Instalación y Mantenimiento.
- **Contenido registrado:** 6 resultados de aprendizaje y 45 criterios de evaluación. No se crean bloques de saberes que no figuran en el anexo.
- **Localizador curricular estatal:** Real Decreto 659/2023, Anexo VII, BOE, pp. 106430–106432.
- **Normativa autonómica:** Decreto 80/2024, Anexo IA-3.18, DOCM n.º 218, 11-11-2024, p. 38074.
- **Otras referencias:** RD 658/2024, art. 2.28; corrección de errores del Decreto 80/2024.
- **Referencias:** [RD 659/2023](https://www.boe.es/boe/dias/2023/07/22/pdfs/BOE-A-2023-16889.pdf), [RD 658/2024](https://www.boe.es/eli/es/rd/2024/07/09/658), [Decreto 80/2024](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2080-2024%20modificaci%C3%B3n%20determinados%20curr%C3%ADculos%20CFGS.pdf#page=57), [corrección de errores del Decreto 80/2024](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correccion%20de%20errores%20DECRETO%2080-2024.pdf), [ficha oficial JCCM del ciclo](https://educacion.castillalamancha.es/fp/que-estudiar/tecnico-superior-en-mecatronica-industrial).

**Puntos específicos de revisión:**

- Verificar los seis resultados de aprendizaje y sus 45 criterios contra el Anexo VII del RD 659/2023 y la incorporación autonómica.
- Diferenciar las 30 horas del currículo básico estatal (Anexo VII del RD 659/2023) de las 50 horas asignadas al módulo 1665 en Mecatrónica Industrial por el Anexo IA-3.18 del Decreto 80/2024. Son ámbitos normativos distintos. No inferir que las 20 horas restantes constituyen resultados, criterios o contenidos adicionales.
- La ficha informativa JCCM del ciclo es una referencia horaria/oferta, no fuente curricular.
- La corrección de errores del Decreto 80/2024 rectifica una referencia de la disposición adicional segunda; el registro indica que no afecta al Anexo IA-3.18 ni a las 50 horas.

### 4.6 TIN2 — Tecnología e Ingeniería II, 2.º Bachillerato

- **Archivo:** `src/curriculo/clm-d83-2022/ti.json`
- **Versión/estado en main:** `0.2.0` / `publicado`.
- **Contenido registrado:** 6 competencias, 14 criterios, 7 bloques y 16 saberes.
- **Localizadores curriculares principales:** Decreto 83/2022, DOCM, Anexo II, competencias pp. 25061–25063; criterios pp. 25065–25066; saberes pp. 25066–25067.
- **Normas y referencias:** Decreto 83/2022; Decreto 19/2024; RD 243/2022 (registrado como no consultado); Orden 187/2022 (registrada como contexto); corrección de errores del Decreto 83/2022 (revisada-no-afecta-a-TEI).
- **Referencias:** [Decreto 83/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf), [Decreto 19/2024](https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F04%2F16%2Fhtml%2F2024_2817.html&tipo=rutaDocm), [RD 243/2022](https://www.boe.es/eli/es/rd/2022/04/05/243).

**Puntos específicos de revisión:**

- Confirmar la fidelidad de los elementos y el alcance de las referencias normativas tal como están registrados. El RD 243/2022 figura como no consultado; no debe afirmarse que se ha cotejado.
- El criterio `clm-d83-2022.ti.2.cr.3.1` sí está presente en el catálogo. La anotación de que no hay actividades identificadas que justifiquen una correspondencia se refiere al mapa de actividades, no a una ausencia del criterio curricular.
- El estado `publicado` no sustituye la conformidad docente. El cotejo documental asistido debe ser revisado por profesorado.

### 4.7 TIN1 — Tecnología e Ingeniería I, 1.º Bachillerato

- **Archivo:** `src/curriculo/clm-d83-2022/ti1.json` (catálogo propio `clm-d83-2022.ti1`, independiente del de TI II).
- **Versión/estado observados en main:** `0.2.0` / `publicado`. El estado técnico no equivale por sí mismo a conformidad docente.
- **Contenido registrado:** 6 competencias, 17 criterios (1.1–1.5, 2.1–2.3, 3.1–3.2, 4.1–4.2, 5.1–5.3, 6.1–6.2), 7 bloques (A–G) y 22 saberes.
- **Localizador curricular principal:** Decreto 83/2022, DOCM n.º 134, Anexo II, pp. 25059–25065 (competencias, pp. 25061–25063; criterios de TI I, pp. 25063–25064; saberes de TI I, pp. 25064–25065).
- **Normas asociadas:** Decreto 83/2022; corrección de errores (DOCM n.º 30, 12-2-2024, p. 5141); Decreto 19/2024.
- **Referencias:** [Decreto 83/2022](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf), [corrección de errores](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decret%2083-2022.pdf), [Decreto 19/2024](https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F04%2F16%2Fhtml%2F2024_2817.html&tipo=rutaDocm).

**Conformidad docente.** El 9-12-2026 se registra la decisión expresa: CE1 Conforme; CE2 Conforme; CE3 Conforme; CE4 Conforme con observación; CE5 Conforme; CE6 Conforme. La observación de CE4 solicita eliminar la coma de «para calcular, y resolver». La decisión comprende las seis competencias, no reabre ni amplía la conformidad ya registrada para los 17 criterios y 22 saberes.

**Alcance curricular confirmado.** Las competencias específicas son compartidas por TI I y TI II; los criterios de evaluación y saberes básicos son propios de cada curso. Los catálogos mantienen identidad, versión y contenido independiente. Compartir competencias no implica compartir criterios, saberes, ponderaciones o evaluaciones, ni exige una fuente técnica común.

**Discrepancia literal de CE4 pendiente de resolución.** El texto del DOCM n.º 134, p. 25062, dice «...para calcular, y resolver problemas o dar respuesta a necesidades de los distintos ámbitos de ingeniería» (sin artículo «la»). La decisión docente confirmada solicita retirar la coma y conservar «de los distintos ámbitos de la ingeniería». La retirada de la coma está aprobada; la diferencia del artículo debe resolverse antes de modificar el JSON o afirmar literalidad normativa. La página curricular del Ministerio presenta una variante con artículo, pero no sustituye al texto autonómico del DOCM. [PDF oficial del Decreto 83/2022, página DOCM 25062](https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf#page=332).

**Normas asociadas, revisión asistida.** La corrección de errores solo afecta a las páginas 24785–24920 (códigos de descriptores y mayúsculas), fuera de la sección de Tecnología e Ingeniería. El Decreto 19/2024 sustituye el anexo IV (horario), donde figura TI I, y no cambia su texto curricular del anexo II. Ambas quedan registradas como revisadas en su ámbito, sin atribuirles modificaciones del currículo de TI I.

**Puntos específicos de cierre:**

1. Resolver la diferencia de CE4 respecto al artículo «la», sin alterar el texto oficial por equivalencia editorial.
2. Actualizar el JSON y la trazabilidad de las seis competencias una vez resuelta la discrepancia.
3. Revisar la nota `pendientesDocentes` y retirar únicamente las afirmaciones que hayan quedado superadas por decisiones expresas, manteniendo cualquier otro pendiente real.
4. Revisar la coherencia entre `estado: publicado` y los pendientes documentales. No cambiar el estado técnico por inferencia.
5. Conservar TI I y TI II como catálogos independientes; no aplicar cambios al archivo de TI II.


### 4.8 Normalización editorial de expresiones equivalentes

EducApp considera semánticamente equivalentes las expresiones «ámbitos de la ingeniería» y «ámbitos de ingeniería». La diferencia gramatical no representa una diferencia curricular ni competencial.

- **Redacción canónica visible en la APP:** «ámbitos de la ingeniería».
- **Trazabilidad:** los campos `texto` de los catálogos JSON conservan la transcripción literal de la fuente normativa. La normalización se aplica únicamente a la presentación y a las exportaciones generadas desde la interfaz; no reescribe el dato original.
- **Aclaración contextual:** cuando aparece la expresión en la interfaz F2.3, se ofrece una nota accesible mediante hover y foco (teclado y dispositivos táctiles) que explica la equivalencia.
- **Alcance actual:** la vista curricular F2.3 de TIN2 aplica esta regla. TIN1 todavía no genera una página F2.3 propia.

Esta decisión editorial no sustituye el cotejo de la fuente ni autoriza a alterar su literal en el registro curricular.

## 5. Hoja de resultado docente

Cumplimentar una hoja por catálogo. Si participan varios docentes, conservar cada revisión y consolidar las discrepancias sin borrar el historial.

| Campo | Registro |
|---|---|
| Catálogo / materia | |
| Archivo y versión revisada | |
| Docente revisor/a | |
| Fecha | |
| Norma y páginas contrastadas | |
| Elementos revisados | Todos / Parcial (detallar) |
| Resultado | Conforme / Conforme con observaciones no bloqueantes / No conforme / No revisado |
| IDs afectados | |
| Evidencia oficial (norma, página y texto) | |
| Corrección propuesta, si procede | |
| Observaciones adicionales | |

### Lista de comprobación

- [ ] Alcance de materia, etapa, curso, ciclo y módulo correcto.
- [ ] Competencias o resultados de aprendizaje completos y literales.
- [ ] Criterios completos, literales y vinculados al elemento padre correcto.
- [ ] Bloques y saberes completos, literales y en el orden oficial (cuando proceda).
- [ ] Códigos e identificadores coherentes; anomalías de la fuente tratadas explícitamente.
- [ ] Normas modificativas y correcciones de errores revisadas en su ámbito real.
- [ ] Páginas y referencias permiten localizar cada elemento en la fuente.
- [ ] No se han importado datos, porcentajes, descriptores o relaciones de Excel de ejemplo.
- [ ] Las observaciones identifican evidencia oficial suficiente.
- [ ] Se han indicado expresamente las partes no revisadas.

## 6. Tratamiento de las observaciones

Cada observación debe registrarse con:

- Materia y archivo.
- ID curricular afectado.
- Tipo de problema: omisión, transcripción, código, jerarquía, localizador, alcance o referencia normativa.
- Texto actual del catálogo.
- Texto exacto de la publicación oficial.
- Norma, anexo y página.
- Propuesta de resolución y justificación.

No modificar el catálogo durante la revisión ni cambiar un elemento a `cotejado` únicamente porque haya pasado una prueba automática. Las correcciones deben tramitarse en una rama y PR separadas, con diff y validación proporcional.

## 7. Condiciones para cerrar la revisión

Un catálogo solo puede considerarse docente-conforme cuando:

1. Se ha revisado todo su contenido curricular y su alcance.
2. Todas las discrepancias bloqueantes están resueltas y verificadas contra la fuente.
3. Las observaciones no bloqueantes quedan documentadas.
4. Consta quién revisó, cuándo y qué fuentes utilizó.
5. El estado técnico del catálogo se actualiza mediante un cambio trazable, sin alterar retroactivamente versiones publicadas.

La aprobación docente de un catálogo no valida automáticamente correspondencias con actividades F1, instrumentos, ponderaciones ni métodos C2. Esas decisiones requieren validación propia.

## 8. Estado técnico al preparar esta guía

- Los seis catálogos DESD, DSDO, PROR, TECD, DASP y TIN1 permanecen en `borrador`, con conformidad docente pendiente. TIN2 conserva su estado técnico `publicado`; esto no sustituye la conformidad docente. El impacto de las correcciones de errores quedó cerrado documentalmente mediante PR #19, fusionada en `main` (`600ad161473aea2bfdbe7e2a0bd6b6694122d195`).
- TIN2 permanece en `publicado`; la revisión docente debe registrarse separadamente. El criterio sin actividad asociada no debe confundirse con un criterio curricular ausente.
- PR #19 (`F2.1: cerrar revisión de impacto de correcciones curriculares`) está fusionada en `main`. Su integración no equivale a conformidad docente de los catálogos.
- Esta guía no modifica catálogos, no crea relaciones F1, no define el método C2 y no autoriza publicación.

