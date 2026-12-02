"""Banco de problemas tipo PAU de estructuras: genera src/tei2/estructuras/banco.js.
Cada resultado se calcula aquí con un modelo independiente (equilibrio de vigas y matriz de nudos con numpy)
y se comprueba con valores de referencia. Las figuras se dibujan en el navegador con FIG."""
import json, os
from math import pi, sqrt, atan2, sin, cos, degrees
import numpy as np

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
def es(x, d=3):
    v = round(float(x), d)
    if abs(v) < 0.5 * 10 ** -d: v = 0.0
    t = f'{v:.{d}f}'.rstrip('0').rstrip('.') if d else str(int(round(v)))
    neg = t.startswith('-'); t = t.lstrip('-')
    ent, _, dec = t.partition('.')
    if len(ent) > 4: ent = '{:,}'.format(int(ent)).replace(',', '.')
    return ('−' if neg else '') + ent + (',' + dec if dec else '')
def near(a, b, t=1e-6): return abs(a - b) <= t * max(1, abs(b))

# ---------- modelo independiente de vigas (cargas puntuales verticales, hacia abajo) ----------
def beam_ss(L, loads):
    RB = sum(F * x for F, x in loads) / L; RA = sum(F for F, _ in loads) - RB
    V = lambda x: RA - sum(F for F, xi in loads if xi < x)
    M = lambda x: RA * x - sum(F * (x - xi) for F, xi in loads if xi < x)
    return RA, RB, V, M
def beam_cant(L, loads):  # empotrada a la izquierda
    R = sum(F for F, _ in loads); ME = sum(F * x for F, x in loads)
    V = lambda x: R - sum(F for F, xi in loads if xi < x)
    M = lambda x: R * x - ME - sum(F * (x - xi) for F, xi in loads if xi < x)
    return R, ME, V, M
def truss(nodes, bars, sups, loads):
    """sups: [(nudo, 'x'|'y')]; loads: {nudo: (Fx, Fy)} · devuelve esfuerzos (tracción +) y reacciones"""
    n = len(nodes); m = len(bars); r = len(sups); A = np.zeros((2 * n, m + r)); b = np.zeros(2 * n)
    for k, (i, j) in enumerate(bars):
        dx, dy = nodes[j][0] - nodes[i][0], nodes[j][1] - nodes[i][1]; l = sqrt(dx * dx + dy * dy)
        A[2 * i, k] += dx / l; A[2 * i + 1, k] += dy / l; A[2 * j, k] -= dx / l; A[2 * j + 1, k] -= dy / l
    for k, (nd, d) in enumerate(sups): A[2 * nd + (0 if d == 'x' else 1), m + k] = 1
    for nd, (fx, fy) in loads.items(): b[2 * nd] -= fx; b[2 * nd + 1] -= fy
    s = np.linalg.solve(A, b); return s[:m], s[m:]

def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>' + ('@@FIG@@' if fig else '') + f'<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res, 'fig': fig}
def jsbeam(L, loads, sup='apoyada'):
    ld = ','.join(f"{{t:'P',x:{x},F:{F}}}" for F, x in loads)
    nm = ','.join(f"'P{'₁₂₃'[i]}'" for i in range(len(loads)))
    B = f"{{L:{L},sup:'apoyada',a:0,b:{L},loads:[{ld}]}}" if sup == 'apoyada' else f"{{L:{L},sup:'voladizo',emp:'izq',loads:[{ld}]}}"
    return f"FIG.beam({B},{{names:[{nm}]}})"

B = []
# =============================================================== 1 · ESFUERZOS Y ESTABILIDAD
G = []
G.append(prob('1.1', 'Los esfuerzos de una grúa torre',
    'Una grúa torre de obra tiene una torre vertical de celosía, una pluma horizontal de la que cuelga la carga mediante un cable, y un tirante que une la punta de la torre con la pluma.',
    [('¿A qué esfuerzo trabaja el cable que sostiene la carga? ¿Y el tirante?', .75), ('¿A qué esfuerzo trabaja principalmente la torre?', .75), ('¿Por qué la torre y la pluma son estructuras trianguladas?', 1)],
    'a) El cable y el tirante trabajan a <b>tracción</b>: las fuerzas tiran de ellos hacia fuera.<br>'
    'b) La torre trabaja principalmente a <b>compresión</b> (soporta el peso de la pluma, de la carga y del contrapeso); sus barras más esbeltas deben comprobarse a pandeo.<br>'
    'c) Porque el <b>triángulo es el único polígono indeformable</b>: con barras finas unidas en triángulos se consigue una estructura rígida y ligera.',
    res='Tracción; compresión; el triángulo es indeformable'))
