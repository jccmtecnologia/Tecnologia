# Separación de portales F1/F2: entrada docente

**Estado:** portales F1/F2 implementados, fusionados en PR #55 y desplegados; ampliación de navegación contextual en desarrollo en `feat/f1-f2-contexto-navegacion`.  
**Referencia de auditoría:** `main` en `207d114d6d4272544e65923d793e098f136d0295` (2026-12-09).

## 1. Decisión aprobada

Mantener la aplicación actual como entrada de F1 y añadir un espacio docente bajo el mismo despliegue de GitHub Pages:

- **F1:** `https://jccmtecnologia.github.io/Tecnologia/` — conserva su URL actual, portal y funcionalidades.
- **Portal docente:** `https://jccmtecnologia.github.io/Tecnologia/Docencia/` — nueva página de selección con dos accesos: F1 y F2.
- **Inicio F2:** `https://jccmtecnologia.github.io/Tecnologia/Docencia/F2/` — nueva página índice para las herramientas docentes ya generadas.

Se trata de tres rutas estáticas dentro de una única aplicación y un único despliegue; no son aplicaciones, backends ni instalaciones PWA independientes.

## 2. Situación técnica observada

En la referencia auditada:

- `build.py` genera `dist/index.html` como portal raíz y `dist/<asignatura>/index.html` como portales de asignatura.
- La página de mapa curricular F2.3 se genera en `dist/tei2/profesorado/index.html`.
- La calculadora se genera en `dist/tei2/profesorado/calculadora/index.html`.
- «Mis evaluaciones» se genera en `dist/tei2/profesorado/evaluaciones/index.html`.
- El portal de asignatura incorpora el enlace «👩‍🏫 Profesorado: mapa curricular de los laboratorios» mediante la variable `prof_link` en `build.py`.
- Las páginas F2 se generan a partir de los datos y módulos ya existentes; no es necesario duplicarlas ni trasladarlas para crear el índice.
- El workflow `.github/workflows/pages.yml` ejecuta `tools/test_all.sh` y solo publica `dist/` desde `main` cuando la suite termina correctamente.

El índice F2 obtiene las materias de `src/curriculo/inventario_docencia.json`, que actúa como inventario técnico único y se contrasta con todos los catálogos JSON. Las capacidades se registran cuando cada generador produce su página. Las columnas comunes y las capacidades disponibles (incluidas las exclusivas, como PAU) se construyen a partir de ese registro; no se mantienen rutas manuales por asignatura. Una nueva fila en la matriz Markdown, por sí sola, no incorpora una materia al build: debe añadirse también al inventario JSON y disponer de su catálogo curricular.

## 3. Alcance funcional

### 3.1 F1: conservar y limpiar la navegación

1. Mantener sin cambios la URL raíz y el portal de F1.
2. Mantener los portales de asignatura, laboratorios, simulacros, recursos, buscador y descargas.
3. Retirar del portal de asignatura el enlace explícito al mapa curricular F2 («👩‍🏫 Profesorado: mapa curricular de los laboratorios»).
4. No borrar ni mover las páginas F2 existentes: seguirán siendo accesibles mediante sus rutas actuales y desde el nuevo índice F2.

**Límite deliberado:** esta modificación no elimina el modo «Profesorado» integrado en el simulacro PAU (pestaña `#prof` y generación de exámenes/hojas). Es una función distinta que ya forma parte del simulacro F1, no el enlace al mapa curricular F2. Cualquier cambio en esa función requeriría ampliar expresamente el alcance.

### 3.2 Portal `/Docencia/`

Crear una página estática de entrada con dos enlaces principales:

- **F1 · Aprendizaje:** apunta a la raíz actual `../`.
- **F2 · Herramientas docentes:** apunta a `F2/`.

La página no debe exigir autenticación, crear perfiles ni almacenar datos funcionales. Debe utilizar rutas relativas compatibles con el prefijo de GitHub Pages `/Tecnologia/`.

