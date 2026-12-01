#!/usr/bin/env python3
"""Genera src/tei2/neumatica/banco.js: 12 problemas tipo EvAU (3 por laboratorio).
Todos los resultados se calculan aquí; las soluciones de esquemas (opción a) se redactan a mano."""
import json, os
from math import pi, sqrt

def es(x, d=2):
    s = f"{x:,.{d}f}".replace(',', '§').replace('.', ',').replace('§', ' ')
    return s
P = {0.5: '0,5', 0.75: '0,75', 1: '1', 1.5: '1,5'}
A = lambda Dcm: pi * Dcm ** 2 / 4          # área en cm² con D en cm
G = 9.81

def prob(id_, t, enun, aps, sol, ojo=None, res='', figs=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    fig = ''.join(f'@@FIG:{f}@@' for f in (figs or []))
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>{fig}<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res}

B = []
# ---------------- 1 · PRINCIPIOS ----------------
g = []
m, D2, D1, x1, x2t = 1200, 25, 2.5, 6, 15
F2 = m * G; A2, A1 = A(D2), A(D1); p = F2 / (A2 * 1e-4); F1 = F2 * A1 / A2; x2 = x1 * A1 / A2; n = x2t / x2
g.append(prob('1.1', 'Elevador hidráulico de taller',
    f'Un elevador hidráulico levanta un coche de {m} kg apoyado en un émbolo de {D2} cm de diámetro. Se acciona con una bomba manual cuyo émbolo mide {es(D1,1)} cm y baja {x1} cm en cada embolada (g = 9,81 m/s²).',
    [('Presión del aceite necesaria para sostener el coche, en bar.', 1), ('Fuerza que hay que hacer sobre el émbolo de la bomba.', .75), (f'Número de emboladas para subir el coche {x2t} cm.', .75)],
    f'a) F₂ = m·g = {m}·9,81 = {es(F2,0)} N ; A₂ = π·{D2}²/4 = {es(A2,2)} cm²<br>   p = F₂/A₂ = {es(F2,0)}/{es(A2*1e-4,6)} m² = {es(p,0)} Pa = {es(p/1e5,2)} bar<br>'
    f'b) F₁ = F₂·(D₁/D₂)² = {es(F2,0)}·({es(D1,1)}/{D2})² = {es(F1,2)} N<br>'
    f'c) Cada embolada sube el émbolo grande x₂ = x₁·A₁/A₂ = {x1}/{es(A2/A1,0)} = {es(x2,2)} cm ⇒ n = {x2t}/{es(x2,2)} = {es(n,0)} emboladas',
    'La fuerza se divide por 100 (relación de diámetros 10), pero hay que bombear 100 veces más recorrido: el trabajo es el mismo.',
    f'p = {es(p/1e5,2)} bar; F₁ = {es(F1,1)} N; {es(n,0)} emboladas'))
V, pf, c, cons, pb = 300, 8, 200, 120, 6
Vcn = V * (pf + 1); t = (Vcn - V) / c; dV = V * ((pf + 1) - (pb + 1)); t2 = dV / cons
g.append(prob('1.2', 'Depósito y compresor',
    f'Un depósito de {V} L, inicialmente a presión atmosférica, se llena hasta {pf} bar (relativos) con un compresor que da {c} L/min de aire libre. Considera 1 bar = 1 atm y temperatura constante.',
    [('Volumen de aire libre que contiene el depósito lleno.', .75), ('Tiempo de llenado.', 1), (f'Con el compresor parado, la instalación consume {cons} L/min de aire libre. Tiempo hasta que la presión baja a {pb} bar.', .75)],
    f'a) Vcn = V·(p + 1)/1 = {V}·{pf+1} = {es(Vcn,0)} L<br>b) Ya contenía {V} L de aire libre ⇒ el compresor aspira {es(Vcn,0)} − {V} = {es(Vcn-V,0)} L ⇒ t = {es(Vcn-V,0)}/{c} = {es(t,1)} min<br>'
    f'c) Aire libre disponible entre {pf} y {pb} bar: V·[(p₁ + 1) − (p₂ + 1)] = {V}·({pf+1} − {pb+1}) = {es(dV,0)} L ⇒ t = {es(dV,0)}/{cons} = {es(t2,1)} min',
    'El depósito ya contiene aire a presión atmosférica al empezar: no lo olvides en el apartado b.',
    f'{es(Vcn,0)} L; {es(t,1)} min; {es(t2,1)} min'))
