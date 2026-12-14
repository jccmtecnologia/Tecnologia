"""Banco de problemas tipo PAU de proyectos de investigación y desarrollo: genera src/tei2/proyectos/banco.js.
Los resultados numéricos (camino crítico, PERT, ley de Little, sprints, presupuesto, OKR) se calculan aquí con un
modelo independiente en Python y se comprueban con valores esperados."""
import math
from banco_comun import prob, tabla, write, fmt

def cpm(acts):
    """acts: {id: (d, [pred])} → ES, EF, LS, LF, H y duración"""
    order, seen = [], set()
    def visit(a):
        if a in seen: return
        for p in acts[a][1]: visit(p)
        seen.add(a); order.append(a)
    for a in acts: visit(a)
    ES, EF = {}, {}
    for a in order:
        ES[a] = max([EF[p] for p in acts[a][1]], default=0); EF[a] = ES[a] + acts[a][0]
    T = max(EF.values()); suc = {a: [b for b in acts if a in acts[b][1]] for a in acts}
    LS, LF = {}, {}
    for a in reversed(order):
        LF[a] = min([LS[s] for s in suc[a]], default=T); LS[a] = LF[a] - acts[a][0]
    return T, ES, EF, LS, LF, {a: LS[a] - ES[a] for a in acts}

B = []
# =============================================================== 1 · TRABAJO EN EQUIPO
G = []
G.append(prob('1.1', 'Estrategias de trabajo en equipo',
    'Un equipo de cuatro personas prepara un robot para una competición. A mitad del proyecto, dos de ellas discuten porque cada una quiere su propio diseño del chasis, nadie sabe muy bien qué le toca hacer y, cuando el primer prototipo falla, empiezan a buscar culpables.',
    [('Explica cuatro estrategias que harían funcionar mejor a este equipo.', 1), ('¿Cómo debería resolverse el desacuerdo sobre el chasis?', .75), ('¿Qué actitud conviene ante el fallo del prototipo? ¿Qué técnica ayuda?', .75)],
    'a) <b>Metas y roles claros</b>: acordar el objetivo y la fecha, y repartir funciones (coordinación, diseño, programación, documentación). <b>Comunicación abierta</b>: compartir avances y problemas, escuchar a todos. <b>Resolución constructiva de conflictos</b>. <b>Reconocimiento de los logros</b> de cada miembro.<br>'
    'b) Hablarlo pronto, centrándose en los hechos y no en las personas: definir qué debe cumplir el chasis, comparar los dos diseños con esos criterios o probarlos, y decidir con datos lo mejor para el proyecto.<br>'
    'c) Ver el error como <b>parte del aprendizaje</b>, sin buscar culpables: analizar qué ha fallado y corregirlo. Ayuda una <b>retrospectiva</b> (qué ha ido bien, qué mejorar, qué acciones) o un diagrama de Ishikawa para buscar las causas.',
    res='Metas y roles, comunicación, conflictos, logros; datos; retrospectiva'))
G.append(prob('1.2', 'Tormenta de ideas y diagrama de Ishikawa',
    'Las piezas grandes de la impresora 3D del taller se despegan de la cama. El equipo hace una tormenta de ideas y obtiene, entre otras, estas causas: (1) la cama no está bien nivelada; (2) el filamento ha cogido humedad; (3) hay corrientes de aire frío en el taller; (4) la altura de la boquilla se mide a ojo, sin galga.',
    [('Indica las normas de una tormenta de ideas.', .75), ('Clasifica las cuatro causas en las categorías de las 6 M.', 1), ('¿Qué es un diagrama de Ishikawa y cómo se construye?', .75)],
    'a) Se plantea una pregunta clara; todas las personas aportan ideas; <b>no se critica</b> ninguna mientras se generan; cuantas más, mejor; se pueden combinar y mejorar las de otros; al final se agrupan, se valoran y se eligen.<br>'
    'b) (1) <b>Máquina</b> · (2) <b>material</b> · (3) <b>medio ambiente</b> · (4) <b>medición</b>.<br>'
    'c) Es un diagrama de <b>causa-efecto</b> (o espina de pescado) para analizar las causas de un problema. El problema se escribe en la cabeza; de la espina central salen espinas por categorías (método, máquina, material, mano de obra, medición, medio ambiente) y en cada una se anotan las causas.',
    res='Máquina, material, medio ambiente, medición'))