### 3.3 Inicio F2 `/Docencia/F2/`

Crear una página estática con una fila por cada catálogo curricular registrado y columnas derivadas de las capacidades generadas (las capacidades comunes y las exclusivas aparecen solo cuando corresponda). El inventario procede de `src/curriculo/inventario_docencia.json` y se valida contra los JSON curriculares de `src/curriculo/`; el código y rótulo identifican la materia, aunque todavía no tenga página generada. Las cuatro columnas de acceso solo enlazan destinos que existan en el build:

- Avisos para el profesorado por materia, cuando exista `src/<asignatura>/f2/avisos.json` (no necesita el resto de F2).
- Mapa curricular / consulta docente por materia.
- Calculadora de evaluación por criterios por materia, cuando exista.
- Mis evaluaciones por materia, cuando exista.
- Nuevas herramientas F2 en el futuro, solo cuando estén implementadas y generadas.

Cada fila debe identificar la materia y la herramienta. El índice debe construirse dinámicamente durante el build a partir de los resultados de generación (`build_profesorado`, `build_calculadora` y `build_evaluaciones` o sus equivalentes), evitando mantener una segunda lista manual de rutas.

Los enlaces desde `/Docencia/F2/` a las rutas existentes deberán calcularse de forma relativa y comprobarse en las pruebas.

## 4. Archivos candidatos

La inspección de `main` apunta al siguiente conjunto mínimo:

| Archivo | Cambio previsto |
|---|---|
| `src/curriculo/inventario_docencia.json` | Fuente técnica única de código, asignatura, etapa, cursos, modelo de evaluación, ID curricular y carpeta de cada asignatura docente (esquema v2; el curso visible y el nombre se derivan en el build). |\n| `build.py` | Generar `Docencia/index.html` y `Docencia/F2/index.html`; registrar capacidades generadas por asignatura y construir la tabla; retirar el enlace curricular del portal F1. |
| `tools/test_portales_docencia.py` | Nueva prueba específica de generación, rutas y navegación de ambos portales. |
| `tools/test_all.sh` | Registrar la nueva prueba como obligatoria, sin omisiones silenciosas. |
| `docs/PORTALES_F1_F2.md` | Esta especificación y trazabilidad. |
| `docs/EDUCAPP-ROADMAP.md` | Enlazar la decisión aprobada y dejar constancia de su estado. |

La lista es una previsión basada en el árbol de `main`; se confirmará contra el HEAD de la rama de implementación antes de modificar código.

## 5. Exclusiones

No forman parte de este scope:

- Cambiar la URL pública actual de F1.
- Reorganizar o renombrar los directorios actuales de F1 o F2.
- Mover las páginas F2 existentes a nuevas rutas.
- Duplicar mapas, calculadoras, evaluaciones, laboratorios o motores.
- Modificar catálogos, correspondencias curriculares, cálculos, almacenamiento o datos.
- Cambiar el modo Profesorado del simulacro PAU.
- Modificar el manifiesto PWA, sus accesos directos, el service worker o el workflow de Pages salvo que una prueba demuestre una necesidad imprescindible.
- Incorporar autenticación, cuentas, perfiles, roles, backend o sincronización.
- Fusionar o publicar sin autorización expresa.

## 6. Criterios de aceptación