P_, b_, F_, h_ = 5, 1.5, 2, 2.4
Mv, Me = F_ * h_, P_ * b_ / 2; Cs = Me / Mv; Fmax = P_ * b_ / (2 * h_); bmin = 2 * 1.5 * Mv / P_
assert near(Mv, 4.8) and near(Me, 3.75) and near(Fmax, 1.5625) and near(bmin, 2.88)
G.append(prob('1.2', 'Vuelco de un cartel publicitario',
    f'Un cartel publicitario de <b>{es(P_)} kN</b> de peso, con una base de <b>{es(b_)} m</b>, recibe un empuje del viento de <b>{es(F_)} kN</b> aplicado a <b>{es(h_)} m</b> de altura. El centro de gravedad está en el centro de la base.',
    [('Calcula el momento de vuelco y el momento estabilizador respecto a la arista de vuelco.', .75), ('¿Vuelca? Calcula el coeficiente de seguridad al vuelco.', .75), ('¿Qué anchura mínima de base haría falta para tener un coeficiente de seguridad de 1,5?', 1)],
    f'a) M<sub>v</sub> = F·h = {es(F_)}·{es(h_)} = <b>{es(Mv)} kN·m</b> · M<sub>e</sub> = P·b/2 = {es(P_)}·{es(b_ / 2)} = <b>{es(Me)} kN·m</b><br>'
    f'b) Como M<sub>v</sub> &gt; M<sub>e</sub>, <b>vuelca</b>: C<sub>s</sub> = M<sub>e</sub>/M<sub>v</sub> = <b>{es(Cs, 4)}</b> (menor que 1)<br>'
    f'c) 1,5 = P·(b/2)/M<sub>v</sub> ⇒ b = 2·1,5·M<sub>v</sub>/P = 2·1,5·{es(Mv)}/{es(P_)} = <b>{es(bmin)} m</b>',
    ojo='Los momentos se toman respecto a la arista sobre la que giraría el cuerpo, no respecto al centro de la base.', res=f'{es(Mv)} y {es(Me)} kN·m; vuelca (C = {es(Cs, 3)}); b = {es(bmin)} m',
    fig=(f'FIG.vuelco({{b:{b_},h:3.2,hF:{h_},W:{P_},F:{F_}}})', 'Cartel con su peso y el empuje del viento.')))
P_, b_, F_, h_ = 1.2, 0.4, 0.3, 1.8
Mv, Me = F_ * h_, P_ * b_ / 2; Q = 2 * Mv / b_ - P_
assert near(Mv, 0.54) and near(Me, 0.24) and near(Q, 1.5)
G.append(prob('1.3', 'Una estantería que vuelca',
    f'Una estantería metálica de <b>{es(P_)} kN</b>, con <b>{es(b_)} m</b> de fondo, puede recibir un empujón de <b>{es(F_)} kN</b> a <b>{es(h_)} m</b> de altura.',
    [('Calcula el momento de vuelco y el estabilizador. ¿Vuelca?', .75), ('¿Qué lastre mínimo habría que colocar en la balda inferior (en el centro del fondo) para que no vuelque?', 1), ('Su estructura es un marco rectangular con nudos atornillados que se deforma lateralmente. ¿Cómo se rigidiza?', .75)],
    f'a) M<sub>v</sub> = {es(F_)}·{es(h_)} = <b>{es(Mv)} kN·m</b> · M<sub>e</sub> = {es(P_)}·{es(b_ / 2)} = <b>{es(Me)} kN·m</b> ⇒ <b>vuelca</b><br>'
    f'b) (P + Q)·b/2 ≥ M<sub>v</sub> ⇒ Q ≥ 2·M<sub>v</sub>/b − P = 2·{es(Mv)}/{es(b_)} − {es(P_)} = <b>{es(Q)} kN</b><br>'
    'c) <b>Triangulándolo</b>: con diagonales (una cruz de San Andrés en la trasera o en los laterales), porque el triángulo es indeformable. También se puede anclar a la pared.',
    res=f'Vuelca; lastre {es(Q)} kN; triangular'))