kr = [(40, 100, 82), (6, 20, 9), (0, 150, 150)]; pr = [(a - s) / (t - s) for s, t, a in kr]; m13 = sum(pr) / 3
assert abs(pr[0] - .7) < 1e-9 and abs(pr[1] - 3 / 14) < 1e-9 and pr[2] == 1 and abs(m13 - 0.638) < .001
G.append(prob('1.3', 'OKR y mapa de empatía',
    'El club de lectura se pone este OKR. Objetivo: «Que la biblioteca del instituto se use más». KR1: pasar de 40 a 100 préstamos al mes (van 82). KR2: pasar de 6 a 20 personas en el club (van 9). KR3: catalogar 150 libros nuevos (ya están los 150).',
    [('Calcula el progreso de cada resultado clave y el del objetivo.', 1), ('¿Se considera conseguido el objetivo? ¿Por qué se ponen metas tan ambiciosas?', .75),
     ('Para atraer al alumnado, el club hace un mapa de empatía. ¿Qué es y qué zonas tiene?', .75)],
    f'a) KR1 = (82 − 40)/(100 − 40) = 42/60 = <b>{fmt(pr[0])}</b> · KR2 = (9 − 6)/(20 − 6) = 3/14 = <b>{fmt(pr[1], 3)}</b> · KR3 = 150/150 = <b>1</b> · objetivo = ({fmt(pr[0])} + {fmt(pr[1], 3)} + 1)/3 = <b>{fmt(m13, 3)}</b><br>'
    'b) <b>No del todo</b>: en los OKR se suele considerar un éxito a partir de 0,7, y la media se queda por debajo por el KR2. Las metas se ponen ambiciosas a propósito para empujar al equipo; llegar al 100 % significaría que eran demasiado fáciles.<br>'
    'c) Una herramienta para <b>ponerse en el lugar</b> de la persona usuaria antes de diseñar. Zonas: qué piensa y siente, qué ve, qué oye, qué dice y hace, sus esfuerzos o frustraciones y los resultados que espera.',
    res=f'{fmt(pr[0])}, {fmt(pr[1], 3)}, 1 ⇒ {fmt(m13, 3)}; no llega a 0,7'))
B.append(('equipo', 'Simulación 1 · Trabajo en equipo', 'Estrategias de equipo, tormenta de ideas, Ishikawa, OKR y mapa de empatía.', G))
# =============================================================== 2 · KANBAN Y SCRUM
G = []
G.append(prob('2.1', 'Método ágil y sus principios',
    'Un equipo desarrolla la app del instituto. El jefe de estudios prueba una versión cada dos semanas y dice qué cambiaría; cada mañana el equipo decide quién hace cada tarea; a mitad del curso cambian los horarios y el equipo reordena el trabajo.',
    [('¿Qué es una metodología ágil? Enumera sus principios.', 1), ('¿En qué se diferencia de la gestión tradicional en cascada?', .75), ('¿Qué principio ágil aparece en cada una de las tres situaciones?', .75)],
    'a) Una forma de gestionar proyectos en <b>ciclos cortos</b> (iteraciones) que terminan con algo que funciona, pidiendo opinión al cliente y ajustando el plan tras cada ciclo. Principios: <b>colaboración, retroalimentación continua, adaptabilidad, autoorganización y mejora continua</b>.<br>'
    'b) En cascada se planifica todo al principio, las fases van una tras otra y el cliente ve el resultado al final; los cambios son caros. En ágil se planifica por ciclos, se entrega a menudo, el cliente participa siempre y los cambios se aceptan.<br>'
    'c) Prueba cada dos semanas → <b>retroalimentación continua</b> · el equipo decide quién hace qué → <b>autoorganización</b> · reordena ante el cambio → <b>adaptabilidad</b>.',
    res='Ciclos cortos; cinco principios; retroalimentación, autoorganización, adaptabilidad'))
