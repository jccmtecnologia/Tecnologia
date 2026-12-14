# F2 — Motor de evaluación bidireccional · Especificación

**Estado:** borrador de especificación (PR-M0). Documento solo de diseño: no autoriza implementar código, no cambia el alcance de F2.1-F2.3 ni modifica F1, PAU, catálogos, `build.py` ni pruebas.

**Origen:** sección «Capacidad futura aprobada — Motor de evaluación bidireccional» de [`docs/EDUCAPP-ROADMAP.md`](../EDUCAPP-ROADMAP.md) (commit `3565bdf`). Este documento concreta lo que allí queda «pendiente de especificación».

## 1. Decisiones del profesor (7 de diciembre de 2026)

| Tema | Decisión |
|---|---|
| Vías de implementación | Las cuatro: calculadora web, plantilla de hoja de cálculo, módulo F2 completo y exportación para EducamosCLM. |
| Orden | Especificación → motor puro → calculadora web → hoja de cálculo → módulo F2 → EducamosCLM. |
| Asignatura piloto | Tecnología e Ingeniería II (`clm-d83-2022/ti.json`, único catálogo `publicado`). |
| Interpretación de la nota objetivo | Configurable por el docente (§4.2). |
| Persistencia del módulo F2 | Exportar/importar archivo **y**, además, guardar en el navegador del docente todo el contenido del módulo: configuraciones, escenarios y etiquetas (§6.1). Sustituye a la decisión inicial del mismo día («solo exportar/importar»). La calculadora web (PR-M2) y la página del profesorado (F2.3) siguen sin almacenamiento de datos funcionales. |
| Mis evaluaciones (PR-M4, 8-12-2026) | Página propia, `tei2/profesorado/evaluaciones/`, que gestiona configuraciones, escenarios y etiquetas. La calculadora la alimenta con un botón «Guardar en Mis evaluaciones» que pasa el caso por el fragmento de la URL (la calculadora no escribe nada). Almacenamiento en `localStorage` detrás de un adaptador asíncrono, preparado para IndexedDB. Exportación en JSON y CSV de escenarios. Dos PR: M4a (página, almacén, enlace desde la calculadora) y M4b (exportar/importar y copia de seguridad). |
| Perfil de competencias clave (descriptores operativos) | Fase posterior, separada del motor (§9). |
| Calculadora web (PR-M2) | Página propia, `tei2/profesorado/calculadora/`, enlazada desde la página del profesorado; pesos iniciales iguales y editables, con aviso visible. |
| Plantilla de hoja de cálculo (PR-M3, 8-12-2026) | `.xlsx` con hojas Configuración, Grupo y Alumno; solo TI II; generada en el build sin dependencias y probada en la CI con LibreOffice Calc. |

Las decisiones marcadas como «abierta» en §10 siguen pendientes.

## 2. Propósito y límites

El motor ayuda al docente a explorar la relación entre los valores de los criterios de evaluación de una materia y una calificación:

- **Directo:** valores de los criterios → calificación resultante.
- **Inverso:** calificación objetivo → horquillas compatibles para los criterios pendientes.
- **Dinámico:** al fijar un criterio, se recalculan las horquillas de los demás.

Límites (heredados de `EDUCAPP-ROADMAP.md`, `README.md` y `PROPUESTA_FUNCIONAL.md`):

- El docente decide siempre; los resultados son propuestas, no calificaciones oficiales, ni predicciones.
- Sin identidades, grupos, expedientes ni datos personales del alumnado. El motor trabaja con un caso cada vez (un conjunto de valores), sin nombre. Las etiquetas libres del módulo F2 no deben contener nombres ni datos identificativos (§6.1).
- Independiente del motor de corrección PAU (`pau*.js`) y de los laboratorios.
- Los criterios proceden del catálogo curricular de la materia y versión. Las ponderaciones pertenecen a la configuración del docente, nunca al catálogo; no se importan de los Excel de ejemplo.

## 3. Entradas

### 3.1 Referencia curricular
`catalogo`: id y versión del catálogo (p. ej., `clm-d83-2022.ti` v0.2.0). El motor recibe la lista de criterios ya resuelta; no lee archivos.