B.append(('esfuerzos', 'Simulación 1 · Esfuerzos y estabilidad', 'Esfuerzos simples, triangulación y vuelco.', G))
# =============================================================== 2 · REACCIONES
G = []
RA, RB, V, M = beam_ss(5, [(15, 2)]); assert near(RA, 9) and near(RB, 6)
G.append(prob('2.1', 'Viga apoyada con una carga',
    'Una viga de <b>5 m</b>, con un apoyo fijo en A y uno móvil en B (sus extremos), soporta una carga de <b>15 kN</b> a 2 m de A.',
    [('Calcula la reacción en B tomando momentos respecto a A.', 1), ('Calcula la reacción vertical en A.', .75), ('¿Cuántas reacciones desconocidas hay y qué tipo de estructura es?', .75)],
    f'a) ΣM<sub>A</sub> = 0: R<sub>B</sub>·5 − 15·2 = 0 ⇒ <b>R<sub>B</sub> = {es(RB)} kN</b><br>b) ΣF<sub>y</sub> = 0: R<sub>A</sub> + R<sub>B</sub> − 15 = 0 ⇒ <b>R<sub>A</sub> = {es(RA)} kN</b> (y H<sub>A</sub> = 0)<br>'
    'c) Tres incógnitas (R<sub>A</sub>, H<sub>A</sub> y R<sub>B</sub>) y tres ecuaciones: <b>isostática</b>.',
    res=f'R_B = {es(RB)} kN; R_A = {es(RA)} kN; isostática', fig=(jsbeam(5, [(15, 2)]), 'Viga del problema.')))
RA, RB, V, M = beam_ss(8, [(10, 2), (20, 5)]); RB2 = (10 * 2 + 20 * 4) / 8
assert near(RA, 15) and near(RB, 15) and near(RB2, 12.5)
G.append(prob('2.2', 'Viga apoyada con dos cargas',
    'La viga de un puente grúa de <b>8 m</b>, apoyada en sus extremos A (fijo) y B (móvil), soporta <b>10 kN</b> a 2 m de A y <b>20 kN</b> a 5 m de A.',
    [('Calcula la reacción en B.', 1), ('Calcula la reacción en A y comprueba el resultado con ΣM<sub>B</sub> = 0.', .75), ('Si la carga de 20 kN se desplaza al centro de la viga, ¿cuánto vale ahora R<sub>B</sub>?', .75)],
    f'a) ΣM<sub>A</sub> = 0: R<sub>B</sub>·8 − 10·2 − 20·5 = 0 ⇒ <b>R<sub>B</sub> = {es(RB)} kN</b><br>b) R<sub>A</sub> = 30 − {es(RB)} = <b>{es(RA)} kN</b> · ΣM<sub>B</sub> = −{es(RA)}·8 + 10·6 + 20·3 = 0 ✓<br>'
    f'c) R<sub>B</sub> = (10·2 + 20·4)/8 = <b>{es(RB2)} kN</b>',
    res=f'R_B = {es(RB)} kN; R_A = {es(RA)} kN; {es(RB2)} kN', fig=(jsbeam(8, [(10, 2), (20, 5)]), 'Viga del problema.')))
R, ME, V, M = beam_cant(2, [(4, 1), (6, 2)]); assert near(R, 10) and near(ME, 16)
G.append(prob('2.3', 'Voladizo con dos cargas',
    'Una marquesina se modeliza como un voladizo de <b>2 m</b> empotrado en A, con una carga de <b>4 kN</b> a 1 m de A y otra de <b>6 kN</b> en el extremo libre.',
    [('Calcula la reacción vertical en el empotramiento.', .75), ('Calcula el momento de empotramiento.', 1), ('¿En qué sentido actúa ese momento sobre la viga?', .75)],
    f'a) ΣF<sub>y</sub> = 0: <b>R = 4 + 6 = {es(R)} kN</b> (y H = 0)<br>b) ΣM<sub>A</sub> = 0: M<sub>E</sub> − 4·1 − 6·2 = 0 ⇒ <b>M<sub>E</sub> = {es(ME)} kN·m</b><br>'
    'c) <b>Antihorario</b>: el empotramiento impide que las cargas hagan girar la viga en sentido horario.',
    ojo='No olvides el momento de empotramiento: un empotramiento da tres reacciones.', res=f'R = {es(R)} kN; M_E = {es(ME)} kN·m antihorario',
    fig=(jsbeam(2, [(4, 1), (6, 2)], 'voladizo'), 'Voladizo del problema.')))
