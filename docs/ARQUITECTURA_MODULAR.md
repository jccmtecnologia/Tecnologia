# EducApp — Arquitectura modular: independencia, contratos y garantías

**Estado:** propuesta para revisión. Es la referencia canónica sobre independencia de módulos. Los límites del producto están en [EDUCAPP-ARCHITECTURE.md](EDUCAPP-ARCHITECTURE.md), y la política de validación y CI en [engineering/CI_POLICY.md](engineering/CI_POLICY.md). Este documento no repite esos textos: los enlaza.

**Regla de lectura:** una garantía solo figura como demostrada si una prueba concreta la comprueba. La prueba se cita entre paréntesis. Lo que no está probado aparece en «Limitaciones conocidas».

## 1. Independencia de laboratorios

Un laboratorio vive en `src/<asignatura>/<laboratorio>/` y declara en `lab.json` todo lo que usa:

- `scripts`: simulaciones, cargadas en ese orden.
- `libs`: motores propios que también deben cargar `tools/stats.js` y `tools/search_index.js`.
- `legacy`: claves antiguas que puede migrar.

Los archivos de datos convencionales los añade el build: `banco.js`, `figs.js`, `theory.js`, `print.js`, `quiz_bank.js`, `quiz.js`, `help.js`, `lab.css`, `panels.html` y `consulta.json`.

**Garantías demostradas:**

- **Recursos declarados.** Todo lo declarado existe y se incrusta en la página, y no queda ningún archivo sin declarar. Se comprueba en los 12 laboratorios actuales (`test_aislamiento`, A).
- **Fallo sin restos.** Si un laboratorio no compila (página, archivo único o estadísticas), no se escribe nada suyo: ni página, ni archivo único, ni SCORM (`test_aislamiento`, A).
- **Fallo sin contagio.** Ese fallo no cambia ningún artefacto de otro laboratorio, tampoco de uno de la misma asignatura. Se prueba con un segundo laboratorio artificial en una copia (`test_aislamiento`, A).
- **Diagnóstico preciso.** El error nombra `asignatura/laboratorio` y su motivo. El buscador indexa los laboratorios sanos y declara el roto con `SEARCH_INDEX_ERROR`; el build lo trata como un fallo de ese laboratorio (`test_aislamiento`, A).
- **Un laboratorio sin indexar no está disponible.** Si falla su indexación (aunque compile), se trata igual que uno que no compila: sin modo tolerante el build falla y no sustituye nada; con `--tolerante` no se escribe su página, ni su archivo único, ni su SCORM, su tarjeta dice «No disponible», no cuenta como laboratorio disponible, no sale en el buscador ni en el manifiesto ni en el service worker, y `BUILD_VALIDACION.json` lo lista en `laboratoriosConError` y no en `laboratoriosGenerados`. Un laboratorio que falla a mitad de indexarse no deja entradas parciales en el índice (`test_build_seguro`, I).
- **Modo tolerante explícito.** Solo se activa con `--tolerante`. La variable `BUILD_TOLERANTE` no tiene efecto (`test_aislamiento`, A).

**Duplicación deliberada:** TI I tiene su propio `util.js` y no reutiliza por enlace simbólico los de TI II. Algunos laboratorios de TI II comparten archivos por enlace simbólico: secuencial con combinacional, y proyectos y sostenible con informáticos. En esos casos, un cambio en el archivo compartido afecta a todos los que lo enlazan, y debe probarse en cada uno.

## 2. Independencia de asignaturas

Cada asignatura tiene sus propios archivos: `src/<asignatura>/asignatura.json`, sus laboratorios, sus fuentes de consulta y, si las tiene, su simulacro PAU y su página F2.

**Garantías demostradas:**

- **Artefactos funcionales intactos.** Los 62 artefactos de TI II (portal, laboratorios, PAU, profesorado, archivos únicos y SCORM) son idénticos byte a byte en tres builds: completo, solo TI II y TI II + TI I. Siguen idénticos con un laboratorio de TI I roto y con TI I mal configurada, generando TI II sola (`test_aislamiento`, B).
- **Diagnóstico previo de la configuración.** Un `asignatura.json` defectuoso se diagnostica antes de escribir nada, con el nombre de la asignatura. Se prueban cuatro casos: JSON no válido, `id` distinto de la carpeta, laboratorio repetido y falta de `labs`. La distribución anterior queda intacta (`test_aislamiento`, B).
- **Almacenamiento separado.** Se comprueba de dos formas (`test_aislamiento`, B):
  - En el HTML: cada página guarda en su propia asignatura (`PLAT.cfg.subject`), y su copia del progreso (`data-keys`) abarca solo sus prefijos: `tei1.,plat.` en TI I y `tei2.,plat.,mt_` en TI II.
  - En el navegador: TI I no hereda las claves `mt_*` de TI II. Copiar o restaurar desde una asignatura no lee, escribe ni borra claves de la otra. Una sesión completa en TI I no altera ninguna clave de TI II.

