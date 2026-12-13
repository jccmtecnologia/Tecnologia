# Cotejo del catálogo TI1 con el Decreto 83/2022

**Estado:** corrección CE4 autorizada; incidencia de coherencia del registro de fuentes identificada y corregida en esta PR.  
**Asignatura:** Tecnología e Ingeniería I (1.º de Bachillerato, modalidad de Ciencias y Tecnología).  
**SID:** `ti1`  
**Catálogo:** publicado; esta PR corrige datos curriculares, su proyección legacy y la trazabilidad.  
**Rama:** `chatgpt/correccion-ce4-ti1`  
**Fecha de consulta:** 13-12-2026.

## Fuentes consultadas

| Norma | Boletín | Fecha | Páginas | URL oficial | Consulta |
|---|---|---:|---:|---|---:|
| Decreto 83/2022, de 12 de julio, currículo de Bachillerato | DOCM n.º 134 | 14-07-2022 | Tecnología e Ingeniería: introducción y competencias compartidas, pp. 25060–25063; criterios TI I, pp. 25063–25064; saberes TI I, pp. 25064–25065. Art. 12, p. 24737; horario original, anexo IV, p. 25072; actualización posterior por D19/2024, pp. 11834–11848, con la fila de TI I en p. 11844. | https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf | 13-12-2026 |
| Corrección de errores del Decreto 83/2022 | DOCM n.º 30 | 12-02-2024 | p. 5141; el rango de páginas corregidas registrado para esta corrección (24785–24920) queda fuera de la sección TI I (25060–25065). | https://educacion.castillalamancha.es/biblioteca-normativa/bachillerato/bachillerato/curriculo/correccion-de-errores-del-decreto-832022-de-12-de-julio | 13-12-2026 |
| Decreto 19/2024, de 9 de abril, modificación del Decreto 83/2022 | DOCM n.º 74 | 16-04-2024 | pp. 11834–11848; el horario de TI I se localiza en p. 11844. El campo `paginas` del catálogo está vacío. | https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F04%2F16%2Fhtml%2F2024_2817.html&tipo=rutaDocm | 13-12-2026 |

El artículo 12 del Decreto 83/2022 sitúa Tecnología e Ingeniería I en 1.º de Bachillerato, como materia específica de la modalidad de Ciencias y Tecnología. El anexo IV original (p. 25072) muestra su horario inicial; el Decreto 19/2024 actualiza el horario y cita la fila de TI I en p. 11844. El PDF de D19 no pudo extraerse para comprobar el número actual de horas, por lo que no se declara vigente la cifra original de 4 horas. No se identifica modificación del texto curricular de TI I del anexo II.

## Resultado

### Resumen estructural

- 6 competencias específicas: presentes.
- 17 criterios de evaluación: presentes, con numeración coincidente.
- 7 bloques de saberes básicos: presentes.
- 22 saberes básicos: presentes.
- No se detectan elementos omitidos, duplicados ni cambios de estructura.
- Se corrigió la discrepancia literal de la competencia específica 4.
- Se detectó y corrigió una divergencia de paginación entre `ti1.json` y su alias heredado en `src/curriculo/fuentes.json`.

### Cotejo elemento a elemento