w22, t22 = 9, 3; lt = w22 / t22; assert lt == 3
G.append(prob('2.2', 'Kanban y ley de Little',
    'El equipo de la feria de la ciencia organiza sus tareas en un tablero Kanban con las columnas «por hacer», «en curso», «revisión» y «hecho». De media tiene 9 tareas en curso y termina 3 tareas por semana.',
    [('¿Qué es un tablero Kanban y para qué sirve el límite de trabajo en curso (WIP)?', .75), ('¿Cuánto tarda de media cada tarea? ¿Y si se limita el trabajo en curso a la mitad, con el mismo rendimiento?', 1),
     ('¿Por qué tener muchas tareas empezadas a la vez hace que cada una tarde más?', .75)],
    'a) Un tablero en el que cada tarea es una tarjeta que avanza por columnas que representan las etapas del trabajo; hace visible el flujo y los atascos. El límite WIP fija <b>cuántas tareas puede haber en curso a la vez</b>: no se empieza otra hasta terminar alguna.<br>'
    f'b) Ley de Little: plazo = WIP/rendimiento = 9/3 = <b>{fmt(lt)} semanas</b> · con WIP = 4,5: 4,5/3 = <b>{fmt(lt / 2)} semanas</b><br>'
    'c) El trabajo del equipo se reparte entre más tareas, cada una avanza más despacio y se pierde tiempo al cambiar de una a otra; además, los problemas se descubren tarde. «Deja de empezar y empieza a terminar».',
    res=f'{fmt(lt)} semanas; {fmt(lt / 2)} semanas'))
P23, v23, s23 = 140, 25, 2; n23 = math.ceil(P23 / v23); C23, D23, d23, r23 = 30, 10, 4, 24; id23 = C23 * (1 - d23 / D23)
assert n23 == 6 and id23 == 18
G.append(prob('2.3', 'Scrum (ampliación)',
    f'La pila del producto de la app suma {P23} puntos. El equipo tiene una velocidad de {v23} puntos por sprint y los sprints duran {s23} semanas. En el sprint actual, de {D23} días, comprometió {C23} puntos; al acabar el día {d23} quedan {r23}.',
    [('¿Qué hacen el propietario del producto, el Scrum Master y los desarrolladores?', .75), ('¿Cuántos sprints y cuántas semanas hacen falta para terminar la pila?', 1), ('¿Cuántos puntos deberían quedar el día 4 según la línea ideal del gráfico de quemado? ¿Va con retraso?', .75)],
    'a) <b>Propietario del producto</b>: decide qué se hace y en qué orden (ordena la pila) y representa al cliente. <b>Scrum Master</b>: ayuda al equipo a aplicar Scrum y elimina obstáculos. <b>Desarrolladores</b>: construyen el producto y se organizan ellos mismos.<br>'
    f'b) {P23}/{v23} = {fmt(P23 / v23)} ⇒ <b>{n23} sprints</b> (hacia arriba) · {n23} × {s23} = <b>{n23 * s23} semanas</b><br>'
    f'c) Ideal = {C23}·(1 − {d23}/{D23}) = <b>{fmt(id23)} puntos</b>; quedan {r23}: va <b>{fmt(r23 - id23)} puntos</b> por detrás.',
    res=f'{n23} sprints, {n23 * s23} semanas; ideal {fmt(id23)}'))