B.append(('reacciones', 'Simulación 2 · Reacciones', 'Vigas apoyadas y en voladizo.', G))
# =============================================================== 3 · DIAGRAMAS
G = []
RA, RB, V, M = beam_ss(6, [(12, 3)]); assert near(RA, 6) and near(M(3), 18)
G.append(prob('3.1', 'Carga en el centro',
    'Una viga de <b>6 m</b> apoyada en sus extremos soporta una carga de <b>12 kN</b> en el centro.',
    [('Calcula las reacciones.', .5), ('Calcula los cortantes y los flectores de cada tramo.', 1.25), ('Dibuja los diagramas: ¿qué forma tienen?', .75)],
    f'a) Por simetría, <b>R<sub>A</sub> = R<sub>B</sub> = {es(RA)} kN</b><br>b) 0 ≤ x ≤ 3: V = <b>{es(V(1))} kN</b>, M = {es(RA)}·x ⇒ M(3) = <b>{es(M(3))} kN·m</b> · 3 ≤ x ≤ 6: V = <b>{es(V(4))} kN</b>, M = {es(RA)}·x − 12·(x − 3) ⇒ M(6) = 0<br>'
    f'c) Cortantes: dos rectángulos (+{es(RA)} y −{es(RB)} kN) con un salto de 12 kN en la carga. Flectores: un <b>triángulo</b> con el máximo, <b>{es(M(3))} kN·m</b> = P·L/4, bajo la carga.',
    res=f'R = {es(RA)} kN; M_máx = {es(M(3))} kN·m', fig=(jsbeam(6, [(12, 3)]), 'Viga del problema.')))
RA, RB, V, M = beam_ss(6, [(6, 1.5), (12, 4)])
assert near(RA, 8.5) and near(RB, 9.5) and near(M(1.5), 12.75) and near(M(4), 19)
G.append(prob('3.2', 'Dos cargas puntuales',
    'Una viga de <b>6 m</b> apoyada en sus extremos soporta <b>6 kN</b> a 1,5 m de A y <b>12 kN</b> a 4 m de A.',
    [('Calcula las reacciones.', .5), ('Calcula los cortantes y los flectores de cada tramo.', 1.25), ('¿Dónde está el flector máximo y cuánto vale?', .75)],
    f'a) R<sub>B</sub> = (6·1,5 + 12·4)/6 = <b>{es(RB)} kN</b> · <b>R<sub>A</sub> = {es(RA)} kN</b><br>'
    f'b) 0–1,5: V = <b>{es(V(1))} kN</b>, M(1,5) = {es(RA)}·1,5 = <b>{es(M(1.5))} kN·m</b> · 1,5–4: V = {es(RA)} − 6 = <b>{es(V(2))} kN</b>, M(4) = <b>{es(M(4))} kN·m</b> · 4–6: V = <b>{es(V(5))} kN</b>, M(6) = 0<br>'
    f'c) En x = 4 m, bajo la carga de 12 kN, donde el cortante pasa de +{es(V(2))} a {es(V(5))} kN: <b>M<sub>máx</sub> = {es(M(4))} kN·m</b>',
    ojo='El flector máximo no está donde el cortante es máximo, sino donde cambia de signo.', res=f'R_A = {es(RA)}; R_B = {es(RB)} kN; M_máx = {es(M(4))} kN·m',
    fig=(jsbeam(6, [(6, 1.5), (12, 4)]), 'Viga del problema.')))
R, ME, V, M = beam_cant(3, [(2, 1), (5, 3)]); assert near(ME, 17) and near(M(0), -17) and near(M(1), -10)
G.append(prob('3.3', 'Voladizo: cortantes y flectores',
    'Un voladizo de <b>3 m</b> empotrado en A soporta <b>2 kN</b> a 1 m de A y <b>5 kN</b> en el extremo libre.',
    [('Calcula las reacciones del empotramiento.', .75), ('Calcula los cortantes y los flectores de cada tramo.', 1), ('¿Dónde es máximo el flector y qué cara de la viga está traccionada?', .75)],
    f'a) <b>R = {es(R)} kN</b> · M<sub>E</sub> = 2·1 + 5·3 = <b>{es(ME)} kN·m</b> (antihorario)<br>'
    f'b) 0–1: V = <b>{es(V(.5))} kN</b>, M = {es(R)}·x − {es(ME)} ⇒ M(0) = <b>{es(M(0))} kN·m</b>, M(1) = <b>{es(M(1))} kN·m</b> · 1–3: V = <b>{es(V(2))} kN</b>, M(3) = 0<br>'
    f'c) En el <b>empotramiento</b>: |M|<sub>máx</sub> = {es(ME)} kN·m. El flector es negativo: tracciona la <b>cara superior</b>.',
    res=f'R = {es(R)} kN; M_E = {es(ME)} kN·m; |M|máx en el empotramiento', fig=(jsbeam(3, [(2, 1), (5, 3)], 'voladizo'), 'Voladizo del problema.')))