## 3. Independencia F1/F2

- **F1** son los laboratorios, el simulacro PAU y su build.
- **F2** son los catálogos de `src/curriculo/`, las correspondencias de `src/<asignatura>/f2/` y la página del profesorado.
- **La guarda** `tools/guarda_f2.py` (`test_guarda_f2`, `test_profesorado`) impide que una misma rama mezcle rutas de F2 con el núcleo, el PAU o un `lab.json`. No se modifica para que una prueba pase; si una rama la viola, el trabajo se divide.

**Garantías demostradas:**

- **TI I sin F2.** TI I no consume su catálogo curricular y no genera página de profesorado. Sin el catálogo, compila completa; con el catálogo presente, alterar su contenido no cambia ningún artefacto de TI I ni de TI II (`test_aislamiento`, C).
- **El catálogo de TI I no cambia F1.** Añadirlo no modifica ningún artefacto de F1: dos builds solo difieren en la versión no determinista de `sw.js`, `LEEME.txt` y el zip (verificación de PR-T1a).

**Cambio transversal declarado.** `build.py` lo comparten F1 y F2 (`build_profesorado`). La página de profesorado de TI II sigue idéntica byte a byte (`test_aislamiento`, B; `test_profesorado`).

## 4. Reutilización frente a duplicación

Se reutiliza el núcleo (`src/core/`) cuando hay un contrato estable, y se duplica un componente pequeño cuando compartirlo acoplaría módulos o arrastraría estado. No se crean abstracciones nuevas sin una garantía comprobable.

Antes de eliminar una duplicación hay que demostrar que la abstracción común es segura: debe pasar las pruebas de todos los módulos que la usarían.

## 5. Núcleo común y contratos compartidos

| Contrato | Productor | Consumidores | Prueba |
|---|---|---|---|
| `PLAT.cfg` (`subject`, `lab`, `mode`, `pau`, `sw`, `scope`…) | `build.py` | `plat.js`, `nav.js`, `pwa.js`, `help.js` y `print.js` (`pau`: la asignatura tiene simulacro PAU; si no, «Problemas resueltos» y sin mención a la PAU) | `test_aislamiento` B (prefijo por asignatura), `test_nucleo` (NUC-PAU) |
| `PLAT.store` → `<asignatura>.<laboratorio>.<dato>`; migración desde `LAB.meta.legacy` | `plat.js` | todos los laboratorios | `test_aislamiento` B |
| `data-keys` del panel ⚙ (prefijos que copia y restaura `backup.js`) | `build.py`, `theme(sid)` | `backup.js` | `test_aislamiento` B, `test_backup` |
| `plat.style`, `plat.palette` (apariencia, común a todas) | `skin.js`, `settings.js` | todas las páginas | `test_nucleo` |
| `<asignatura>.pau.*` | `pau_store.js` | simulacro PAU | `test_pau_store` |
| `LAB.theory/quiz/quizBank/banco/help/print` | datos del laboratorio | núcleo, `stats.js`, `search_index.js` | pruebas de cada laboratorio, `test_tei1_cc` |
| `lab.json` (`scripts`, `libs`, `legacy`…) | laboratorio | `build.py`, `stats.js`, `search_index.js` | `test_aislamiento` A |
| `asignatura.json` (`id`, `name`, `course`, `region`, `icon`, `intro`, `blocks`, `labs`) | asignatura | `build.py` (comprobación previa) | `test_aislamiento` B |

`THEME`, el panel con las claves de todas las asignaturas, se mantiene por compatibilidad con el código que lo usa. Solo el portal raíz debe llevar ese alcance.

## 6. Política de pruebas y aislamiento

Se aplican los cuatro niveles de [CI_POLICY.md](engineering/CI_POLICY.md). Las pruebas de aislamiento distinguen cuatro planos:

1. **Funcional:** cada laboratorio frente a modelos independientes (`test_tei1_cc` y las pruebas de cada laboratorio de TI II).
2. **De datos:** claves de almacenamiento y copia del progreso.
3. **De generación:** artefactos por asignatura y por laboratorio.
4. **De publicación:** distribución completa frente a la de validación.

`test_tei1_cc`, `test_tei1_mec`, `test_tei1_prog`, `test_aislamiento` y `test_build_seguro` son obligatorias en `tools/test_all.sh`. **Todas las pruebas del bucle son obligatorias:** si falta el archivo de una, `test_all.sh` escribe `FALLO <prueba>: falta la prueba obligatoria …`, la incluye en `FALLAN:` y termina con error. La única prueba opcional es `test_equiv` (necesita una copia local de referencia que no existe en el CI); cuando no se ejecuta se escribe `OMITIDA test_equiv: <motivo>`, se cuenta aparte (`OMITIDAS=1`) y **no suma a `PASS`**. El resumen final (`RESUMEN: PASS=… FAIL=… OMITIDAS=…`) cuenta solo lo ejecutado. La traza `sh -x` sigue siendo legible por el selector de CI-OPT-01 (`test_build_seguro`, O). `test_aislamiento` falla, en lugar de omitirse, si le falta un archivo que necesita. Ninguna comparación puede aprobar vacía: los conjuntos se cotejan con los esperados según las fuentes.

## 7. Builds selectivos

| Orden | Tipo | Destino | Publicable |
|---|---|---|---|
| `python3 build.py` | completa | `dist/`, `out/` | sí, tras `tools/test_all.sh` |
| `--subjects …` o `--tolerante` | validación | `--dist` y `--out` propios y obligatorios, **fuera del repositorio** | no: `BUILD_VALIDACION.json` con `"publicable": false`, también dentro del zip |

- Todo se genera en `<destino>.construyendo` y solo sustituye al destino si el build termina bien. Un build fallido deja intacta la distribución anterior y no deja carpetas temporales (`test_aislamiento`, A).
- **Rutas de salida.** Antes de escribir o borrar nada, `comprobar_destinos` rechaza: un destino que es el repositorio, está dentro de él (`docs/`, `tools/`, `src/`, subcarpetas de `dist/` u `out/`) o lo contiene (cualquier carpeta madre); un build de validación sobre `dist/` u `out/`; `dist/` y `out/` intercambiados; `--dist` y `--out` iguales, anidados o solapados con las carpetas temporales del otro; los enlaces simbólicos; un destino que existe y no es carpeta; y una carpeta ajena con contenido que no parezca una distribución generada (sin `sw.js` y `manifest.webmanifest`, o sin el zip de `out/`). Las rutas se comparan normalizadas (`..`, `./`, barra final, enlaces, `enlace/..`) y por identidad de archivo, y el build opera sobre la ruta canónica que ha comprobado. Un build completo solo admite `dist/` y `out/` o carpetas externas. Comprobado con rutas ficticias y con la línea de órdenes en una copia, verificando por hash que `docs/`, `tools/`, `src/`, `dist/`, `out/` y `build.py` no cambian (`test_build_seguro`, R).
- **Sustitución coordinada con respaldo.** `dist/` y `out/` se sustituyen juntos (`sustituir_juntos`): 1) cada destino anterior se aparta a `<destino>.previa`; 2) se instala cada carpeta nueva; 3) solo entonces se borran los respaldos. Si algo falla (incluida una interrupción con Ctrl+C), se devuelve cada carpeta nueva a su sitio temporal y se restauran los dos destinos anteriores: no queda una distribución nueva junto a una salida antigua. Si la restauración también falla, el error lo dice y señala dónde está la distribución anterior. Si ya existe un `.previa` de una ejecución interrumpida, el build se niega a continuar y no lo borra (`test_build_seguro`, S, incluido un build real con el fallo inyectado en el renombrado de `out/`).
- Se rechazan las opciones no válidas sin tocar nada: asignatura desconocida o repetida, lista vacía, `--dist` igual a `--out` (`test_aislamiento`, B).

## 8. Límites de publicación