B.append(('kanban', 'Simulación 2 · Kanban y Scrum', 'Método ágil, tablero Kanban, ley de Little y Scrum.', G))
# =============================================================== 3 · GANTT Y CAMINO CRÍTICO
G = []
R = {'A': (2, []), 'B': (3, ['A']), 'C': (4, ['A']), 'D': (2, ['B']), 'E': (3, ['C', 'D']), 'F': (4, ['B']), 'G': (2, ['E', 'F']), 'H': (2, ['G'])}
T, ES, EF, LS, LF, H = cpm(R)
R2 = dict(R); R2['C'] = (7, ['A']); T2 = cpm(R2)[0]
assert T == 14 and H['C'] == 1 and H['F'] == 1 and all(H[k] == 0 for k in 'ABDEGH') and T2 == 16
nombres = {'A': 'Buscar información', 'B': 'Diseñar el chasis', 'C': 'Comprar componentes', 'D': 'Imprimir el chasis', 'E': 'Montar el robot', 'F': 'Programar', 'G': 'Probar y ajustar', 'H': 'Memoria y presentación'}
G.append(prob('3.1', 'Camino crítico de un robot',
    'Actividades del proyecto de un robot seguidor de línea (duración en días y predecesoras): ' + '; '.join(f'{k} {nombres[k]} ({R[k][0]}{", tras " + " y ".join(R[k][1]) if R[k][1] else ""})' for k in R) + '.',
    [('Calcula la duración del proyecto y su camino crítico.', 1), ('¿Qué holgura tienen las actividades C y F?', .75), ('Si la compra de componentes (C) se retrasa 3 días, ¿cuánto dura el proyecto?', .75)],
    tabla(['', 'd', 'ES', 'EF', 'LS', 'LF', 'H'], [[k, R[k][0], ES[k], EF[k], LS[k], LF[k], H[k]] for k in R]) +
    f'a) Pasada hacia delante: E empieza cuando terminan C (día {EF["C"]}) y D (día {EF["D"]}) ⇒ ES = {ES["E"]}; G empieza en máx({EF["E"]}, {EF["F"]}) = {ES["G"]}; H termina el día <b>{T}</b>. Camino crítico (holgura cero): <b>A–B–D–E–G–H</b>.<br>'
    f'b) H(C) = LS − ES = {LS["C"]} − {ES["C"]} = <b>{H["C"]} día</b> · H(F) = {LS["F"]} − {ES["F"]} = <b>{H["F"]} día</b><br>'
    f'c) C tiene 1 día de holgura y se retrasa 3: el proyecto se alarga 3 − 1 = 2 días ⇒ <b>{T2} días</b>, y C pasa a ser crítica.',
    res=f'{T} días, A–B–D–E–G–H; 1 y 1; {T2} días'))
F = {'A': (1, []), 'B': (1, ['A']), 'C': (3, ['B']), 'D': (2, ['A']), 'E': (4, ['C']), 'F': (1, ['D']), 'G': (2, ['E', 'F'])}
Tf, ESf, EFf, LSf, LFf, Hf = cpm(F); assert Tf == 11 and Hf['D'] == 5 and Hf['F'] == 5
G.append(prob('3.2', 'Diagrama de Gantt de la feria de la ciencia',
    'Actividades del stand (días): A elegir el experimento (1); B lista de materiales (1, tras A); C comprar materiales (3, tras B); D diseñar el póster (2, tras A); E montar la maqueta (4, tras C); F imprimir el póster (1, tras D); G ensayar la explicación (2, tras E y F).',
    [('Calcula el inicio y el fin más tempranos de cada actividad y la duración del proyecto.', 1), ('¿Cuántos días puede retrasarse el diseño del póster (D) sin retrasar el proyecto?', .75), ('¿Qué representa un diagrama de Gantt y qué ventaja tiene?', .75)],
    tabla(['', 'd', 'ES', 'EF', 'LS', 'LF', 'H'], [[k, F[k][0], ESf[k], EFf[k], LSf[k], LFf[k], Hf[k]] for k in F]) +
    f'a) A 0–1, B 1–2, C 2–5, D 1–3, E 5–9, F 3–4, G empieza en máx(9, 4) = 9 y termina en <b>{Tf}</b>: el proyecto dura <b>{Tf} días</b> (camino crítico A–B–C–E–G).<br>'
    f'b) Holgura de D = LS − ES = {LSf["D"]} − {ESf["D"]} = <b>{Hf["D"]} días</b>.<br>'
    'c) Representa cada actividad como una <b>barra sobre un eje de tiempo</b>, desde su inicio hasta su fin. Permite ver de un vistazo qué se hace cada día, qué actividades se solapan y cómo va el proyecto frente al plan.',
    res=f'{Tf} días; {Hf["D"]} días'))