### 3.2 Configuración del método (`educapp.metodo.v1`, propuesta)
```json
{
  "esquema": "educapp.metodo.v1",
  "catalogo": {"id": "clm-d83-2022.ti", "version": "0.2.0"},
  "escala": {"min": 0, "max": 10},
  "objetivo": {"modo": "redondeo", "paso": 1},
  "precision": 0.01,
  "criterios": [
    {"id": "clm-d83-2022.ti.cr.1.1", "peso": 10},
    {"id": "clm-d83-2022.ti.cr.1.2", "peso": 5}
  ]
}
```
- `peso`: número ≥ 0, en cualquier unidad (porcentajes, puntos…). El motor normaliza; no exige que sumen 100.
- Un criterio del catálogo que no figura en `criterios` no interviene.
- Peso 0: el criterio se muestra pero no interviene (aviso explícito).
- Peso negativo, no numérico o id inexistente en el catálogo: error.
- Suma de pesos = 0: error.

### 3.3 Caso
Valores fijados por criterio (`x_i` dentro de la escala) y, para el cálculo inverso, la nota objetivo.

## 4. Reglas de cálculo

Notación: `w_i` peso, `x_i` valor, escala `[a, b]` (por defecto `[0, 10]`), `W = Σ w_i`. F = criterios fijados; P = pendientes; `S_F = Σ_F w_i·x_i`; `W_P = Σ_P w_i`.

### 4.1 Directo
`N = Σ w_i·x_i / W`, solo si no hay pendientes. Con pendientes, el motor informa del rango alcanzable `[ (S_F + a·W_P)/W , (S_F + b·W_P)/W ]` y no inventa valores.

### 4.2 Interpretación de la nota objetivo (configurable)
El objetivo se convierte en un intervalo `[G_min, G_max]`:

| Modo | «7» significa | Parámetro |
|---|---|---|
| `exacto` | `[7, 7]` | — |
| `redondeo` | `[6,5; 7,5)` | `paso` (1 por defecto; 0,5 o 0,1 posibles) |
| `truncamiento` | `[7; 8)` | `paso` |
| `intervalo` | el que indique el docente | `min`, `max` |

Los extremos abiertos se tratan en el cálculo como cerrados y se avisa cuando una propuesta cae justo en el extremo abierto.

### 4.3 Compatibilidad
`R_min = G_min·W − S_F`, `R_max = G_max·W − S_F`.
`R_lo = max(R_min, a·W_P)`, `R_hi = min(R_max, b·W_P)`.
El objetivo es compatible si `R_lo ≤ R_hi`. Si no lo es, el motor:
- lo declara incompatible;
- indica el rango de notas alcanzable con los valores fijados (§4.1);
- no propone valores fuera de la escala.

### 4.4 Horquilla de cada pendiente *j*
- `mín_j = max(a, (R_lo − b·(W_P − w_j)) / w_j)`
- `máx_j = min(b, (R_hi − a·(W_P − w_j)) / w_j)`

Cada horquilla supone que los demás pendientes pueden tomar cualquier valor de la escala. **Las horquillas no son conjuntamente suficientes:** fijar a la vez todos los pendientes en su máximo puede superar el objetivo. Por eso el recalculo tras cada criterio fijado (§4.6) forma parte del funcionamiento normal.

### 4.5 Propuesta de referencia
Valor común `u` para todos los pendientes: el más próximo al valor nominal del objetivo dentro de `[R_lo/W_P, R_hi/W_P]`. Es una referencia explicable y editable, no una recomendación pedagógica.

### 4.6 Recalculo dinámico
Al fijar o cambiar `x_j`, el criterio pasa de P a F y se repiten §4.3-4.5. Al borrarlo, vuelve a P.

### 4.7 Redondeo de la presentación
Los cálculos se hacen sin redondear. Para mostrar: `mín` se redondea hacia arriba y `máx` hacia abajo a `precision`, para que todo valor mostrado sea compatible. Si con ello la horquilla queda vacía, se muestra el valor sin redondear y un aviso. La propuesta común se muestra en el múltiplo de `precision` más próximo dentro de su rango compatible; si ninguno cae dentro (p. ej. modo `exacto`, cuyo rango es un solo punto), se muestra el más próximo marcado como aproximado y con aviso.

