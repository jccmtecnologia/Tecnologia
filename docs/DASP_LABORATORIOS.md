# Digitalización aplicada a los sectores productivos (DASP): laboratorios

**Estado:** DASP (`src/dasp/`), módulo profesional 1665 de 1.º del CFGS de Técnico Superior en Mecatrónica Industrial, es la cuarta asignatura de la plataforma y la primera de Formación Profesional.

| RA | Laboratorio | Estado |
|---|---|---|
| 1 · Digitalización y entornos IT/OT | `src/dasp/digitalizacion/` | disponible (PR DASP-1) |
| 2 · Tecnologías habilitadoras digitales | `src/dasp/habilitadoras/` | disponible (PR DASP-2) |
| 3 · Sistemas en la nube | `src/dasp/nube/` | disponible (PR DASP-3) |
| 5 · Datos y su protección | `src/dasp/datos/` | disponible (PR DASP-4) |
| 4 · Inteligencia artificial en el sector | `src/dasp/ia/` | disponible (PR DASP-5) |
| 6 · Proyecto de transformación digital | `src/dasp/proyecto/` | disponible (PR DASP-6) |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de DASP.

## Normativa y duración

- Resultados de aprendizaje y criterios: Real Decreto 659/2023, anexo VII (BOE n.º 174, pp. 106430–106431).
- Duración: **50 h** en este ciclo en Castilla-La Mancha (Decreto 80/2024, anexo IA-3.18) y **30 h** de referencia estatal. Son magnitudes de ámbitos distintos: no se reparte la diferencia como contenido.
- Catálogo `src/curriculo/clm-rd659-2023/dasp.json`: publicado (v0.2.0) con la conformidad general del profesor (decisión del 17-12-2026), sin cotejo docente elemento a elemento. Los laboratorios no lo consumen; sí lo leen las páginas F2.

## Decisiones del profesor (17-12-2026)

1. Seis laboratorios, uno por resultado de aprendizaje. El RA6 integra los demás sin depender de su código.
2. Orden: RA1 → RA2 → RA3 → RA5 → RA4 → RA6. Primera PR: asignatura + RA1; después, una PR por laboratorio.
3. Profundidad completa, como en TI I. Sin PAU.
4. Motor propio en cada laboratorio, con copias deliberadas e independientes de piezas puntuales. El motor A1 de la PoC de electrónica no se usa por ahora.
5. El catálogo se publica al cerrar los laboratorios. F2 queda aplazado hasta que se reabra la fase EV-D2 (FP). **Reabierta el 25-12-2026** (ver «F2»).
6. Archivos compartidos: `src/platform.json` (asignatura y descripción) y `build.py`, solo para la etiqueta de la unidad.
7. Fuentes de consulta: las seis de `docs/investigacion/consulta-dasp.md`, en `src/dasp/consulta.json`.

## Etiqueta de la unidad

`asignatura.json` admite un campo opcional `unidad`: `{"corta": "RA", "titulo": "Resultados de aprendizaje"}`. Sin él, el portal sigue diciendo «Bloque» y «Bloques de saberes básicos». TI I, TI II y Desarrollo Digital no lo llevan y sus páginas no cambian.

## Laboratorio RA1 · Digitalización y entornos IT/OT

Motor puro `dig.js` (objeto global `DIG`). Prueba `tools/test_dasp_dig.py`, puerto 8882, regla A42, grupo `DASP`.

| Criterio | Dónde se trabaja |
|---|---|
| 1.a Concepto de digitalización | Teoría y clasificador de seis situaciones (simulación 1B) |
| 1.b Tecnología digital y organización | Teoría y retorno de digitalizar los partes de mantenimiento (simulación 1A) |
| 1.c Diferencias y similitudes IT/OT | Teoría, clasificador de diez elementos y disponibilidad en serie (simulación 2) |
| 1.d Departamentos que forman entornos IT | Teoría y clasificador (simulación 2A) |
| 1.e Tecnologías en planta y en negocio | Cartera de once tecnologías con requisitos y presupuesto (simulación 3) |
| 1.f Conexión entre IT y OT | Caudal, retraso y nivel de decisión (4A) y segmentación de la red (4B) |
| 1.g Digitalizar de extremo a extremo | Cadena de seis etapas con traspasos (simulación 5) |