pa = [(2, 4, 6), (3, 5, 13), (1, 2, 3)]; te = [(o + 4 * m + p) / 6 for o, m, p in pa]; sd = [(p - o) / 6 for o, m, p in pa]
Te = sum(te); S = math.sqrt(sum(x * x for x in sd)); z = (14 - Te) / S; Pz = 0.5 * (1 + math.erf(z / math.sqrt(2)))
assert te == [4, 6, 2] and abs(S - 1.8257) < 1e-3 and abs(Pz - .8632) < 1e-3
G.append(prob('3.3', 'PERT (ampliación)',
    'Un proyecto tiene tres actividades seguidas (todas críticas), con estimaciones optimista, más probable y pesimista en días: A (2, 4, 6), B (3, 5, 13) y C (1, 2, 3).',
    [('Calcula el tiempo esperado de cada actividad y la duración esperada del proyecto.', 1), ('Calcula la desviación típica del proyecto.', .75), ('¿Qué probabilidad hay de terminarlo en 14 días o menos?', .75)],
    f'a) tₑ = (o + 4m + p)/6 ⇒ A: (2 + 16 + 6)/6 = <b>4</b> · B: (3 + 20 + 13)/6 = <b>6</b> · C: (1 + 8 + 3)/6 = <b>2</b> ⇒ Tₑ = <b>{fmt(Te)} días</b><br>'
    f'b) σ = (p − o)/6: {fmt(sd[0], 3)}, {fmt(sd[1], 3)} y {fmt(sd[2], 3)} · σ² del proyecto = {fmt(sd[0] ** 2, 3)} + {fmt(sd[1] ** 2, 3)} + {fmt(sd[2] ** 2, 3)} = {fmt(S * S, 3)} ⇒ σ = <b>{fmt(S, 3)} días</b><br>'
    f'c) z = (14 − 12)/{fmt(S, 3)} = {fmt(z, 2)} ⇒ P ≈ <b>{fmt(Pz * 100, 1)} %</b> (tabla de la normal)',
    res=f'Tₑ = {fmt(Te)} días; σ = {fmt(S, 3)}; {fmt(Pz * 100, 1)} %'))
B.append(('gantt', 'Simulación 3 · Gantt y camino crítico', 'Camino crítico, holguras, retrasos, diagrama de Gantt y PERT.', G))
# =============================================================== 4 · DOCUMENTACIÓN TÉCNICA
G = []
G.append(prob('4.1', 'Documentos del proyecto',
    'Un equipo documenta su estación meteorológica con Arduino. Tiene estos contenidos: (1) las vistas acotadas de la caja; (2) la protección exigida a la caja (IP65) y las normas eléctricas; (3) las alternativas estudiadas y por qué se eligió el Arduino; (4) las unidades y el precio de cada componente.',
    [('¿En qué documento va cada contenido?', 1), ('¿Qué apartados tiene la memoria?', .75), ('¿Qué suele ir en los anexos?', .75)],
    'a) (1) <b>Planos</b> · (2) <b>pliego de condiciones</b> · (3) <b>memoria</b> · (4) <b>presupuesto</b>.<br>'
    'b) Objeto del proyecto y necesidad que cubre, antecedentes, estudio de alternativas y solución elegida, descripción del funcionamiento, cálculos justificativos y conclusiones.<br>'
    'c) Los cálculos detallados, el código del programa, las hojas de características de los componentes, el manual de uso y mantenimiento y el estudio de seguridad.',
    res='Planos, pliego, memoria, presupuesto'))