B.append(('diagramas', 'Simulación 3 · Cortantes y flectores', 'Diagramas por tramos de vigas apoyadas y voladizos.', G))
# =============================================================== 4 · CELOSÍAS (AMPLIACIÓN)
G = []
L, H, Pc = 6, 2, 12
F, Rv = truss([(0, 0), (L, 0), (L / 2, H)], [(0, 1), (0, 2), (1, 2)], [(0, 'x'), (0, 'y'), (1, 'y')], {2: (0, -Pc)})
th = atan2(H, L / 2); assert near(F[1], -Pc / (2 * sin(th))) and near(F[0], Pc / (2 * sin(th)) * cos(th)) and near(Rv[1], 6)
TRI = f"{{nodes:[{{id:'A',x:0,y:0}},{{id:'B',x:{L},y:0}},{{id:'C',x:{L / 2},y:{H}}}],bars:[[0,1],[0,2],[1,2]],sup:[{{n:0,t:'fijo'}},{{n:1,t:'movil'}}],loads:[{{n:2,Fx:0,Fy:-{Pc}}}]}}"
G.append(prob('4.1', 'Cercha triangular (ampliación)',
    f'Una cercha triangular de <b>{L} m</b> de luz y <b>{H} m</b> de altura está apoyada en A (fijo) y B (móvil) y soporta <b>{Pc} kN</b> en el vértice C.',
    [('Calcula las reacciones.', .5), ('Calcula el esfuerzo en las barras inclinadas e indica si es de tracción o de compresión.', 1), ('Calcula el esfuerzo en el tirante AB.', 1)],
    f'a) Por simetría, <b>V<sub>A</sub> = V<sub>B</sub> = {es(Rv[1])} kN</b> · H<sub>A</sub> = 0<br>'
    f'b) tg θ = 2/3 ⇒ θ = {es(degrees(th), 2)}° · nudo C: 2·F·sen θ = {Pc} ⇒ <b>F<sub>AC</sub> = F<sub>BC</sub> = {es(-F[1])} kN</b>, <b>compresión</b><br>'
    f'c) Nudo A: F<sub>AB</sub> + F<sub>AC</sub>·cos θ = 0 ⇒ <b>F<sub>AB</sub> = {es(F[0])} kN</b>, <b>tracción</b>',
    res=f'V = {es(Rv[1])} kN; inclinadas {es(-F[1])} kN C; tirante {es(F[0])} kN T',
    fig=(f'FIG.truss({TRI},null,{{W:480,H:250,barNames:["AB","AC","BC"]}})', 'Cercha del problema.')))
L, H, Pc = 2, 1.5, 6
F, Rv = truss([(0, H), (0, 0), (L, H)], [(0, 2), (1, 2)], [(0, 'x'), (0, 'y'), (1, 'x'), (1, 'y')], {2: (0, -Pc)})
assert near(F[0], 8) and near(F[1], -10)
MEN = f"{{nodes:[{{id:'A',x:0,y:{H}}},{{id:'B',x:0,y:0}},{{id:'C',x:{L},y:{H}}}],bars:[[0,2],[1,2]],sup:[{{n:0,t:'fijo',dir:'left'}},{{n:1,t:'fijo',dir:'left'}}],loads:[{{n:2,Fx:0,Fy:-{Pc}}}]}}"
G.append(prob('4.2', 'Ménsula de pared (ampliación)',
    f'Un soporte de pared tiene un tirante horizontal AC de <b>{L} m</b> y un puntal BC anclado en la pared <b>{es(H)} m</b> por debajo de A. Del extremo C cuelga una carga de <b>{Pc} kN</b>.',
    [('Calcula el esfuerzo en el puntal BC e indica su tipo.', 1), ('Calcula el esfuerzo en el tirante AC e indica su tipo.', 1), ('¿Qué fuerza horizontal hace la pared en el anclaje A?', .5)],
    f'a) BC mide √(2² + 1,5²) = 2,5 m · nudo C, ΣF<sub>y</sub>: F<sub>BC</sub>·(1,5/2,5) = −{Pc} ⇒ <b>F<sub>BC</sub> = {es(F[1])} kN</b>: <b>compresión</b> ({es(-F[1])} kN)<br>'
    f'b) ΣF<sub>x</sub>: −F<sub>AC</sub> − F<sub>BC</sub>·(2/2,5) = 0 ⇒ <b>F<sub>AC</sub> = {es(F[0])} kN</b>: <b>tracción</b><br>'
    f'c) El tirante tira del anclaje A hacia C: la pared hace <b>{es(F[0])} kN</b> hacia la izquierda (H<sub>A</sub> = {es(Rv[0])} kN).',
    res=f'Puntal {es(-F[1])} kN C; tirante {es(F[0])} kN T; H_A = {es(F[0])} kN',
    fig=(f'FIG.truss({MEN},null,{{W:420,H:260,barNames:["AC","BC"]}})', 'Ménsula del problema.')))