Contenido: 13 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 78 preguntas y 18 generadores de retos. La división en simulaciones es una propuesta de trabajo, no del currículo.

### Límites conocidos

- Las empresas (Envasados Tajo, Mecanizados Júcar) son ficticias. Los costes, beneficios, tiempos y tasas de error son **orientativos**.
- La disponibilidad supone fallos independientes y un relevo sin demora al duplicar.
- El retraso máximo es la suma de los periodos de lectura, sin tiempos de proceso ni de red.
- La red es un modelo didáctico de zonas y conexiones permitidas. No representa una configuración real ni una evaluación de seguridad.
- La digitalización de una etapa reduce su espera y sus errores, no su tiempo de trabajo.
- El mapa de la teoría conserva la cabecera «Saber básico», que está en el núcleo común y no se ha tocado.

## Laboratorio RA2 · Tecnologías habilitadoras digitales

Motor puro `thd.js` (objeto global `THD`). Prueba `tools/test_dasp_thd.py`, puerto 8883, regla A44, grupo `DASP`.

| Criterio | Dónde se trabaja |
|---|---|
| 2.a Principales THD | Teoría (concepto, mapa, conectar, analizar, asistir) y diez necesidades (simulación 1A) |
| 2.b Desarrollo de productos y servicios | Teoría, fabricación aditiva y repuestos digitales (simulación 3) |
| 2.c Economía sostenible y eficiente | Teoría y variador frente a compuerta (simulación 5A) |
| 2.d Nuevos mercados | Teoría y pago por uso (simulación 5B) |
| 2.e Implicación en negocio y en planta | Teoría (planta y negocio de cada tecnología) e informe |
| 2.f Mejoras en los entornos IT y OT | Nodos IIoT (simulación 2), célula con cobot (simulación 4) e indicadores |
| 2.g Informe | Teoría y generador de informe con lista de comprobación (simulación 1B) |

Contenido: 15 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. No repite lo tratado en el RA1 (IT/OT, disponibilidad, segmentación, SCADA, MES, ERP y cartera de software).

### Límites conocidos

- La lista de diez tecnologías es una selección didáctica: no hay una lista oficial cerrada.
- Las tecnologías que «ayudan» a cada objetivo del informe son un criterio del laboratorio. La lista de comprobación mira la forma, no la calidad: la conclusión la valora el profesor. El informe no se guarda ni se envía.
- Alcances, caudales y consumos de las comunicaciones, precios, tarifas y factor de emisión son **orientativos**. La autonomía no descuenta la autodescarga.
- La compuerta se modela con P = Pn·(0,6 + 0,4·φ) y el variador, con un rendimiento del 96 %.
- La distancia de separación es un modelo didáctico con frenado uniforme. **No sustituye a una evaluación de riesgos** ni a las normas de seguridad de robots.
- En el pago por uso no hay intereses ni valor residual del equipo.

## Laboratorio RA3 · Sistemas en la nube

Motor puro `nub.js` (objeto global `NUB`). Prueba `tools/test_dasp_nub.py`, puerto 8884, regla A45, grupo `DASP`.

| Criterio | Dónde se trabaja |
|---|---|
| 3.a Niveles de la nube | Teoría (concepto, servicio y despliegue), nueve servicios y reparto de capas (simulación 1) |
| 3.b Funciones | Teoría, demanda y elasticidad (simulación 2) e intercambio de información (simulación 5A) |
| 3.c Edge computing y su relación con la nube | Teoría, tiempo de respuesta (simulación 3) y filtrado en el borde (simulación 4) |
| 3.d Fog y mist | Teoría y comparación de los cuatro niveles (simulación 3) |
| 3.e Ventajas en los sistemas conectados | Teoría (ventajas e inconvenientes), conexiones y disponibilidad (simulación 5) |

Contenido: 14 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. El almacenamiento, las copias y la normativa de datos quedan para el RA5.

### Límites conocidos

