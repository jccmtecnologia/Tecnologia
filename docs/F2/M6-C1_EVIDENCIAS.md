# M6-C1 — Especificación funcional de evidencias y consolidación por criterio

**Estado:** especificación funcional con las decisiones del 12-12-2026 (§2 bis). La implementación se autorizó por fases (C1-A libro, C1-B EducApp), cada una en su rama y PR, con fusión solo con CI en verde.  
**Ámbito:** F2 · libro Excel de evaluación generado por EducApp (M6-A).  
**Dependencias:** M6-A (exportación/generación del libro); modelo de ponderaciones y nota parcial EV-C1/EV-C2/EV-D1.  
**Separación:** M6-B es la capacidad futura de importar a EducApp los datos de un libro Excel cumplimentado. M6-C1 no implementa importación. M6-C2 abordará inclusión y ajustes pedagógicos.

## 1. Objetivo

Permitir que el docente registre varias pruebas/evidencias para un mismo alumno y criterio, asigne a cada prueba un peso dentro de ese criterio y obtenga una nota consolidada provisional que se actualice al incorporar nuevas evidencias.

La ponderación de evidencias es distinta de la ponderación curricular del criterio:

- **Peso curricular del criterio:** contribución del criterio a la calificación de la materia, gestionada por el motor existente.
- **Peso de la evidencia:** contribución de una prueba a la nota consolidada de un criterio concreto.

La suma de los pesos de las evidencias de un criterio no debe alterar el peso curricular de ese criterio.

## 2. Decisiones funcionales aprobadas

1. Un criterio puede tener varias evidencias/pruebas por alumno.
2. Una prueba puede evaluar varios criterios; su nota y su peso se registran por separado para cada criterio.
3. El docente define un peso común para el grupo y puede introducir excepciones individuales (opción C), expresadas como un factor que multiplica el peso común de esa evidencia (§2 bis).
4. La excepción individual debe ser explícita, visible y justificable; no sustituye silenciosamente el peso común.
5. La nota provisional se calcula con las evidencias realizadas hasta ese momento, normalizando sus pesos disponibles.
6. Las pruebas no realizadas no son cero, no entran en el denominador y no penalizan la nota provisional.
7. Cada nueva evidencia válida recalcula la nota provisional del criterio.
8. La nota consolidada por criterio alimenta la ficha Alumno y la tabla Grupo, manteniendo una única fuente de cálculo.
9. Nota provisional y cobertura/estado de evaluación son datos distintos: una nota provisional no convierte el criterio en completado.
10. No se aplica automáticamente ningún factor pedagógico o de adaptación en M6-C1. La inclusión y las medidas pedagógicas pertenecen a M6-C2 y no deben alterar notas por inferencia.
11. La revisión y decisión final corresponden al docente.

## 2 bis. Decisiones del 12-12-2026 (enmienda)

1. **Dónde se registran:** solo en el libro. EducApp genera las hojas «Plan» y «Evidencias»; no se crean ni cambian formatos guardados en el navegador (`educapp.caso.v1` y registros de Mis evaluaciones intactos). La importación sigue siendo M6-B.
2. **Plan:** tabla prueba × criterio con su **peso común**, definido una sola vez. Las filas de Evidencias obtienen el peso común del Plan; no se escribe por fila.
3. **Evidencias:** tabla larga (alumno, prueba, fecha, criterio, estado, nota, excepción, factor, peso efectivo, justificación, validación). Estados: **realizada**, **no realizada** (evidencia planificada aún pendiente para ese alumno) y **anulada**.
4. **Cuándo la nota cuenta como fijada:** la nota consolidada entra como valor del criterio en Grupo y Alumno cuando el alumno tiene al menos una evidencia realizada con peso efectivo positivo y **ninguna «no realizada»** en ese criterio. Hasta entonces se muestran la nota provisional y la cobertura del criterio, y el criterio sigue **pendiente** para la nota, las horquillas y la nota parcial.
5. **Excepción individual:** se expresa como **factor** que multiplica el peso común de esa evidencia y ese alumno (peso efectivo = peso común × factor) cuando «Aplicar excepción» = Sí. El factor está entre 0,1 y 10 y la justificación es obligatoria. Nunca multiplica la nota ni el peso curricular del criterio. Una excepción sin justificación o con factor fuera de rango invalida la fila y bloquea la consolidación de ese alumno y criterio con un aviso.
6. **Un solo tipo de libro:** todos los libros (plantilla estática y exportación desde Mis evaluaciones) incluyen Plan y Evidencias. Las celdas de criterio de Grupo dejan de ser entrada manual: son el resultado de la consolidación.
7. **Escenario exportado desde Mis evaluaciones:** sus valores se cargan como evidencias realizadas de «Alumno/a 1» en una prueba «Escenario exportado» con peso común 1, para que Grupo y Alumno los muestren como en M6-A.
8. **Cobertura del criterio:** Σ peso efectivo de las realizadas / Σ peso efectivo de las realizadas y no realizadas; las anuladas no cuentan.
9. **Alumno:** se conserva la columna «Valor manual» como **simulación** claramente rotulada; no escribe en Evidencias ni en Grupo. El cálculo intermedio de Alumno se traslada para que ninguna columna nueva lo pise (defecto detectado en el prototipo).

