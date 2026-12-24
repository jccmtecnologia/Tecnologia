# Laboratorio de Proyectos de Investigación y Desarrollo y bloque A de Tecnología e Ingeniería I

Este documento separa tres niveles que no deben confundirse.

| Nivel | Qué contiene | Estado |
|---|---|---|
| Currículo oficial (Decreto 83/2022, anexo II, bloque A «Proyectos de investigación y desarrollo») | Saberes de gestión y desarrollo de proyectos (Gantt, Agile, Design Thinking, trabajo en equipo), productos (ciclo de vida, mejora continua, diseño y comercialización, logística, metrología y normalización, control de calidad), expresión gráfica y CAD-CAE-CAM, y emprendimiento. Aquí se citan resumidos, como A.01–A.04 (numeración del laboratorio). | Texto oficial en el DOCM |
| Catálogo EducApp (`src/curriculo/clm-d83-2022/ti1.json`) | Bloque A; criterios 1.1–1.5 (competencia específica 1) y 3.1–3.2 (competencia específica 3, sin bloque propio) | Publicado (v0.2.0) |
| Laboratorio de Proyectos (`src/tei1/proyectos/`) | Trabaja el bloque A y los criterios 1.1–1.5, 3.1 y 3.2 (ver abajo) | Propuesta de trabajo |

## Desglose didáctico del laboratorio

| Saber o criterio | Unidades y simulaciones del laboratorio |
|---|---|
| A.01 · Gestión de proyectos · criterios 1.2 y 1.3 | Fases del proyecto, Gantt, camino crítico y holguras (teoría); proyecto de aula de ocho tareas con duraciones, retraso de una tarea, horas, coste y carga (simulación 1A) |
| A.01 · Agile y trabajo en equipo · criterio 1.3 | Manifiesto Ágil, Scrum, roles, lluvia de ideas y retrospectiva (teoría); previsión de sprints por velocidad (simulación 1B) |
| A.01 · Design Thinking · criterios 1.1 y 1.2 | Cinco fases, investigación y referencias (teoría); matriz de decisión ponderada con tres ideas y cinco criterios (simulación 2A) |
| A.04 · Emprendimiento y viabilidad · criterio 1.2 | Costes fijos y variables, punto muerto, modelo de negocio y responsabilidad social (teoría); punto muerto, margen de seguridad y precio mínimo (simulación 2B) |
| A.02 · Ciclo de vida comercial y mejora continua | Fases del ciclo de vida, modelo logístico, PDCA (teoría); ventas anuales y fase del producto (simulación 3A) |
| A.02 · Comercialización y logística | Diseño y comercialización, almacén, transporte y justo a tiempo (teoría); lote económico, coste anual y punto de pedido (simulación 3B) |
| A.02 · Metrología y normalización · criterio 1.4 | Normas UNE, EN e ISO, tolerancias, ajustes, formatos y escalas (teoría); ajuste agujero-eje con cinco ajustes ISO (simulación 4A) y escala normalizada en un formato (simulación 4B) |
| A.03 · Expresión gráfica y CAD-CAE-CAM · criterios 1.1 y 1.4 | Boceto, croquis, plano, esquema y diagrama funcional; CAD, CAE y CAM (teoría); polilínea con coordenadas absolutas, relativas y polares, perímetro y área (simulación 5A) |
| Criterios 1.5, 3.1 y 3.2 · Documentación y presentación con herramientas digitales | Memoria técnica, herramientas digitales y su configuración, imagen digital, presentación (teoría); resolución, peso y tiempo de envío de una imagen (simulación 5B) |

La división en unidades es del laboratorio, no del currículo. El ciclo de vida ambiental (huella de carbono por fases), el control estadístico de una serie (Cp, Cpk) y el pie de rey están en el laboratorio de Materiales y fabricación (bloque B) de TI I; Kanban, Scrum con gráfico de quemado, PERT y presupuestos se amplían en el laboratorio de Proyectos de TI II. Aquí no se repiten.

## Decisiones de diseño (formulario del 13-12-2026)

- Laboratorio **propio de TI I**, con su motor puro `pry.js` (objeto global `PRY`). No depende del laboratorio de Proyectos de TI II.
- Sin simulacro PAU. Nivel de los laboratorios de TI I: teoría (13 apartados), cinco simulaciones, calculadora (6 cálculos), banco (10 problemas), 83 preguntas y 18 retos.

## Valores orientativos y límites conocidos

- **Proyecto de aula**: ocho tareas con precedencias y personas fijas (A 2, B 3, C 2, D 1, E 1, F 3, G 3, H 3). El coste de la hora de trabajo es orientativo y solo sirve para valorar el esfuerzo.
- **Planificación ágil**: la velocidad es la media de tres sprints; no hay cambios de alcance ni de equipo.
- **Matriz de decisión**: las tres ideas, los cinco criterios y las puntuaciones del ejemplo son orientativos. En empate gana la primera idea.
- **Ciclo de vida**: modelo logístico de ventas acumuladas; los límites de las fases (10 %, 50 % y 90 % del mercado vendido) son un criterio didáctico.
- **Lote económico**: fórmula de Wilson con demanda constante, plazo fijo y 365 días al año; el stock de seguridad se suma al almacén medio.
- **Ajustes**: desviaciones ISO 286 para diámetros de 18 a 30 mm (H7 +21/0, G7 +28/+7, g6 −7/−20, h6 0/−13, k6 +15/+2, p6 +35/+22 µm). Con otra medida nominal las desviaciones reales serían otras; el laboratorio usa las mismas.
- **Formatos y escalas**: formatos A4–A1 en horizontal con margen uniforme; escalas de 10:1 a 1:1000. No se reserva espacio para el cajetín.
- **CAD**: punto como separador decimal; el primer punto es absoluto y las polares son relativas. El área se calcula con la fórmula del polígono (de Gauss) y no detecta polígonos que se cruzan.
- **Imagen**: 1 MB = 10⁶ bytes; la relación de compresión es un dato (no depende del contenido de la imagen).
