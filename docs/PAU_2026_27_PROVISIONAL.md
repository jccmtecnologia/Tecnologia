# PAU 2026-27 · convocatoria provisional del simulacro (PR-09)

Estado: **provisional**, pendiente de revisión docente. La configuración está en `src/tei2/asignatura.json` →
`pau.convocatorias[1]` (id `2026-27`, esquema 2, sin congelación). La interfaz que la monta es la de PR-08
(`PAU_CONV.convocatoria`, selector de convocatoria).

Fuente: documento informativo de la UCLM sobre la prueba de Tecnología e Ingeniería II para la PAU 2026-27
(registrado en «Fuentes oficiales», `uclm-pau-tin2-2026-27`). El documento no lleva fecha; se leyó el 10-12-2026.
No se ha revisado ningún examen modelo de 2026-27.

## Decisiones del profesor que aplica (10-12-2026)

| Id | Decisión | Cómo se aplica |
| --- | --- | --- |
| D-02 | 2025-26 sigue como predeterminada hasta que 2026-27 tenga un escenario autorizado; entonces se abre 2026-27 | `pau.inicial = "2026-27"`: es la que abre el simulacro del alumnado. `pau.predeterminada` sigue siendo `2025-26` como ancla de datos (oficial y congelada: `PAU_CFG`, claves raíz del almacenamiento, vista del profesorado). 2025-26 se conserva íntegra y se puede elegir en el selector |
| D-03 | Sorteo ponderado provisional, visible al alumnado, con aviso | Escenario `provisional-ponderado`, autorizado, `sorteo: "ponderado"` y `aviso` |
| D-04 | Lo que pide la UCLM; con la ampliación; **sin el bloque 8** | Pools de la tabla de abajo. El bloque 8 no se declara en `bloques`: no entra en el sorteo. Sus laboratorios, bancos y datos no cambian (restricción de disponibilidad en el contexto PAU, no eliminación) |
| D-05 | Competenciales: precedente 2025-26 y problemas con contexto real | 27 problemas marcados (tabla de abajo); provisional hasta PR-14 |

| D-06 / D-07 (PR-12) | Prefijos solo en 2026-27; equivalentes valen con aviso | `correccion = {motor: v2, prefijos: error-de-unidad, equivalentes: aviso}`. El desplegable de 2026-27 añade a cada unidad raíz los prefijos del SI de pico a tera. El número correcto de la unidad pedida escrito con otro prefijo (o con otra unidad de la misma magnitud sin convertir) cuenta como bueno y como **error de unidad** (penalización global). Una unidad equivalente con el valor bien convertido se acepta, con un aviso. 2025-26 no cambia (mismo desplegable y misma corrección) |

Siguen pendientes: D-08 (expresión escrita, no se aplica), D-09 (dos opciones respondidas: en pantalla se corrige la
marcada), D-10 (problemas nuevos de estructuras) y D-12 (tamaño del archivo único: unos 950 KB).

## Estructura

- 4 ejercicios de 2,5 puntos: 1 y 2 optativos (opciones a y b del mismo bloque), 3 único y competencial, 4 único.
- Cada simulacro sortea 4 bloques distintos con probabilidad proporcional a su peso (Tabla 4.2); el ejercicio
  competencial va a un bloque del sorteo que tenga problemas marcados como competenciales.
- Código de examen v2 de 14 símbolos con la etiqueta `27`; 90 minutos; penalización por unidades de la Tabla 4.4.
- Unidades (PR-12): prefijos de pico a tera; prefijo equivocado = error de unidad; equivalentes con aviso.

## Bloques y pools

Lectura de la Tabla 4.1: entra lo marcado como «ejercicio práctico»; queda fuera lo que el documento solo pide
como teoría o no menciona. La ampliación entra (decisión del profesor), salvo en los temas que quedan fuera.

