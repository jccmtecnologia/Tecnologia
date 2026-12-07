# Tecnología e Ingeniería I: laboratorio y aislamiento

**Estado:** TI I (`src/tei1/`) es una asignatura nueva:

- **Disponible:** el laboratorio de corriente continua (bloque D, criterio 4.2).
- **Anunciados** («próximamente»): mecanismos (C, criterio 4.1) y programación textual (E, criterio 5.3).

La política común está en [ARQUITECTURA_MODULAR.md](ARQUITECTURA_MODULAR.md). Este documento recoge solo lo propio de TI I.

## Qué contiene

- `src/tei1/asignatura.json` y `src/tei1/corriente-continua/`:
  - Teoría: 11 apartados.
  - Tres simulaciones: ley de Ohm, asociación de resistencias y calculadora de seis cálculos.
  - Banco de 6 problemas.
  - 45 preguntas y 9 generadores de retos.
  - Ayudas e impresión.
- `src/platform.json` añade `tei1` después de `tei2`.
- `build.py`:
  - `theme(sid)` para el panel ⚙ por asignatura.
  - Distribuciones de validación (`--subjects`, `--tolerante`) separadas de la publicable.
  - Generación en carpetas temporales.
  - Comprobación previa de `asignatura.json`.
  - Tarjetas «no disponible» para los laboratorios rotos.
- `tools/stats.js` y `tools/search_index.js` cargan los `libs` de `lab.json` (en TI I, `cc.js`). El buscador declara los laboratorios que no puede indexar.
- `tools/test_tei1_cc.py` y `tools/test_aislamiento.py`, ambas obligatorias en `tools/test_all.sh`.

## Independencias

- **Del catálogo curricular.** TI I no necesita su catálogo curricular para compilarse. El catálogo (`src/curriculo/clm-d83-2022/ti1.json`, en borrador) va en una PR de F2 aparte, PR-T1a.
- **De la separación PAU.** TI I no tiene simulacro PAU ni depende de la separación PAU, que no forma parte de este alcance.

## Garantías demostradas (pruebas locales)

| Garantía | Prueba |
|---|---|
| El laboratorio coincide con modelos independientes en Python: Ohm, asociaciones, conductores, motor y banco | `test_tei1_cc` |
| Funciona en móvil (360 px) y como archivo único sin servidor | `test_tei1_cc` |
| Los 62 artefactos funcionales de TI II no cambian al añadir TI I, ni con TI I rota o mal configurada | `test_aislamiento` B |
| TI I y TI II no cruzan claves de almacenamiento, ni al copiar ni al restaurar el progreso; TI I no hereda `mt_*` | `test_aislamiento` B (navegador) |
| Un fallo de compilación de TI I no publica nada a medias y nombra el laboratorio | `test_aislamiento` A |
| Sin `--tolerante`, un fallo de compilación deja intacta la distribución anterior | `test_aislamiento` A |
| TI I no consume el catálogo de F2: compila sin él y, si está presente, alterarlo no cambia ningún artefacto | `test_aislamiento` C |

## Pendiente

- **Conformidad docente** del catálogo de TI I (PR-T1a) y de los contenidos del laboratorio.
- **Los dos laboratorios anunciados.**
- **Accesos directos del manifiesto.** TI I ocupa el primer acceso directo de la PWA (limitación 2 de la política). Falta decidir si se mantiene.
- **Errores en ejecución.** Uno que solo aparezca en el navegador no lo detecta el build, sino `test_tei1_cc`.
