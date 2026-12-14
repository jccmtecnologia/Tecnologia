# PR-03 · Especificación de implementación de F2.3

**PR:** [#13 — F2.3: página independiente de consulta para profesorado](https://github.com/jccmtecnologia/Tecnologia/pull/13)  
**Rama:** `f2/pr-03-pagina-profesorado`  
**Base prevista:** `main`  
**Estado:** especificación; no implica que la implementación esté realizada ni autoriza la fusión.

## 1. Actividad

Construir una página web estática de consulta para el profesorado de Tecnología e Ingeniería II (2.º de Bachillerato) que permita interpretar, de forma trazable y prudente, cómo se relacionan los criterios y saberes del currículo de Castilla-La Mancha con las actividades disponibles en los laboratorios digitales del proyecto.

La página debe ayudar a responder:
- ¿Qué criterios y saberes contempla el currículo?
- ¿Qué laboratorios tienen una correspondencia propuesta con cada criterio?
- ¿Qué componentes concretos se trabajan y cuáles quedan fuera?
- ¿Qué tipo de evidencia podría aportar una actividad y cuáles son sus límites?
- ¿Qué información técnica debe tenerse en cuenta al usar los paquetes SCORM en EducamosCLM?

No es un cuaderno de evaluación, un libro de calificaciones, una herramienta de programación didáctica ni un sustituto de EducamosCLM.

## 2. Fuentes de datos: única fuente de verdad

Consumir en tiempo de build, sin duplicar ni reescribir manualmente sus contenidos:

1. `src/curriculo/clm-d83-2022/ti.json`
   - Catálogo curricular versionado: competencias específicas, criterios de evaluación, bloques y saberes básicos.
   - Respetar IDs, jerarquía, orden, textos, referencias y estado de verificación.
2. `src/tei2/f2/correspondencias.json`
   - Correspondencias entre actividades y criterios.
   - Respetar `estado`, `validacion`, `alcance`, `trabaja`, `noTrabaja`, justificación, evidencia potencial y datos SCORM.

No inferir correspondencias a partir del nombre del laboratorio, del bloque PAU o de similitudes léxicas. No generar relaciones automáticas. No convertir propuestas en validadas. Si un elemento no tiene correspondencia, mostrar «Sin correspondencia registrada», no «No trabajado».

La página debe dejar visible que el catálogo curricular y las correspondencias tienen versión y estado. En el caso actual, las correspondencias están en borrador y sus relaciones tienen estado de propuesta. La página no debe ocultarlo.

## 3. Estructura y navegación

Crear una ruta independiente `tei2/profesorado/` dentro de la salida publicada de TEI II, con recursos propios. La ubicación final debe respetar la estructura real del build; antes de implementarla, inspeccionar `build.py` y los portales existentes y justificar la ruta elegida.

Vistas mínimas:

### 3.1 Resumen
- Número de competencias, criterios, bloques y saberes cargados desde el JSON.
- Número de laboratorios/actividades con correspondencias registradas.
- Aviso claro sobre el estado de borrador/propuesta de las correspondencias.
- Enlace de retorno al portal de Tecnología e Ingeniería II.

### 3.2 Currículo
- Competencias específicas.
- Criterios de evaluación agrupados por competencia cuando los datos permitan esa relación.
- Bloques y saberes básicos en su orden original.
- Identificador estable y código legible.
- Referencia normativa y páginas cuando existan.
- No resumir ni alterar el texto oficial.

### 3.3 Cobertura por criterio
Para cada criterio:
- Texto y código oficial.
- Correspondencias registradas y actividad/laboratorio al que pertenecen.
- Estado de cada correspondencia (propuesta/validada, según el dato real).
- Alcance parcial o amplio.
- Componentes trabajados.
- Componentes no trabajados y motivo.
- Justificación.
- Evidencia potencial, autoevaluación y límites.

### 3.4 Cobertura por laboratorio/actividad
Vista inversa: seleccionar un laboratorio y mostrar sus correspondencias, criterios y detalles. Identificar las actividades por sus IDs de datos, no por etiquetas inventadas.

### 3.5 SCORM
Vista separada de `scorm`:
- Actividad SCORM.
- Criterios recomendados.
- Datos técnicos comunicados por el paquete.
- Campo `comprobada` mostrado como no comprobado cuando sea null.
- Advertencia visible: el paquete comunica una nota global, no notas desglosadas por criterio; la recomendación curricular no acredita que EducamosCLM permita asignar esa nota a varios criterios de manera independiente.
- No sumar, repartir ni duplicar una nota SCORM entre criterios.

## 4. Semántica pedagógica obligatoria

Distinguir siempre:

1. **Correspondencia curricular:** relación razonada entre una actividad y un criterio.
2. **Evidencia potencial:** tipo de resultado que la actividad podría producir.
3. **Evidencia real:** resultado de un instrumento aplicado a un alumno concreto; esta página no la recoge.
4. **Logro del criterio:** juicio docente a partir del conjunto de evidencias; esta página no lo calcula.

Tipos de evidencia se presentan con las etiquetas del modelo, sin agregarlas ni convertirlas en una escala:
- `ninguna`
- `autoevaluacion`
- `objetiva-autoadministrada`
- `objetiva-controlada`

La interfaz debe explicar que una actividad autocorregida o un resultado SCORM no demuestran por sí solos el logro de un criterio. La evidencia potencial no equivale a evidencia real ni a calificación.

Alcances:
- `parcial`: cubre solo parte de los componentes del criterio.
- `amplia`: cubre ampliamente los componentes abordables en la plataforma, pero no equivale a cobertura completa del criterio.
- No introducir ni mostrar `completo` como valor.
- No reinterpretar el dato fuente para elevar el alcance.

## 5. Interacción y exportación

- Filtros en memoria por criterio, bloque, laboratorio y estado; no persistir filtros.
- Búsqueda textual local opcional.
- Impresión mediante hoja de estilos `@media print`, con navegación y controles ocultos y encabezados comprensibles.
- Exportación CSV de la vista filtrada y/o de las correspondencias completas.
- CSV en UTF-8; incluir IDs estables, versión de catálogo y versión de correspondencias, estado y campos suficientes para interpretar la relación.
- Escapar correctamente comillas, separadores y saltos de línea.
- Mitigar CSV/formula injection: neutralizar celdas que, tras espacios/caracteres de control iniciales, comiencen por `=`, `+`, `-` o `@`; no confiar en que el consumidor del CSV las tratará como texto.
- El CSV no incluirá datos personales porque el modelo no debe contenerlos.

## 6. Arquitectura y seguridad de datos

- Página estática; sin backend, API, sesión ni servicios externos.
- Generar datos embebidos o un JSON estático desde los dos ficheros fuente en el build.
- JavaScript y CSS propios, aislados de los motores del alumnado.
- **No cargar `plat.js`, `nav.js`, `backup.js`, `pwa.js` ni código de laboratorio.** Única excepción (decisión del profesor, ver `docs/ARQUITECTURA_VISUAL.md`): el sistema visual común (`skin.js`, `rough.js`, `settings.js` y `sketchy.js`), con el selector sin copia de datos (`data-keys` vacío).
- No leer, escribir, enumerar ni borrar `sessionStorage`, IndexedDB, cookies ni Cache Storage, ni en `localStorage` ninguna clave que no sea de apariencia: solo se leen `plat.style`, `plat.palette` y las claves heredadas `plat.theme` y `mt_theme`, y solo se escriben `plat.style` y `plat.palette`.
- No incluir identidad, nombres, grupos, notas, intentos, respuestas ni evidencias individuales.
- No añadir telemetría ni peticiones de red externas.
- La interfaz debe funcionar sin conexión una vez cargados los recursos estáticos y quedar correctamente incluida en el service worker si el build lo requiere.

## 7. Diseño y accesibilidad

- Idioma español (`lang="es"`).
- Diseño coherente con la identidad visual existente, sin importar el runtime del alumnado.
- Responsive, utilizable en móvil y escritorio.
- Navegación por teclado, foco visible, etiquetas asociadas, estructura semántica y contraste suficiente.
- No depender exclusivamente del color para indicar estado.
- Los textos de advertencia pedagógica y SCORM deben estar visibles, no escondidos en tooltips.

## 8. Integración con build y publicación

- Inspeccionar cómo `build.py` descubre y publica asignaturas, portales y recursos.
- Integrar la nueva página en el punto mínimo necesario, sin refactorizaciones generales.
- Añadir sus archivos al inventario del service worker cuando corresponda.
- Evitar modificar HTML/JS/CSS de laboratorios existentes.
- No modificar `src/core/js/plat.js` ni cargarlo desde esta página.
- No alterar salidas PAU, congelaciones, bancos, laboratorios, SCORM ni claves de almacenamiento.

## 9. Pruebas obligatorias

Añadir pruebas automatizadas proporcionadas al proyecto:

1. **Datos:** la página/build carga los JSON reales y muestra sus IDs, versiones y estados; no contiene catálogos duplicados.
2. **Integridad:** cada correspondencia referencia un criterio existente; la UI conserva estados y alcance del origen.
3. **No invención:** criterio sin correspondencia se presenta como «Sin correspondencia registrada».
4. **SCORM:** null en `comprobada` se presenta como no comprobado; no hay reparto de nota por criterio.
5. **Almacenamiento:** instrumentar/aislar APIs del navegador para que cualquier acceso a `localStorage`, `sessionStorage` o IndexedDB desde el código docente haga fallar el test. Comprobar también que no se cargan scripts de runtime del alumnado.
6. **CSV:** probar comillas, saltos, tildes, separadores y payloads que comiencen por `=`, `+`, `-`, `@` con espacios/caracteres de control.
7. **Regresión:** ejecutar la suite completa, build y pruebas existentes. Comparar las salidas PAU y comprobar que no cambian claves ni comportamiento de almacenamiento.
8. **Service worker:** verificar que la página y recursos se precachean o actualizan correctamente según la estrategia existente.

No basta con una inspección visual o con que el build termine sin errores.

## 10. Archivos y alcance de cambios

Se esperan, si la arquitectura lo confirma:
- Página HTML de profesorado.
- JS y CSS específicos de F2.3.
- Cambio acotado en `build.py` para generar/publicar la página.
- Cambio acotado en la lista de recursos del service worker, si procede.
- Pruebas automatizadas.
- Documentación de uso y limitaciones.

No crear nuevos esquemas curriculares ni alterar los JSON de entrada. Si para completar la tarea se considera imprescindible cambiar alguno de los ficheros protegidos, detenerse y explicar por qué antes de hacerlo.

## 11. Secuencia de trabajo para la implementación

1. Inspeccionar el estado actual de la rama y leer los dos JSON completos, `build.py`, pruebas de build, estructura de TEI II y service worker.
2. Proponer un plan de archivos y explicar la ruta de publicación antes de editar.
3. Implementar la página mínima funcional y su renderizado desde los JSON.
4. Añadir vistas, filtros, impresión y CSV.
5. Integrar build/service worker con cambios mínimos.
6. Añadir y ejecutar pruebas de datos, semántica, almacenamiento, CSV y regresión.
7. Ejecutar validadores y CI.
8. Revisar el diff completo y resumir archivos, pruebas, riesgos y limitaciones.

Si falta información, un dato no existe o el esquema no permite una vista, no inventarlo: documentar la limitación y detenerse si afecta a un requisito esencial.

## 12. Definición de terminado

PR-03 estará listo para revisión cuando:
- La página esté publicada en la ruta documentada y funcione.
- Todas las vistas lean los JSON versionados y conserven sus estados.
- Las advertencias pedagógicas y SCORM sean inequívocas.
- Filtros, impresión y CSV funcionen y estén probados.
- No exista acceso a almacenamiento del navegador más allá de las preferencias de apariencia (`plat.style`, `plat.palette`) ni dependencia del runtime del alumnado.
- No haya cambios colaterales en PAU, laboratorios, SCORM o datos congelados.
- Build, pruebas y CI estén verdes.
- El PR incluya capturas o una descripción verificable de la página y un resumen del diff.

**El PR seguirá en borrador hasta completar revisión. No fusionar.**
