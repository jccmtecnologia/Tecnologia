# Catálogo curricular F2

## Alcance
Catálogos versionados e independientes de los metadatos PAU. Los textos normativos solo se presentan como oficiales cuando se cotejan literalmente con la publicación oficial.

## Identificadores
Conservar el patrón existente: `<norma>.<materia>[.<curso>].<tipo>.<código>`.

Ejemplos actuales:
- Materia: `clm-d83-2022.ti`
- Curso: `clm-d83-2022.ti.2`
- Competencia: `clm-d83-2022.ti.ce.4`
- Criterio: `clm-d83-2022.ti.2.cr.4.2`
- Bloque: `clm-d83-2022.ti.2.sb.C`
- Saber: `clm-d83-2022.ti.2.sb.C.03`

Un identificador no se reutiliza con otro significado. Una modificación normativa crea un prefijo de norma nuevo. No asumir unicidad global de códigos entre materias.

## Estados actuales
- `pendiente-cotejo`: texto aún no comparado con el DOCM; `texto` debe ser null.
- `cotejado`: texto literal comparado con el DOCM oficial; exige fecha, persona y URL oficial.
- `rechazado`: elemento no presente o incorrecto; se conserva por trazabilidad y no se muestra por defecto.

El catálogo solo pasa a `publicado` cuando todos los elementos y saberes están cotejados. Una versión publicada no se edita: cualquier corrección crea otra versión.

El registro de verificación debe distinguir cotejo documental asistido de conformidad docente. El estado `cotejado` no debe presentarse como aprobación docente final si el campo de persona/notas indica que esa conformidad está pendiente.

## Fuentes TEI2 existentes
- Decreto 83/2022, DOCM n.º 134, 14-7-2022, pp. 25059-25067. PDF oficial: https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf
- Corrección de errores del Decreto 83/2022, DOCM n.º 30, 12-2-2024, p. 5141. Se ha revisado y sus rectificaciones no afectan a las páginas 25059-25067 ni al currículo de Tecnología e Ingeniería II: https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decret%2083-2022.pdf
- Decreto 19/2024, DOCM n.º 74, 16-4-2024. El catálogo actual lo registra como revisado; conservar ese alcance y no extenderlo a otras materias sin cotejo.
- Real Decreto 243/2022 y Orden 187/2022 permanecen en el catálogo actual como referencia de contexto/no consultada, según el estado de cada registro.

## Cotejo de la versión 0.2.0
El catálogo actual declara 6 competencias, 14 criterios, 7 bloques y 16 saberes. Sus registros identifican cotejo documental asistido pendiente de conformidad docente. No cambiar estos estados sin revisión y evidencia.

## Validación
Ejecutar `python3 tools/validar_curriculo.py`. El validador actual es específico del catálogo TEI II y comprueba estructura, identificadores, jerarquía, recuentos, orden de saberes, estado de cotejo y referencias oficiales. No asumir que ya es un validador genérico multi-materia.

Las pruebas automáticas no demuestran fidelidad del texto legal ni vigencia normativa: requieren cotejo humano con la publicación oficial. El inventario de materias de `docs/JCCM-TECHNOLOGY-CATALOG.md` es preliminar y no equivale a catálogos curriculares ya cotejados; FP permanece pendiente de inventario.
