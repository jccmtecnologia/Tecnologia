# F2 — Diseño de fuentes oficiales y bibliografía

**Estado:** propuesta de diseño documental; no implementa cambios funcionales ni declara conformidad curricular o docente.  
**Base:** `main` en `7741a10eeb80997e0b4f4e141811daedb7ae0941` (2026-12-06).  
**Rama:** `docs/f2-fuentes-bibliografia-diseno`.  
**Ámbito:** F2; seis catálogos existentes (DESD, DSDO, PROR, TECD, DASP y TIN2).  
**Exclusiones:** F1, modificación del texto curricular, cambio de estados de catálogo, ponderaciones, C2, portal independiente, builds separados, optimización de CI y publicación de catálogos.

## 1. Objetivo

Proporcionar trazabilidad navegable y mantenible desde cada elemento curricular hacia las fuentes oficiales que justifican su texto, alcance y vigencia, y ofrecer una bibliografía complementaria claramente diferenciada de la normativa.

El diseño debe permitir:
- Identificar la publicación oficial y su versión/redacción temporal.
- Distinguir norma base, modificación, corrección de errores, disposición de desarrollo y fuente administrativa complementaria.
- Navegar desde un elemento curricular a su localizador exacto y desde una fuente a los elementos que sustenta.
- Conservar trazabilidad histórica sin presentar normas sustituidas como vigentes.
- Evitar duplicar metadatos de una misma fuente en cada catálogo.
- Mantener la compatibilidad con los JSON actuales durante la transición.

No se pretende emitir dictamen jurídico. La clasificación de vigencia y aplicabilidad requiere cotejo con las publicaciones oficiales y, cuando proceda, revisión jurídica/docente.

## 2. Estado real inspeccionado

### 2.1 Repositorio y CI