- Precios, potencias, latencias y horas de administración son **orientativos** y no corresponden a ningún proveedor. El reparto en siete capas es una simplificación.
- El coste de la nube no incluye la transferencia de datos ni la migración. Los meses son de 30 días.
- El tiempo de respuesta suma latencia, envío y cálculo, sin colas ni tamaño de la respuesta.
- Los nombres edge y fog no tienen una frontera única: el laboratorio fija una por la ubicación del equipo y lo advierte.
- La disponibilidad supone fallos independientes.

## Laboratorio RA5 · Datos y su protección

Motor puro `dat.js` (objeto global `DAT`). Prueba `tools/test_dasp_dat.py`, puerto 8885, regla A46, grupo `DASPB`.

| Criterio | Dónde se trabaja |
|---|---|
| 5.a Dato e información | Teoría y limpieza de las lecturas de un horno (simulación 1B) |
| 5.b Ciclo de vida del dato | Teoría y siete situaciones (simulación 1A) |
| 5.c Big data, análisis, aprendizaje automático, profundo e IA | Teoría (relación) |
| 5.d Características del big data | Teoría y medida de volumen, velocidad y variedad (simulación 2) |
| 5.e Etapas de la ciencia de datos | Teoría, orden de las etapas y modelo de consumo (simulación 3) |
| 5.f Almacenaje en la nube | Teoría, niveles y copias (simulación 4) |
| 5.g Importancia del cloud computing | Teoría y crecimiento de los datos (simulación 4A) |
| 5.h Objetivos de la ciencia de datos | Teoría y caso de la fuga de aire (simulación 3B) |
| 5.i Seguridad y regulación | Teoría (amenazas, ámbitos y normativa), datos personales y medidas con presupuesto (simulación 5) |

Contenido: 15 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 78 preguntas y 18 generadores de retos.

### Límites conocidos

- Precios, pérdidas, frecuencias y efectos de las medidas son **inventados u orientativos**. El efecto de varias medidas se multiplica, como si fueran independientes.
- Los umbrales de big data (10 TB al año, 1000 registros por segundo, 20 % no estructurado) son del laboratorio: no existe una cifra oficial.
- Los datos del horno y del consumo se generan con una semilla. El modelo es una recta y no distingue causas.
- El RPO es el tiempo entre copias y el RTO incluye solo la descarga, no la reinstalación.
- El apartado de normativa es un resumen consultado en **diciembre de 2026**. Conviene revisarlo cada curso, en especial la ley española que incorpora la directiva NIS2, que seguía en tramitación. No es asesoramiento jurídico.

## Laboratorio RA4 · Inteligencia artificial en el sector

Motor puro `ial.js` (objeto global `IAL`). Prueba `tools/test_dasp_ial.py`, puerto 8886, regla A47, grupo `DASPB`.

| Criterio | Dónde se trabaja |
|---|---|
| 4.a Automatización y optimización | Teoría, neurona (simulación 1B), inspección por cámara (simulación 2) y velocidad de corte (simulación 3) |
| 4.b Big data, análisis y rentabilidad | Teoría y curva de aprendizaje con cuentas (simulación 4) |
| 4.c Importancia presente y futura | Teoría (IA generativa, futuro, límites) y modelo de lenguaje (simulación 5B) |
| 4.d Sectores con más implantación | Teoría con datos del INE y ocho usos por sector (simulación 1A) |
| 4.e Lenguajes de programación | Teoría y seis tareas (simulación 5A) |
| 4.f Influencia en el sector del título | Teoría (mecatrónica) y casos de las simulaciones 2 y 3 |

Contenido: 17 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos. No repite el clasificador por reglas de TIN1-F: aquí la neurona aprende y el umbral se elige por coste.

### Límites conocidos

- Las cifras de implantación son del INE (primer trimestre de 2026, empresas de 10 o más personas empleadas, nota del 22-10-2026). **Hay que actualizarlas cada curso.**
- La neurona es un perceptrón con dos medidas. Las puntuaciones de la cámara siguen una campana con desviación fija de 12 puntos.
- El coste de mecanizado usa la ley de Taylor sin límites de potencia, rugosidad ni sujeción; el laboratorio lo advierte.
- La curva de aprendizaje y el efecto de las etiquetas mal puestas son fórmulas didácticas, no leyes generales.
- El modelo de lenguaje usa una sola palabra de contexto y un texto inventado de 11 frases.
- La normativa es un resumen por niveles de riesgo consultado en **diciembre de 2026**, sin fechas de aplicación. No es asesoramiento jurídico.