### 4.8 Ejemplo de referencia (para las pruebas de PR-M1)
Pesos 30/30/20/20, escala 0-10, modo `exacto`, objetivo 7.
1. Criterio 1 = 8 → `R = 460`, `W_P = 70`; propuesta común 6,57; horquilla del criterio 2 = [2,0; 10]; criterios 3 y 4 = [0; 10].
2. Además criterio 2 = 5 → `R = 310`, `W_P = 40`; propuesta 7,75; criterios 3 y 4 = [5,5; 10].
3. Con modo `redondeo` (objetivo «7» = [6,5; 7,5]) y solo el criterio 1 = 8: propuesta común entre 5,86 y 7,29; criterio 2 = [0,33; 10].
4. Criterios 1 y 2 = 1 con objetivo 7 exacto: incompatible (nota máxima alcanzable 4,6).

Comprobación previa de las fórmulas (fuera del repositorio, no es una prueba del proyecto): 3.000 casos aleatorios de 2 a 5 criterios, comparando las horquillas con completados aleatorios compatibles; 0 valores compatibles fuera de horquilla y 0 casos incompatibles con solución.

## 5. Salida y explicabilidad
Para cada cálculo, el motor devuelve:
- entradas usadas (catálogo y versión, pesos normalizados en %, valores fijados, modo e intervalo del objetivo);
- estado: `compatible`, `incompatible` o `error`, con el motivo; `calculado` cuando no se indica objetivo (solo cálculo directo);
- rango alcanzable, horquilla por pendiente y propuesta común;
- avisos: criterios con peso 0, extremos abiertos, redondeos que vacían una horquilla;
- versión del motor y del esquema.

## 6. Arquitectura propuesta

| Pieza | Ubicación propuesta | Notas |
|---|---|---|
| Motor puro | `src/f2/motor/evaluacion.js` | Funciones puras, sin DOM, red ni almacenamiento; mismo patrón que `PAU_CONV.makeExam` (entradas explícitas, salidas deterministas). |
| Pruebas del motor | `tools/test_motor_evaluacion.py` (o equivalente) | Registrar en `tools/test_all.sh`, en `tools/ci/mapa_pruebas.json` y en `INVENTARIO_PRUEBAS.md` (CI_POLICY §7.5). |
| Calculadora web | `src/f2/calculadora.js` y `.css`; `build_calculadora()` en `build.py` → `dist/<asignatura>/profesorado/calculadora/` | Página propia (PR-M2): sin persistencia, sin red, CSP por huellas; embebe el motor y las competencias y criterios del catálogo. Interpretación por defecto: `redondeo`. |
| Plantilla de hoja de cálculo | `src/f2/motor/libro_xlsx.js` (`F2_LIBRO`, puro, sin dependencias; desde M6-A1 sustituye al generador Python de PR-M3, retirado en M6-A2), ejecutado con node por `tools/gen_libro_xlsx.js` desde `build_calculadora()` → `dist/descargas/<SID>_plantilla_evaluacion_criterios.xlsx`, enlazada desde la calculadora. M6-A3: Mis evaluaciones lo embebe y genera en el navegador el libro de cada escenario guardado (pesos, interpretación, paso, precisión, objetivo y valores del escenario en «Alumno/a 1», desde M6-C1-B como evidencias realizadas de la prueba «Escenario exportado»; 30, 60 o 120 filas; el nombre del escenario solo en Instrucciones; sin modelo disponible no se ofrece) | Mismas reglas que el motor (§4.2-§4.7, con la precisión elegida: 0,01, 0,1, 0,5 o 1) y la nota parcial y cobertura de `F2_PESOS.corteParcial`, con funciones estándar (sin LET, LAMBDA ni macros); M6-A2: avisos explícitos (suma de pesos 0, valores fuera de escala), criterios de peso 0 sombreados, peso exportado con aviso si se edita, grupo de N filas (60 por defecto) ampliable insertando filas encima de la fila final marcada; M6-C1 (`docs/F2/M6-C1_EVIDENCIAS.md`): hojas Plan (prueba × criterio con peso común) y Evidencias (estado realizada / no realizada / anulada, excepción como factor de 0,1 a 10 sobre el peso común con justificación obligatoria); los valores de Grupo se consolidan desde Evidencias y solo cuentan como fijados sin evidencias «no realizada» ni filas con errores; Alumno muestra la nota provisional, la cobertura y el estado de las evidencias de cada criterio; M6-C2 (`docs/F2/M6-C2_INCLUSION.md`): hoja Inclusión (catálogo global de consulta desde `src/f2/inclusion.json`, con fuentes del registro común y sin alumnado) y hoja Medidas (registro por alumno/a y criterio que Alumno muestra en N-R), sin efecto en ningún cálculo; determinista; recalcula al abrir. El docente guarda sus datos en su archivo. Compatibilidad: verificada automáticamente con LibreOffice Calc (CI); Excel (2007 o posterior) y Google Sheets no se verifican automáticamente, aunque el libro solo usa funciones estándar, validaciones de datos y formato condicional básico. M6-C1-B: el navegador comprime el paquete con `CompressionStream` (DEFLATE); si no lo ofrece, lo guarda sin comprimir (más grande, igual de válido). |
| Módulo F2 | Configuración `educapp.metodo.v1`, escenarios y etiquetas | Exportar/importar JSON (y CSV si se valida un caso) y persistencia local propia (§6.1). |
| EducamosCLM | Exportación CSV | Solo tras verificar el formato real de importación del cuaderno. |

