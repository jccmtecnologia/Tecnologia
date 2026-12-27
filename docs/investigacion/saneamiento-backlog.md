# Saneamiento de las PR antiguas #97, #102, #104, #105, #109 y #111

**Fecha de revisión:** 27-12-2026  
**Base técnica:** `main` en `10b4ff60170849c2c2c0fb8f3971b7e1ce2d2f92` (incluye la fusión documental de PR #200).  
**Objetivo:** preservar investigación reutilizable sin arrastrar ramas antiguas ni aplicar decisiones docentes pendientes.

## Resultado ejecutivo

Se ha revisado el contenido de las seis PR, sus archivos modificados, sus informes y los comentarios de parada del 13-12-2026. Las seis PR siguen abiertas y en borrador. Ninguna se cierra ni se fusiona en esta fase.

La nueva PR conserva los seis informes bajo `docs/investigacion/`, claramente identificados como instantáneas de investigación del 13-12-2026, y añade una nota de vigencia y cautelas. Además, recupera de #97 únicamente los metadatos bibliográficos de Orden 187/2022, verificados directamente en el PDF oficial. No se copia el archivo `fuentes.json` de la rama antigua.

## Inventario y decisión de reutilización

| PR antigua | Aportación aprovechable | Reutilización en esta PR | Límites / siguiente decisión |
|---|---|---|---|
| [#97](https://github.com/jccmtecnologia/Tecnologia/pull/97) | Auditoría transversal de fuentes normativas para DESD, TECD, PROR, DSDO, DASP, TIN1 y TI2; identificación de Orden 187/2022 y su papel como norma de evaluación. | Se conserva el informe actualizado como investigación histórica. Se completa en `fuentes.json` la publicación de `o187-2022`: DOCM 189, 30-09-2022, pp. 33900–33916, con enlace PDF oficial alternativo. | No se integra el JSON de la rama antigua: contiene localizadores D82 obsoletos en DESD/PROR y DASP. Los aliases locales de TI2 permanecen intactos. El articulado y modificaciones de Orden 187/2022 no están cotejados íntegramente. |
| [#102](https://github.com/jccmtecnologia/Tecnologia/pull/102) | Inventario de 7 recursos públicos de consulta para DSDO: Plan Digital de Centro, DigComp, AEPD, INTEF/IA, REE y MITECO. | Se conserva el informe como lista candidata de referencias didácticas. | No se seleccionan recursos para `consulta.json`. Enlaces y versiones deben revisarse antes de incorporarlos. |
| [#104](https://github.com/jccmtecnologia/Tecnologia/pull/104) | Inventario de 8 referencias de TI2: UCLM PAU 2026–27, OpenStax, MIT OCW, NIST OT, OPC UA, IDAE y NIST AI RMF. | Se conserva como repertorio de consulta docente y técnica. | Recursos avanzados deben adaptarse al nivel educativo. No son fuentes curriculares y no se crea `consulta.json`. Se mantiene la distinción SID `tei2` / catálogo técnico `ti`. |
| [#105](https://github.com/jccmtecnologia/Tecnologia/pull/105) | Auditoría de requisitos de Windows 11, Ubuntu 26.04 y ChromeOS Flex; análisis de huella digital (streaming, correo, móvil y electricidad). | Se conserva el informe como investigación para futuras mejoras de DSDO A y F. | No se modifican laboratorios. El factor MITECO 150 g/kWh no pudo verificarse en el Excel oficial; no se acepta como factor vigente. Los datos dinámicos deben revalidarse antes de implementar. |
| [#109](https://github.com/jccmtecnologia/Tecnologia/pull/109) | Cotejo documental DSDO: 6 competencias, 15 criterios, 6 bloques y 25 saberes; localizadores por página. | Se conserva el cotejo como soporte para revisión docente. | No se modifica el catálogo publicado. La fila horaria vigente tras D19/2024 no se extrajo en el informe original; los localizadores requieren validación final antes de mantenimiento. |
| [#111](https://github.com/jccmtecnologia/Tecnologia/pull/111) | Cotejo documental TI2: 6 competencias compartidas, 14 criterios, 7 bloques y 16 saberes; localizadores por página. | Se conserva el cotejo como soporte para revisión docente. | No se modifica el catálogo publicado. No se actualizan páginas ni metadatos locales sin conformidad docente; la fila horaria vigente no se extrajo. |

## Verificación específica de Orden 187/2022

La publicación queda verificada directamente en el documento oficial:

- Título: Orden 187/2022, de 27 de septiembre, por la que se regula la evaluación en Bachillerato en Castilla-La Mancha.
- Boletín: DOCM, año XLI, n.º 189.
- Fecha: 30-09-2022.
- Páginas: 33900–33916.
- ELI: https://docm.jccm.es/docm/eli/es-cm/o/2022/09/27/187
- PDF oficial: https://educacion.castillalamancha.es/sites/default/files/normativas/2025-09/ORDEN%20187-2022%20evaluaci%C3%B3n%20Bachillerato.pdf

Se actualiza únicamente la ficha de fuente común existente `o187-2022`. Se mantienen su identificador, aliases, orden, número total de fuentes y contratos de compatibilidad. `estadoCotejo=identificada` significa que la publicación está identificada; no equivale a cotejo íntegro ni a declaración de vigencia.

## Diferencias de #97 frente a main

Comparación estructural de `src/curriculo/fuentes.json` de la rama antigua contra el `main` de partida:

- 10 diferencias de campos.
- Cuatro diferencias son localizadores ya corregidos en main: D82/DESD, D82/PROR y RD659/DASP.
- Seis diferencias corresponden a metadatos de Orden 187/2022: título, número, fecha, estado, nota y URL PDF alternativa.
- No cambian el número de fuentes (21), las entradas `origen=registro` (8) ni los aliases (25).
- La nueva PR reproduce solo los metadatos de Orden 187/2022; descarta los valores antiguos y no copia el objeto JSON completo.

## Estado de las validaciones heredadas

- #97: el head histórico tuvo un CI satisfactorio, pero su rama y su JSON estaban obsoletos respecto de main.
- #102, #104, #105, #109 y #111: los runs registrados en sus comentarios de parada fueron cancelados. CANCELLED no es PASS.
- Las validaciones locales de los seis informes aparecen como OMITIDAS por ausencia de checkout. No se presentan como superadas.
- La nueva PR debe ejecutar CI sobre su propio commit. Se requiere validar específicamente `tools/validar_fuentes.py` y `tools/test_fuentes.py`, además del workflow aplicable.

## Alcance de la nueva PR

Incluye seis documentos de investigación y una actualización acotada de `src/curriculo/fuentes.json`, además de esta actualización del roadmap.

Excluye expresamente:
- Crear `consulta.json` para DSDO o TI2.
- Modificar laboratorios DSDO A/F o sus valores.
- Modificar catálogos curriculares publicados DSDO o TI2.
- Modificar otros aliases o localizadores heredados.
- Cerrar las seis PR antiguas antes de que el contenido útil esté integrado y validado.

## Próximos pasos

1. Ejecutar y revisar CI de esta nueva PR.
2. Si CI y el diff son correctos, solicitar conformidad para fusionar esta PR.
3. Tras su integración y comprobación de que los seis informes y los metadatos están en main, cerrar las PR #97, #102, #104, #105, #109 y #111 como sustituidas/consolidadas, manteniendo sus enlaces históricos.
4. Las decisiones docentes pendientes (selección de fuentes de consulta, cambios de laboratorio y mantenimiento de catálogos) se tratarán en tareas independientes.

## Trazabilidad

- PR #200 fusionada: https://github.com/jccmtecnologia/Tecnologia/pull/200
- Commit de fusión de #200: `10b4ff60170849c2c2c0fb8f3971b7e1ce2d2f92`
- PR antiguas preservadas: #97, #102, #104, #105, #109 y #111.
- Nueva PR de consolidación: [#201](https://github.com/jccmtecnologia/Tecnologia/pull/201), abierta en borrador y pendiente de CI/revisión.


## Revisión del historial de commits

| PR | Commits revisados | Lectura del historial |
|---|---:|---|
| #97 | 23 | Secuencia con varias rectificaciones y reversiones explícitas para preservar catálogos publicados, además de una sincronización con `main`. El historial confirma que no debe trasladarse como una secuencia de commits; solo se reconstruyen datos verificados y vigentes. |
| #102 | 2 | Propuesta inicial de fuentes DSDO y normalización/verificación documental de enlaces. |
| #104 | 2 | Propuesta inicial de fuentes TI2 y normalización/verificación documental de enlaces. |
| #105 | 7 | Refinamiento del análisis de dispositivos y huella digital: contraste de streaming, ciclo de vida móvil, retirada de una fuente no necesaria y precisión de REE/MITECO. No hubo cambios de laboratorio. |
| #109 | 3 | Informe DSDO, incorporación de referencias de D19/2024 y separación entre horario original y actualización posterior. |
| #111 | 3 | Informe TI2, incorporación de referencias de D19/2024 y separación entre horario original y actualización posterior. |

Los historiales de las seis PR se han examinado junto con sus diffs finales, archivos y comentarios de parada. La consolidación conserva el resultado documental útil, no los commits ni las reversiones de las ramas históricas.