- El CI (`.github/workflows/pages.yml`) publica `dist/` solo en `main` y solo si pasa `tools/test_all.sh`, cuyo único build es el completo sin opciones (`test_aislamiento`, B).
- Al añadir una asignatura **cambian los artefactos compartidos**:
  - `dist/index.html`: nueva tarjeta y claves del portal raíz.
  - `dist/sw.js` y `dist/LEEME.txt`: la versión, de modo que todos los dispositivos vuelven a descargar la PWA.
  - `out/Plataforma_Laboratorios_PWA.zip`.

  Ningún otro archivo compartido cambia: los iconos, las fuentes y las librerías comunes salen idénticos. **El manifiesto tampoco cambia:** TI I no aporta accesos directos (`"accesosDirectos": false` en su `asignatura.json`), y el de la distribución completa es idéntico al de `main` (`test_aislamiento`, B).

## 9. Garantías demostradas y limitaciones conocidas

Las garantías demostradas son las de los apartados 1 a 8, cada una con su prueba. Las limitaciones conocidas son estas:

1. **`src/core/` no está versionado por asignatura.** Un cambio en el núcleo afecta a todas las asignaturas y solo lo cubre la suite global (N4).
2. **Accesos directos de la PWA: decisión pendiente.** Provisionalmente TI I no aporta ninguno y el manifiesto conserva los de TI II (`[TI II, Simulacro PAU, Máquinas Térmicas, Neumática e hidráulica]`). La PWA admite como máximo cuatro. Si se decide incluir TI I, hay que elegir qué desplaza: con el orden actual del build, TI I ocuparía el primer puesto y «Neumática e hidráulica» dejaría de aparecer. Para activarlo basta cambiar `accesosDirectos` en `src/tei1/asignatura.json`; la prueba de manifiesto de `test_aislamiento` tendrá entonces que actualizarse a la decisión tomada.
3. **El almacenamiento comparte origen.** La separación entre asignaturas es una convención de prefijos aplicada por el núcleo, no una frontera de seguridad. Un script defectuoso en una página podría leer claves de otra. La apariencia (`plat.*`) es común a propósito: restaurar una copia desde TI I cambia la apariencia en todas las asignaturas.
4. **Errores en el navegador.** El build no detecta un error que solo aparece al ejecutar el laboratorio (`test_aislamiento`, E, lo demuestra). Lo detectan las pruebas de navegador de cada laboratorio, que deben pasar antes de publicar.
5. **La sustitución no es atómica ante una interrupción brusca.** Cada renombrado lo es en el sistema de archivos, pero el conjunto de `dist/` y `out/` no. Una excepción o Ctrl+C se revierte (probado); un `kill -9`, un corte de luz o un fallo del disco entre los dos pasos puede dejar `<destino>.previa` y un destino ausente. No se pierde la distribución anterior (queda en `.previa`) y el siguiente build se niega a continuar hasta que se resuelva a mano. Entre apartar y reinstalar hay, además, un intervalo en el que `dist/` no existe; no afecta al CI, que construye en un espacio limpio. No se ha probado en Windows ni en sistemas de archivos de red.
6. **Asignatura mal configurada.** Hace fallar el build completo. Es deliberado: no hay modo tolerante por asignatura.
7. **Pruebas ausentes (resuelto).** Antes, `tools/test_all.sh` saltaba sin aviso cualquier prueba del bucle cuyo archivo faltara. Ahora es un fallo explícito, y solo `test_equiv` puede omitirse, como `OMITIDA` y sin contar como PASS. Queda un límite: `test_all.sh` no comprueba que una prueba existente *contenga* comprobaciones; una prueba vacía que termina con éxito contaría como PASS.
8. **Dependencia del build respecto de F2.** Es anterior a este cambio (PR-A): el build valida el registro de fuentes contra todos los catálogos de `tools/validar_fuentes.py`. Un catálogo de F2 inconsistente, por ejemplo con un alias sin su archivo, hace fallar el build completo. Es una dependencia de validación, no de contenido: el texto curricular no entra en las páginas de F1.
9. **CI-OPT-01 (PR #24, ya integrada) interactúa con T1b.** `tools/ci/test_seleccionar_pruebas.py` incluye `test_map_covers_every_required_test_in_test_all`, que exige que `tools/ci/mapa_pruebas.json` conozca todas las pruebas de `test_all.sh`. El mapa no tiene entradas para `test_tei1_cc`, `test_aislamiento` ni `test_build_seguro`, y el último paso del workflow falla si esa prueba falla: **mientras el mapa no se actualice, el CI de T1b queda en rojo** aunque la suite global pase. El mapa tampoco tiene reglas para `src/tei1/`. T1b no modifica el mapa ni el workflow (fuera de alcance): hace falta decidir quién y cómo lo actualiza (véase el informe de T1b).
