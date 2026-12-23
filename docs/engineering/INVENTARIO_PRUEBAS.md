# Inventario de pruebas y matriz de activación

**Referencia observada:** `main` en `4389bd097fff4c70af97e427230157692fef0b44` (14-12-2026; antes de TIN1-F2)  
**Estado:** documento descriptivo. Las secciones 1–3 son **hechos observados**; la sección 4 es una matriz **experimental/propuesta** usada únicamente para calcular la selección sombra de CI-OPT-01. No controla ni reduce la ejecución real del workflow.

Política de referencia: [`CI_POLICY.md`](CI_POLICY.md). Diseño de CI selectiva: [`CI-OPT-01_PROPUESTA.md`](CI-OPT-01_PROPUESTA.md).

## 1. Cómo se ejecutan hoy las pruebas [Observado]

- **Punto de entrada único en local:** `tools/test_all.sh`. En CI (desde el 13-12-2026, CI-OPT-01 fase 3), `.github/workflows/pages.yml` ejecuta en **cada push a cualquier rama** (y con `workflow_dispatch`) la misma lista repartida en los grupos de `grupos_ci`. Cada grupo corre en su runner con `tools/ci/ejecutar_grupo.py`, que aplica las mismas reglas: `build.py` y `gen_claves_pau.py` antes, prueba ausente = FALLO. Un trabajo `puerta` exige todos los grupos. El entorno CI usa `F2_GUARDA_ESTRICTA=1`, Python 3.12, Node 24, Playwright con el Chrome del runner (`/usr/bin/google-chrome`), `poppler-utils` (`pdfinfo`), `sympy`, `numpy` y `axe-core@4`.
- **Orden de `test_all.sh`:**
  1. `python3 build.py` → `dist/` y `out/`. El build ya valida y se detiene ante errores de `validar_pau.py` (configuración, convocatorias, congelación de 2025-26), `validar_curriculo.py` y `validar_correspondencias.py`.
  2. `python3 tools/gen_claves_pau.py` → comprueba las claves de 174 problemas con las soluciones publicadas y **reescribe `src/tei2/pau_claves.json`** (archivo versionado).
  3. 71 pruebas Python en serie, en este orden: `test_func`, `test_neumatica`, `test_automaticos`, `test_materiales`, `test_alterna`, `test_digital`, `test_estructuras`, `test_secuencial`, `test_ligeros`, `test_nucleo`, `test_validar_pau`, `test_convocatorias`, `test_pau_v1`, `test_makeexam`, `test_pau_multiconv`, `test_curriculo`, `test_catalogos`, `test_inventario_docencia`, `test_avisos`, `test_avisos_web`, `test_guarda_f2`, `test_profesorado`, `test_tei1_f2`, `test_portales_docencia`, `test_contexto_navegacion`, `test_fuentes`, `test_fuentes_enlaces`, `test_tei1_cc`, `test_tei1_mec`, `test_tei1_prog`, `test_tei1_mat`, `test_tei1_auto`, `test_tei1_sos`, `test_tei1_proy`, `test_electronics_model`, `test_dsdo_redes`, `test_dsdo_dispositivos`, `test_dsdo_programacion`, `test_dsdo_seguridad`, `test_dsdo_contenidos`, `test_dsdo_ciudadania`, `test_dsdo_f2`, `test_dasp_dig`, `test_dasp_thd`, `test_dasp_nub`, `test_dasp_dat`, `test_dasp_ial`, `test_dasp_ptd`, `test_pror_ele`, `test_pror_prg`, `test_pror_aut`, `test_pror_d3d`, `test_pror_sos`, `test_pror_pry`, `test_tecd_ele`, `test_tecd_est`, `test_tecd_mat`, `test_tecd_com`, `test_tecd_prg`, `test_tecd_ent`, `test_tecd_sos`, `test_tecd_pry`, `test_aislamiento`, `test_build_seguro`, `test_motor_evaluacion`, `test_pesos`, `test_calculadora`, `test_plantilla`, `test_evaluaciones`, `test_modelo_evaluacion`, `test_copia`. Todas son obligatorias: si falta el archivo de una, `test_all.sh` lo trata como fallo (ejecutor de PR-T1b). Añadidas por F2: `test_fuentes_enlaces` (PR-A), `test_motor_evaluacion` (PR-M1), `test_calculadora` (PR-M2), `test_plantilla` (PR-M3) `test_evaluaciones` (PR-M4a) y `test_copia` (PR-M4b); por TI I: `test_tei1_cc`, `test_aislamiento` y `test_build_seguro` (PR-T1b) `test_tei1_mat` (PR TIN1-B, laboratorio de materiales y fabricación; regla A37 del mapa) `test_tei1_auto` (PR TIN1-F, laboratorio de sistemas automáticos; regla A38), `test_tei1_sos` (PR TIN1-G, laboratorio de tecnología sostenible; regla A39) y `test_tei1_proy` (PR TIN1-A, laboratorio de proyectos de investigación y desarrollo; regla A40) y `test_tei1_f2` (PR TIN1-F2, correspondencias y herramientas docentes de TIN1; regla A41). Con TIN1-F el grupo de CI de TI I se reparte en `TI1` (`test_tei1_cc`, `test_tei1_mec`, `test_tei1_prog`, `test_aislamiento`) y `TI1B` (`test_tei1_mat`, `test_tei1_auto`, `test_tei1_sos`, `test_tei1_proy`, `test_build_seguro`); por Desarrollo Digital: `test_dsdo_redes` (PR DSDO-1, laboratorio de redes; regla A29 del mapa), `test_dsdo_dispositivos` (PR DSDO-2, laboratorio de dispositivos; regla A30) y `test_dsdo_programacion` (PR DSDO-3, laboratorio de programación; regla A31). por DASP: `test_dasp_dig` (PR DASP-1, laboratorio RA1 de digitalización, puerto 8882; regla A42 del mapa y A43 para la configuración compartida de la asignatura; grupo de CI `DASP`) y `test_dasp_thd` (PR DASP-2, laboratorio RA2 de tecnologías habilitadoras digitales, puerto 8883; regla A44 del mapa; grupo de CI `DASP`) y `test_dasp_nub` (PR DASP-3, laboratorio RA3 de sistemas en la nube, puerto 8884; regla A45 del mapa; grupo de CI `DASP`) y `test_dasp_dat` (PR DASP-4, laboratorio RA5 de datos y su protección, puerto 8885; regla A46 del mapa; grupo de CI `DASPB`) y `test_dasp_ial` (PR DASP-5, laboratorio RA4 de inteligencia artificial en el sector, puerto 8886; regla A47 del mapa; grupo de CI `DASPB`) y `test_dasp_ptd` (PR DASP-6, laboratorio RA6 del proyecto de transformación digital, puerto 8887; regla A48 del mapa; grupo de CI `DASPB`). Con DASP-5 el grupo de CI de DASP se reparte en `DASP` (`test_dasp_dig`, `test_dasp_thd`, `test_dasp_nub`) y `DASPB` (`test_dasp_dat`, `test_dasp_ial`, `test_dasp_ptd`); por PROR: `test_pror_ele` (PR PROR-1, laboratorio de electrónica para robots, puerto 8888; regla A49 del mapa y A50 para la configuración compartida de la asignatura; grupo de CI `PROR`) y `test_pror_prg` (PR PROR-2, laboratorio de programación de robots, puerto 8889; regla A51 del mapa; grupo de CI `PROR`) y `test_pror_aut` (PR PROR-3, laboratorio de automatización y robótica, puerto 8890; regla A52 del mapa; grupo de CI nuevo `PRORB`) y `test_pror_d3d` (PR PROR-4, laboratorio de diseño 3D y fabricación digital, puerto 8891; regla A53 del mapa; grupo de CI `PRORB`) y `test_pror_sos` (PR PROR-5, laboratorio de robótica sostenible, puerto 8892; regla A54 del mapa; grupo de CI nuevo `PRORC`) y `test_pror_pry` (PR PROR-6, laboratorio integrador de proyecto de robótica, puerto 8893; regla A55 del mapa; grupo de CI `PRORC`). Con PROR-3 el grupo de CI de PROR se reparte en `PROR` (`test_pror_ele`, `test_pror_prg`) y `PRORB` (`test_pror_aut`, `test_pror_d3d`); con PROR-5 se añade `PRORC` (`test_pror_sos`), que con PROR-6 pasa a `test_pror_sos` y `test_pror_pry`; por TECD: `test_tecd_ele` (laboratorio de electricidad y electrónica básica, puerto 8894; regla A56 del mapa y A57 para la configuración compartida de la asignatura; grupo de CI nuevo `TECD`) y `test_tecd_est` (laboratorio de estructuras y mecanismos, puerto 8895; regla A58 del mapa; grupo de CI `TECD`). Añadida por F1: `test_pau_multiconv` (PR-08 y PR-09). Desde PR-09 el simulacro del alumnado abre 2026-27 (D-02): las pruebas de regresión de 2025-26 (`test_pau_v1`, `test_nucleo`, `test_makeexam`, `test_backup`) abren `tei2/pau/?conv=2025-26`. Desde PR-10 la impresión lleva la convocatoria (`.pr-conv`); `test_pau_v1` comprueba que dice «Convocatoria 2025-26 · oficial» y la aparta antes de comparar con los fixtures, que no cambian.
  4. `test_backup`.
  5. `test_equiv` solo si existe `/home/claude/work/glass/pwa9` (copia de referencia local): **nunca se ejecuta en CI**.
  6. Sale con error si falla alguna (`FALLAN: …`); si no, `TODAS LAS PRUEBAS OK`.
