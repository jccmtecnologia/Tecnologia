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
| `PLAT.cfg` (`subject`, `lab`, `mode`, `sw`, `scope`…) | `build.py` | `plat.js`, `nav.js`, `pwa.js` | `test_aislamiento` B (prefijo por asignatura) |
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

`test_tei1_cc` y `test_aislamiento` son obligatorias en `tools/test_all.sh`: si faltan, el script falla. `test_aislamiento` falla, en lugar de omitirse, si le falta un archivo que necesita. Ninguna comparación puede aprobar vacía: los conjuntos se cotejan con los esperados según las fuentes.

## 7. Builds selectivos

| Orden | Tipo | Destino | Publicable |
|---|---|---|---|
| `python3 build.py` | completa | `dist/`, `out/` | sí, tras `tools/test_all.sh` |
| `--subjects …` o `--tolerante` | validación | `--dist` y `--out` propios, obligatorios y distintos de `dist/` y `out/` | no: `BUILD_VALIDACION.json` con `"publicable": false`, también dentro del zip |

- Todo se genera en `<destino>.construyendo` y solo sustituye al destino si el build termina bien. Un build fallido deja intacta la distribución anterior y no deja carpetas temporales (`test_aislamiento`, A).
- Se rechazan las opciones no válidas o peligrosas sin tocar la distribución publicable (`test_aislamiento`, B): asignatura desconocida o repetida, lista vacía, `--dist` igual a `--out`, y un build de validación dirigido a `dist/` u `out/`.

## 8. Límites de publicación

- El CI (`.github/workflows/pages.yml`) publica `dist/` solo en `main` y solo si pasa `tools/test_all.sh`, cuyo único build es el completo sin opciones (`test_aislamiento`, B).
- Al añadir una asignatura **cambian los artefactos compartidos**:
  - `dist/index.html`: nueva tarjeta y claves del portal raíz.
  - `dist/manifest.webmanifest`: los accesos directos (véase la limitación 2).
  - `dist/sw.js` y `dist/LEEME.txt`: la versión, de modo que todos los dispositivos vuelven a descargar la PWA.
  - `out/Plataforma_Laboratorios_PWA.zip`.

  Ningún otro archivo compartido cambia: los iconos, las fuentes y las librerías comunes salen idénticos (`test_aislamiento`, B).

## 9. Garantías demostradas y limitaciones conocidas

Las garantías demostradas son las de los apartados 1 a 8, cada una con su prueba. Las limitaciones conocidas son estas:

1. **`src/core/` no está versionado por asignatura.** Un cambio en el núcleo afecta a todas las asignaturas y solo lo cubre la suite global (N4).
2. **Accesos directos de la PWA.** Al añadir TI I, el manifiesto pasa de `[TI II, Simulacro PAU, Máquinas Térmicas, Neumática e hidráulica]` a `[TI I, TI II, Simulacro PAU, Máquinas Térmicas]`. Es una decisión de producto pendiente; la alternativa conservadora sería dar prioridad a TI II.
3. **El almacenamiento comparte origen.** La separación entre asignaturas es una convención de prefijos aplicada por el núcleo, no una frontera de seguridad. Un script defectuoso en una página podría leer claves de otra. La apariencia (`plat.*`) es común a propósito: restaurar una copia desde TI I cambia la apariencia en todas las asignaturas.
4. **Errores en el navegador.** El build no detecta un error que solo aparece al ejecutar el laboratorio (`test_aislamiento`, E, lo demuestra). Lo detectan las pruebas de navegador de cada laboratorio, que deben pasar antes de publicar.
5. **Sustitución no atómica.** La sustitución de `dist/` al terminar consiste en borrar y renombrar. Entre ambas operaciones hay un instante sin `dist/`; no afecta al CI.
6. **Asignatura mal configurada.** Hace fallar el build completo. Es deliberado: no hay modo tolerante por asignatura.
7. **Pruebas que pueden faltar en silencio.** En `tools/test_all.sh`, una prueba que no sea obligatoria y falte se salta sin aviso (`[ -f … ] || continue`). Es anterior a este cambio y se propone revisarlo en una tarea aparte.
8. **Dependencia del build respecto de F2.** Es anterior a este cambio (PR-A): el build valida el registro de fuentes contra todos los catálogos de `tools/validar_fuentes.py`. Un catálogo de F2 inconsistente, por ejemplo con un alias sin su archivo, hace fallar el build completo. Es una dependencia de validación, no de contenido: el texto curricular no entra en las páginas de F1.
9. **CI selectiva (PR #24, CI-OPT-01).** `tools/ci/mapa_pruebas.json` no tiene reglas para `src/tei1/`, `test_tei1_cc` ni `test_aislamiento`. Si se integra, habrá que añadirlas.
