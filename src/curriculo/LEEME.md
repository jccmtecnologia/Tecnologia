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
- Saber: `clm-d83-2022.ti.2.sb.C.03` (posición fijada al cotejar el DOCM)

Un identificador no se reutiliza con otro significado. Una modificación normativa crea un prefijo de norma nuevo.

## Estados
- `pendiente-cotejo`: texto inicial localizado en la publicación, pero aún no revisado y validado por el responsable; `texto` debe ser null. `inicioLiteral` y `resumen` se muestran como provisionales.
- `cotejado`: texto literal comparado con el DOCM oficial; exige fecha, persona y URL oficial.
- `rechazado`: elemento no presente o incorrecto; se conserva por trazabilidad y no se muestra por defecto.

El catálogo permanece en `borrador` mientras haya elementos pendientes. Solo pasa a `publicado` cuando todos están cotejados. Una versión publicada no se edita: cualquier corrección crea otra versión.

## Fuentes TEI2
- Decreto 83/2022, DOCM n.º 134, 14-7-2022, pp. 25059-25067. Se conserva la copia de la Universidad de Alcalá como referencia auxiliar y se añade el PDF oficial alojado por Educación CLM. Los 27 elementos de v0.1 permanecen en `pendiente-cotejo` hasta su revisión.
- Decreto 19/2024, DOCM n.º 74, 16-4-2024. La revisión recogida en el diseño v3 concluye que no modifica las competencias, criterios ni saberes de Tecnología e Ingeniería.
- Real Decreto 243/2022 y Orden 187/2022 se conservan como referencias de contexto, no como fuente de los elementos autonómicos.

## Validación
Ejecutar `python3 tools/validar_curriculo.py`. Los elementos pendientes generan avisos, no errores, para permitir integrar un catálogo en borrador. El validador comprueba esquema, identificadores, jerarquía, recuentos, estados y referencias de fuente.