Vb, pbot, vc, pmin, p6 = 10, 200, 1.5, 10, 6
Vl = Vb * (pbot + 1); usable = Vb * ((pbot + 1) - (pmin + 1)); nc = usable / vc; V6 = Vl / (p6 + 1)
g.append(prob('1.3', 'Botella de aire comprimido',
    f'Una botella de {Vb} L contiene aire a {pbot} bar (relativos). Se usa para alimentar, a través de un regulador, un cilindro que consume {es(vc,1)} L de aire en condiciones normales por ciclo. El regulador necesita al menos {pmin} bar en la botella. Temperatura constante y 1 bar = 1 atm.',
    [('Volumen de aire libre que contiene la botella.', .75), ('Número de ciclos completos que puede hacer el cilindro.', 1), (f'Volumen que ocuparía todo ese aire a {p6} bar (relativos).', .75)],
    f'a) Vcn = {Vb}·({pbot} + 1) = {es(Vl,0)} L<br>b) Al bajar a {pmin} bar quedan {Vb}·{pmin+1} = {Vb*(pmin+1)} L ⇒ aire utilizable = {es(usable,0)} L ⇒ n = {es(usable,0)}/{es(vc,1)} = {es(nc,1)} ⇒ <b>{int(nc)} ciclos</b><br>'
    f'c) Boyle: V = {es(Vl,0)}·1/({p6} + 1) = {es(V6,1)} L',
    'Cuenta solo ciclos completos: el resultado se redondea hacia abajo.',
    f'{es(Vl,0)} L; {int(nc)} ciclos; {es(V6,1)} L'))
B.append(('principios', 'Simulación 1 · Principios físicos', 'Pascal, Boyle-Mariotte, presión absoluta y relativa.', g))
# ---------------- 2 · CILINDROS ----------------
g = []
L, p, Vc, n, mu, ro = 20, 6, 1.1, 15, 6, 10
Ac = Vc * 1000 / (L * (p + 1)); D = sqrt(4 * Ac / pi); F = p * 1e5 * Ac * 1e-4; Fe = F * (1 - (mu + ro) / 100)
g.append(prob('2.1', 'Cilindro de simple efecto (formato del modelo UCLM)',
    f'Un cilindro neumático de simple efecto tiene una carrera de {L} cm y una presión de operación de {p} bar. Consume {es(Vc,1)} L de aire en condiciones normales por ciclo (1 bar = 1 atm).',
    [(f'Consumo de aire en condiciones normales a {n} ciclos por minuto.', .5), ('Diámetro del cilindro.', 1), (f'Fuerza efectiva de avance si las pérdidas por el muelle y por rozamiento son el {mu} % y el {ro} % de la fuerza teórica.', 1)],
    f'a) Q = V·n = {es(Vc,1)}·{n} = {es(Vc*n,1)} L/min<br>b) V = A·L·(p + 1)/1 ⇒ A = {es(Vc*1000,0)} cm³/({L} cm·{p+1}) = {es(Ac,3)} cm² ⇒ D = √(4A/π) = {es(D,3)} cm = {es(D*10,1)} mm<br>'
    f'c) F = p·A = {es(p*1e5,0)} Pa·{es(Ac*1e-4,7)} m² = {es(F,1)} N<br>   Fef = F − {mu} %·F − {ro} %·F = {es(1-(mu+ro)/100,2)}·{es(F,1)} = {es(Fe,1)} N',
    'Es el mismo planteamiento que el modelo de la UCLM 2025-26 (Ejercicio 3 b), con datos de un cilindro real.',
    f'{es(Vc*n,1)} L/min; D = {es(D*10,1)} mm; Fef = {es(Fe,1)} N'))