## 3. Modelo de datos funcional

Cada registro de evidencia debe identificar, como mínimo:

- alumno (identificador estable dentro del libro);
- prueba/actividad (identificador o nombre);
- criterio curricular (ID estable del catálogo);
- fecha, si se conoce;
- estado: realizada / no realizada / anulada;
- nota obtenida, solo cuando esté realizada;
- peso común de la prueba dentro del criterio (obtenido del Plan);
- indicador de excepción individual;
- factor individual, cuando la excepción esté activada (0,1 a 10);
- justificación de la excepción, obligatoria si está activada.

El peso efectivo de una evidencia será el peso común si no existe excepción, o el peso común multiplicado por el factor individual si la excepción está activada y es válida.

No inferir excepciones a partir de la situación personal, nacionalidad, diagnóstico o medida pedagógica del alumno.

## 4. Reglas de cálculo

Para un alumno y criterio determinados, considerar únicamente las evidencias realizadas, válidas y con nota numérica.

Sea nᵢ la nota de la evidencia i y pᵢ su peso efectivo. La nota provisional será:

**Nota criterio = Σ(nᵢ × pᵢ) / Σ(pᵢ)**

La fórmula se aplica solo si existe al menos una evidencia realizada con peso efectivo positivo.

Reglas complementarias:

- Las evidencias no realizadas o anuladas se excluyen completamente.
- No sustituir una evidencia no realizada por nota cero.
- Normalizar automáticamente los pesos entre las evidencias realizadas, conforme a la decisión aprobada.
- Los pesos planificados de pruebas futuras no reducen la nota provisional actual.
- Si no hay evidencias válidas, el criterio permanece sin nota (pendiente), no a cero.
- Si todas las evidencias realizadas tienen peso cero, mostrar error/estado no calculable; no producir una nota.
- Rechazar pesos negativos, notas fuera de la escala configurada, celdas vacías ambiguas y excepciones activadas sin factor válido o sin justificación.
- No redondear resultados intermedios; aplicar la precisión y regla de presentación definidas por el motor/libro.
- La cobertura del criterio y la cobertura curricular global se muestran separadas de la nota provisional. No inventar un porcentaje de cobertura basado solo en el número de pruebas: debe usar pesos/planificación explícitos si se define esa métrica.

### Ejemplo

| Evidencia | Nota | Peso | Estado |
|---|---:|---:|---|
| Examen | 6 | 30 % | Realizada |
| Proyecto | 8 | 50 % | No realizada |
| Práctica | 7 | 20 % | No realizada |

Nota provisional = 6,00, porque solo participa la evidencia realizada. Cuando se registra Proyecto, la nota se recalcula normalizando 30:50; cuando se incorpora Práctica, se recalcula con las tres evidencias.

## 5. Comportamiento del libro Excel

### 5.1. Hoja Evidencias

Debe ser el registro de detalle y permitir múltiples filas por alumno, prueba y criterio. No debe limitarse a una única columna de nota por criterio.

Columnas funcionales recomendadas:

1. Alumno.
2. Prueba/actividad.
3. Fecha.
4. Criterio (selector/ID).
5. Nota.
6. Estado de realización.
7. Peso común (del Plan, solo lectura).
8. ¿Aplicar excepción individual?
9. Factor individual (0,1 a 10).
10. Peso efectivo.
11. Justificación de excepción.
12. Nota/estado de validación.

Las fórmulas deben identificar de forma inequívoca la combinación alumno + criterio y agregar todas sus evidencias realizadas. Deben evitar referencias a filas fijas que fallen al ampliar el grupo o insertar evidencias.

### 5.2. Hoja Alumno

- La tabla superior de criterios muestra la nota consolidada provisional obtenida desde Evidencias.
- La nota no se introduce de nuevo manualmente en una segunda celda que compita con el cálculo.
- Si se mantiene una entrada manual de simulación, debe distinguirse visual y funcionalmente de la nota consolidada y no sobrescribir el registro de evidencias.
- Las medidas/sugerencias de inclusión previstas para M6-C2 no se implementan en esta fase.

### 5.3. Hoja Grupo

- Muestra por alumno y criterio la misma nota consolidada que la ficha Alumno.
- Grupo es una vista de resultados consolidados; no debe haber dos motores ni fórmulas divergentes.
- La edición de una evidencia debe reflejarse en Alumno y Grupo tras el recálculo del libro.

### 5.4. Configuración e Instrucciones

- Configuración define escala de notas y, si procede, el catálogo de pruebas y sus pesos comunes.
- Instrucciones explica que los pesos se definen dentro de cada criterio y que las excepciones individuales requieren activación explícita y justificación.
- El nombre del escenario se conserva únicamente en Instrucciones, conforme a la decisión previa de M6-A.

## 6. Interfaz de pesos comunes y excepciones (opción C)