L, H, Pc = 8, 3, 10
F, Rv = truss([(0, 0), (L, 0), (L / 2, H), (L / 2, 0)], [(0, 3), (3, 1), (0, 2), (2, 1), (2, 3)], [(0, 'x'), (0, 'y'), (1, 'y')], {2: (0, -Pc)})
th = atan2(H, L / 2); assert near(F[4], 0, 1e-9) and near(F[2], -Pc / (2 * sin(th))) and near(F[0], Pc / (2 * sin(th)) * cos(th))
assert near(-F[2], 25 / 3) and near(F[0], 20 / 3)
KP = f"{{nodes:[{{id:'A',x:0,y:0}},{{id:'B',x:{L},y:0}},{{id:'C',x:{L / 2},y:{H}}},{{id:'D',x:{L / 2},y:0}}],bars:[[0,3],[3,1],[0,2],[2,1],[2,3]],sup:[{{n:0,t:'fijo'}},{{n:1,t:'movil'}}],loads:[{{n:2,Fx:0,Fy:-{Pc}}}]}}"
G.append(prob('4.3', 'Cercha con pendolón (ampliación)',
    f'Una cercha de cubierta de <b>{L} m</b> de luz y <b>{H} m</b> de altura tiene dos pares inclinados (AC y BC), un tirante inferior (AD y DB) y un pendolón vertical CD. Soporta <b>{Pc} kN</b> en la cumbrera C.',
    [('Comprueba que es isostática y calcula las reacciones.', .5), ('Calcula el esfuerzo en los pares inclinados y en el tirante.', 1.5), ('¿Cuánto vale el esfuerzo en el pendolón? ¿Para qué sirve?', .5)],
    f'a) n = 4 nudos, m = 5 barras, r = 3 reacciones: m + r = 8 = 2n ⇒ isostática · <b>V<sub>A</sub> = V<sub>B</sub> = {es(Rv[1])} kN</b><br>'
    f'b) Los pares miden 5 m (sen θ = 3/5, cos θ = 4/5) · nudo C: 2·F·(3/5) = {Pc} ⇒ <b>F<sub>AC</sub> = F<sub>BC</sub> = {es(-F[2])} kN</b> (compresión) · nudo A: <b>F<sub>AD</sub> = F<sub>DB</sub> = {es(F[0])} kN</b> (tracción)<br>'
    f'c) En el nudo D se unen dos barras alineadas (AD y DB) y el pendolón, sin carga: el pendolón es una <b>barra nula</b> ({es(F[4])} kN). Sirve para sostener el tirante (evita que cuelgue) y para colgar cargas del techo.',
    res=f'V = {es(Rv[1])} kN; pares {es(-F[2])} kN C; tirante {es(F[0])} kN T; pendolón nulo',
    fig=(f'FIG.truss({KP},null,{{W:520,H:250,barNames:["AD","DB","AC","BC","CD"]}})', 'Cercha del problema.')))
B.append(('celosias', 'Simulación 4 · Celosías (ampliación)', 'Método de los nudos.', G))
# =============================================================== 5 · TENSIÓN (AMPLIACIÓN)
G = []
d, Ft, Lt, E, se = 16, 25, 3, 210, 275
A = pi * d * d / 4; s = Ft * 1000 / A; eps = s / (E * 1000); dL = eps * Lt * 1000; n = se / s
assert near(A, 201.0619, 1e-6) and abs(s - 124.34) < .01 and abs(dL - 1.776) < .001
G.append(prob('5.1', 'Un tirante de acero (ampliación)',
    f'Un tirante de acero S275 (E = <b>{E} GPa</b>, σe = <b>{se} MPa</b>) de <b>{d} mm</b> de diámetro y <b>{Lt} m</b> de longitud soporta <b>{Ft} kN</b>.',
    [('Calcula la tensión.', .75), ('Calcula el alargamiento.', 1), ('Calcula el coeficiente de seguridad.', .75)],
    f'a) A = π·{d}²/4 = {es(A, 2)} mm² ⇒ σ = {Ft * 1000}/{es(A, 2)} = <b>{es(s)} MPa</b><br>b) ε = σ/E = {es(s)}/{E * 1000} = {es(eps * 1e4, 4)}·10⁻⁴ ⇒ ΔL = ε·L₀ = <b>{es(dL)} mm</b><br>c) n = σe/σ = {se}/{es(s)} = <b>{es(n)}</b>',
    res=f'σ = {es(s)} MPa; ΔL = {es(dL)} mm; n = {es(n)}'))