Ninguna pieza toca `src/core`, `pau*.js`, `scorm.js`, `asignatura.json`, `lab.json` ni los catálogos. La guarda F2 (`tools/guarda_f2.py`) no se modifica.

### 6.1 Persistencia en el navegador (módulo F2)

**Ámbito.** Solo la página «Mis evaluaciones» del módulo F2 del motor (PR-M4a, `tei2/profesorado/evaluaciones/`). No se extiende a la página del profesorado (F2.3), a la calculadora web (PR-M2) ni a F1. Es una excepción acotada a la regla de F2 «sin escrituras en el almacenamiento del navegador», aprobada por el profesor para este módulo.

**Qué se guarda.** Todo el contenido del módulo:
- configuraciones del método (`educapp.metodo.v1`), varias y por materia;
- escenarios de trabajo: valores de criterios fijados, nota objetivo y modo de interpretación;
- etiquetas y notas libres que escriba el docente.

**Dónde y cómo (propuesta).**
- `localStorage`, con todas las claves bajo el prefijo propio `educapp.f2.motor.` y una clave índice con la versión de esquema (`educapp.f2.motor.v1`). Si el volumen lo exigiera, IndexedDB con el mismo espacio de nombres (decisión técnica de PR-M4).
- El módulo no lee ni escribe claves de la plataforma (`plat.*`), del simulacro PAU ni de los laboratorios, y no carga scripts del núcleo que escriban en el almacenamiento salvo decisión expresa (`plat.js` no; `skin.js` solo para las preferencias de apariencia `plat.style` y `plat.palette`, ver `docs/ARQUITECTURA_VISUAL.md`).
- Guardado automático tras cada cambio confirmado, con indicador visible de «guardado».
- Esquema versionado con migraciones explícitas. Un dato corrupto o de versión desconocida no se borra: se informa y se ofrece exportarlo tal cual.
- Si el almacenamiento no está disponible (navegación privada, cuota llena, bloqueo), el módulo funciona solo en memoria y lo avisa. Todo acceso va en `try/catch`.

**Intercambio con la calculadora (PR-M4a).** La calculadora no escribe nada: el botón «Guardar en Mis evaluaciones» abre `../evaluaciones/#caso=<base64url del JSON>` (formato `educapp.caso.v1`, `src/f2/motor/caso.js`: pesos, valores fijados, nota objetivo e interpretación, sin datos del alumnado). El fragmento (`#`) no se envía a ningún servidor. Mis evaluaciones valida el caso (esquema, catálogo, criterios, rangos, campos desconocidos), muestra una previsualización recalculada con el motor y solo guarda tras confirmar con un nombre; después limpia el fragmento. El mismo formato sirve para «Abrir en la calculadora», que lo valida antes de cargarlo y también limpia el fragmento.