D, d, L, p, ro, n = 80, 25, 400, 7, 8, 6
Am, am = A(D / 10), A(d / 10); Fa = p * 1e5 * Am * 1e-4 * (1 - ro / 100); Fr = p * 1e5 * (Am - am) * 1e-4 * (1 - ro / 100); Vcy = (Am + Am - am) * (L / 10) * (p + 1)
g.append(prob('2.2', 'Cilindro de doble efecto: fuerzas y consumo',
    f'Un cilindro de doble efecto tiene un émbolo de {D} mm, un vástago de {d} mm y una carrera de {L} mm. Trabaja a {p} bar con un {ro} % de pérdidas por rozamiento y realiza {n} ciclos por minuto.',
    [('Fuerza efectiva de avance.', .75), ('Fuerza efectiva de retroceso.', .75), ('Consumo de aire en condiciones normales, en L/min.', 1)],
    f'A = π·{es(D/10,1)}²/4 = {es(Am,2)} cm² ; a = π·{es(d/10,1)}²/4 = {es(am,2)} cm² ; A − a = {es(Am-am,2)} cm²<br>'
    f'a) Fav = p·A·(1 − {es(ro/100,2)}) = {es(p*1e5,0)}·{es(Am*1e-4,6)}·{es(1-ro/100,2)} = {es(Fa,1)} N<br>'
    f'b) Fret = p·(A − a)·(1 − {es(ro/100,2)}) = {es(Fr,1)} N<br>'
    f'c) V = (A + (A − a))·L·(p + 1) = ({es(Am,2)} + {es(Am-am,2)})·{L//10}·{p+1} = {es(Vcy,0)} cm³ = {es(Vcy/1000,2)} L<br>   Q = V·n = {es(Vcy/1000*n,1)} L/min',
    'En el retroceso el aire empuja sobre el área anular: la fuerza es menor que en el avance.',
    f'Fav = {es(Fa,0)} N; Fret = {es(Fr,0)} N; Q = {es(Vcy/1000*n,1)} L/min'))
Freq, p, ro, d = 2500, 6, 10, 25
Amin = Freq / (p * 1e5 * (1 - ro / 100)) * 1e4; Dmin = sqrt(4 * Amin / pi) * 10
SERIE = [20, 25, 32, 40, 50, 63, 80, 100, 125]; Dn = next(x for x in SERIE if x >= Dmin)
Fn = p * 1e5 * A(Dn / 10) * 1e-4 * (1 - ro / 100); Frn = p * 1e5 * (A(Dn / 10) - A(d / 10)) * 1e-4 * (1 - ro / 100)
g.append(prob('2.3', 'Elegir el diámetro de un cilindro',
    f'Una prensa neumática necesita una fuerza efectiva de avance de {Freq} N. Se usará un cilindro de doble efecto a {p} bar con un {ro} % de pérdidas por rozamiento y un vástago de {d} mm. Diámetros normalizados disponibles: {", ".join(map(str, SERIE))} mm.',
    [('Diámetro mínimo del émbolo.', 1), ('Diámetro normalizado elegido y fuerza efectiva de avance que da.', .75), ('Fuerza efectiva de retroceso. ¿Llega también a los 2500 N?', .75)],
    f'a) Fef = p·A·(1 − {es(ro/100,2)}) ⇒ A = {Freq}/({es(p*1e5,0)}·{es(1-ro/100,2)}) = {es(Amin,2)} cm² ⇒ D = √(4A/π) = {es(Dmin,1)} mm<br>'
    f'b) Se elige el inmediatamente superior: D = {Dn} mm ⇒ A = {es(A(Dn/10),2)} cm² ⇒ Fav = {es(Fn,1)} N<br>'
    f'c) A − a = {es(A(Dn/10)-A(d/10),2)} cm² ⇒ Fret = {es(Frn,1)} N, que {"no llega" if Frn < Freq else "sí llega"} a {Freq} N',
    'Elegir siempre el diámetro normalizado inmediatamente superior: con el inferior no se alcanza la fuerza.',
    f'Dmín = {es(Dmin,1)} mm → {Dn} mm; Fav = {es(Fn,0)} N; Fret = {es(Frn,0)} N'))
B.append(('cilindros', 'Simulación 2 · Cilindros', 'Fuerza teórica y efectiva, área anular, consumo y elección de diámetro.', g))
# ---------------- 3 · VÁLVULAS (opción a) ----------------
g = []
g.append(prob('3.1', 'Mando indirecto de un cilindro de doble efecto (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento.', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 biestable, accionada por pilotaje neumático en los dos lados (14 y 12). 1.2 y 1.3 válvulas 3/2 normalmente cerradas, accionadas por pulsador y con retorno por muelle. Fuentes de presión en la vía 1 de cada válvula y escapes en 3 y 5.<br>'
    'b) En reposo, 1.1 comunica 1 con 2 y 4 con 5: la cámara delantera tiene presión y el cilindro está dentro. Al pulsar 1.2, su vía 2 pilota la entrada 14 de 1.1, que cambia y comunica 1 con 4 y 2 con 3: el cilindro avanza. Al soltar 1.2, 1.1 se queda en esa posición (es biestable) y el cilindro sigue fuera. Al pulsar 1.3 se pilota la entrada 12: 1.1 vuelve a comunicar 1 con 2 y el cilindro retrocede. Es un mando indirecto: los pulsadores solo dan señales y la válvula 1.1 gobierna el cilindro.',
    'Si se pulsan 1.2 y 1.3 a la vez, la 5/2 recibe señales contrarias y se queda en la posición que tenía: hay que evitarlo en el diseño.',
    'Elementos nombrados y funcionamiento por estados', ['c3']))