L42 = [('Placa Arduino UNO', 1, 24.5), ('Sensores', 3, 6.9), ('Panel solar', 1, 15.9), ('Caja estanca', 1, 9.6), ('Horas de montaje', 6, 15)]
pem = sum(u * p for _, u, p in L42); gg, bi = pem * .13, pem * .06; pec = pem + gg + bi; iva = pec * .21; tot = pec + iva
assert abs(pem - 160.7) < 1e-9 and abs(pec - 191.233) < 1e-9 and abs(tot - 231.39193) < 1e-4
G.append(prob('4.2', 'Presupuesto',
    'Partidas de la estación: ' + '; '.join(f'{n}: {u} × {fmt(p, 2)} €' for n, u, p in L42) + '. Se aplican un 13 % de gastos generales, un 6 % de beneficio industrial y un 21 % de IVA.',
    [('Calcula el presupuesto de ejecución material (PEM).', .75), ('Calcula los gastos generales, el beneficio industrial y el presupuesto de ejecución por contrata (PEC).', 1), ('Calcula el IVA y el total.', .75)],
    f'a) PEM = 24,5 + 3·6,9 + 15,9 + 9,6 + 6·15 = <b>{fmt(pem, 2)} €</b><br>'
    f'b) GG = 0,13·{fmt(pem, 2)} = {fmt(gg, 2)} € · BI = 0,06·{fmt(pem, 2)} = {fmt(bi, 2)} € · PEC = <b>{fmt(pec, 2)} €</b><br>'
    f'c) IVA = 0,21·{fmt(pec, 2)} = {fmt(iva, 2)} € · total = <b>{fmt(tot, 2)} €</b>',
    res=f'{fmt(pem, 2)} €; {fmt(pec, 2)} €; {fmt(tot, 2)} €'))
G.append(prob('4.3', 'Referencias y difusión',
    'Para la memoria, el equipo ha consultado el libro «Proyectos de electrónica con Arduino», de Ana María García López, 2.ª edición, publicado por Marcombo en Barcelona en 2023. Quiere publicar su proyecto en la web del instituto con licencia CC BY-NC-SA.',
    [('Escribe la referencia del libro según la norma UNE-ISO 690.', 1), ('¿Cómo se cita en el texto con la norma APA? ¿Por qué hay que citar las fuentes?', .75), ('¿Qué permite la licencia CC BY-NC-SA?', .75)],
    'a) GARCÍA LÓPEZ, Ana María. <i>Proyectos de electrónica con Arduino</i>. 2.ª ed. Barcelona: Marcombo, 2023.<br>'
    'b) (García López, 2023). Se cita para reconocer el trabajo ajeno, permitir comprobar la información y evitar el plagio.<br>'
    'c) Copiar, distribuir y adaptar la obra <b>citando a los autores</b> (BY), <b>sin uso comercial</b> (NC) y compartiendo las obras derivadas <b>con la misma licencia</b> (SA).',
    res='GARCÍA LÓPEZ, Ana María. Proyectos de electrónica con Arduino…'))
B.append(('docu', 'Simulación 4 · Documentación técnica', 'Documentos del proyecto, presupuesto, referencias y licencias.', G))

intro = ('<p>Tres problemas por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales. En la PAU de la UCLM el bloque A entra solo con preguntas de teoría (trabajo en equipo y método ágil); los cálculos de planificación y presupuesto son de ampliación y ayudan en los proyectos de la asignatura.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
write(B, intro, 'proyectos', 'gen_banco_proyectos.py')
