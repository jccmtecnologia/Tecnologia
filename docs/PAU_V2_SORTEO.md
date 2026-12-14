# PAU v2: comportamiento estadístico del sorteo

**Estado:** documentación del comportamiento implementado  
**Ámbito:** `PAU_CONV.makeExamV2().draw()` y `PAU_CONV.drawBlocksV2()`

## Resumen

El motor garantiza que el sorteo de problemas sea **factible, sin repeticiones y reproducible si se proporciona la misma secuencia determinista al generador aleatorio**. No garantiza que todas las asignaciones completas válidas tengan la misma probabilidad.

Esta distinción es intencionada y debe tenerse en cuenta antes de usar el motor para una convocatoria real. La configuración de prueba de esta PR es sintética: no define un modelo oficial ni una distribución oficial de bloques.

## 1. Selección de bloques: `drawBlocksV2`

La función recibe bloques con un peso positivo y un pool no vacío. En cada extracción selecciona un bloque con probabilidad igual a su peso dividido por la suma de los pesos de los bloques que todavía quedan. Después lo retira, por lo que no se repite.

Es un muestreo ponderado secuencial sin reemplazo (distribución de tipo Plackett–Luce para la secuencia ordenada). Por tanto:

- Los pesos influyen en la probabilidad de selección de cada bloque.
- Las probabilidades se recalculan después de cada extracción.
- Con pesos distintos, ni las secuencias ordenadas ni, en general, los subconjuntos resultantes son equiprobables.
- Esta función selecciona bloques; no establece por sí sola la probabilidad de cada problema de un examen.

## 2. Selección de problemas: `makeExamV2().draw()`

Los huecos se recorren en el orden de `SLOTS`. Para cada hueco:

1. Se consideran los identificadores de su pool que todavía no se han usado.
2. Se descartan los que impedirían completar los huecos restantes con problemas distintos.
3. Se elige uniformemente uno de los candidatos que siguen siendo factibles.
4. Se continúa con el siguiente hueco.

La comprobación de factibilidad se basa en un emparejamiento de huecos con problemas (camino de aumento). Evita que una elección temprana deje sin solución un hueco posterior y garantiza que el resultado completo no repita identificadores.

**No equivale a elegir uniformemente entre todas las asignaciones completas válidas.** La probabilidad de una asignación concreta es el producto de las probabilidades condicionales de sus elecciones sucesivas. En cada paso, esa probabilidad es (1 / |F_i|), donde (F_i) es el conjunto de candidatos factibles para el hueco (i), condicionado por las elecciones anteriores. Como el número de candidatos factibles puede variar entre prefijos y ramas, las asignaciones completas pueden tener probabilidades diferentes.

Cuando ninguna elección bloquea a los huecos posteriores, el comportamiento coincide con el sorteo voraz anterior: se elige entre los problemas libres del pool del hueco. Cuando hay solapamientos o exclusiones, el filtro de factibilidad restringe los candidatos para preservar la existencia de una solución completa.

Los pesos de los bloques no se usan como pesos de los problemas dentro de `makeExamV2().draw()`: una vez fijados los bloques y pools del escenario, la selección por hueco es uniforme entre sus candidatos factibles.

## 3. Reproducibilidad y límites

- Con la misma configuración, el mismo orden de huecos y la misma secuencia de valores de un `rng` determinista, el resultado es reproducible.
- El generador predeterminado es criptográficamente aleatorio; la reproducibilidad de pruebas se obtiene inyectando un `rng` determinista.
- La reproducibilidad no implica uniformidad estadística de las asignaciones completas.
- Las pruebas cubren factibilidad, ausencia de repeticiones, casos con pools solapados, exclusiones, imposibilidad y reproducibilidad. **No demuestran ni pretenden demostrar uniformidad global**.
- No debe interpretarse el resultado como una distribución oficial UCLM ni como una garantía de igualdad de probabilidad entre exámenes posibles.

## 4. Qué haría falta para obtener uniformidad global

Para muestrear uniformemente entre todas las asignaciones completas válidas habría que conocer, para cada candidato de cada hueco, cuántas completaciones válidas deja. La elección del candidato tendría que ponderarse por ese número de completaciones (o utilizar otro algoritmo cuya uniformidad se demuestre). El motor actual no calcula esos recuentos ni implementa esa garantía.

Cualquier cambio futuro con ese objetivo requerirá una especificación estadística explícita, pruebas de corrección del algoritmo y validación específica de sus propiedades probabilísticas. No se debe cambiar la implementación actual ni atribuirle esa propiedad por inferencia.

## 5. Criterio de uso

La implementación actual es adecuada para generar asignaciones válidas y reproducibles, respetando los pools y evitando repeticiones. Antes de utilizarla en una convocatoria real deberán aprobarse expresamente el escenario, los pools, los pesos y el criterio de distribución que se desea aplicar. Si se exige que todas las asignaciones completas válidas sean equiprobables, el algoritmo actual no satisface ese requisito.