g.append(prob('3.2', 'Mando desde dos puntos (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento y para qué sirve la válvula 1.6.', 1.5)],
    'a) 1.0 cilindro de simple efecto con retorno por muelle. 1.2 y 1.4 válvulas 3/2 normalmente cerradas, accionadas por pulsador y con retorno por muelle. 1.6 válvula selectora (función O). Fuentes de presión y escapes.<br>'
    'b) En reposo no llega aire a la selectora y el cilindro está dentro. Si se pulsa 1.2, el aire entra por la izquierda de 1.6, la bola cierra la entrada derecha y el aire sale por 2 hacia el cilindro, que avanza. Lo mismo ocurre si se pulsa 1.4. Al soltar, la cámara se descarga a través de la selectora y de la vía 3 de la válvula soltada, y el muelle hace retroceder el cilindro. La selectora es necesaria: si se unieran directamente las dos salidas, el aire de 1.2 escaparía por la vía 3 de 1.4.',
    None, 'Elementos nombrados y función O justificada', ['cOr']))
g.append(prob('3.3', 'Mando directo de un doble efecto (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento. ¿Qué cambiarías para que el cilindro se quede fuera al soltar la palanca?', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 accionada por palanca y con retorno por muelle. Fuente de presión en 1 y escapes en 3 y 5.<br>'
    'b) En reposo, 1.1 comunica 1 con 2 y 4 con 5: la cámara delantera recibe aire, la trasera se descarga y el cilindro está dentro. Al accionar la palanca, comunica 1 con 4 y 2 con 3: entra aire por detrás, se descarga la cámara delantera y el cilindro avanza. Al soltar, el muelle devuelve la válvula y el cilindro retrocede. Para que se quede fuera hay que usar una válvula biestable: una 5/2 con palanca con enclavamiento (o con accionamiento en los dos lados).',
    None, 'Elementos, funcionamiento y propuesta de válvula biestable', ['c2']))
B.append(('valvulas', 'Simulación 3 · Válvulas y esquemas', 'Opción a de la EvAU: identificar los elementos de un esquema y explicar su funcionamiento.', g))
# ---------------- 4 · CALCULADORA ----------------
g = []
L, p, Vc, n, mu, ro = 30, 7, 2.4, 10, 5, 10
Ac = Vc * 1000 / (L * (p + 1)); D = sqrt(4 * Ac / pi); F = p * 1e5 * Ac * 1e-4; Fe = F * (1 - (mu + ro) / 100)
g.append(prob('4.1', 'Variante del modelo UCLM con datos realistas',
    f'Un cilindro de simple efecto tiene una carrera de {L} cm y trabaja a {p} bar. Consume {es(Vc,1)} L de aire en condiciones normales por ciclo (1 bar = 1 atm). Las pérdidas por el muelle y el rozamiento son el {mu} % y el {ro} % de la fuerza teórica.',
    [(f'Consumo a {n} ciclos por minuto.', .5), ('Diámetro del cilindro.', 1), ('Fuerza efectiva de avance.', 1)],
    f'a) Q = {es(Vc,1)}·{n} = {es(Vc*n,0)} L/min<br>b) A = {es(Vc*1000,0)}/({L}·{p+1}) = {es(Ac,2)} cm² ⇒ D = √(4·{es(Ac,2)}/π) = {es(D,3)} cm = {es(D*10,1)} mm<br>'
    f'c) F = {es(p*1e5,0)}·{es(Ac*1e-4,6)} = {es(F,1)} N ⇒ Fef = {es(1-(mu+ro)/100,2)}·{es(F,1)} = {es(Fe,1)} N',
    'Comprueba siempre si el diámetro es razonable: aquí sale un cilindro normal de unos 36 mm.',
    f'{es(Vc*n,0)} L/min; D = {es(D*10,1)} mm; Fef = {es(Fe,1)} N'))