- Cada combinación prueba + criterio dispone de un peso común para el grupo.
- La excepción individual se configura por alumno y evidencia/criterio mediante un factor sobre el peso común; no modifica el peso común del resto del grupo.
- La interfaz debe mostrar claramente peso común, excepción activada y peso efectivo.
- Si no se activa la excepción, el peso individual se ignora.
- Cambiar el peso común recalcula a los alumnos sin excepción; no sobrescribe sus excepciones activas.
- Toda excepción debe poder localizarse y revisarse.

## 7. Límites y exclusiones

Incluido:
- registro de múltiples evidencias;
- pesos comunes y excepciones individuales;
- cálculo provisional por criterio con evidencias realizadas;
- propagación coherente a Alumno y Grupo;
- validaciones y mensajes de estado.

Excluido:
- importar el libro cumplimentado de vuelta a EducApp (M6-B);
- sincronización bidireccional automática entre Grupo y Alumno;
- catálogo de situaciones pedagógicas, sugerencias de inclusión y factores de ajuste (M6-C2);
- cambios en el motor curricular de pesos de criterios;
- integración con EducamosCLM;
- cambios en F1, PAU o modelos FP;
- persistencia externa o backend.

## 8. Criterios de aceptación

1. Se pueden registrar al menos tres pruebas distintas para el mismo alumno y criterio.
2. Una prueba puede asociarse a varios criterios con pesos/notas independientes.
3. El peso común se aplica a todo el grupo cuando no hay excepción.
4. Una excepción individual afecta solo al alumno y evidencia correspondientes.
5. Una excepción inválida bloquea el cálculo afectado con mensaje explícito.
6. Con una sola evidencia realizada, la nota provisional coincide con su nota, aunque existan pruebas futuras no realizadas.
7. Al marcar una segunda evidencia como realizada, la nota se recalcula con los pesos de las realizadas normalizados.
8. Las evidencias no realizadas no se convierten en cero ni penalizan.
9. Sin evidencias válidas, la nota queda pendiente y no se presenta como cero.
10. Evidencias realizadas con suma de pesos cero producen estado no calculable, nunca una nota ficticia.
11. Alumno y Grupo muestran el mismo resultado calculado para cada alumno y criterio.
12. Modificar una evidencia actualiza ambas vistas tras recálculo.
13. La nota provisional no marca automáticamente el criterio como completado ni modifica su peso curricular.
14. Los libros con 30, 60 y 120 alumnos funcionan, y la ampliación prevista no rompe las fórmulas.
15. Las fórmulas se recalculan correctamente en LibreOffice; la compatibilidad con Excel y Google Sheets debe probarse por separado y no darse por supuesta.
16. No se introducen cambios en F1 ni en otros módulos F2 fuera del scope.

## 9. Plan de pruebas proporcional

### Nivel 1 — pruebas específicas obligatorias
- cálculo con una, dos y tres evidencias;
- pesos comunes;
- excepción individual activada/desactivada;
- evidencia no realizada/anulada;
- peso cero, pesos negativos y suma cero;
- nota vacía o fuera de escala;
- prueba asociada a varios criterios;
- recálculo al cambiar estado, nota o peso;
- coherencia Alumno ↔ Grupo.

### Nivel 2 — regresión del libro M6-A
- conservar las cuatro hojas originales y sus funciones;
- conservar selección individual y fórmulas existentes;
- grupos de 30, 60 y 120 filas;
- ampliación de grupo;
- exportación/generación de libro y escenarios previos.

### Nivel 3 — integración/contratos
- estructura del catálogo curricular y sus IDs;
- contrato de pesos efectivos por criterio con el motor existente;
- no modificar los pesos curriculares al cambiar pesos de evidencias;
- compatibilidad de las hojas Alumno y Grupo.

### Nivel 4 — regresión global
No ejecutar automáticamente por tratarse de una modificación aislada del libro F2; aplicar la política de CI selectiva. Suite global obligatoria en los hitos establecidos y antes de producción.

Cada ejecución debe informar pruebas PASS/FAIL/OMITIDA, motivo de omisiones, duración, archivos y riesgos. Una prueba no ejecutada no equivale a PASS.

## 10. Dependencias y riesgos

- Auditar el generador único JavaScript de M6-A (src/f2/motor/libro_xlsx.js) antes de modificarlo.
- Identificar las fórmulas actuales de Alumno y Grupo y decidir un origen canónico para la nota consolidada.
- Verificar la compatibilidad de fórmulas entre LibreOffice, Excel y Google Sheets.
- Evitar referencias a rangos fijos o fórmulas duplicadas por hoja.
- No convertir factores pedagógicos en ponderaciones de calificación sin decisión explícita y justificación.
- No diseñar M6-B como una importación genérica hasta definir validación, previsualización, conflictos, versión del libro y trazabilidad.

## 11. Secuencia propuesta

1. Revisar esta especificación y cerrar dudas funcionales.
2. Auditar el generador actual y preparar un diseño técnico acotado.
3. Implementar M6-C1 en una rama y PR independientes.
4. Validar pruebas específicas y regresión del libro.
5. Revisar diff e informe de CI antes de cualquier fusión.

**No se autoriza implementación, fusión ni publicación por la mera existencia de esta especificación.**