- Repositorio: `jccmtecnologia/Tecnologia`.
- Rama base: `main`.
- HEAD comprobado: `7741a10eeb80997e0b4f4e141811daedb7ae0941`.
- PR abiertas en el momento de la inspección: ninguna.
- CI de push asociado al HEAD de diseño: run [#232](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47646612404), evento `push` sobre `b9a853b884de6a80c073a51747b70a352676bea9`, `build` SUCCESS y paso «Generar y probar» SUCCESS; `deploy` OMITIDO por tratarse de una rama distinta de `main`. No se localizó un run con evento `pull_request` para ese SHA.
- No se ejecutaron pruebas locales para este documento de diseño.

### 2.2 Catálogos actuales

Los seis JSON usan `esquema: f2.curriculo.v1` y mantienen las fuentes en cada catálogo, referenciadas por ID desde `elementos[].ref.fuente`. Los seis catálogos tienen referencia en todos sus elementos:

| Catálogo | Estado | Fuentes declaradas | Elementos |
|---|---|---:|---:|
| DESD | borrador | 3 | 20 |
| DSDO | borrador | 3 | 27 |
| PROR | borrador | 3 | 23 |
| TECD | borrador | 3 | 28 |
| DASP | borrador | 5 | 51 |
| TIN2 | publicado | 5 | 27 |
| **Total** | | **22 entradas locales** | **176** |

Las 22 entradas locales no representan 22 documentos únicos: se repiten normas compartidas entre catálogos. El diseño propone normalizar las fuentes en un registro común, sin exigir migración inmediata.

Observaciones:
- En ESO, DESD, PROR y TECD reutilizan el Decreto 82/2022, su corrección y el Decreto 31/2024. Las fuentes de ordenación/oferta no siempre sustentan el texto curricular de cada elemento.
- DSDO registra el Decreto 83/2022, su corrección y el Decreto 19/2024.
- TIN2 incluye además referencias de contexto/no consultadas; sus estados deben conservarse sin convertirlas en evidencia de cotejo.
- DASP separa currículo básico estatal, modificación estatal, asignación autonómica y ficha administrativa. Conserva diferenciadas las 30 horas del currículo básico estatal y las 50 horas asignadas al módulo en el ciclo autonómico.
- El esquema actual no mantiene un catálogo bibliográfico común, ni una taxonomía uniforme de fuentes, ni un registro único de relaciones normativas.
- Los localizadores se expresan actualmente con formatos heterogéneos (`paginas`, `paginasDOCM`, documento y URL en distintos niveles). Las referencias de los elementos suelen limitarse a fuente y páginas.

### 2.3 Interfaz y arquitectura F2

La página actual `src/f2/profesorado.js` consume un catálogo y correspondencias ya embebidos por `build.py`. La función `fuente(id)` resuelve `CAT.fuentes` y `refLine(e)` presenta norma, boletín, páginas y estado de verificación como texto. No existe aún un registro compartido ni una vista genérica de bibliografía.

La página de profesorado actual está orientada a Tecnología e Ingeniería II. No se debe convertirla en portal de seis materias dentro de este cambio documental ni suponer que el portal docente independiente ya está autorizado.

## 3. Propuesta de modelo común

Se propone un registro lógico común, independiente de cada catálogo. La ubicación física definitiva debe decidirse tras revisar el cargador/build y los contratos actuales; como primera opción, evaluar `src/curriculo/fuentes.json` o `src/curriculo/fuentes/` con índice explícito. No duplicar el registro por materia.

### 3.1 Entidad fuente

Campos propuestos:

| Campo | Obligatorio | Significado |
|---|---|---|
| `id` | Sí | Identificador técnico estable, inmutable y único. |
| `titulo` | Sí | Título oficial o título descriptivo fiel. |
| `tipo` | Sí | `norma`, `correccion`, `ficha-oficial`, `documento-curricular-oficial`, `bibliografia-complementaria`. |
| `jurisdiccion` | Sí | `estatal`, `autonomica-clm`, u otra explícita si se amplía el alcance. |
| `organismo` | Sí | Órgano emisor/editor, sin inferir autoría personal. |
| `identificadorOficial` | Según tipo | BOE-A, referencia DOCM, ELI u otro identificador oficial. |
| `publicacion` | Para publicaciones | Boletín, número y fecha de publicación. |
| `fechaPublicacion` | Cuando conste | Fecha ISO 8601. |
| `fechaEntradaVigor` | Cuando conste | Fecha ISO; no deducirla de la publicación. |
| `situacionNormativa` | Sí para normas | Situación jurídica conocida: `vigente`, `modificada`, `derogada`, `sustituida` o `desconocida`. No inferirla del estado del catálogo. |
| `aplicabilidad` | Sí | Relación de la fuente con el ámbito/elemento: `aplicable`, `no-aplicable` o `pendiente-determinar`. Es independiente de la situación jurídica. |
| `estadoCotejo` | Sí | Estado del trabajo de verificación: `identificada`, `cotejo-en-curso`, `cotejada`, `revisada-modificaciones` o `no-consultada`. No es un estado jurídico. |
| `relaciones` | No | Relaciones explícitas: modifica, corrige, desarrolla, deroga, sustituye o complementa. |
| `urlOficial` | Sí cuando exista | URL de publicación oficial, no una copia de terceros. |
| `urlConsolidada` | No | Texto consolidado informativo, separado de la publicación original. |
| `notaAlcance` | No | Qué regula y para qué materias/ciclos resulta relevante. |
| `fechaConsulta` | Sí al cotejar | Fecha en que se consultó el recurso. |
| `estadoCotejo` | Sí | `identificada`, `cotejo-en-curso`, `cotejada`, `revisada-modificaciones`, `no-consultada`, `no-aplicable`. |

Los campos ausentes deben omitirse o ser explícitamente nulos según el contrato que finalmente se apruebe. No inventar número, páginas, fecha de entrada en vigor, autoría o estado jurídico. `situacionNormativa`, `aplicabilidad` y `estadoCotejo` son dimensiones independientes: una norma puede estar jurídicamente vigente y pendiente de cotejo; una fuente cotejada no queda automáticamente declarada vigente ni aplicable a todos los elementos. Las fuentes administrativas y bibliográficas no reciben una situación normativa por defecto.

### 3.2 Localizador

La referencia de cada elemento curricular debe poder apuntar a un localizador verificable:
- `tipo`: `articulo`, `apartado`, `anexo`, `pagina`, `pagina-rango`, `tabla`, `epigrafe` o `seccion`.
- `valor`: identificador literal del localizador, por ejemplo «Anexo II», «artículo 9» o «pp. 24522–24525».
- `paginaPDF`: opcional y separada de la página impresa/boletín.
- `nota`: opcional; debe explicar el alcance concreto sin sustituir el localizador.
- `url`: opcional, solo si lleva a la publicación oficial o al recurso oficial exacto.

No equiparar número de página del PDF, página impresa del boletín y página web. Enlaces con fragmentos de página son ayudas de navegación, no sustituyen al localizador textual.

### 3.3 Relación con catálogos y elementos

Cada catálogo conservará su identidad, versión y estado. La referencia de elemento evolucionará, de forma compatible, hacia una lista de referencias:
- `fuenteId`: ID estable del registro común.
- `localizadorId` o localizador embebido si no se necesita reutilización.
- `relacion`: `establece`, `modifica`, `corrige`, `delimita-oferta`, `asigna-horario`, `contextualiza`.
- `alcance`: breve descripción de qué parte del elemento acredita.
- `estadoCotejo`: estado de esa relación concreta, no una copia automática del estado global de la fuente.

Una fuente puede relacionarse con muchos elementos; un elemento puede apoyarse en varias fuentes. La relación debe ser explícita y verificable. No se deben enlazar automáticamente todos los elementos de una materia con todas sus normas.

### 3.4 Bibliografía complementaria

La bibliografía complementaria se mantendrá en una colección separada de la normativa. Tipos posibles:
- documentación técnica o institucional oficial;
- guías y recursos educativos de organismos públicos;
- estándares y documentación técnica;
- obras y artículos académicos o profesionales;
- recursos didácticos seleccionados.

Campos mínimos: ID, título, autoría/organismo tal como aparece en la fuente, tipo, fecha/año cuando conste, editorial o entidad, URL/DOI/ISBN cuando exista, fecha de consulta, descripción breve, materias/temas relacionados y estado de revisión.

No clasificar una publicación comercial, libro de texto o recurso didáctico como norma. No mostrar un recurso como recomendado/oficialmente avalado sin criterio de selección y revisión explícitos. No incorporar referencias bibliográficas genéricas solo para completar listas.

## 4. Taxonomía y reglas de autoridad

Orden de presentación recomendado:
1. Normativa estatal aplicable.
2. Normativa autonómica aplicable.
3. Correcciones y modificaciones, vinculadas a la norma afectada.
4. Documentación curricular oficial complementaria.
5. Fichas administrativas oficiales (oferta, horario, admisión), claramente marcadas como no normativas.
6. Bibliografía y recursos complementarios.

Reglas:
- La publicación oficial es la referencia jurídica primaria.
- Los textos consolidados del BOE son instrumentos informativos de consulta; se debe conservar el enlace a la publicación original y advertir de su carácter informativo.
- Una ficha de oferta u horario no sustituye al currículo normativo.
- Una corrección de errores debe relacionarse con la norma corregida y registrar qué parte afecta o que no afecta al elemento concreto.
- La modificación no sustituye ni borra la norma base; se conserva la cadena de relaciones.
- No marcar una norma como vigente solo porque aparezca en un catálogo antiguo. Verificar su estado a la fecha de consulta.
- La transcripción de una norma curricular no debe modificarse al actualizar metadatos bibliográficos.
- La conformidad docente no se deduce del cotejo automatizado ni del estado de la fuente.

## 5. Inventario inicial y puntos de verificación

El inventario existente en `docs/JCCM-CURRICULUM-SOURCES.md` constituye la base documental, no un registro jurídico exhaustivo. Se debe reconciliar con el registro común cuando se implemente.

### ESO
- Decreto 82/2022, de 12 de julio: fuente curricular base de DESD, PROR y TECD.
- Corrección de errores del Decreto 82/2022: registrada como revisada para los catálogos señalados.
- Decreto 31/2024, de 25 de junio: modificación de ordenación/currículo y adscripción de materias; su relación con cada elemento debe limitarse a lo que modifica.
- Orden 179/2025, de 9 de diciembre: regula oferta de optativas definidas por centros; no tratarla automáticamente como fuente del texto curricular de cada elemento.
- Resolución DOCM de 23/06/2026 sobre optativas definidas por centros: revisar alcance, vigencia y aplicación por curso antes de atribuirla a un catálogo.

### Bachillerato
- Decreto 83/2022, de 12 de julio: fuente curricular base de DSDO y TIN2.
- Corrección de errores del Decreto 83/2022: conservar su relación y el resultado del análisis de impacto específico.
- Decreto 19/2024, de 9 de abril: modificación del Decreto 83/2022; distinguir cambios de oferta/ordenación de cambios del texto curricular.
- Real Decreto 243/2022, de 5 de abril: marco estatal de enseñanzas mínimas. El registro actual de TIN2 lo marca como `no-consultada`; no elevarlo a cotejado sin comparación por elemento. La ficha consolidada consultada por web informa de una actualización publicada el 02/07/2026; debe registrarse como referencia de consulta, contrastando siempre la publicación oficial original y las modificaciones.

### Formación Profesional — DASP
- Ley Orgánica 3/2022, de 31 de marzo: marco general FP.
- Real Decreto 659/2023, de 18 de julio: currículo básico y estructura del módulo 1665 en el alcance ya documentado. La ficha consolidada BOE consultada indica última actualización publicada el 27/11/2026 y advierte que su consolidación está en proceso; verificar cada modificación antes de afirmar vigencia o impacto.
- Real Decreto 658/2024, de 9 de julio: modificación que el catálogo asocia a la identificación del módulo; revisar su relación exacta con el elemento.
- Decreto 80/2024, de 5 de noviembre: referencia autonómica para Mecatrónica Industrial y asignación horaria.
- Corrección de errores del Decreto 80/2024: mantener el resultado de impacto ya documentado.
- Ficha oficial JCCM de Técnico Superior en Mecatrónica Industrial: referencia administrativa horaria, no currículo normativo.
- Documento curricular JCCM del módulo GS 1665: fuente documental oficial complementaria del currículo del módulo; registrar su naturaleza y relación con la norma sin elevarlo a rango normativo.

### Fuentes oficiales consultadas en esta fase
- BOE, Real Decreto 243/2022: https://www.boe.es/eli/es/rd/2022/04/05/243 y texto consolidado https://www.boe.es/eli/es/rd/2022/04/05/243/con
- BOE, Real Decreto 659/2023: https://www.boe.es/eli/es/rd/2023/07/18/659 y texto consolidado https://www.boe.es/eli/es/rd/2023/07/18/659/con
- DOCM, Decreto 19/2024: https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F04%2F16%2Fhtml%2F2024_2817.html&tipo=rutaDocm
- DOCM, Decreto 31/2024: https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2024%2F07%2F02%2Fhtml%2F2024_5244.html&tipo=rutaDocm
- Los localizadores oficiales restantes y enlaces de las normas autonómicas están inventariados en `docs/JCCM-CURRICULUM-SOURCES.md`; su inclusión aquí no equivale a una nueva comprobación integral de vigencia.

## 6. Ubicación y comportamiento de interfaz propuestos

Ubicación principal:
**Profesorado → Materia → Currículo → Fuentes y bibliografía**

Contenido:
- Pestaña o sección «Normativa aplicable».
- Sección «Documentación oficial complementaria».
- Sección «Bibliografía y recursos».
- Filtros por etapa, materia/módulo, tipo, jurisdicción y estado de cotejo.
- Ficha de fuente con título, órgano, boletín/fecha, estado documental, relaciones normativas y enlaces oficiales.
- En cada competencia, criterio, resultado de aprendizaje o bloque, una referencia contextual que abra el localizador concreto.
- Navegación inversa desde la fuente hacia los elementos curriculares vinculados.

La presentación debe hacer visible la diferencia entre:
- norma aplicable;
- modificación/corrección;
- documento oficial de apoyo;
- ficha administrativa;
- bibliografía complementaria.

La interfaz no debe presentar como «vigente» o «validada» una fuente si el registro no contiene evidencia suficiente. No debe calcular notas, ponderaciones ni logros ni modificar el comportamiento de F1.

## 7. Arquitectura, compatibilidad y límites

- Mantener F2 como único módulo afectado.
- No modificar `src/f1/**`, motor PAU, laboratorios, simulacros, SCORM ni componentes compartidos sin evidencia de dependencia.
- No cambiar `f2.curriculo.v1` ni los seis JSON en la fase de diseño.
- El cargador/build debe poder resolver el registro común sin alterar los datos curriculares embebidos ni las salidas de F1.
- La primera implementación deberá ser aditiva: introducir el registro común y un adaptador de lectura compatible con `CAT.fuentes` y `ref.fuente`; migrar cada catálogo solo en un cambio posterior y con pruebas de equivalencia.
- No duplicar fuentes en JSON y en registro común a largo plazo. Definir una única autoridad de metadatos y una transición verificable.
- No convertir URLs externas en HTML sin validar protocolo; permitir solo HTTPS para enlaces externos, mostrar el dominio y abrir en contexto seguro.
- Pintar títulos, notas y descripciones como texto, no como HTML interpretado.
- Si no hay localizador o enlace comprobado, mostrar «localizador pendiente» y no fabricar un vínculo.
- El registro no debe introducir llamadas de red en tiempo de ejecución si el patrón actual es empaquetado estático; los recursos oficiales se enlazan directamente desde datos estáticos.

## 8. Archivos y dependencias previsibles para la futura implementación

**Candidatos, no autorización de edición en esta PR:**
- Nuevo: `src/curriculo/fuentes.json` (o directorio de fuentes, decisión pendiente de revisar build).
- Nuevo: esquema JSON versionado para validar fuentes y relaciones.
- Posible: `src/curriculo/LEEME.md`, para documentar autoridad, contrato y migración.
- Posible: `build.py`, únicamente para cargar/validar el registro y embebido en F2.
- Posible: `src/f2/profesorado.js` y `src/f2/profesorado.css`, solo cuando se apruebe una interfaz de alcance general para materias.
- Nuevas pruebas específicas de fuentes y enlaces, y pruebas de compatibilidad de catálogo.
- No se propone modificar los seis catálogos durante la primera entrega del registro.

Antes de implementar hay que inspeccionar las rutas y dependencias exactas de `build.py`, el HTML de salida, la CSP, el service worker y las pruebas actuales. Los archivos aquí enumerados son candidatos, no un inventario de cambios ya realizados.

## 9. Pruebas y criterios de aceptación para la implementación

### Nivel 1 — específicas
- Validación de esquema: campos requeridos, tipos, IDs únicos y estados admitidos.
- Validación de URLs: HTTPS, host oficial declarado y rechazo de protocolos peligrosos.
- Validación de relaciones: IDs de fuente existentes, relaciones normativas válidas y ausencia de referencias huérfanas.
- Validación de localizadores: no admitir localizadores vacíos cuando la relación se declare cotejada.
- Pruebas de distinción de clases: norma, corrección, documento complementario y bibliografía no se confunden.
- Prueba de fecha y vigencia: no inferir datos ausentes.

### Nivel 2 — regresión F2
- Las seis materias siguen cargando sus catálogos sin cambios en texto, IDs, orden, estado ni relaciones.
- La página actual de TIN2 conserva sus contenidos y referencias.
- El registro muestra únicamente fuentes vinculadas al alcance de la materia.
- Los elementos sin localizador suficiente se identifican como pendientes, sin enlaces inventados.

### Nivel 3 — contratos e integración
- Cada `ref.fuente` existente se resuelve mediante el adaptador durante la transición.
- La salida embebida de F2 conserva el contenido curricular original.
- El registro común no altera la compilación ni los recursos de F1.
- Prueba de build con y sin F2 para demostrar aislamiento.
- Validación de CSP, ausencia de HTML inyectable y enlaces externos seguros.

### Nivel 4 — global
- No se requiere para un cambio documental/F2 aislado.
- Se ejecutará según política global antes de producción o si el diff afecta arquitectura, build, dependencias globales o F1.

Criterios de aceptación:
1. Ninguna referencia curricular queda sin fuente o con ID inexistente.
2. Toda relación marcada como cotejada tiene publicación oficial y localizador verificable.
3. La vigencia y el cotejo son estados separados.
4. Normativa y bibliografía complementaria se presentan separadamente.
5. No se modifica texto curricular, estado de catálogo ni conformidad docente.
6. F1 no cambia y la independencia queda demostrada mediante pruebas.
7. Toda omisión de pruebas se declara como OMITIDA, nunca PASS.

## 10. Secuencia propuesta

1. **Diseño documental (esta PR):** registrar inventario, modelo, interfaz, límites y matriz de pruebas.
2. **Revisión técnica:** revisar el diseño y confirmar el punto de carga/build y el esquema final.
3. **Implementación mínima del registro:** registro común, validador y adaptador compatible; sin migrar contenido curricular.
4. **Integración de interfaz:** navegación de fuentes y bibliografía para las materias del alcance aprobado.
5. **Migración gradual:** convertir las referencias locales de los seis catálogos mediante cambios aditivos y equivalencia automatizada.
6. **Revisión docente:** cotejo de contenido y conformidad independiente; no automatizar ni presumir aprobación.

Esta PR cubre únicamente el paso 1. No implementa el registro, la interfaz ni la migración. La revisión de esta PR no autoriza automáticamente los pasos 3–6.

## 11. Riesgos y pendientes

- La consolidación BOE consultada puede estar en proceso; no usarla como única fuente jurídica.
- El inventario FP general es parcial; DASP cubre solo el módulo/ciclo identificado.
- Algunas fuentes existentes tienen estado `no-consultada` o `contexto`; no elevarlo sin cotejo.
- Una misma norma puede afectar a la oferta sin modificar el texto de un elemento curricular.
- Las páginas de PDF y las páginas impresas del boletín pueden diferir.
- La cadena de modificaciones puede cambiar; requiere revisión periódica.
- La vista de fuentes no debe interpretarse como certificación de vigencia ni aprobación docente.

**Resultado de esta fase:** diseño documental preparado para revisión técnica. No se ha implementado código funcional, no se han modificado los seis catálogos, no se han ejecutado pruebas locales y no se ha cambiado F1.