## Laboratorio RA6 · Proyecto de transformación digital

Laboratorio integrador: una empresa ficticia (Transmisiones Júcar) recorre las cinco simulaciones y sus decisiones pasan a la memoria final. No usa código de los otros laboratorios. Motor puro `ptd.js` (objeto global `PTD`). Prueba `tools/test_dasp_ptd.py`, puerto 8887, regla A48, grupo `DASPB`.

| Criterio | Dónde se trabaja |
|---|---|
| 6.a Objetivos estratégicos | Teoría, ocho frases y pesos (simulación 1) |
| 6.b Producción/negocio y comunicaciones | Teoría y documentos entre áreas (simulación 2) |
| 6.c Áreas susceptibles de digitalizarse | Teoría y prioridad de siete áreas (simulación 1B) |
| 6.d Encaje de las áreas digitalizadas | Teoría y red de once documentos (simulación 2) |
| 6.e Necesidades presentes y futuras | Teoría y crecimiento (simulación 2); plan (simulación 3) |
| 6.f Áreas y tecnologías | Teoría y nueve tareas del plan (simulación 3) |
| 6.g Brechas de seguridad por área | Teoría y matriz de riesgos (simulación 4B) |
| 6.h Tratamiento y análisis de los datos | Teoría y siete datos (simulación 4A) |
| 6.i Integración de datos, aplicaciones y plataformas | Teoría y conexiones una a una o plataforma (simulación 2) |
| 6.j Documentar los cambios | Teoría y memoria del proyecto (simulación 5B) |
| 6.k Idoneidad de los recursos humanos | Teoría y reparto de funciones (simulación 5A) |

Contenido: 17 apartados de teoría, cinco simulaciones, seis cálculos, 10 problemas, 77 preguntas y 18 generadores de retos.

### Límites conocidos

- Niveles, influencias, documentos, costes, ahorros, riesgos y competencias están **inventados para el ejercicio**.
- El plan no limita cuántas tareas puede llevar a la vez el equipo: solo tiene en cuenta las dependencias.
- El precio de la integración (simulación 2) y el plan (simulación 3) son cálculos separados.
- La memoria no se guarda ni se envía: el alumnado la copia a un documento. Lo que escribe se muestra como texto, nunca como HTML.

## Piezas copiadas

`util.js`, `lab.css` y las primitivas de dibujo y la gráfica de `figs.js` son copias deliberadas e independientes de `src/tei1/automaticos/`. Cada laboratorio de DASP lleva la suya. Un cambio en TI I no afecta a DASP, ni al revés.

## F2 · Mapa curricular por resultados de aprendizaje

Decisiones del profesor del 25-12-2026: dos fases, primero el mapa y después el cálculo de FP (EV-D2).

- `src/dasp/f2/correspondencias.json`: 45 correspondencias, una por criterio, validadas por el docente el 25-12-2026.
- El informe (2.g) y la memoria (6.j) no se presentan como evidencia objetiva: el laboratorio no los corrige ni los guarda. Los criterios 5.c y 5.g solo se trabajan como conocimiento. Ninguno de los cuatro se recomienda para SCORM.
- Los criterios se citan con su RA («1.a»), porque la letra se repite en cada uno. Los textos propios de FP están en `src/f2/profesorado_fp.json`; las demás asignaturas no cambian.
- Calculadora y Mis evaluaciones con las reglas de FP (EV-D2; ver `docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md`). La plantilla `.xlsx` de FP (hojas Configuración, Grupo y Alumno) se descarga desde la calculadora.
- Pruebas: `tools/test_dasp_f2.py` (puerto 8909), `tools/test_fp.py` y `tools/test_fp_web.py` (puerto 8911); reglas A24, A74 y A75, grupo `F2`.

## Avisos para el profesorado

`src/dasp/f2/avisos.json` reúne lo que necesita revisión docente en los laboratorios. Estado: **validado** por el profesor el 23-12-2026 (v1.0.0). Funcionamiento común: [PORTALES_F1_F2.md](PORTALES_F1_F2.md).