1. La URL raíz actual sigue generando y mostrando F1.
2. `/Docencia/` responde con una página válida y muestra exactamente los accesos principales a F1 y F2.
3. El acceso F1 desde Docencia vuelve a la raíz correcta, respetando el subdirectorio `/Tecnologia/`.
4. `/Docencia/F2/` muestra una tabla de seis columnas y exactamente siete filas, una por cada catálogo curricular incorporado, incluso si la asignatura no tiene página F1 ni herramientas F2.
5. Cada hipervínculo del índice F2 resuelve a una página existente; los destinos no generados se representan con `—`.
6. No aparece en el portal F1 el enlace explícito al mapa curricular F2.
7. Las rutas actuales de mapa, calculadora y Mis evaluaciones permanecen intactas.
8. El simulacro PAU de F1 no muestra la interfaz Profesorado; la vista docente equivalente se genera y enlaza exclusivamente desde F2.
9. No cambian los datos, el almacenamiento ni los motores F1/F2.
10. Las nuevas páginas funcionan en escritorio y móvil, son navegables por teclado y no introducen errores graves de accesibilidad.
11. El build y las pruebas específicas terminan correctamente; la suite obligatoria de CI no presenta fallos.

## 7. Plan de ejecución y validación

### Paso 0 — Preflight

- Consultar el HEAD actual de `main`, ramas, PR abiertas y CI.
- Crear una rama de implementación desde el HEAD exacto aprobado.
- Confirmar que no se ha incorporado trabajo concurrente que afecte a `build.py`, las pruebas o la generación de Pages.

### Paso 1 — Generación de portales

- Implementar en `build.py` la generación de `dist/Docencia/index.html`.
- Recoger durante el build las rutas F2 generadas por materia.
- Generar `dist/Docencia/F2/index.html` con una tabla derivada de esas rutas.
- Mantener rutas relativas y el funcionamiento bajo el subdirectorio de GitHub Pages.
- Evitar crear una segunda aplicación o una instalación PWA separada.

### Paso 2 — Limpieza de F1

- Dejar de insertar `prof_link` en el portal de asignatura.
- Mantener intactas las páginas F2 y el modo Profesorado del simulacro PAU.

### Paso 3 — Pruebas específicas

La prueba `tools/test_portales_docencia.py` deberá verificar como mínimo:

- existencia y contenido de las dos nuevas páginas;
- enlaces F1/F2 y resolución de sus destinos;
- presencia de los siete códigos de catálogo, incluso sin página generada, y enlaces únicamente a herramientas existentes;
- ausencia del enlace al mapa curricular en F1;
- conservación de las rutas F2 actuales y del modo Profesorado PAU;
- navegación básica, diseño móvil, desplazamiento horizontal propio de la tabla y accesibilidad de las páginas nuevas.

### Paso 4 — Regresión proporcional

- Ejecutar `python3 build.py`.
- Ejecutar la nueva prueba específica.
- Ejecutar las pruebas existentes de portales y F2 afectadas: `test_func`, `test_nucleo`, `test_profesorado`, `test_calculadora` y `test_evaluaciones`.
- Ejecutar la suite obligatoria `tools/test_all.sh` en CI conforme al workflow vigente. No se cambiará el workflow para este scope.
- Registrar explícitamente PASS, FAIL y OMITIDA; una prueba omitida no cuenta como superada.

### Paso 5 — Revisión y cierre

- Revisar diff y archivos afectados.
- Confirmar que no se han modificado módulos F1/F2 funcionales ni sus contratos.
- Informar de rama, commit, archivos, pruebas, resultados y duración observada.
- Abrir PR para revisión. No fusionar ni publicar hasta autorización expresa.

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Enlaces rotos por el prefijo `/Tecnologia/` o por mayúsculas/minúsculas | Usar rutas relativas y probarlas contra el servidor local de `dist/`. |
| Índice F2 desactualizado al incorporar nuevas materias | Generarlo a partir de las páginas F2 efectivamente creadas en cada build. |
| Eliminar por error una función docente del simulacro PAU | Limitar la retirada al enlace explícito del mapa curricular en el portal de asignatura y probar `#prof`. |
| Alterar datos o almacenamiento al reutilizar plantillas del portal | No tocar módulos funcionales; verificar que el índice solo navega y no guarda datos. |
| Introducir una nueva PWA o cambiar el destino de instalación | Mantener una única aplicación y no modificar el manifiesto ni los accesos directos en este scope. |

