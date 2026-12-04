# F2 · Propuesta funcional

## 1. Ubicación y usuarios
F2 se integra en el apartado de profesorado como módulo separado de PAU. Su usuario principal es el docente. La interfaz organiza currículo, planificación, evaluación, evidencias y documentos sin interferir en la experiencia de alumnado ni en el simulacro PAU.

## 2. Navegación propuesta
1. **Currículo:** catálogo, versiones, fuentes y vigencia.
2. **Diseño didáctico:** unidades, situaciones, actividades y secuenciación.
3. **Trazabilidad:** relaciones entre elementos curriculares, actividades, instrumentos y evidencias.
4. **Evaluación:** instrumentos, rúbricas, ponderaciones y revisión docente.
5. **Cobertura:** elementos trabajados, evaluados y pendientes.
6. **Documentos:** exportación y plantillas.

## 3. Flujos principales

### 3.1 Preparar un curso
- Seleccionar asignatura, curso académico y ámbito normativo.
- Cargar o seleccionar la versión curricular correspondiente.
- Consultar procedencia y estado de validación de cada elemento.
- Crear una propuesta didáctica vinculada al currículo, sin modificar la fuente oficial.

### 3.2 Diseñar una unidad o situación
- Crear unidad/situación y actividades.
- Vincular competencias, criterios y saberes pertinentes.
- Indicar temporalización y metodología como propuesta docente.
- Consultar cobertura y relaciones incompletas.

### 3.3 Diseñar instrumentos
- Crear rúbrica, lista de cotejo, escala o prueba.
- Vincular cada instrumento a criterios y actividades.
- Diferenciar claramente rúbrica oficial con fuente verificable de instrumento propuesto.
- Definir niveles, descriptores, pesos y reglas de cálculo; mostrar los pesos y reglas antes de aplicar.

### 3.4 Recoger evidencias
- Recibir resultados de adaptadores F2 o registrar evidencia manual.
- Mostrar origen, actividad, fecha, versión del contenido y estado de validación.
- El docente puede aceptar, descartar, corregir o anotar una evidencia.
- No convertir automáticamente interacciones sin significado evaluativo.

### 3.5 Calcular y revisar
- El motor directo aplica reglas configuradas a evidencias validadas.
- Mostrar desglose, datos faltantes, ponderaciones y trazabilidad.
- El docente revisa y decide; el cálculo no equivale a una calificación oficial automática.

### 3.6 Explorar escenarios
- El motor inverso permite explorar rangos y escenarios hipotéticos para alcanzar objetivos configurados.
- Mostrar supuestos y limitaciones.
- No presentar el resultado como predicción ni como nota oficial.

### 3.7 Analizar cobertura
- Diferenciar currículo planificado, trabajado y evaluado.
- Detectar elementos sin actividad, sin instrumento o sin evidencia.
- Permitir filtrar por curso, unidad, criterio, saber y periodo.

### 3.8 Exportar
- PDF: informe legible e imprimible.
- Excel: hojas relacionadas y filtros.
- HTML imprimible: versión autónoma.
- CSV: datos tabulares para análisis.
- Incluir versión, fecha de generación y referencias de procedencia.

## 4. Instrumentos y rúbricas
Estados recomendados:
- **Oficial verificada:** fuente normativa/institucional identificada, localizable y aplicable.
- **Propuesta:** creada por docente o proyecto, sin atribución oficial.
- **Pendiente de verificación:** no usar como oficial hasta validar fuente.
- **Archivada:** conservada por trazabilidad, no seleccionable por defecto.

No se publicará como oficial una rúbrica reconstruida o inferida sin documento verificable.

## 5. Privacidad y límites
- Primera fase sin datos personales de alumnos.
- No integrar APIs externas para procesar esos datos.
- No automatizar juicio de expresión escrita ni notas oficiales.
- Posibilidad de trabajar con evidencias anonimizadas o muestras sintéticas durante el desarrollo.
- El docente valida las evidencias y conserva la responsabilidad profesional.

## 6. Criterios de experiencia
- Transparencia de la fuente y del estado de validación.
- Navegación consistente con el panel docente existente.
- Acciones reversibles y registro de cambios de configuración.
- Vistas de detalle antes de exportar.
- Mensajes claros ante datos incompletos o fuentes no verificadas.
- Separación visual y semántica entre dato oficial y propuesta.

## 7. Fuera de alcance inicial
- Libro de calificaciones oficial.
- Identidad, cuentas o expedientes de alumnado.
- Sincronización centralizada.
- Integraciones con plataformas externas.
- Corrección automática de expresión escrita.
- Cambios en el motor PAU.