- Un fallo en el build o en `gen_claves_pau.py` detiene todo (`|| exit 1`); un fallo en una prueba no detiene las siguientes.
- Una prueba de la lista cuyo archivo no exista se salta **sin aviso** (`[ -f "tools/$t.py" ] || continue`). Ver riesgo R5 en CI-OPT-01.
- Publicación: solo en `main`, solo si el trabajo `build` termina bien (`upload-pages-artifact` + `deploy-pages`).

## 2. Inventario [Observado]

**Ejecuciones completas recientes (observadas):**

- **HEAD de `main` al iniciar TIN1-F2:** `4389bd097fff4c70af97e427230157692fef0b44` (14-12-2026), tras la publicación de los siete laboratorios de TI I. Run [49190421688](https://github.com/jccmtecnologia/Tecnologia/actions/runs/49190421688): CI de `main` y despliegue completados correctamente. Los runs anteriores de diciembre se conservan como histórico.
- **PR #24, HEAD `59a1bea892610143a3ec4f96b62853eb37d96535`:** run [47808634882](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47808634882), #340: selector 30/30 PASS (0,137 s), suite global 24/24 PASS, comparación e integridad PASS; artefacto descargado y revisado; `test_equiv` `OMITIDA_CONDICIONAL`, deploy SKIPPED. Suite global ≈28 min 16 s; la duración individual de cada prueba no se registra en este informe.
- **PR #20, HEAD final:** run [47638182751](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47638182751), workflow run #220, commit `074d05692be497fd734cfd4f19821b49f12e4d55`. El paso «Generar y probar» duró **36 min 48 s** (10:24:08–11:00:57 UTC); el trabajo `build` terminó SUCCESS y el log termina en «TODAS LAS PRUEBAS OK»; `deploy` SKIPPED por ser una rama de PR.
- **PR #21, HEAD previo a sincronización:** run [47629438057](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47629438057), workflow run #219, commit `20595ada81bacc0e6728232e298c1b60fbc7b67e`. `build` SUCCESS y «TODAS LAS PRUEBAS OK»; `deploy` SKIPPED. No valida el HEAD sincronizado y actualizado actual de PR #21.
- **main tras PR #19:** run [47628136285](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47628136285), #206, `build` SUCCESS y `deploy` SUCCESS.
  
En los logs de #219 y #220 se observan las 18 pruebas Python de `tools/test_all.sh`, `test_backup` y las tres pruebas PAU v2 adicionales (`test_pau_store.mjs`, `test_pau_v2.mjs`, `test_pau_v2_validator.py`). `test_equiv` no se ejecuta en CI: depende de una copia local en `/home/claude/work/glass/pwa9`; su omisión no equivale a PASS.

Duración y comprobaciones: los tiempos de CI se toman del paso «Generar y probar» de cada run; son aproximados porque la salida de cada prueba llega al registro al terminar. Referencias observadas:

| Run | Commit / contexto | Paso de pruebas | Trabajo `build` | Resultado |
|---|---|---:|---:|---|
| [47399232882](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47399232882) | `8dd9eca`, mismo contenido de pruebas | 31 min 26 s | — | — |
| [47408399724](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47408399724) | `main`, `aae5b6a` | **26 min 53 s** | 27 min 37 s | 1104 `✔`, 0 `✘`; build y deploy correctos |
| [47419123737](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47419123737) | Rama documental, `e405b69` | **36 min 22 s** | ≈37 min | 1104 `✔`, 0 `✘`; build correcto |
| [47427596236](https://github.com/jccmtecnologia/Tecnologia/actions/runs/47427596236) | Rama documental, `e786582` | **49 min 15 s** | 49 min 52 s | 1104 `✔`, 0 `✘`; build correcto |

La muestra histórica ya no respalda la estimación anterior de variación del 15–20 %. Entre los dos runs más recientes el paso de pruebas pasó de 36 min 22 s a 49 min 15 s; el máximo observado (49 min 15 s) es aproximadamente un **83 %** superior al mínimo de esta tabla (26 min 53 s). Son ejecuciones en momentos y contextos distintos: esta diferencia describe la variación observada, no demuestra por sí sola que el runner sea la única causa. En el run `47427596236` se informó de una ralentización general de las pruebas con navegador (aprox. ×1,7–2,1 respecto al run de `main`), sin una prueba bloqueada. Mantener los tiempos individuales de la tabla de pruebas como referencia del run `47408399724`, no como garantías de duración.

Leyenda de nivel: N1 específica · N2 regresión de módulo · N3 integración/contratos · N4 global (ver CI_POLICY §2).  
Requisitos: **D** = `dist/` · **O** = `out/` · **B** = navegador (Playwright + Chrome) · **Nd** = node · **P** = `pdfinfo` · **G** = historia git con `main` · **T** = temporales propios (`tempfile`) · **R** = recompila en una copia temporal del repositorio · **L** = LibreOffice Calc (`soffice`, recálculo de hojas de cálculo).

### 2.1 Laboratorios (módulo F1 · laboratorios)

| Prueba | Scope / módulo | Nivel | Qué valida (resumen) | Requisitos | Puerto | s (CI) | ✔ |
|---|---|---|---|---|---|---|---|
| `test_func` | Máquinas térmicas + portal | N1/N3 | Portal raíz y de la asignatura, laboratorio, simulacro, tests, PDF por estilos, panel ⚙, sin conexión (service worker), versión de un solo archivo. | D O B P | 8782 | 44 | 40 |
| `test_neumatica` | Neumática e hidráulica | N1 | Simulaciones, teoría, editor de circuitos y retos, simulacro del laboratorio, PDF. | D O B P | 8792 | 180 | 63 |
| `test_automaticos` | Sistemas automáticos | N1 | Motor (contrastado con sympy), simulaciones, editor de bloques, simulacro, PDF. | D O B P Nd | 8793 | 109 | 63 |
| `test_materiales` | Materiales y ensayos | N1 | Modelo, simulaciones, simulacro con unidades, PDF, móvil. | D O B P Nd | **8795** | 150 | 50 |
| `test_alterna` | Corriente alterna | N1 | Modelo con complejos (contrastado con Python), simulaciones, retos, simulacro con unidades, PDF, móvil. | D O B P Nd | **8796** | 156 | 71 |
| `test_digital` | Electrónica digital combinacional | N1 | Motor lógico (Quine-McCluskey contra fuerza bruta), editor y retos, simulacro, PDF, móvil. | D O B P Nd | **8797** | 147 | 67 |
| `test_estructuras` | Estructuras | N1 | Vigas y celosías (contra numpy), simulaciones, retos, simulacro con unidades, PDF, móvil. | D O B P Nd | 8798 | 176 | 68 |
| `test_secuencial` | Electrónica digital secuencial | N1 | Biestables, contadores, máquinas de estados (contra Python), editor y retos, simulacro, PDF, móvil. | D O B P Nd | **8795** | 153 | 66 |
| `test_ligeros` | Bloques A, E y G (`proyectos`, `informaticos`, `sostenible`) | N1 | Motores (SHA-256, RSA, César, kNN, camino crítico…) contra Python, teoría, banco, retos, PDF, móvil. | D O B P | 8794 | 304 | 88 |
| `test_dasp_dig` | DASP · laboratorio RA1 de digitalización (`src/dasp/digitalizacion/`) | N1 | Motor frente a modelos independientes en Python (retorno de digitalizar un proceso, clasificaciones, disponibilidad, cartera de tecnologías, caudal y retraso, caminos de red, cadena de seis etapas), calculadora, teoría, banco, ayudas, tests, retos, portal con la etiqueta «RA», fuentes de consulta, archivo único y móvil. | D O B | 8882 | — | — |
| `test_dasp_thd` | DASP · laboratorio RA2 de tecnologías habilitadoras digitales (`src/dasp/habilitadoras/`) | N1 | Motor frente a modelos independientes en Python (mapa de tecnologías e informe, nodo IIoT con cinco comunicaciones, fabricación aditiva, lote de equilibrio y repuestos, célula con cobot y distancia de separación, variador y pago por uso), calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8883 | — | — |
| `test_dasp_nub` | DASP · laboratorio RA3 de sistemas en la nube (`src/dasp/nube/`) | N1 | Motor frente a modelos independientes en Python (niveles de servicio y reparto de capas, coste y elasticidad, edge, fog y mist, filtrado en el borde con cortes, sistemas conectados), calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8884 | — | — |
| `test_dasp_dat` | DASP · laboratorio RA5 de datos y su protección (`src/dasp/datos/`) | N1 | Motor frente a modelos independientes en Python (ciclo de vida y limpieza de lecturas, big data, ciencia de datos con recta y vigilancia, niveles de almacenamiento y copias, riesgo y medidas), calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8885 | — | — |
| `test_dasp_ial` | DASP · laboratorio RA4 de inteligencia artificial en el sector (`src/dasp/ia/`) | N1 | Motor frente a modelos independientes en Python (neurona reentrenada con las piezas en pantalla, umbral y coste de los errores, velocidad de corte frente al óptimo analítico, curva de aprendizaje y rentabilidad, modelo de lenguaje leído del texto visible), calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8886 | — | — |
| `test_dasp_ptd` | DASP · laboratorio RA6 del proyecto de transformación digital (`src/dasp/proyecto/`) | N1 | Motor frente a modelos independientes en Python (prioridades leídas de la tabla, flujos entre áreas e integración, camino crítico y caja, matriz de riesgos y coste mínimo, reparto del equipo y memoria), calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8887 | — | — |
| `test_pror_ele` | PROR · laboratorio de electrónica para robots (`src/pror/electronica/`) | N1 | Motor propio frente a modelos independientes en Python, calculadora, teoría, banco, ayudas, tests, retos, portal con las fuentes de consulta, archivo único y móvil. | D O B | 8888 | — | — |
| `test_pror_prg` | PROR · laboratorio de programación de robots (`src/pror/programacion/`) | N1 | Robot en la cuadrícula, diagramas, tipos de datos, condiciones, placa virtual y protocolo de la app frente a modelos independientes en Python, copia de EducAppMotor sin editar, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8889 | — | — |
| `test_pror_aut` | PROR · laboratorio de automatización y robótica (`src/pror/automatizacion/`) | N1 | Eco, codificador, tres automatismos con circuito, programa y averías, robot de dos ruedas, brazo, vecinos más cercanos y comunicaciones frente a modelos independientes en Python, copia de EducAppMotor sin editar, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8890 | — | — |
| `test_pror_d3d` | PROR · laboratorio de diseño 3D y fabricación digital (`src/pror/diseno/`) | N1 | Sólidos, malla STL, aristas vistas y ocultas, laminado, corte con pestañas y ajustes frente a modelos independientes en Python, encargos de modelado, descargas, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8891 | — | — |
| `test_pror_sos` | PROR · laboratorio de robótica sostenible (`src/pror/sostenible/`) | N1 | Ciclo de vida, matriz de decisión, consumo, riego, corte de planchas, línea, rutas y balance de la IA frente a modelos independientes en Python, contraste de datos, ficha de investigación, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8892 | — | — |
| `test_pror_pry` | PROR · laboratorio integrador de proyecto de robótica (`src/pror/proyecto/`) | N1 | Máquina de ideas, reparto de tareas, calendario con personas limitadas, CO₂ de un aula, caza del fallo y valoración frente a modelos independientes en Python, memoria del proyecto, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8893 | — | — |
| `test_tecd_ele` | TECD · laboratorio de electricidad y electrónica básica (`src/tecd/electricidad/`) | N1 | Circuito, regleta, serie y paralelo con lámparas fundidas, elementos de control, LED y luz nocturna frente a modelos independientes en Python, copia de EducAppMotor sin editar, calculadora, teoría, banco, ayudas, tests, retos, portal con las fuentes de consulta, archivo único y móvil. | D O B | 8894 | — | — |
| `test_tecd_est` | TECD · laboratorio de estructuras y mecanismos (`src/tecd/estructuras-mecanismos/`) | N1 | Esfuerzos, perfiles por el teorema de los ejes paralelos, estabilidad, rigidez de entramados, palancas, poleas, transmisión, trenes, transformación del movimiento y ascensor frente a modelos independientes en Python, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8895 | — | — |
| `test_tecd_mat` | TECD · laboratorio de materiales y taller (`src/tecd/materiales-taller/`) | N1 | Familias, identificación por ensayos, encargos, tabla de pesos, residuos, huella de carbono, despiece, calibre, herramientas, taladro, láser e impresora 3D frente a modelos independientes en Python, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8896 | — | — |
| `test_tecd_com` | TECD · laboratorio de comunicación y difusión de ideas (`src/tecd/comunicacion/`) | N1 | Vocabulario, mensajes por canal, copias y documento compartido, vistas de piezas de cubos, piezas posibles, escalas, cotas por rango de matrices, plano por coordenadas, extrusión y revolución, formatos, licencias y resolución frente a modelos independientes en Python, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8897 | — | — |
| `test_tecd_prg` | TECD · laboratorio de programación y robótica (`src/tecd/programacion-robotica/`) | N1 | Orden de pasos, diagramas con huecos, tortuga con bloques y su traducción a Python, mando de una app, clasificador por el ejemplo más parecido, luz con margen, programas de Arduino en la placa virtual, averías de red, robot sigue-líneas y programas con errores frente a modelos independientes en Python, copia de EducAppMotor sin editar, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8898 | — | — |
| `test_tecd_ent` | TECD · laboratorio de entorno digital personal (`src/tecd/entorno-digital/`) | N1 | Hardware y software, averías por descarte, memoria, tecnologías de conexión, cobertura wifi con repetidor, paquetes, permisos, avisos, programas y licencias, orden de archivos, regla 3-2-1 frente a cinco desastres, copias completas, diferenciales e incrementales, amenazas, planes de ayuda y cuentas en cadena frente a modelos independientes en Python; ausencia de campos de contraseña; calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8899 | — | — |
| `test_tecd_sos` | TECD · laboratorio de tecnología sostenible (`src/tecd/tecnologia-sostenible/`) | N1 | Historia de inventos, horno solar por balance de energía y pruebas justas, difusión, obsolescencia, reparar o cambiar con garantía, circuito de materiales, impactos, transporte, efecto rebote, tecnologías emergentes, consejo de ética, brecha digital persona a persona, ODS, los 256 planes del instituto y ritmo hacia 2030 frente a modelos independientes en Python; calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8900 | — | — |
| `test_tecd_pry` | TECD · laboratorio de proyecto, integrador (`src/tecd/proyecto/`) | N1 | Fases, avería por mitades, tiempo perdido, fuentes, las 128 búsquedas, contraste por orígenes, enfoques, despiece de una linterna, energía por bloques, las 81 casas, plan de taller, cadena de cuatro estaciones, actitudes, paracaídas por versiones y puesto del mercadillo frente a modelos independientes en Python; calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y móvil. | D O B | 8901 | — | — |
| `test_equiv` | Máquinas térmicas frente a la v9 original | N1 | Paneles, teoría, ayudas, bancos, retos y PDF frente a la copia de referencia. | D B + copia local | 8780, 8781 | — | — |

`test_equiv` es **solo local** y condicional: en CI no se ejecuta y su ausencia no es un PASS.

### 2.2 Núcleo y simulacro PAU (módulo F1 · núcleo/PAU)

| Prueba | Scope / módulo | Nivel | Qué valida (resumen) | Requisitos | Puerto | s (CI) | ✔ |
|---|---|---|---|---|---|---|---|
| `build.py` (validaciones internas) | Build + contratos PAU y F2 | N3 | `validate_pau` (config v1, convocatorias, congelación 2025-26, catálogo de unidades), catálogo curricular y correspondencias: el build se detiene ante errores. | Nd | — | ≈2* | — |
| `gen_claves_pau.py` | Claves del simulacro en pantalla | N3 | Cada clave de los 174 problemas coincide con la solución publicada del banco; regenera `src/tei2/pau_claves.json`. | Nd | — | (incl.) | — |
| `test_nucleo` | Núcleo transversal | N2/N3/N4 | Simulacro PAU completo (códigos, pantalla, bloque D, historial), modo profesorado (PDF), copia del progreso, buscador, SCORM, accesibilidad con axe-core en portales, simulacro y **todos** los laboratorios; textos de la PAU solo en asignaturas con simulacro PAU (NUC-PAU, todos los laboratorios con banco), también en la cabecera del PDF. | D O B P T | **8796 + 8797** (LMS de prueba) | 95 | 68 |
| `test_validar_pau` | Validador PAU v1 (PR-03) | N2/N3 | Reglas v1 una a una, huella canónica, manifiesto, build en copia con referencia rota. | Nd T R | — | 1 | 60 |
| `test_convocatorias` | Convocatorias y congelación (PR-05a/05b) | N2/N3 | Integridad de fixtures, convocatorias, D-02, congelación, D-14; builds en copias (E1–E5) y regresión `test_pau_v1` sobre la copia en E1. | Nd T R (+B en E1) | — (usa el de `test_pau_v1` en la copia: 8797) | 40 | 130 |
| `test_pau_v1` | Regresión PAU 2025-26 (PR-01) | N3 | Configuración, estructura, pools, 500 códigos, corrección automática del **banco completo**, impresión, guardados, manifiesto de los 11 bancos; autoprueba de inyección de fallos. | D O B Nd | **8797** | 27 | 24 |
| `test_makeexam` | `PAU_CONV.makeExam` (PR-04/05b) | N2/N3 | Pureza, RNG inyectable, sorteos de referencia, adaptador `window.__pau`, `PAU_CONVS` en la página. | D O B Nd T | 8799 | 9 | 89 |
| `test_pau_multiconv` | Interfaz multiconvocatoria (PR-08), 2026-27 provisional (PR-09), profesorado (PR-10), textos con los dos cursos (PR-11) y unidades v2 (PR-12) | N2/N3 | Validador de «inicial». Copia con una convocatoria: sin selector ni avisos, claves raíz de 2025-26. Copia con una convocatoria v2 sintética (sorteo ponderado): selector, aviso, «Criterios» v2, «Fuera del modelo» oculto, 300 sorteos, examen en curso e historial por convocatoria, elección recordada, códigos cruzados, corrección en papel, vista del profesorado y archivo único. Build real: se abre 2026-27 (D-02), 7 bloques sin el 8, pools y competenciales (D-04, D-05), 500 sorteos con clave, exclusiones, `?conv=2025-26`, simulacro de 2025-26 en curso. Profesorado (PR-10): selector sin escrituras, bloque por ejercicio a mano o por sorteo, combinaciones no válidas sin código ni impresión, versiones con los mismos bloques, impresión y solucionario con la convocatoria, y el código abre el mismo examen en el simulacro. Textos (PR-11): recuadro «PAU 2026-27» con bloque y peso en los 11 laboratorios, pies de impresión con los dos cursos, bancos sin cambios y enlace a la fuente oficial en «Criterios». Unidades (PR-12): desplegables con prefijos hasta tera en 2026-27 y los de siempre en 2025-26; prefijo equivocado = error de unidad con el motor v2. | D O B T | **8861** | — | 79 |
| `test_backup` | Copia del progreso (PR-02, D-18) | N2/N3 | El ejercicio extra en curso (`.xcur`) no se mezcla al restaurar; el arreglo está en todas las páginas y paquetes SCORM. | D O B | 8801 | 11 | 47 |
| `test_fuentes_enlaces` | Ventanas «Fuentes oficiales» y «Fuentes de consulta» (PR-A, transversal) | N1/N2/N3 | Filas oficiales desde el registro común sin afirmar vigencia; validación de `consulta.json` (11 negativas); presencia y unicidad en las 50 páginas, archivos únicos y SCORM; conjunto oficial idéntico en todas; builds en copia con referencias de prueba (sin mezcla, escapado) y builds que deben fallar; navegador: modal, foco, Esc, fondo, teclado, independencia, sin escrituras en el almacenamiento (con control negativo), axe-core en estilo oscuro y claros, móvil y archivo único sin conexión. | D O B T R | **8831 + 8832** | — | 66 |

\* Intervalo entre el inicio del paso y el primer marcador. La ejecución local de la sección 5 lo confirma (build + claves en 1–2 s).

### 2.3 F2 · Evaluación docente

| Prueba | Scope / módulo | Nivel | Qué valida (resumen) | Requisitos | Puerto | s (CI) | ✔ |
|---|---|---|---|---|---|---|---|
| `test_curriculo` | Catálogo TIN2 F2.1 y correspondencias F2.2 | N1/N2 | Reglas específicas del catálogo TEI II y las correspondencias propuestas: recuentos, cotejo, criterio 3.1 sin correspondencia y coherencia de los validadores. | — | — | — | — |
| `test_catalogos` | Cinco catálogos nuevos F2.1 (DESD, DSDO, PROR, TECD, DASP) | N1/N2 | Estructura, recuentos, IDs, fuentes, jerarquía, literalidad, estados y siete casos negativos; distingue 30 h estatales / 50 h autonómicas en DASP y conserva la anomalía de código de DESD. | — | — | — | 5 catálogos / 7 negativas |
| `test_avisos_web` | Página de avisos, columna «Avisos» de `/Docencia/F2/` y botón en los laboratorios | N1/N3 | Contenido y etiqueta de tipo de cada aviso, filtros, marcas de «revisado» y su caducidad, teclado, almacenamiento, CSP, enlaces, sin JS y móvil; en cada laboratorio, solo sus avisos y solo con el contexto docente. | D B | 8902 | — | — |
| `test_avisos` | Avisos para el profesorado (`src/<sid>/f2/avisos.json`) | N1 | Validador `tools/validar_avisos.py`: esquema, tipos, textos e identificadores; cada aviso apunta a un laboratorio, una pestaña y una parte o apartado que existen; todos los laboratorios tienen avisos; 14 casos negativos. | D | — | — | — |
| `test_inventario_docencia` | Inventario docente v2 (Fase A, EV-A) | N1/N3 | Validador compartido con `build.py`: asignatura, etapa, cursos y ciclo separados; modelo por etapa y por estructura del catálogo; estado `pendiente` con aviso; etiquetas derivadas de curso y nombre; contraste de TECD y DASP con el alcance de su catálogo; casos negativos. | — | — | — | inventario + negativas |
| `test_modelo_evaluacion` | Modelo de evaluación en Calculadora y Mis evaluaciones (EV-B1) | N1/N3 | Resolución del modelo desde el inventario por el catálogo de la página; aviso visible del modelo y su origen; bloqueo de la calculadora con modelo `pendiente` o FP (sin motor, caso, datos ni plantilla; CSP coherente); Mis evaluaciones avisa y conserva sus datos; `educapp.caso.v1` sin cambios. | — | — | — | 2 modelos bloqueados + dist |
| `test_pesos` | Núcleo de ponderación directa y jerárquica (EV-C1, `src/f2/motor/pesos.js`) | N1 | Pureza (vm sin DOM; azar prohibido), ejemplos normativos (20 % y 12 %), 15 casos de error, normalización solo explícita con aviso, grupo con peso 0, conversión en ambos sentidos sin cambio de efectivos (120 casos con semilla, contraste con fracciones exactas) y resultado idéntico del motor en ambos modos; catálogo real de TI II. EV-D1: corte parcial (nota sobre lo evaluado, pesos del corte, cobertura, exclusiones con motivo, 5 errores, contraste exacto y misma nota que el motor con todo evaluado). | — | — | — | 120 aleatorios + 20 negativas |
| `test_fuentes` | Registro común F2 de fuentes | N1/N2/N3 | Valida 13 fuentes normalizadas, 22 aliases de los seis catálogos, estados separados, URLs HTTPS, equivalencia exacta y proyección legacy sin alterar el contrato `f2.curriculo.v1`. | — | — | — | 12 grupos |
| `test_guarda_f2` | Guarda F2/F1 | N3 | Clasificación pura y repositorios git temporales: F1, F2, mixtos, sin referencia de main, sin ancestro común, modo estricto. | T + git | — | 0 | 31 |
| `test_profesorado` | Página del profesorado F2.3 | N1/N2/N3 | Guarda F2/F1 sobre la rama, build sin `src/tei2/f2` (copia), CSP, sin almacenamiento (trampas), filtros, CSV, impresión, axe-core, móvil, service worker. | D B G T R | 8811 | 11 | 79 |
| `test_tei1_f2` | F2 de Tecnología e Ingeniería I | N1/N2/N3 | Catálogo publicado, 17 correspondencias exactas, paridad con los siete `lab.json`, SCORM, mapa curricular, calculadora, Mis evaluaciones, plantilla y ausencia de vista PAU. | D | — | — | 17 criterios / 7 laboratorios |
| `test_electronics_model` | Motor de electrónica y Arduino (`poc/tin1-electronics/`, independiente; grupo `MOTOR`) | N1 | Ejecuta todas las pruebas de `poc/tin1-electronics/tests/`: cálculo, dibujo del banco y del esquema frente a los cables (montajes, casos límite y 4.000 circuitos al azar), osciloscopio, prácticas, contrato E1.1, catálogo A1.1, protocolo Arduino y navegador sobre `dist/`. | D B | 8950 | — | — |
| `test_motor_evaluacion` | Motor de evaluación bidireccional (PR-M1, `src/f2/motor/evaluacion.js`) | N1 | Estático (sin DOM, almacenamiento, red, reloj ni azar; en `build.py` y en `dist/`, solo en la página de la calculadora); pureza en node con contexto aislado (entradas congeladas sin escrituras, resultado congelado, determinismo); ejemplo de referencia §4.8; 16 entradas inválidas; contraste con referencia exacta en fracciones en 1.500 casos con semilla fija; horquillas ajustadas y correctas. | Nd (D opcional) | — | ≈1 | 36 |
| `test_calculadora` | Calculadora del motor (PR-M2, `tei2/profesorado/calculadora/`) | N1/N2/N3 | Datos embebidos idénticos al catálogo, motor embebido idéntico, CSP por huellas sin red, sin almacenamiento (trampas con control negativo), estado inicial con pesos iguales, directo, inverso y recalculo dinámico contrastados con Python, modos del objetivo, incompatible, errores, peso 0, axe-core, móvil y enlace desde el profesorado. | D B | 8841 | ≈10 | 42 |
| `test_plantilla` | Plantilla .xlsx del motor (PR-M3; desde M6-A1 la genera `src/f2/motor/libro_xlsx.js` con node → `dist/descargas/TEI2_plantilla_evaluacion_criterios.xlsx`) | N1/N3 | M6-A2 (sin oráculo Python): archivo determinista (idéntico al que genera el módulo; ZIP íntegro también sin compresor), paquete OOXML sin macros ni vínculos externos, recálculo al abrir, criterios idénticos al catálogo, procedencia y origen del escenario, solo funciones estándar; precisión, nota parcial, cobertura y avisos, peso 0 sombreado, peso exportado con aviso si se edita, grupo de 30/60/120 filas con la fila final marcada dentro de rangos y validaciones, opciones no válidas rechazadas; LibreOffice Calc recalcula 41 escenarios (casos mínimos M6, límites, precisiones, 1/3/14 criterios, 10 aleatorios) y Alumno y Grupo coinciden con `F2_MOTOR.calcular` y `F2_PESOS.corteParcial`; M6-C1: seis hojas, estructura de Plan y Evidencias (filas finales dentro de rangos, validaciones y referencias entre hojas), opciones no válidas (filas, criterio desconocido, fecha, capacidad), Grupo consolidado frente a una referencia de consolidación en Python y Alumno (nota provisional, cobertura, recuento y estado de evidencias), con 10 escenarios de evidencias (tres pruebas, una prueba en dos criterios, excepción válida e inválida, anulada, sin evidencias, pesos 0, filas no válidas) y valores calculados a mano; 51 escenarios en total; M6-C2: ocho hojas; `src/f2/inclusion.json` (esquema, ids únicos, fuentes en el registro común) reflejado en Inclusión sin alumnado; estructura de Medidas; Alumno muestra las medidas válidas del alumno/a elegido; registrar medidas o cambiar el factor orientativo no altera ninguna celda de Grupo ni de los cálculos de Alumno (55 escenarios). | D Nd T L | — | ≈4 | 25 |
| `test_evaluaciones` | Mis evaluaciones (PR-M4a, `tei2/profesorado/evaluaciones/`, `src/f2/motor/caso.js` y `almacen.js`) | N1/N2/N3 | node aislado: validación del caso (25 entradas hostiles, `__proto__`), ida y vuelta por la URL, CRUD del almacén, límites, cuota llena, escrituras simultáneas, claves ajenas intactas, datos dañados o de otra versión sin tocar; página: embebidos idénticos, CSP por huellas sin red, análisis estático, trampa de almacenamiento (solo `educapp.f2.motor.*` y `plat.style`/`plat.palette`), flujo calculadora → guardar → recargar → abrir con resultados idénticos, edición, borrado con confirmación, enlaces inválidos, texto hostil como texto, sin almacenamiento, sincronía entre pestañas, 6 estilos × 7 paletas, axe-core y móvil. | D B | 8842 | ≈15 | 137 |
| `test_copia` | Copia de seguridad, importación y CSV de Mis evaluaciones (PR-M4b, `src/f2/motor/copia.js`, `importar`/`volcado` de `almacen.js`) | N1/N2/N3 | node aislado: crear/analizar copias (estados nuevo, igual, distinto, no válido; 10 rechazos de archivo entero), selección por modo, importar añadir/reemplazar, restauración si falla a mitad, límites, datos dañados sin importar, volcado tal cual, CSV (BOM, `;`, protección de fórmulas, «No recalculable»); página: copia embebida y en la CSP, análisis estático, descargas reales (copia, un elemento, CSV resumen y detalle, datos tal cual), ida y vuelta exportar → borrar → importar, previsualización, cancelar, reemplazar con confirmación, archivos inválidos sin cambios, solo lectura con datos de otra versión, sin red ni errores; M6-A3: libro Excel de un escenario (botón y selector 30/60/120 solo en escenarios, descarga del escenario elegido, nombre de archivo, pesos/interpretación/paso/precisión/objetivo/valores del escenario, nombre solo en Instrucciones y sin la nota libre, filas elegidas), LibreOffice recalcula los libros descargados y Alumno coincide con el motor web y con el corte parcial, sin libro si el modelo no está disponible, axe y móvil; M6-C1-B: libro comprimido en el navegador (DEFLATE con CompressionStream) y, sin CompressionStream, ZIP almacenado íntegro con las mismas partes; valores del escenario como evidencias de la prueba «Escenario exportado». | D B L | 8852 | ≈10 | 80 |

### 2.4 Pruebas incorporadas por PR fusionadas [Observado]

| PR integrada | Prueba en `main` | Validación principal |
|---|---|---|
| #10 · PR-06, fusionada | `tools/test_pau_store.mjs` (Node) | Conserva las claves históricas v1, aísla los espacios de convocatorias nuevas y comprueba el rechazo de identificadores nulos o vacíos. |
| #11 · PR-07, fusionada | `tools/test_pau_v2.mjs` (Node) | Motor PAU v2: códigos, alfabeto, unicidad de problemas, pools solapados, sorteos y reproducibilidad. |
| #11 · PR-07, fusionada | `tools/test_pau_v2_validator.py` (Python) | Validador v2, casos válidos/defectuosos y paridad con el motor mediante fixture sintética; no activa un escenario real. |

Las tres pruebas se ejecutan incondicionalmente al final de `tools/test_all.sh`; no son pruebas pendientes de PR. Las PR #10 y #11 están fusionadas en `main`.

### 2.5 Herramientas que no son pruebas

`tools/shots_temas.py` (capturas de temas, uso manual), `tools/gen_banco_*.py` y `tools/banco_comun.py` (generadores que **reescriben** `src/tei2/<lab>/banco.js`; no se ejecutan en `test_all.sh`), `tools/congelar_pau.py` (congelación y correcciones D-14; lo usan `test_convocatorias` en copias), `tools/pau_conv_check.js` (lo llama `test_makeexam`), `tools/pau_data.js`, `tools/search_index.js` y `tools/stats.js` (los llama el build).

## 3. Dependencias que condicionan la selección [Observado]

1. **Todo pasa por un único build.** `build.py` genera todas las páginas, el portal, el buscador, el simulacro PAU, la página del profesorado, las descargas, los SCORM y `sw.js` (cuya versión es la huella de todo `dist/`). Un cambio en `build.py`, `src/platform.json`, `src/core/**` o `src/tei2/asignatura.json` afecta a todas las páginas.
2. **Los bancos de los laboratorios son datos compartidos.** `tools/pau_data.js` reúne los bancos de todos los laboratorios para el simulacro PAU (los de A, E y G solo en el manifiesto y en el buscador, por `"simulacro": false`), y `gen_claves_pau.py`, `test_pau_v1` (corrección del banco completo y manifiesto de los 11 bancos), `test_convocatorias` y `test_validar_pau` los leen. Un cambio en el `banco.js` de un laboratorio activa, además de su prueba, los contratos PAU.
3. **Enlaces simbólicos entre laboratorios:**

   | Archivo de origen | Lo usan también |
   |---|---|
   | `digital-combinacional/util.js` | `digital-secuencial`, `informaticos`, `proyectos`, `sostenible` |
   | `digital-combinacional/logic.js`, `dl.js` | `digital-secuencial` |
   | `digital-combinacional/figs.js` | `digital-secuencial` (como `gates.js`) |
   | `informaticos/kit.js`, `pauq.js`, `lab.css` | `proyectos`, `sostenible` |

4. **F2 lee F1, F1 no lee F2.** `validar_correspondencias.py` y la página del profesorado leen `asignatura.json` y los `lab.json` (nombres y bloques); F1 no lee nada de F2. La guarda F2/F1 depende de la historia git (`fetch-depth: 0` en `pages.yml` desde la integración de PR #15 (`aae5b6a`)).
5. **Archivos que no entran en el build:** `docs/**`, `README.md`, `PROTOCOLO_TRABAJO_EDUCAPP.md`, `CLAUDE.md`, `LICENSE` (por inspección de `build.py` y de las herramientas que llama).

## 4. Matriz de activación por archivos modificados [Propuesta]

Regla general: se ejecuta la **unión** de los conjuntos de todos los archivos modificados; build + `gen_claves_pau.py` se ejecutan siempre que se ejecute alguna prueba; ante un archivo no clasificado, **global**.

| # | Archivos modificados | Pruebas que se activan | Nivel |
|---|---|---|---|
| A1 | `.github/workflows/**`, `tools/ci/**` (selector e infraestructura sombra), `tools/test_all.sh`, `build.py`, `src/platform.json`, `src/core/**` (incluidos `sw.template.js`, `LEEME.txt`, `css`, `fonts`, `icons`, `vendor`), `tools/pau_data.js`, `tools/search_index.js`, `tools/stats.js` | **Global** (`test_all.sh`) | N4 |
| A2 | `src/tei2/asignatura.json` | **Global** (lista de laboratorios, configuración PAU, convocatorias; lo leen F1 y F2) | N4 |
| A3 | `src/tei2/pau/**`, `src/tei2/pau_claves.json`, `tools/validar_pau.py`, `tools/congelar_pau.py`, `tools/gen_claves_pau.py`, `tools/pau_conv_check.js`, `tools/fixtures/**` | `test_validar_pau`, `test_convocatorias`, `test_pau_v1`, `test_makeexam`, `test_backup`, `test_nucleo`, `test_pau_store.mjs`, `test_pau_v2.mjs`, `test_pau_v2_validator.py`, `test_pau_multiconv` | N2+N3 |
| A4 | `src/tei2/maquinas-termicas/**` | `test_func` + contratos de banco (C) | N1+N3 |
| A5 | `src/tei2/neumatica/**` | `test_neumatica` + C | N1+N3 |
| A6 | `src/tei2/automaticos/**` | `test_automaticos` + C | N1+N3 |
| A7 | `src/tei2/materiales/**` | `test_materiales` + C | N1+N3 |
| A8 | `src/tei2/alterna/**` | `test_alterna` + C | N1+N3 |
| A9 | `src/tei2/digital-combinacional/**` | `test_digital`, `test_secuencial`, `test_ligeros` (enlaces simbólicos) + C | N1+N2+N3 |
| A10 | `src/tei2/digital-secuencial/**` (archivos propios) | `test_secuencial` + C | N1+N3 |
| A11 | `src/tei2/estructuras/**` | `test_estructuras` + C | N1+N3 |
| A12 | `src/tei2/informaticos/**`, `proyectos/**`, `sostenible/**`, `tools/gen_banco_informaticos.py`, `gen_banco_proyectos.py`, `gen_banco_sostenible.py`, `tools/banco_comun.py` | `test_ligeros` + C | N1+N3 |
| A13 | `src/tei2/<lab>/lab.json` (cualquiera) | Lo de su laboratorio + C + `test_curriculo` + `test_profesorado` (F2 lee los `lab.json`) | N1+N3 |
| A14 | `tools/gen_banco_<lab>.py` de A–G de F1 (máquinas, neumática, automáticos, materiales, alterna, digital, secuencial, estructuras) | La prueba de ese laboratorio + C (solo cambia el resultado si se regenera el banco) | N1+N3 |
| A65 | `src/<sid>/f2/avisos.json`, `tools/validar_avisos.py`, `src/f2/avisos*` (antes que A15 y A16) | `test_avisos`, `test_avisos_web`, `test_portales_docencia`, `test_aislamiento` | N1+N3 |
| A27 | `src/curriculo/inventario_docencia.json`, `tools/inventario_docencia.py` (se evalúa antes que A15) | `test_inventario_docencia`, `test_portales_docencia` (el índice /Docencia/F2/ consume el inventario), `test_modelo_evaluacion` (el modelo de las páginas del motor sale del inventario) | N1+N3 |
| A15 | `src/curriculo/**`, `src/tei2/f2/**`, `tools/validar_curriculo.py`, `tools/validar_correspondencias.py`, `tools/validar_fuentes.py` | `test_curriculo`, `test_catalogos`, `test_fuentes`, `test_profesorado`, `test_fuentes_enlaces` (el registro común alimenta la ventana de fuentes oficiales de todas las páginas) | N1+N2+N3 |
| A24 | `src/f2/motor/**`, `src/f2/calculadora.*`, `src/f2/evaluaciones.*`, `tools/gen_libro_xlsx.js` (se evalúa antes que A16) | `test_motor_evaluacion`, `test_pesos`, `test_calculadora`, `test_plantilla`, `test_evaluaciones`, `test_modelo_evaluacion`, `test_copia`, `test_profesorado` | N1/N2 |
| A16 | `src/f2/**` | `test_profesorado` | N1 |
| A17 | `tools/guarda_f2.py`, `tools/test_guarda_f2.py` | `test_guarda_f2`, `test_profesorado` | N1+N3 |
| A41 | `src/tei1/f2/**` | `test_tei1_f2`, `test_profesorado`, `test_portales_docencia`, `test_aislamiento`, `test_build_seguro` | N1+N2+N3 |
| A42 | `src/dasp/digitalizacion/**` | `test_dasp_dig`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A43 | `src/dasp/asignatura.json` (configuración compartida de DASP: portal, buscador, manifiesto y artefactos comunes) | **Global** | N4 |
| A44 | `src/dasp/habilitadoras/**` | `test_dasp_thd`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A45 | `src/dasp/nube/**` | `test_dasp_nub`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A46 | `src/dasp/datos/**` | `test_dasp_dat`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A47 | `src/dasp/ia/**` | `test_dasp_ial`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A48 | `src/dasp/proyecto/**` | `test_dasp_ptd`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A49 | `src/pror/electronica/**` | `test_pror_ele`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A50 | `src/pror/asignatura.json` (configuración compartida de PROR: portal, buscador, manifiesto y artefactos comunes) | **Global** | N4 |
| A51 | `src/pror/programacion/**` | `test_pror_prg`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A52 | `src/pror/automatizacion/**` | `test_pror_aut`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A53 | `src/pror/diseno/**` | `test_pror_d3d`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A54 | `src/pror/sostenible/**` | `test_pror_sos`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A55 | `src/pror/proyecto/**` | `test_pror_pry`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A56 | `src/tecd/electricidad/**` | `test_tecd_ele`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A57 | `src/tecd/asignatura.json` (configuración compartida de TECD: portal, buscador, manifiesto y artefactos comunes) | **Global** | N4 |
| A58 | `src/tecd/estructuras-mecanismos/**` | `test_tecd_est`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A59 | `src/tecd/materiales-taller/**` | `test_tecd_mat`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A60 | `src/tecd/comunicacion/**` | `test_tecd_com`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A61 | `src/tecd/programacion-robotica/**` | `test_tecd_prg`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A62 | `src/tecd/entorno-digital/**` | `test_tecd_ent`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A63 | `src/tecd/tecnologia-sostenible/**` | `test_tecd_sos`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A64 | `src/tecd/proyecto/**` | `test_tecd_pry`, `test_aislamiento`, `test_build_seguro` | N1+N3 |
| A18 | `tools/test_<x>.py` o `tools/test_<x>.mjs` (una prueba) | Esa prueba; comprobar también sus dependencias declaradas | N1 |
| A19 | `docs/**`, `README.md`, `PROTOCOLO_TRABAJO_EDUCAPP.md`, `CLAUDE.md`, `LICENSE` | Ninguna prueba de ejecución: validación documental (CI_POLICY §7.4). Resultado: `NO APLICA`, no PASS. | — |
| A20 | Cualquier otra ruta | **Global** (regla de seguridad) | N4 |
| A21 | `src/<asignatura>/consulta.json`, `src/<asignatura>/<lab>/consulta.json`, `tools/fuentes_enlaces.py` | `test_fuentes_enlaces`, `test_nucleo` (accesibilidad de portales y laboratorios) | N1+N3 |

**C · contratos de banco** = `test_pau_v1`, `test_convocatorias`, `test_validar_pau`, `test_nucleo` (portal, buscador, simulacro y accesibilidad de todos los laboratorios).

Notas:

- En `main` se ejecuta siempre la suite global. El selector de CI-OPT-01 solo calcula e informa una propuesta; no omite ni sustituye pruebas.
- La matriz se recalibró tras PR #10, #11 y #23: incluye almacén PAU, motor/validador v2, `test_catalogos` y el registro F2 de fuentes (`test_fuentes`). Su uso actual es exclusivamente experimental en modo sombra; el apartado 7 de `CI_POLICY.md` conserva su estado de propuesta.
- El mapa de `tools/ci/mapa_pruebas.json` incluye 71 pruebas obligatorias de CI y verifica sus rutas frente a `tools/test_all.sh`. `test_equiv` es condicional a una copia local y no forma parte de CI; su ausencia se informa como `OMITIDA`, nunca PASS.
- Resuelto en PR-M3: la regla A24, antes de A16, selecciona las pruebas del motor de evaluación (motor, calculadora y plantilla). Una herramienta nueva sin clasificar sigue cayendo en A20 (INDETERMINADO), y el paso de comparación de la CI falla hasta que se clasifica.
- La regla A1 incorpora `tools/ci/**`: cualquier cambio en el propio selector, su mapa o sus pruebas exige selección global en el informe sombra.
- Es deliberadamente conservadora: A1 y A2 van a global aunque algunas partes del núcleo afecten solo a ciertas páginas; afinarlo requiere evidencia de que no se pierden fallos.

## 5. Validación local de referencia [Observado]

Ejecución de `sh tools/test_all.sh` en un árbol de trabajo limpio de `aae5b6a` (4-12-2026, 19:54:16 → 20:27:06 UTC, **32 min 50 s**), en el entorno de trabajo de Claude: Python 3.13, Node 22, Chrome del sistema, `axe-core@4`, `sympy`, `numpy` y `pdfinfo`. Difiere de la CI en las versiones de Python (3.12) y Node (24) y en que `F2_GUARDA_ESTRICTA` no estaba definida.

| Prueba | s | ✔ | ✘ |
|---|---|---|---|
| build + `gen_claves_pau.py` (174 problemas, 543 resultados numéricos) | 1 | — | — |
| `test_func` | 41 | 40 | 0 |
| `test_neumatica` | 213 | 63 | 0 |
| `test_automaticos` | 139 | 63 | 0 |
| `test_materiales` | 181 | 50 | 0 |
| `test_alterna` | 188 | 71 | 0 |
| `test_digital` | 181 | 67 | 0 |
| `test_estructuras` | 216 | 68 | 0 |
| `test_secuencial` | 187 | 66 | 0 |
| `test_ligeros` | 392 | 88 | 0 |
| `test_nucleo` | 122 | 68 | 0 |
| `test_validar_pau` | 1 | 60 | 0 |
| `test_convocatorias` | 45 | 130 | 0 |
| `test_pau_v1` | 30 | 24 | 0 |
| `test_makeexam` | 9 | 89 | 0 |
| `test_curriculo` | 0 | (25 grupos OK) | 0 |
| `test_guarda_f2` | 0 | 31 | 0 |
| `test_profesorado` | 12 | 79 | 0 |
| `test_backup` | 12 | 47 | 0 |
| **Total** | **1970** | **1104** | **0** |

- Resultado final: «TODAS LAS PRUEBAS OK». `test_equiv` no se ejecutó (no existe la copia de referencia): **OMITIDA**, no PASS.
- Guarda F2/F1 en `test_profesorado`: `PASS` «no aplica» (cambios desde el ancestro común con `origin/main`, `aae5b6a`).
- `git status --short` después de la suite: vacío. `gen_claves_pau.py` reescribió `src/tei2/pau_claves.json` con el mismo contenido (riesgo R5 de CI-OPT-01 no materializado en este commit).
- Los recuentos coinciden con el run de CI 47408399724 sobre el mismo commit (1104 `✔`, 0 `✘`).