## 9. Estado de validación documental

- Decisión de arquitectura: **APROBADA**.
- Implementación de portales e inventario dinámico: **PR #55 fusionada** en `207d114d6d4272544e65923d793e098f136d0295`.
- CI de publicación sobre `main`: **SUCCESS**, build y deploy de GitHub Pages completados en el run [#480](https://github.com/jccmtecnologia/Tecnologia/actions/runs/48378660121).
- La ampliación de navegación contextual se documenta en el apartado 10 y se desarrolla en una rama independiente.

La aprobación de esta arquitectura no equivale a un PASS técnico. La ejecución deberá partir de una nueva consulta del estado real del repositorio y producir evidencia verificable.

## 10. Decisión aprobada — navegación contextual F1/F2

El profesorado que entra en F1 desde F2 conserva un contexto explícito en la URL (educapp_context=f2). Todas las páginas PWA de F1 (portal raíz, portales de asignatura, laboratorios y PAU) muestran una barra superior «Volver a Docencia F2» y propagan el marcador a los enlaces internos de F1. El contexto no se guarda en localStorage, sessionStorage ni cookies.

Los accesos desde /Docencia/, el índice /Docencia/F2/ y los mapas F2 a portales, laboratorios y simulacros PAU transmiten el marcador. El índice F2 y los módulos F2 quedan fuera del comportamiento visual de F1. Los enlaces a mapas, calculadoras, evaluaciones y herramientas PAU del profesorado no se añaden a la navegación de F1; el retorno contextual al índice F2 es la única excepción. El simulacro PAU de alumnado permanece en F1.

El componente solo modifica enlaces internos del despliegue y excluye rutas /Docencia/, /profesorado/, descargas, enlaces externos y enlaces de nueva pestaña. No es un control de autorización: las rutas siguen siendo accesibles directamente.

### Alcance y validación

- Generadores afectados: portal_page, build_lab y build_pau; enlaces de entrada en Docencia, índice F2 y mapa F2.3.
- Dependencias compartidas explícitas: src/core/js/contexto_f1.js y src/core/css/contexto_f1.css. Son el componente transversal de F1 y quedan como excepciones exactas en tools/guarda_f2.py; ningún otro archivo de src/core/ queda autorizado por esta excepción.
- Exclusiones: cambios en los motores PAU y de corrección, datos, almacenamiento funcional, manifiesto y service worker. La nueva vista docente reutiliza el motor existente sin modificarlo.
- Prueba obligatoria: tools/test_contexto_navegacion.py, integrada en tools/test_all.sh.
- Criterios: F1 directo sin barra; F1 desde F2 con barra en todas sus páginas; propagación por enlaces existentes y dinámicos; retorno con prefijo /Tecnologia/; F2 sin barra; enlaces externos y descargas intactos; PAU preservado.
- Estado de esta ampliación: implementación en rama feat/f1-f2-contexto-navegacion; pendiente de CI y revisión. No fusionada ni publicada.


## 11. Decisión aprobada — vistas PAU separadas por ámbito

- F1 conserva el simulacro PAU para el alumnado (simulacro, ejercicios extra y criterios), sin pestaña ni interfaz de preparación docente.
- F2 incorpora, por asignatura con PAU, una vista independiente en `/<asignatura>/profesorado/pau/` para generar exámenes, versiones y hojas imprimibles con solucionario y rúbrica. El índice F2 enlaza esa vista como capacidad docente.
- La vista docente reutiliza los bancos y motores PAU existentes; no duplica datos ni altera la corrección del simulacro.
- La separación es de navegación y presentación, no un mecanismo de seguridad: las rutas estáticas no autentican ni aplican roles.
- Posibilidad futura sin prioridad ni exigencia: valorar un elemento «Práctica PAU» para F1, independiente de las herramientas de preparación docente. No se incluye en esta implementación.