Fd, se2, n2 = 60, 355, 2.5
sadm = se2 / n2; Amin = Fd * 1000 / sadm; dmin = sqrt(4 * Amin / pi)
assert near(sadm, 142) and abs(dmin - 23.195) < .01
G.append(prob('5.2', 'Dimensionar un tirante (ampliación)',
    f'Hay que elegir el diámetro de un tirante de acero S355 (σe = <b>{se2} MPa</b>) que soportará <b>{Fd} kN</b>, con un coeficiente de seguridad de <b>{es(n2)}</b>.',
    [('Calcula la tensión admisible.', .75), ('Calcula el área y el diámetro mínimos.', 1), ('¿Qué diámetro comercial eliges entre 20, 22, 25 y 30 mm?', .75)],
    f'a) σ<sub>adm</sub> = σe/n = {se2}/{es(n2)} = <b>{es(sadm)} MPa</b><br>b) A<sub>mín</sub> = F/σ<sub>adm</sub> = {Fd * 1000}/{es(sadm)} = <b>{es(Amin, 2)} mm²</b> ⇒ d<sub>mín</sub> = √(4·A/π) = <b>{es(dmin, 2)} mm</b><br>c) El inmediatamente mayor: <b>25 mm</b>.',
    res=f'σadm = {es(sadm)} MPa; d ≥ {es(dmin, 2)} mm ⇒ 25 mm'))
a, Fp, Lp, Eh, fck = 300, 900, 3, 27, 25
A = a * a; s = Fp * 1000 / A; eps = s / (Eh * 1000); dL = eps * Lp * 1000; n = fck / s
assert near(s, 10) and abs(dL - 1.1111) < 1e-3 and near(n, 2.5)
G.append(prob('5.3', 'Un pilar de hormigón (ampliación)',
    f'Un pilar de hormigón (E = <b>{Eh} GPa</b>, resistencia a compresión <b>{fck} MPa</b>) de <b>{a} × {a} mm</b> y <b>{Lp} m</b> de altura soporta <b>{Fp} kN</b>.',
    [('Calcula la tensión de compresión.', .75), ('¿Cuánto se acorta el pilar?', 1), ('Calcula el coeficiente de seguridad. ¿Por qué se arma con acero?', .75)],
    f'a) A = {a}² = {es(A, 0)} mm² ⇒ σ = {Fp * 1000}/{es(A, 0)} = <b>{es(s)} MPa</b><br>b) ε = {es(s)}/{Eh * 1000} = {es(eps * 1e4, 4)}·10⁻⁴ ⇒ ΔL = <b>{es(dL)} mm</b> (acortamiento)<br>'
    f'c) n = {fck}/{es(s)} = <b>{es(n)}</b>. El hormigón casi no resiste tracción: el acero absorbe las tracciones (flexión, pandeo, retracción) y aumenta la resistencia.',
    res=f'σ = {es(s)} MPa; ΔL = {es(dL)} mm; n = {es(n)}'))
B.append(('tension', 'Simulación 5 · Tensión y deformación (ampliación)', 'Tensión, alargamiento y dimensionado.', G))
# =============================================================== 6 · FLEXIÓN Y PANDEO (AMPLIACIÓN)
G = []
bw, hw, Lw, Pw, sw = 60, 180, 3, 4, 24
Mw = Pw * Lw / 4; W1 = bw * hw * hw / 6; W2 = hw * bw * bw / 6; s1 = Mw * 1e6 / W1; s2 = Mw * 1e6 / W2
assert near(Mw, 3) and near(W1, 324000) and abs(s1 - 9.259) < .001 and abs(s2 - 27.778) < .001
G.append(prob('6.1', 'Viga de madera de canto o tumbada (ampliación)',
    f'Una viga de madera de <b>{bw} × {hw} mm</b> (resistencia a flexión {sw} MPa), apoyada con <b>{Lw} m</b> de luz, soporta <b>{Pw} kN</b> en el centro.',
    [('Calcula el flector máximo.', .5), ('Calcula el módulo resistente y la tensión máxima con la viga de canto.', 1.25), ('¿Y si se coloca tumbada? ¿Resiste?', .75)],
    f'a) M<sub>máx</sub> = P·L/4 = {Pw}·{Lw}/4 = <b>{es(Mw)} kN·m</b><br>b) W = b·h²/6 = {bw}·{hw}²/6 = <b>{es(W1, 0)} mm³</b> ({es(W1 / 1000)} cm³) ⇒ σ = {es(Mw * 1e6, 0)}/{es(W1, 0)} = <b>{es(s1)} MPa</b><br>'
    f'c) Tumbada: W = {hw}·{bw}²/6 = {es(W2, 0)} mm³ ⇒ σ = <b>{es(s2)} MPa</b> &gt; {sw} MPa: <b>no resiste</b>. De canto resiste con n = {es(sw / s1)}.',
    res=f'M = {es(Mw)} kN·m; σ = {es(s1)} MPa de canto y {es(s2)} MPa tumbada'))
