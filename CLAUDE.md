# CLAUDE.md — reglas de trabajo en este repositorio

Instrucciones para las sesiones de Claude que trabajan en `jccmtecnologia/Tecnologia` (EducApp · Labs de Tecnología CLM). Resumen operativo; en caso de duda mandan:

- [`PROTOCOLO_TRABAJO_EDUCAPP.md`](PROTOCOLO_TRABAJO_EDUCAPP.md): autoridad de las decisiones, autorizaciones y flujo.
- [`docs/engineering/CI_POLICY.md`](docs/engineering/CI_POLICY.md): validación proporcional (N1–N4) y uso de la CI.
- [`docs/engineering/INVENTARIO_PRUEBAS.md`](docs/engineering/INVENTARIO_PRUEBAS.md) y `tools/ci/mapa_pruebas.json`: qué pruebas activa cada archivo.

Idioma de trabajo: español (commits, PR, documentación y respuestas).

## 1. Antes de modificar

- Partir de `origin/main` actualizado, en una rama propia por PR. No tocar ramas ajenas al trabajo autorizado.
- Revisar PR abiertas, su diff y los commits de referencia. Identificar los archivos afectados, sus dependencias y las pruebas que activan (mapa de pruebas).
- Las decisiones del usuario que aún falten se preguntan juntas, en un formulario con opciones, contexto y una respuesta abierta. La opción recomendada va primero.

## 2. Separación F1/F2 y guarda

- **F1:** núcleo (`src/core/`), laboratorios, simulacro PAU. **F2:** evaluación docente (catálogos `src/curriculo/`, `src/<sid>/f2/`, página `src/f2/`).
- `tools/guarda_f2.py` (estricta en CI) impide que una rama F2 toque rutas protegidas de F1. También impide que una misma rama cambie la página F2 (`src/f2/`) y sus datos (`src/curriculo/`, `src/<sid>/f2/`). Cuando un trabajo necesita ambas cosas, se divide en PR sucesivas: primero el núcleo o la página, luego los datos.
- `build.py` es compartido: solo se toca cuando sea imprescindible, y mantiene la generación genérica de páginas F2 (todo `src/<sid>/f2/correspondencias.json`).

## 3. Pruebas nuevas y validación local

- Toda prueba nueva entra **en la misma PR** en `tools/test_all.sh`, en `INVENTARIO_PRUEBAS.md` y en `tools/ci/mapa_pruebas.json` (regla que la activa y grupo de `grupos_ci`). Debe usar un puerto propio y escribir en `shots/` con un prefijo propio.
- Antes de subir, ejecutar en local (Chrome: `/usr/bin/google-chrome --no-sandbox`):
  - la prueba específica del cambio;
  - `tools/ci/test_seleccionar_pruebas.py` si cambia el mapa o se añade una prueba;
  - `tools/test_guarda_f2.py` si cambian rutas F1/F2;
  - `test_backup`, `test_aislamiento`, `test_motor_evaluacion` y `test_pesos` si cambia la lista de páginas o asignaturas con F2.
- Fallo local conocido que no se arregla aquí: `test_profesorado` a 390 px (desbordamiento de `curriculo`). También falla en `main` en local y pasa en CI.
- Estados de una comprobación: `PASS`, `FAIL`, `OMITIDA`, `NO APLICA`. **Una prueba omitida nunca es un PASS.**

## 4. CI, fusión y publicación

- Cada push lanza la suite global repartida en los grupos paralelos de `grupos_ci`, más su `puerta` (unos 14 min). `deploy` depende de `build` (selector y `dist/`) y de la `puerta` (ver `docs/engineering/CI-OPT-01_FASE3_PARALELIZACION.md` §6). Una prueba nueva va en un grupo; si el grupo pasa de unos 12 min, conviene repartirlo.
- En una rama de trabajo, un push nuevo cancela el run anterior de esa rama. En `main` el run en curso no se cancela, y queda como mucho uno en espera. Conviene agrupar los commits antes de subir.
- Fusionar solo con el CI del **último SHA** de la rama en verde, usando el SHA exacto de la cabeza. **No fusionar mientras corre el CI de `main`.** Después de fusionar, comprobar que el CI de `main` y el `deploy` terminan en verde.
- No modificar `.github/workflows/pages.yml`, `tools/test_all.sh`, el núcleo, TI I, TI II, PAU ni F2 fuera del scope autorizado.
- **Parar y preguntar** si hay que tocar algo de lo anterior sin autorización, si hay que cambiar una decisión ya aprobada o si el CI sigue en rojo tras dos intentos de corrección.
- Al informar, distinguir: propuesta, implementación, validación local, validación CI, PR abierta, aprobada, fusionada y publicación. No declarar una validación sin evidencia (run, SHA, recuento).

## 5. Delegación entre modelos y subagentes

La sesión principal (Opus) diseña, decide, revisa y fusiona. Puede delegar en subagentes las tareas mecánicas que no exigen criterio de diseño:

| Tarea | Subagente | Modelo | Esfuerzo |
|---|---|---|---|
| Vigilar un run de CI y resumir su resultado (RESUMEN, FALLAN, duración) | sí | Sonnet | bajo |
| Analizar registros de muchos runs y tabular resultados | sí | Sonnet | medio |
| Registrar documentación derivada (inventario, LEEME, tablas de estado, planes del proyecto) a partir de un contenido ya decidido | sí | Sonnet | medio |
| Ediciones repetitivas con un patrón dado (recuentos, listas, mapas) | sí | Sonnet | medio |
| Búsquedas amplias en el repositorio | sí (`Explore`) | Sonnet | medio |
| Diseño de laboratorios, pedagogía, cambios en build, núcleo, F2 o CI, revisión de diffs y decisión de fusionar | no | Opus (sesión principal) | alto |

- Al delegar, se da al subagente el objetivo, los archivos exactos y el criterio de terminado. Lo que devuelve se revisa antes de hacer commit: el subagente no fusiona ni publica.
- No se delega en un modelo más caro que el de la sesión principal salvo petición del usuario.

## 6. Continuidad entre conversaciones

- El estado de cada trabajo largo se guarda en un plan del proyecto (p. ej. `claude/plan-<asignatura>.md`): decisiones tomadas, PR y runs, y lo pendiente. Se actualiza al cerrar cada fase.
- Para empezar una asignatura nueva, mejor una conversación nueva que parta de este archivo, del plan de la asignatura y de los documentos de `docs/`. Seguir una conversación muy larga cuesta más contexto en cada mensaje.

## 7. Trabajo preparado por otros asistentes (ChatGPT)

- Las tareas de consulta en fuentes oficiales (cotejo de catálogos con el DOCM, registro de fuentes, propuestas de fuentes de consulta, datos orientativos que caducan) pueden llegar ya preparadas en **PR borrador** con rama `chatgpt/<tarea>-<sid>` y título que empieza por `[ChatGPT]`, y con un informe en `docs/investigacion/<tarea>-<sid>.md`.
- Al empezar una asignatura o un laboratorio, buscar primero esas PR y esos informes (`docs/investigacion/`). Se revisan como cualquier otra contribución: diff, validadores y CI. Las dudas del informe se pasan al formulario del profesor. No se fusionan sin su autorización.