mk, Dh, Qh, eta = 3000, 100, 30, .85
F = mk * G; Ah = A(Dh / 10) * 1e-4; ph = F / Ah; Qs = Qh / 60000; v = Qs / Ah; Ph = ph * Qs; Pm = Ph / eta
g.append(prob('4.2', 'Plataforma elevadora hidráulica',
    f'Una plataforma de {mk} kg se eleva con un cilindro hidráulico de {Dh} mm de diámetro. La bomba da un caudal de {Qh} L/min y el conjunto bomba-motor tiene un rendimiento del {es(eta*100,0)} % (g = 9,81 m/s²).',
    [('Presión necesaria, en bar.', .75), ('Velocidad de subida.', .75), ('Potencia hidráulica y potencia que absorbe el motor.', 1)],
    f'a) F = {mk}·9,81 = {es(F,0)} N ; A = π·0,1²/4 = {es(Ah,6)} m² ⇒ p = F/A = {es(ph,0)} Pa = {es(ph/1e5,2)} bar<br>'
    f'b) Q = {Qh}/60 000 = {es(Qs,6)} m³/s ⇒ v = Q/A = {es(v,4)} m/s = {es(v*100,2)} cm/s<br>'
    f'c) P = p·Q = {es(ph,0)}·{es(Qs,6)} = {es(Ph,1)} W ; Pmotor = P/η = {es(Pm,1)} W',
    'En hidráulica el aceite no se comprime: no se pasa a condiciones normales.',
    f'p = {es(ph/1e5,1)} bar; v = {es(v*100,2)} cm/s; P = {es(Ph,0)} W; Pmotor = {es(Pm,0)} W'))
p = 6
Ade, ade = A(5), A(2); Vde = (Ade + Ade - ade) * 20 * (p + 1); Qde = Vde * 10 / 1000
Ase = A(3.2); Vse = Ase * 5 * (p + 1); Qse = Vse * 30 / 1000
Qt = 3 * Qde + 2 * Qse; Qc = Qt * 1.25
g.append(prob('4.3', 'Consumo de una instalación y elección del compresor',
    f'Una máquina tiene 3 cilindros de doble efecto (D = 50 mm, d = 20 mm, L = 200 mm, 10 ciclos/min) y 2 de simple efecto (D = 32 mm, L = 50 mm, 30 ciclos/min). Todos trabajan a {p} bar.',
    [('Consumo de uno de los cilindros de doble efecto.', .75), ('Consumo total de la máquina.', 1), ('Caudal mínimo del compresor con un margen del 25 % para fugas y ampliaciones.', .75)],
    f'a) A = {es(Ade,3)} cm² ; A − a = {es(Ade-ade,3)} cm² ; V = ({es(Ade,3)} + {es(Ade-ade,3)})·20·{p+1} = {es(Vde,1)} cm³ ⇒ Q = {es(Qde,2)} L/min<br>'
    f'b) Simple efecto: V = {es(Ase,3)}·5·{p+1} = {es(Vse,1)} cm³ ⇒ Q = {es(Qse,2)} L/min<br>   Qtotal = 3·{es(Qde,2)} + 2·{es(Qse,2)} = {es(Qt,2)} L/min<br>'
    f'c) Qcompresor = 1,25·{es(Qt,2)} = {es(Qc,1)} L/min de aire libre',
    'Los caudales de los compresores se dan en aire libre: compara siempre consumos en condiciones normales.',
    f'{es(Qde,2)} L/min; total {es(Qt,2)} L/min; compresor ≥ {es(Qc,0)} L/min'))
B.append(('calculos', 'Calculadora técnica', 'Problemas completos de cálculo: variante del modelo, hidráulica y dimensionado de la instalación.', g))

# ---------------- SALIDA JS ----------------
def js_html(h):
    s = json.dumps(h, ensure_ascii=False)
    if '@@FIG:' not in s: return s
    import re
    return '()=>' + re.sub(r'@@FIG:(\w+)@@', lambda m: '"+bfig(FIG.' + m.group(1) + '(),"Esquema del problema.")+"', s)
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x['html']), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Cada laboratorio tiene <b>tres problemas completos</b> con el formato del ejercicio de neumática de la EvAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los de la simulación 3 son de tipo <b>opción a</b> (esquemas); el resto, de tipo <b>opción b</b> (cálculo). Los enunciados son originales, con el estilo de los modelos de la UCLM.</p>'
         '<p class="muted">Convención 1 bar = 1 atm. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo EvAU · datos (generados y verificados con Python: tools/gen_banco_neumatica.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n'
       '/* las figuras de los esquemas se insertan al mostrar el problema */\n'
       'const bfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'neumatica', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