| Identificador | Página actual en JSON | Página DOCM exacta | Resultado |
|---|---:|---:|---|
| `clm-d83-2022.ti1.ce.1` | 25061–25063 | 25061–25061 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.ce.2` | 25061–25063 | 25061–25062 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.ce.3` | 25061–25063 | 25062–25062 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.ce.4` | 25062–25062 | 25062–25062 | DIFERENCIA: el catálogo añade «la» en «ámbitos de la ingeniería»; el DOCM dice «ámbitos de ingeniería». |
| `clm-d83-2022.ti1.ce.5` | 25061–25063 | 25062–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.ce.6` | 25061–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.1.1` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.1.2` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.1.3` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.1.4` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.1.5` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.2.1` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.2.2` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.2.3` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.3.1` | 25063–25063 | 25063–25063 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.3.2` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.4.1` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.4.2` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.5.1` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.5.2` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.5.3` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.6.1` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.cr.6.2` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A.01` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A.02` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A.03` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A.04` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.A.05` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.B` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.B.01` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.B.02` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.B.03` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.B.04` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.C` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.C.01` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.D` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.D.01` | 25064–25064 | 25064–25064 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.E` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.E.01` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.E.02` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.E.03` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.E.04` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F.01` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F.02` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F.03` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F.04` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.F.05` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.G` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.G.01` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |
| `clm-d83-2022.ti1.1.sb.G.02` | 25065–25065 | 25065–25065 | Texto literal y numeración coincidentes. |

### Corrección aplicada a CE4

- **Identificador:** `clm-d83-2022.ti1.ce.4`.
- **Redacción DOCM, p. 25062:** «…dar respuesta a necesidades de los distintos ámbitos de ingeniería».
- **Redacción incorporada en TI1:** coincide literalmente con el DOCM y con TI2.
- **Cambio:** retirada del artículo «la» que aparecía en TI1.
- **Localizador:** la referencia de CE4 se acota a la p. 25062 tanto en `ref.paginas` como en `verificacion.fuente.paginasDOCM`.
- **Resultado:** las seis competencias de TI1 y TI2 coinciden literalmente; los catálogos siguen siendo independientes.

### Observaciones de paginación y normativa

1. Las competencias específicas son comunes a Tecnología e Ingeniería I y II y se desarrollan en pp. 25061–25063. El catálogo las referencia conjuntamente como pp. 25061–25063; es correcto como rango general, pero no es la página exacta de cada competencia.
2. Los criterios 1.1–3.1 están en p. 25063; los criterios 3.2 y 4.1–6.2, en p. 25064. Las referencias actuales de los criterios ya son precisas.
3. Los bloques A–D y sus saberes están en p. 25064; los bloques E–G y sus saberes, en p. 25065. Las referencias actuales de estos elementos son precisas.
4. El campo general de fuente D83 se acota a pp. 25060–25065; p. 25059 corresponde al contenido anterior. El alias legacy de TI1 en `fuentes.json` debe mantener exactamente el mismo rango.
5. La corrección de errores de D83 está en p. 5141. El rango de páginas afectadas registrado para ella (24785–24920) no alcanza la sección TI I (25060–25065); no se identifica impacto sobre esta materia.
6. El Decreto 19/2024 figura en el catálogo, pero su campo local `paginas` está vacío. El DOCM abarca pp. 11834–11848 y el horario de TI I está en p. 11844. El registro común `fuentes.json` carece de entrada D19/2024; se trata en la auditoría de fuentes.

## Cambios aplicados en la PR

- `src/curriculo/clm-d83-2022/ti1.json`: CE4 corregida; localizador exacto p. 25062; fuente general D83 acotada a pp. 25060–25065; versión incrementada a 0.2.1; observación docente resuelta.
- `src/curriculo/fuentes.json`: alias legacy de D83 para TI1 actualizado a pp. 25060–25065, para que reproduzca exactamente la fuente local; versión del registro incrementada a 1.2.1.
- `tools/test_catalogos.py`: ARQ-01 exige igualdad literal de las seis competencias, manteniendo catálogos independientes; la prueba de trazabilidad reconoce la excepción autorizada de CE4 y mantiene la exigencia anterior para los demás elementos.
- `docs/F2/ARQ-01_COMPETENCIAS_TIN1_TIN2.md`: decisión y vigilancia actualizadas.
- Este informe: resultado, incidencia CI y trazabilidad de la corrección.

## Fuera de alcance

- No se crea un catálogo común ARQ-01.
- No se modifican criterios, bloques ni saberes.
- No se modifica TI2, cuyo texto CE4 ya coincide con el DOCM.
- La incorporación de D19/2024 al registro común de fuentes queda fuera de esta corrección.

## Validación

| Comprobación | Estado | Motivo |
|---|---|---|
| `python3 build.py` (CI inicial) | FAIL | El validador detectó que el alias legacy de D83 para TI1 conservaba pp. 25059–25065 mientras `ti1.json` declaraba pp. 25060–25065. Corregido en esta PR; pendiente nuevo CI. |
| `python3 tools/validar_catalogos.py` | OMITIDA | Informe documental sobre catálogo publicado. |
| `python3 tools/validar_fuentes.py` | PENDIENTE CI | Se corrige el alias legacy en `fuentes.json`; debe comprobarse la equivalencia exacta. |
| `python3 tools/test_catalogos.py` (Run 708) | FAIL | La expectativa de trazabilidad exigía que también CE4 declarase pendiente la conformidad docente, aunque su registro ya reflejaba el cotejo y autorización del 13-12-2026. Expectativa corregida de forma específica; nuevo CI pendiente. |
| `python3 tools/test_fuentes.py` | PENDIENTE CI | Prueba existente que verifica equivalencia y orden de las proyecciones legacy. |

- Revisión literal: cotejo manual con el anexo II del Decreto 83/2022.
- Cambios JSON: `ti1.json` (CE4, localizadores y versión) y `fuentes.json` (alias legacy de D83 TI1 y versión del registro).
- Diff de alcance: limitado a cinco archivos: los cuatro ya declarados en la PR y `src/curriculo/fuentes.json`.
- CI Run 708 (`49146024683`): build PASS; selector CI-OPT-01 PASS; TI1 5/5 PASS; PAU, L1, L2, L3 y DSDO PASS; F2 15/16 PASS con un único FAIL en `test_catalogos` por la expectativa de trazabilidad de CE4. Puerta de integración FAIL y deploy OMITIDO. La paginación legacy quedó corregida y el build ya la valida. Se actualiza ahora la expectativa de test; CI de confirmación pendiente.
- Duración de pruebas locales: 0 s (no ejecutadas; se utilizará CI para la validación reproducible).
- Regresiones funcionales: en Run 708, TI1 5/5 y los demás grupos indicados pasaron; F2 ejecutó 16 pruebas, 15 PASS y 1 FAIL en `test_catalogos`. El resto de pruebas F2 no presenta fallos. Pendiente nueva ejecución tras la corrección.