**Almacén (PR-M4a).** `src/f2/motor/almacen.js`: API asíncrona sobre un soporte intercambiable (`localStorage` hoy; IndexedDB solo requiere otro soporte con el mismo contrato). Claves: índice `educapp.f2.motor.v1` (versión del esquema e ids), `educapp.f2.motor.cfg.<id>` y `educapp.f2.motor.esc.<id>`. Escrituras primero del elemento y después del índice; borrado primero del índice. Límites: nombre 80 caracteres, nota 500, 200 configuraciones y 500 escenarios. Un índice dañado o de otra versión deja la página en solo lectura sin modificar nada; un elemento ilegible o suelto se lista aparte sin tocarse; «Borrar todo» elimina solo claves `educapp.f2.motor.*`. Si el navegador no permite almacenar, la página funciona solo en memoria y lo avisa.

**Copia de seguridad, importación y CSV (PR-M4b).** `src/f2/motor/copia.js` (funciones puras) y, en `almacen.js`, `importar` y `volcado`.
- *Copia JSON* `educapp.f2.motor.copia.v1`: configuraciones y escenarios completos con la fecha, el catálogo y su versión; se puede exportar todo o un solo elemento (mismo formato). No incluye claves de almacenamiento ni preferencias de apariencia. Contiene lo que el docente escribió en nombres y notas, y la página lo avisa. Nombre de archivo: `F2_evaluaciones_<catálogo>_v<versión>_<huella>_<tipo>_<fecha>`.
- *Importación* (solo JSON): previsualización antes de tocar nada, con cada elemento clasificado como nuevo, ya igual, mismo identificador pero distinto (se añadiría como copia con identificador nuevo) o no válido. El docente elige «Añadir lo nuevo» (no modifica lo existente) o «Reemplazar todo» (confirmación en dos pasos); «Cancelar» no cambia nada. Se rechaza el archivo entero si es de otro formato o versión, de otro catálogo, un volcado «tal cual», trae campos desconocidos o supera los límites. Cada caso se revalida con el mismo validador que la calculadora. Si algo falla a mitad, se restaura el estado anterior.
- *CSV de escenarios* (no reimportables): «resumen» (una fila por escenario) y «detalle» (una fila por escenario y criterio, con peso, valor fijado, situación y horquilla). UTF-8 con BOM, separador «;», decimales con coma y protección frente a fórmulas (`=`, `+`, `-`, `@` y equivalentes anchos o con espacios previos). Un escenario que ya no se puede recalcular se marca «No recalculable».
- *Datos dañados o de otra versión*: no se importa ni se modifica nada; se ofrece «Descargar datos tal cual» (`educapp.f2.motor.crudo.v1`, volcado literal de las claves del módulo; tampoco es importable).
- Es una copia propia de Mis evaluaciones: no se integra en «Tu progreso» ni toca `backup.js` ni el núcleo.

**Control del docente.**
- Ver qué hay guardado y cuánto ocupa.
- Borrar un elemento o todo el módulo, con confirmación.
- Exportar todo como copia de seguridad e importar con previsualización y validación (esquema, versión, catálogo); importar nunca sobrescribe sin confirmación.

**Privacidad.**
- Los datos solo quedan en ese navegador: sin red (`connect-src 'none'`), sin sincronización ni servidor.
- Aviso permanente junto a las etiquetas libres: no escribir nombres ni datos identificativos del alumnado; el motor no los necesita.
- Aviso para equipos compartidos (aula, sala de profesores): borrar los datos al terminar.
- Riesgo residual: la aplicación no puede impedir que el docente escriba un nombre en una etiqueta. Queda documentado y se mitiga con los avisos anteriores.

## 7. Plan de PR (propuesta; cada una requiere autorización)

