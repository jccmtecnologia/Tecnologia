# Digitalización aplicada a los sectores productivos (DASP): laboratorios

**Estado:** DASP (`src/dasp/`), módulo profesional 1665 de 1.º del CFGS de Técnico Superior en Mecatrónica Industrial, es la cuarta asignatura de la plataforma y la primera de Formación Profesional.

| RA | Laboratorio | Estado |
|---|---|---|
| 1 · Digitalización y entornos IT/OT | `src/dasp/digitalizacion/` | disponible (PR DASP-1) |
| 2 · Tecnologías habilitadoras digitales | `src/dasp/habilitadoras/` | disponible (PR DASP-2) |
| 3 · Sistemas en la nube | `nube` | próximamente |
| 5 · Datos y su protección | `datos` | próximamente |
| 4 · Inteligencia artificial en el sector | `ia` | próximamente |
| 6 · Proyecto de transformación digital | `proyecto` | próximamente |

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de DASP.

## Normativa y duración

- Resultados de aprendizaje y criterios: Real Decreto 659/2023, anexo VII (BOE n.º 174, pp. 106430–106431).
- Duración: **50 h** en este ciclo en Castilla-La Mancha (Decreto 80/2024, anexo IA-3.18) y **30 h** de referencia estatal. Son magnitudes de ámbitos distintos: no se reparte la diferencia como contenido.
- Catálogo `src/curriculo/clm-rd659-2023/dasp.json`: en borrador (v0.1.0). Los laboratorios no lo consumen.

## Decisiones del profesor (17-12-2026)

1. Seis laboratorios, uno por resultado de aprendizaje. El RA6 integra los demás sin depender de su código.
2. Orden: RA1 → RA2 → RA3 → RA5 → RA4 → RA6. Primera PR: asignatura + RA1; después, una PR por laboratorio.
3. Profundidad completa, como en TI I. Sin PAU.
4. Motor propio en cada laboratorio, con copias deliberadas e independientes de piezas puntuales. El motor A1 de la PoC de electrónica no se usa por ahora.
5. El catálogo se publica al cerrar los laboratorios. F2 queda aplazado hasta que se reabra la fase EV-D2 (FP).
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

## Piezas copiadas

`util.js`, `lab.css` y las primitivas de dibujo y la gráfica de `figs.js` son copias deliberadas e independientes de `src/tei1/automaticos/`. Cada laboratorio de DASP lleva la suya. Un cambio en TI I no afecta a DASP, ni al revés.
