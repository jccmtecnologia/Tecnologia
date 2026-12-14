# Tecnología e Ingeniería I: laboratorio y aislamiento

**Estado:** TI I (`src/tei1/`) es una asignatura nueva:

- **Disponibles:** corriente continua (bloque D, criterio 4.2), mecanismos (bloque C, criterio 4.1) y programación textual (bloque E, criterio 5.3; ver [TEI1_PROGRAMACION_E.md](TEI1_PROGRAMACION_E.md)).

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de TI I.

## Qué contiene

- `src/tei1/asignatura.json` y `src/tei1/corriente-continua/`:
  - Teoría: 11 apartados.
  - Tres simulaciones: ley de Ohm, asociación de resistencias y calculadora de seis cálculos.
  - Banco de 6 problemas.
  - 45 preguntas y 9 generadores de retos.
  - Ayudas e impresión.
- `src/tei1/mecanismos/`:
  - Teoría: 11 apartados.
  - Cuatro simulaciones (poleas y correa, engranajes y trenes, tornillo sin fin, transformación del movimiento) y calculadora de seis cálculos.
  - Banco de 8 problemas.
  - 62 preguntas y 15 generadores de retos.
  - Motor propio `mec.js`, declarado en `libs`. Ayudas e impresión.
- `src/platform.json` añade `tei1` después de `tei2`.
- `build.py`:
  - `theme(sid)` para el panel ⚙ por asignatura.
  - Distribuciones de validación (`--subjects`, `--tolerante`) separadas de la publicable.
  - Generación en carpetas temporales.
  - Comprobación previa de `asignatura.json`.
  - Tarjetas «no disponible» para los laboratorios rotos.
- `tools/stats.js` y `tools/search_index.js` cargan los `libs` de `lab.json` (en TI I, `cc.js`). El buscador declara los laboratorios que no puede indexar.
- `tools/test_tei1_cc.py`, `tools/test_tei1_mec.py`, `tools/test_tei1_prog.py`, `tools/test_aislamiento.py` y `tools/test_build_seguro.py`, las cinco obligatorias en `tools/test_all.sh`. Un cambio solo en `src/tei1/mecanismos/` selecciona `test_tei1_mec` (regla A25 de `tools/ci/mapa_pruebas.json`), no `test_tei1_cc`. Igual con `src/tei1/programacion/` y `test_tei1_prog` (regla A26).

## Independencias

- **Del catálogo curricular.** TI I no necesita su catálogo curricular para compilarse. El catálogo (`src/curriculo/clm-d83-2022/ti1.json`, publicado en v0.2.0 con el cotejo docente de las competencias pendiente) se mantiene en F2 aparte, PR-T1a.
- **De la separación PAU.** TI I no tiene simulacro PAU ni depende de la separación PAU, que no forma parte de este alcance.

## Garantías demostradas (pruebas locales)

| Garantía | Prueba |
|---|---|
| El laboratorio coincide con modelos independientes en Python: Ohm, asociaciones, conductores, motor y banco | `test_tei1_cc` |
| Funciona en móvil (360 px) y como archivo único sin servidor | `test_tei1_cc` |
| El laboratorio de mecanismos coincide con modelos independientes en Python: poleas, engranajes y trenes, sin fin, cremallera, tornillo, biela-manivela, calculadora y banco | `test_tei1_mec` |
| El de mecanismos también funciona en móvil (360 px) y como archivo único | `test_tei1_mec` |
| El intérprete del laboratorio de programación da las mismas variables, salida y errores que Python real (programas ejecutados con `exec`); sus simulaciones, calculadora y banco coinciden con modelos independientes; funciona en móvil y como archivo único | `test_tei1_prog` |
| Los 62 artefactos funcionales de TI II no cambian al añadir TI I, ni con TI I rota o mal configurada | `test_aislamiento` B |
| TI I y TI II no cruzan claves de almacenamiento, ni al copiar ni al restaurar el progreso; TI I no hereda `mt_*` | `test_aislamiento` B (navegador) |
| Un fallo de compilación de TI I no publica nada a medias y nombra el laboratorio | `test_aislamiento` A |
| Sin `--tolerante`, un fallo de compilación deja intacta la distribución anterior | `test_aislamiento` A |
| Un laboratorio que no se puede indexar no queda disponible (modo normal y tolerante) y los metadatos de publicación lo reflejan | `test_build_seguro` I |
| Los builds de validación no pueden escribir en `docs/`, `tools/`, `dist/`, `out/` ni en el repositorio; los datos preexistentes no cambian | `test_build_seguro` R |
| Si falla la sustitución de `dist/` u `out/`, se restauran los dos destinos anteriores | `test_build_seguro` S |
| El manifiesto de la PWA y sus accesos directos son idénticos a los de `main` | `test_aislamiento` B (comparación con `main` en el informe de T1b) |
| TI I no consume el catálogo de F2: compila sin él y, si está presente, alterarlo no cambia ningún artefacto | `test_aislamiento` C |

## Pendiente

- **Conformidad docente** del catálogo de TI I (PR-T1a) y de los contenidos del laboratorio.
- **Los dos laboratorios anunciados.**
- **Accesos directos del manifiesto.** TI I no aporta ninguno (`"accesosDirectos": false`) hasta que haya una decisión expresa (limitación 2 de la política); incluirlo desplazaría a «Neumática e hidráulica».
- **Errores en ejecución.** Uno que solo aparezca en el navegador no lo detecta el build, sino `test_tei1_cc`.