| Bloque | Peso | Pool (laboratorio · grupos) | Fuera | Problemas | Competenciales |
| --- | --- | --- | --- | --- | --- |
| 1 Materiales y fabricación (B.1) | 14 | materiales · traccion, dureza, charpy | estructura cristalina y tratamientos (solo teoría) | 9 | 9 |
| 2 Estructuras (C.1) | 12 | estructuras · reacciones, diagramas, celosias, tension, flexion | esfuerzos y vuelco (no lo menciona) | 15 | 3 |
| 3 Máquinas térmicas (C.2) | 20 | maquinas-termicas · motor, carnot, frio, cuatro, calculos | ciclos (procesos termodinámicos: solo teoría) | 15 | 4 |
| 4 Neumática e hidráulica (C.3, C.4) | 14 | neumatica · principios, aire, cilindros, valvulas, circuitos, calculos; excluidos 1.1 y 7.2 (cálculo hidráulico) y 5.3 (válvula 5/3) | grupo hidraulica | 15 | 4 |
| 5 Corriente alterna (D.1) | 12 | alterna · onda, receptores, serie, paralelo, potencias, trifasica | — | 18 | 3 |
| 6 Electrónica digital (D.2) | 14 | digital-combinacional · numeracion, puertas, tabla, karnaugh, diseno, bloques | toda la secuencial (D.3: solo teoría) | 18 | 4 |
| 7 Sistemas automáticos (F.1) | 9 | automaticos · bloques, estabilidad, calculos | lazos y reguladores (teoría o no mencionados) | 9 | 0 |
| 8 Proyectos, Informáticos y Sostenible | 5 | — (no entra en el sorteo) | todo el bloque: la UCLM lo marca como teoría y el profesor lo excluyó del sorteo | — | — |

Sin el bloque 8, los pesos suman 95; el sorteo usa los pesos relativos.

## Problemas competenciales (D-05, provisional)

Cada marca lleva `ce`, `contexto` y `apartadoCritico` (el último apartado: interpretación o decisión). Son una
propuesta para revisar.

- Precedente 2025-26 (ejercicio competencial del modelo UCLM), `CE2`: materiales 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2 y 4.3.
- Contexto real, `CE4`:
  - estructuras 4.2 (ménsula de pared), 6.1 (viga de madera de canto o tumbada), 6.2 (elegir un perfil IPE);
  - maquinas-termicas 1.3 (¿es posible este motor?), 4.1 (congelador doméstico), 4.2 (bomba de calor frente a resistencia), 6.3 (gasto de combustible en un trayecto);
  - neumatica 2.3 (instalación con fugas), 3.3 (elegir el diámetro de un cilindro), 7.1 (variante del modelo UCLM), 7.3 (elegir el compresor);
  - alterna 4.2 (motor con condensador), 5.1 (taller con tres receptores), 5.2 (mejora del factor de potencia);
  - digital-combinacional 3.1 (votación de un jurado), 3.2 (montacargas), 3.3 (bomba de un depósito), 5.1 (alarma con puertas NAND).
- Sistemas automáticos no tiene ninguno: el ejercicio competencial nunca sale de ese bloque.

## Profesorado (PR-10)

En «Herramientas PAU · Profesorado» hay el mismo selector de convocatoria (abre 2025-26, la predeterminada, o la de
`?conv=<id>`; no guarda la elección). En 2026-27 el docente fija el bloque de cada ejercicio (el competencial solo
ofrece bloques con problemas competenciales) o los sortea por peso, y después elige o sortea los problemas de cada
hueco. Una combinación no válida (bloques repetidos o problema repetido) no da código ni se imprime. Las versiones
impresas mantienen los bloques y cambian los problemas cuando se puede. La impresión y el solucionario dicen la
convocatoria y, si es provisional, su aviso; el código abre el mismo examen en el simulacro del alumnado.

## Cómo se revisa o se cambia

- Un problema fuera o dentro: `bloques.<n>.pool` (grupos) o `bloques.<n>.excluir` (`lab:id`).
- Un competencial: `competenciales["lab:id"]`.
- Sacar 2026-27 del alumnado sin borrarla: `escenarios[0].autorizado = false` y quitar `pau.inicial` (el validador
  no deja una `inicial` v2 sin escenario autorizado).
- El build valida todo con `tools/validar_pau.py` (reglas v2) y `tools/test_pau_multiconv.py` lo prueba en el navegador.