1. **PR-M0** · esta especificación y la reconciliación de `ROADMAP_Y_DECISIONES.md` y `ESPECIFICACION_TECNICA.md`. Solo `docs/`.
2. **PR-M1** · motor puro y sus pruebas (ejemplos de §4.8, casos límite de §3.2 y §4.3, redondeos de §4.7): `src/f2/motor/evaluacion.js` (`F2_MOTOR.calcular`) y `tools/test_motor_evaluacion.py`.
3. **PR-M2** · calculadora web piloto con el catálogo de TI II: `tei2/profesorado/calculadora/` y `tools/test_calculadora.py`.
4. **PR-M3** · plantilla de hoja de cálculo (.xlsx, piloto TI II): `tools/test_plantilla.py` (LibreOffice recalcula escenarios y se comparan con el motor web). El generador Python inicial se sustituyó por `src/f2/motor/libro_xlsx.js` (M6-A1) y se retiró en M6-A2.
5. **PR-M4** · módulo F2 «Mis evaluaciones», en dos PR (§6.1):
   - **PR-M4a** · página `tei2/profesorado/evaluaciones/`, formato del caso (`src/f2/motor/caso.js`), almacén en el navegador (`src/f2/motor/almacen.js`), botón «Guardar en Mis evaluaciones» y «Abrir en la calculadora»; `tools/test_evaluaciones.py`.
   - **PR-M4b** · copia de seguridad JSON (completa o de un elemento), importación con previsualización («Añadir lo nuevo» / «Reemplazar todo»), CSV de escenarios (resumen y detalle) y descarga «tal cual» de datos dañados (`src/f2/motor/copia.js`, `importar` y `volcado` en `almacen.js`; `tools/test_copia.py`). La migración de esquema queda para cuando exista una segunda versión.
6. **PR-M5** · exportación para EducamosCLM (tras verificar el formato).

Ampliar a otras materias consiste en usar su catálogo: el motor no cambia. Los catálogos en `borrador` (TECD, DESD, PROR, DSDO, DASP, TI I) pueden usarse con aviso visible de su estado; decisión abierta (§10).

## 8. Validación por PR (CI_POLICY)
- **PR-M0:** cambio solo documental (§7.4): diff limitado a `docs/**`, enlaces relativos existentes y revisión de contenido. La CI ejecuta la suite global igualmente; no se declara ninguna prueba funcional como PASS por este cambio.
- **PR-M1:** N1 pruebas del motor; N2 regresión F2 (`test_curriculo`, `test_profesorado`, guarda F2); N3 sin contratos afectados; N4 según CI.
- **PR-M2 en adelante:** N1-N3 de la pieza y de la página afectada; suite global antes de publicar.
- **PR-M4 (persistencia), además:** trampas de almacenamiento con control negativo (solo claves `educapp.f2.motor.*`; ninguna clave `plat.*`, PAU ni de laboratorios leída o escrita); ida y vuelta exportar → borrar → importar sin pérdidas; migración de esquema; datos corruptos y versión desconocida; almacenamiento no disponible y cuota llena; borrado parcial y total; ninguna petición de red. N3: comprobar que F1, PAU y F2.3 conservan sus claves intactas tras usar el módulo.

## 9. Fuera de alcance
- **Perfil de competencias clave** (tipo plantilla «Vilanchelo»: notas de materia ponderadas por descriptores operativos para obtener el grado de CCL, STEM, CD, etc.). Fase posterior: requiere ampliar los catálogos con las conexiones competencia específica → descriptores operativos del perfil de salida (versión nueva de cada catálogo, con cotejo) y notas de varias materias.
- Calificaciones oficiales, actas, cuaderno propio de alumnado, sincronización.
- Cambios en el motor PAU.

## 10. Decisiones abiertas
1. Agregación intermedia por competencia específica o por evaluación (trimestres) antes de la nota final.
2. Escalas por niveles (p. ej., rúbrica 1-4): equivalencia numérica configurable; las horquillas continuas de §4.4 serían una condición necesaria, no suficiente, y haría falta una comprobación discreta.
3. ~~Ubicación de la calculadora web~~: resuelta (página propia, §1).
4. Uso de catálogos en `borrador` en las herramientas.
5. ~~Generación de la plantilla~~: resuelta (en el build, §1).

## Referencias
- [`docs/EDUCAPP-ROADMAP.md`](../EDUCAPP-ROADMAP.md) — capacidad aprobada.
- [`PROPUESTA_FUNCIONAL.md`](PROPUESTA_FUNCIONAL.md), [`ESPECIFICACION_TECNICA.md`](ESPECIFICACION_TECNICA.md), [`ROADMAP_Y_DECISIONES.md`](ROADMAP_Y_DECISIONES.md).
- [`docs/engineering/CI_POLICY.md`](../engineering/CI_POLICY.md).
- Normativa de evaluación de Castilla-La Mancha: Orden 186/2022 (ESO) y Orden 187/2022 (Bachillerato), de 27 de septiembre. Localizadas, pendientes de cotejo literal: este documento no les atribuye reglas de ponderación.