Lq, q, se3, n3 = 5, 10, 275, 1.5
Mq = q * Lq * Lq / 8; Wmin = Mq * 1e6 / (se3 / n3); sI = Mq * 1e6 / 194000
assert near(Mq, 31.25) and abs(Wmin - 170454.5) < 1 and abs(sI - 161.08) < .01
G.append(prob('6.2', 'Elegir un perfil IPE (ampliación)',
    f'Una viga de acero S275 (σe = <b>{se3} MPa</b>), apoyada con <b>{Lq} m</b> de luz, soporta una carga repartida de <b>{q} kN/m</b>. Se exige un coeficiente de seguridad de <b>{es(n3)}</b>.',
    [('Calcula el flector máximo.', .5), ('Calcula el módulo resistente mínimo.', 1), ('Elige el perfil entre IPE 160 (109 cm³), IPE 180 (146 cm³) e IPE 200 (194 cm³) y calcula su tensión máxima.', 1)],
    f'a) M<sub>máx</sub> = q·L²/8 = {q}·{Lq}²/8 = <b>{es(Mq)} kN·m</b><br>b) W ≥ M/σ<sub>adm</sub> = {es(Mq * 1e6, 0)}/({se3}/{es(n3)}) = <b>{es(Wmin, 0)} mm³</b> = {es(Wmin / 1000, 2)} cm³<br>c) <b>IPE 200</b> (194 cm³) ⇒ σ = {es(Mq * 1e6, 0)}/194 000 = <b>{es(sI, 2)} MPa</b>',
    res=f'M = {es(Mq)} kN·m; W ≥ {es(Wmin / 1000, 2)} cm³ ⇒ IPE 200'))
dp, Lp, Ep, Fp = 40, 2, 210, 20
Ip = pi * dp ** 4 / 64; Fcr = pi * pi * Ep * 1000 * Ip / (Lp * 1000) ** 2 / 1000; Fcr2 = Fcr * 4
assert abs(Ip / 1e4 - 12.566) < .001 and abs(Fcr - 65.11) < .01
G.append(prob('6.3', 'Pandeo de una barra (ampliación)',
    f'Una barra maciza de acero (E = <b>{Ep} GPa</b>) de <b>{dp} mm</b> de diámetro y <b>{Lp} m</b> de longitud está articulada en sus dos extremos y soporta <b>{Fp} kN</b> de compresión.',
    [('Calcula su momento de inercia.', .5), ('Calcula la carga crítica de Euler y el coeficiente de seguridad a pandeo.', 1.25), ('¿Cuánto valdría la carga crítica con los dos extremos empotrados?', .75)],
    f'a) I = π·d⁴/64 = <b>{es(Ip, 0)} mm⁴</b> = {es(Ip / 1e4)} cm⁴<br>b) F<sub>cr</sub> = π²·E·I/L² = π²·{Ep * 1000}·{es(Ip, 0)}/{Lp * 1000}² = <b>{es(Fcr)} kN</b> ⇒ n = {es(Fcr)}/{Fp} = <b>{es(Fcr / Fp)}</b><br>c) β = 0,5 ⇒ L<sub>k</sub> = 1 m: la carga crítica se multiplica por 4: <b>{es(Fcr2)} kN</b>',
    res=f'I = {es(Ip / 1e4)} cm⁴; F_cr = {es(Fcr)} kN (n = {es(Fcr / Fp)}); {es(Fcr2)} kN'))
B.append(('flexion', 'Simulación 6 · Flexión y pandeo (ampliación)', 'Módulo resistente, perfiles y carga crítica.', G))

def js_html(x):
    s_ = json.dumps(x['html'], ensure_ascii=False)
    if not x['fig']: return s_
    expr, cap = x['fig']
    f = 'FIG.cfig(' + expr + ',' + json.dumps(cap, ensure_ascii=False) + ')'
    if expr.startswith('FIG.truss') or expr.startswith('FIG.vuelco'): f = '\'<div style="max-width:480px;margin:0 auto">\'+' + f + '+\'</div>\''
    return '()=>' + s_.replace('@@FIG@@', '"+' + f + '+"')
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales; los de vigas siguen lo que pide el documento de la UCLM (vigas apoyadas y voladizos con una o dos cargas puntuales). Los de celosías, tensión, flexión y pandeo son de ampliación.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/gen_banco_estructuras.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'estructuras', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
