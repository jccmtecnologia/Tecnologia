# Catálogo curricular F2

## Alcance
Catálogos versionados e independientes de los metadatos PAU. Los textos normativos solo se presentan como oficiales cuando se cotejan literalmente con la publicación oficial.

## Identificadores
Formato: `<norma>.<materia>[.<curso>].<tipo>.<código>`.
- Materia: `clm-d83-2022.ti`
- Curso: `clm-d83-2022.ti.2`
- Competencia: `clm-d83-2022.ti.ce.4`
- Criterio: `clm-d83-2022.ti.2.cr.4.2`
- Bloque: `clm-d83-2022.ti.2.sb.C`
- Saber: `clm-d83-2022.ti.2.sb.C.03` (posición original dentro del bloque)

Un identificador no se reutiliza con otro significado. Una modificación normativa crea un prefijo de norma nuevo.

## Estados
- `pendiente-cotejo`: texto aún no comparado con el DOCM; `texto` debe ser null.
- `cotejado`: texto literal comparado con el DOCM oficial; exige fecha, persona y URL oficial.
- `rechazado`: elemento no presente o incorrecto; se conserva por trazabilidad y no se muestra por defecto.

El catálogo solo pasa a `publicado` cuando todos los elementos y saberes están cotejados. Una versión publicada no se edita: cualquier corrección crea otra versión.

## Fuentes TEI2
- Decreto 83/2022, DOCM n.º 134, 14-7-2022, pp. 25059-25067. PDF oficial: https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/DECRETO%2083-2022%20ordenaci%C3%B3n%20y%20curr%C3%ADculo%20Bachillerato.pdf
- Corrección de errores del Decreto 83/2022, DOCM n.º 30, 12-2-2024, p. 5141. Se ha revisado y sus rectificaciones no afectan a las páginas 25059-25067 ni al currículo de Tecnología e Ingeniería II: https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/Correcci%C3%B3n%20Errores%20Decret%2083-2022.pdf
- Decreto 19/2024, DOCM n.º 74, 16-4-2024. Su modificación se refiere a disposiciones generales de Bachillerato; no altera el anexo curricular de Tecnología e Ingeniería II.
- Real Decreto 243/2022 y Orden 187/2022 se conservan como referencias de contexto, no como fuente de los elementos autonómicos.

## Cotejo de la versión 0.2.0
- 6 competencias específicas: pp. 25061-25063.
- 14 criterios de evaluación de Tecnología e Ingeniería II: pp. 25065-25066.
- 7 bloques y 16 saberes básicos, conservados en el orden del DOCM: pp. 25066-25067.
- Las entradas se marcan como cotejo documental asistido; la conformidad docente final queda explícitamente identificada en el campo `persona`.

## Validación
Ejecutar `python3 tools/validar_curriculo.py`. El validador comprueba estructura, identificadores, jerarquía, recuentos, orden de saberes, estado de cotejo y referencias oficiales.
