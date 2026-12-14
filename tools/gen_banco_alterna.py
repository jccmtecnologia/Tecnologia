"""Banco de problemas tipo PAU de corriente alterna: genera src/tei2/alterna/banco.js.
Cada resultado se calcula aquí (con números complejos de Python) y se comprueba con valores de referencia calculados a mano.
Los enunciados con esquema llevan una figura que se dibuja en el navegador con FIG.circ (figs.js)."""
import json, os, re, cmath
from math import pi, sqrt, cos, sin, acos, atan, atan2, tan, radians, degrees

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
S3 = sqrt(3)
def es(x, d=2):
    v = round(float(x), d)
    t = f'{v:.{d}f}'.rstrip('0').rstrip('.') if d else str(int(round(v)))
    t = t.replace('.', ',').replace('-', '−')
    ent, _, dec = t.partition(',')
    neg = ent.startswith('−'); ent = ent.lstrip('−')
    if len(ent) > 4: ent = f'{int(ent):,}'.replace(',', ' ')
    return ('−' if neg else '') + ent + (',' + dec if dec else '')
def near(a, b, tol=0.005): assert abs(a - b) <= tol * abs(b), (a, b)
def pol(z, d=2, u=''):
    return f'{es(abs(z), d)}∠{es(degrees(cmath.phase(z)), 2)}°' + (' ' + u if u else '')
def bino(z, d=2, u=''):
    re_, im = z.real, z.imag
    if abs(im) < 1e-9: s = es(re_, d)
    elif abs(re_) < 1e-9: s = ('−' if im < 0 else '') + 'j' + es(abs(im), d)
    else: s = es(re_, d) + (' − ' if im < 0 else ' + ') + 'j' + es(abs(im), d)
    return s + (' ' + u if u else '')
SB = lambda a, b: f'{a}<sub>{b}</sub>'
# subíndice dentro de un SVG (FIG.circ): texto con tspan
TS = lambda a, b: a + '<tspan dy=\\"3\\" font-size=\\"9\\">' + b + '</tspan><tspan dy=\\"-3\\"> </tspan>'

def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    """fig: (expresión JS que devuelve el SVG, pie de figura). Se inserta tras el enunciado."""
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>' + ('@@FIG@@' if fig else '') + f'<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res, 'fig': fig}

B = []
# =============================================================== 1 · ONDA SENOIDAL
G = []
Vef, f = 230, 50
Vm = Vef * sqrt(2); Vpp = 2 * Vm; Vmed = 2 * Vm / pi; T = 1 / f; w = 2 * pi * f; t = 0.003; ang = w * t; v = Vm * sin(ang)
near(Vm, 325.27); near(Vmed, 207.07); near(w, 314.16); near(degrees(ang), 54); near(v, 263.15)
G.append(prob('1.1', 'La tensión de un enchufe',
    f'La tensión de un enchufe de una vivienda es de {Vef} V eficaces y {f} Hz.',
    [('Calcula el valor máximo, el valor pico a pico y el valor medio de la tensión.', 1),
     ('Calcula el periodo y la pulsación, y escribe la expresión del valor instantáneo v(t).', .75),
     ('Calcula el valor instantáneo de la tensión 3 ms después de pasar por cero creciendo.', .75)],
    f'a) V<sub>máx</sub> = √2·V<sub>ef</sub> = √2·{Vef} = <b>{es(Vm)} V</b> · V<sub>pp</sub> = 2·V<sub>máx</sub> = <b>{es(Vpp)} V</b> · V<sub>med</sub> = 2·V<sub>máx</sub>/π = <b>{es(Vmed)} V</b> (en un semiperiodo; en un periodo completo es 0)<br>'
    f'b) T = 1/f = 1/{f} = <b>{es(T*1000,0)} ms</b> · ω = 2π·f = <b>{es(w)} rad/s</b> ⇒ v(t) = <b>{es(Vm)}·sen({es(w)}·t)</b> V<br>'
    f'c) ω·t = {es(w)}·0,003 = {es(ang,4)} rad = {es(degrees(ang),0)}° ⇒ v = {es(Vm)}·sen {es(degrees(ang),0)}° = <b>{es(v)} V</b>',
    ojo='ω·t está en radianes: pon la calculadora en RAD o pásalo a grados antes de calcular el seno.',
    res=f'V<sub>máx</sub> = {es(Vm)} V; T = 20 ms; ω = {es(w)} rad/s; v(3 ms) = {es(v)} V'))
dv, sv, dt, st = 3.2, 50, 8, 2.5
Vm = dv * sv; Vef = Vm / sqrt(2); Vmed = 2 * Vm / pi; T = dt * st / 1000; f = 1 / T; w = 2 * pi * f; ff = Vef / Vmed; fp = Vm / Vef
near(Vef, 113.14); near(Vmed, 101.86); near(f, 50); near(ff, 1.1107)
G.append(prob('1.2', 'Lectura de un osciloscopio',
    f'En la pantalla de un osciloscopio, una tensión senoidal sube {es(dv,1)} divisiones desde el eje hasta el pico, con la escala vertical en {sv} V/div. Un periodo completo ocupa {dt} divisiones con la base de tiempos en {es(st,1)} ms/div.',
    [('Calcula el valor máximo, el valor eficaz y el valor medio en un semiperiodo.', 1), ('Calcula el periodo, la frecuencia y la pulsación.', 1), ('Calcula el factor de forma y el factor de pico (o de amplitud).', .5)],
    f'a) V<sub>máx</sub> = {es(dv,1)} div · {sv} V/div = <b>{es(Vm,0)} V</b> · V<sub>ef</sub> = {es(Vm,0)}/√2 = <b>{es(Vef)} V</b> · V<sub>med</sub> = 2·{es(Vm,0)}/π = <b>{es(Vmed)} V</b><br>'
    f'b) T = {dt} div · {es(st,1)} ms/div = <b>{es(T*1000,0)} ms</b> · f = 1/T = 1/0,02 = <b>{es(f,0)} Hz</b> · ω = 2π·f = <b>{es(w)} rad/s</b><br>'
    f'c) Factor de forma = V<sub>ef</sub>/V<sub>med</sub> = {es(Vef)}/{es(Vmed)} = <b>{es(ff)}</b> · factor de pico = V<sub>máx</sub>/V<sub>ef</sub> = <b>{es(fp,3)}</b> (√2)',
    ojo='Las divisiones se cuentan desde el eje hasta el pico (no de pico a pico) y en un periodo completo (no medio).',
    res=f'V<sub>máx</sub> = 160 V; V<sub>ef</sub> = {es(Vef)} V; f = 50 Hz; factor de forma {es(ff)}'))
N_, Bm, Sm, rpm = 200, 0.25, 0.01, 3000
f = rpm / 60; w = 2 * pi * f; Em = N_ * Bm * Sm * w; Eef = Em / sqrt(2)
near(Em, 157.08); near(Eef, 111.07)
G.append(prob('1.3', 'Alternador elemental',
    f'Un alternador elemental tiene una bobina de {N_} espiras de {es(Sm,2)} m² de sección que gira a {rpm} rpm dentro de un campo magnético uniforme de {es(Bm,2)} T. La fuerza electromotriz inducida es e = N·B·S·ω·sen(ω·t).',
    [('Calcula la frecuencia y la pulsación de la fem.', .75), ('Calcula la fem máxima y la eficaz.', 1),
     ('Explica por qué la energía eléctrica se transporta en alterna y nombra dos aplicaciones de la corriente continua.', .75)],
    f'a) Cada vuelta de la bobina es un ciclo: f = {rpm}/60 = <b>{es(f,0)} Hz</b> · ω = 2π·f = <b>{es(w)} rad/s</b><br>'
    f'b) E<sub>máx</sub> = N·B·S·ω = {N_}·{es(Bm,2)}·{es(Sm,2)}·{es(w)} = <b>{es(Em)} V</b> · E<sub>ef</sub> = E<sub>máx</sub>/√2 = <b>{es(Eef)} V</b><br>'
    'c) Con transformadores se eleva la tensión para transportarla con poca corriente: las pérdidas en las líneas (P = I²·R) bajan mucho, y en destino se vuelve a reducir. Además, los alternadores y los motores de alterna son sencillos y robustos. '
    'La continua se usa en la electrónica (ordenadores, móviles), en las baterías y la carga de vehículos eléctricos, en la electrólisis y en algunas líneas de muy alta tensión (HVDC).',
    ojo='Pasa las rpm a vueltas por segundo (÷60) y usa ω en rad/s.', res=f'f = 50 Hz; E<sub>máx</sub> = {es(Em)} V; E<sub>ef</sub> = {es(Eef)} V'))
B.append(('onda', 'Simulación 1 · La onda senoidal', 'Valores máximo, eficaz y medio, periodo, pulsación, valor instantáneo y alternador.', G))
# =============================================================== 2 · R, L Y C
G = []
Pe, V, f, h_, prc = 2000, 230, 50, 3, 0.15
I = Pe / V; R = V * V / Pe; Im = I * sqrt(2); E = Pe / 1000 * h_; coste = E * prc
near(I, 8.696); near(R, 26.45); near(Im, 12.298)
G.append(prob('2.1', 'Una estufa eléctrica',
    f'Una estufa eléctrica, que se comporta como una resistencia pura, tiene una potencia de {Pe} W a {V} V y {f} Hz.',
    [('Calcula la corriente eficaz y la resistencia de la estufa.', 1), ('Calcula la corriente máxima e indica el desfase entre la tensión y la corriente.', .75),
     (f'Calcula la energía que consume en {h_} horas, en kWh, y su coste a {es(prc,2)} €/kWh.', .75)],
    f'a) I = P/V = {Pe}/{V} = <b>{es(I,3)} A</b> · R = V/I = V²/P = {V}²/{Pe} = <b>{es(R)} Ω</b><br>'
    f'b) I<sub>máx</sub> = √2·I = <b>{es(Im,3)} A</b>. En una resistencia la tensión y la corriente están <b>en fase</b> (φ = 0°, cos φ = 1, Q = 0).<br>'
    f'c) E = P·t = {es(Pe/1000,0)} kW · {h_} h = <b>{es(E,0)} kWh</b> · coste = {es(E,0)}·{es(prc,2)} = <b>{es(coste,2)} €</b>',
    res=f'I = {es(I,3)} A; R = {es(R)} Ω; E = 6 kWh; 0,9 €'))
L, V, f, f2 = 0.2, 230, 50, 60
XL = 2 * pi * f * L; I = V / XL; Q = V * I; XL2 = 2 * pi * f2 * L; I2 = V / XL2
near(XL, 62.83); near(I, 3.661); near(Q, 841.9); near(I2, 3.050)
G.append(prob('2.2', 'Una bobina ideal',
    f'Una bobina ideal (sin resistencia) de {es(L,1)} H se conecta a una tensión de {V} V y {f} Hz.',
    [('Calcula su reactancia y la corriente que circula.', 1), ('Calcula las potencias activa y reactiva y explica el desfase entre la tensión y la corriente.', .75),
     (f'¿Qué corriente circularía si la red fuese de {f2} Hz con la misma tensión?', .75)],
    f'a) X<sub>L</sub> = 2π·f·L = 2π·{f}·{es(L,1)} = <b>{es(XL)} Ω</b> · I = V/X<sub>L</sub> = {V}/{es(XL)} = <b>{es(I,3)} A</b><br>'
    f'b) P = <b>0 W</b>: la bobina ideal no consume energía, la almacena en su campo magnético y la devuelve. Q = V·I = <b>{es(Q,1)} var</b> (inductiva). La corriente se <b>retrasa 90°</b> respecto a la tensión.<br>'
    f'c) X<sub>L</sub>\' = 2π·{f2}·{es(L,1)} = {es(XL2)} Ω ⇒ I\' = {V}/{es(XL2)} = <b>{es(I2,3)} A</b>: al subir la frecuencia, la reactancia inductiva aumenta y la corriente baja.',
    ojo='La potencia reactiva se expresa en var (voltamperios reactivos), no en W.', res=f'X<sub>L</sub> = {es(XL)} Ω; I = {es(I,3)} A; Q = {es(Q,1)} var'))
C, V, f = 50e-6, 230, 50
XC = 1 / (2 * pi * f * C); I = V / XC; Q = -V * I; Im = I * sqrt(2); XC2 = XC / 2; I2 = V / XC2
near(XC, 63.66); near(I, 3.613); near(Im, 5.109); near(I2, 7.226)
G.append(prob('2.3', 'Un condensador',
    f'Un condensador de {es(C*1e6,0)} µF se conecta a una tensión de {V} V y {f} Hz.',
    [('Calcula la reactancia capacitiva y la corriente.', 1), ('Calcula la potencia reactiva y la corriente máxima. ¿Cómo está desfasada la corriente?', .75),
     ('Si la frecuencia se duplica, ¿cuánto vale la corriente? Razónalo.', .75)],
    f'a) X<sub>C</sub> = 1/(2π·f·C) = 1/(2π·{f}·{es(C*1e6,0)}·10⁻⁶) = <b>{es(XC)} Ω</b> · I = V/X<sub>C</sub> = <b>{es(I,3)} A</b><br>'
    f'b) Q = −V·I = <b>{es(Q,1)} var</b> (capacitiva) · I<sub>máx</sub> = √2·I = <b>{es(Im,3)} A</b>. La corriente se <b>adelanta 90°</b> respecto a la tensión.<br>'
    f'c) X<sub>C</sub> es inversamente proporcional a f: con 100 Hz, X<sub>C</sub> = {es(XC2)} Ω y I = <b>{es(I2,3)} A</b>, el doble.',
    ojo='Pasa los µF a F (×10⁻⁶) antes de operar.', res=f'X<sub>C</sub> = {es(XC)} Ω; I = {es(I,3)} A; a 100 Hz, {es(I2,3)} A'))
B.append(('receptores', 'Simulación 2 · Resistencia, bobina y condensador', 'Reactancias, corrientes, desfases y potencias de cada receptor ideal.', G))
# =============================================================== 3 · RLC SERIE
G = []
V, f, R, L, C = 230, 50, 40, 0.25, 60e-6
w = 2 * pi * f; XL = w * L; XC = 1 / (w * C); X = XL - XC; Z = sqrt(R * R + X * X); I = V / Z; cphi = R / Z; phi = degrees(atan2(X, R))
VR, VL, VC = I * R, I * XL, I * XC; Pa, Qr, Sa = I * I * R, I * I * X, V * I
near(XL, 78.54); near(XC, 53.05); near(Z, 47.43); near(I, 4.849); near(VL, 380.8); near(Pa, 940.6, .01)
G.append(prob('3.1', 'Circuito RLC en serie',
    f'Un circuito serie formado por una resistencia de {R} Ω, una bobina de {es(L,2)} H y un condensador de {es(C*1e6,0)} µF se conecta a un generador de {V} V y {f} Hz, como en la figura.',
    [('Calcula las reactancias y la impedancia del circuito.', .75),
     ('Calcula la intensidad, el factor de potencia y la tensión en cada elemento. ¿Por qué V<sub>L</sub> es mayor que la tensión del generador?', 1),
     ('Calcula las potencias activa, reactiva y aparente y dibuja el triángulo de potencias.', .75)],
    f'a) X<sub>L</sub> = ω·L = 2π·{f}·{es(L,2)} = <b>{es(XL)} Ω</b> · X<sub>C</sub> = 1/(ω·C) = <b>{es(XC)} Ω</b> · Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) = √({R}² + {es(X)}²) = <b>{es(Z)} Ω</b><br>'
    f'b) I = V/Z = {V}/{es(Z)} = <b>{es(I,3)} A</b> · cos φ = R/Z = <b>{es(cphi,4)}</b> (φ = {es(phi)}°, inductivo) · V<sub>R</sub> = I·R = <b>{es(VR)} V</b> · V<sub>L</sub> = I·X<sub>L</sub> = <b>{es(VL)} V</b> · V<sub>C</sub> = I·X<sub>C</sub> = <b>{es(VC)} V</b>. '
    f'V<sub>L</sub> y V<sub>C</sub> están en oposición (desfasadas 180°) y se restan: V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²) = {V} V.<br>'
    f'c) P = V·I·cos φ = I²·R = <b>{es(Pa,1)} W</b> · Q = V·I·sen φ = I²·(X<sub>L</sub> − X<sub>C</sub>) = <b>{es(Qr,1)} var</b> · S = V·I = <b>{es(Sa,1)} VA</b>. Triángulo: cateto horizontal P, cateto vertical Q hacia arriba (inductivo), hipotenusa S y ángulo φ.',
    ojo='Las tensiones de los elementos no se suman aritméticamente: están desfasadas.', res=f'Z = {es(Z)} Ω; I = {es(I,3)} A; cos φ = {es(cphi,4)}; P = {es(Pa,1)} W',
    fig=('FIG.circ({ser:[{t:"R",l:"R = 40 Ω",c:FIG.COL.R},{t:"L",l:"L = 0,25 H",c:FIG.COL.L},{t:"C",l:"C = 60 µF",c:FIG.COL.C}],gen:["230 V","50 Hz"],W:420})', 'Circuito del problema.')))
Vdc, Idc, Vac, Iac, f = 12, 2, 12, 1.2, 50
R = Vdc / Idc; Z = Vac / Iac; XL = sqrt(Z * Z - R * R); L = XL / (2 * pi * f); cphi = R / Z; Pa = Iac ** 2 * R
near(XL, 8); near(L, 0.025465); near(Pa, 8.64)
G.append(prob('3.2', 'Medida de una bobina real',
    f'Una bobina real (con resistencia) se conecta a {Vdc} V de continua y consume {Idc} A. Conectada a {Vac} V eficaces de alterna y {f} Hz, consume {es(Iac,1)} A.',
    [('Calcula la resistencia de la bobina y su impedancia en alterna.', .75), ('Calcula su reactancia inductiva y su coeficiente de autoinducción L.', 1),
     ('Calcula el factor de potencia y la potencia activa que consume en alterna.', .75)],
    f'a) En continua (f = 0) la reactancia es nula y solo actúa la resistencia: R = {Vdc}/{Idc} = <b>{es(R,0)} Ω</b> · En alterna: Z = V/I = {Vac}/{es(Iac,1)} = <b>{es(Z,0)} Ω</b><br>'
    f'b) X<sub>L</sub> = √(Z² − R²) = √({es(Z,0)}² − {es(R,0)}²) = <b>{es(XL,0)} Ω</b> · L = X<sub>L</sub>/(2π·f) = {es(XL,0)}/(2π·{f}) = <b>{es(L,4)} H</b> = {es(L*1000)} mH<br>'
    f'c) cos φ = R/Z = {es(R,0)}/{es(Z,0)} = <b>{es(cphi,1)}</b> · P = I²·R = {es(Iac,1)}²·{es(R,0)} = <b>{es(Pa)} W</b>',
    ojo='En continua una bobina ideal es un cortocircuito: la corriente solo la limita la resistencia del hilo.', res=f'R = 6 Ω; Z = 10 Ω; X<sub>L</sub> = 8 Ω; L = {es(L*1000)} mH; P = {es(Pa)} W'))
V, R, L, C, f = 100, 10, 0.1, 25e-6, 50
f0 = 1 / (2 * pi * sqrt(L * C)); I0 = V / R; XL0 = 2 * pi * f0 * L; VL0 = I0 * XL0
XL = 2 * pi * f * L; XC = 1 / (2 * pi * f * C); Z = sqrt(R * R + (XL - XC) ** 2); I = V / Z
near(f0, 100.66); near(XL0, 63.25); near(VL0, 632.5); near(Z, 96.42); near(I, 1.037)
G.append(prob('3.3', 'Resonancia en serie',
    f'Un circuito serie tiene R = {R} Ω, L = {es(L,1)} H y C = {es(C*1e6,0)} µF, y se alimenta con un generador de {V} V de frecuencia variable.',
    [('Calcula la frecuencia de resonancia.', 1), ('Calcula la corriente y la tensión en la bobina en resonancia. ¿Qué tiene de peligroso?', .75),
     (f'Calcula la impedancia y la corriente a {f} Hz. ¿El circuito es inductivo o capacitivo?', .75)],
    f'a) En resonancia X<sub>L</sub> = X<sub>C</sub> ⇒ f₀ = 1/(2π·√(L·C)) = 1/(2π·√({es(L,1)}·{es(C*1e6,0)}·10⁻⁶)) = <b>{es(f0)} Hz</b><br>'
    f'b) Z = R ⇒ I = V/R = <b>{es(I0,0)} A</b> (la máxima) · X<sub>L</sub> = 2π·{es(f0)}·{es(L,1)} = {es(XL0)} Ω ⇒ V<sub>L</sub> = I·X<sub>L</sub> = <b>{es(VL0,1)} V</b>: más de seis veces la tensión del generador (sobretensión que puede perforar el aislamiento).<br>'
    f'c) X<sub>L</sub> = {es(XL)} Ω · X<sub>C</sub> = {es(XC)} Ω ⇒ Z = √({R}² + ({es(XL)} − {es(XC)})²) = <b>{es(Z)} Ω</b> · I = {V}/{es(Z)} = <b>{es(I,3)} A</b>. Como X<sub>C</sub> &gt; X<sub>L</sub>, es <b>capacitivo</b> (por debajo de f₀).',
    res=f'f₀ = {es(f0)} Hz; I₀ = 10 A; V<sub>L</sub> = {es(VL0,1)} V; a 50 Hz, I = {es(I,3)} A'))
B.append(('serie', 'Simulación 3 · Circuito RLC en serie', 'Circuitos de una malla con un generador: impedancia, tensiones, potencias y resonancia.', G))
# =============================================================== 4 · PARALELO Y MIXTOS
G = []
V, f, R, L = 230, 50, 46, 0.1
XL = 2 * pi * f * L; IR = V / R; IL = V / XL; I = sqrt(IR ** 2 + IL ** 2); Z = V / I; cphi = IR / I; Pa = V * IR; Qr = V * IL; Sa = V * I
near(IR, 5); near(IL, 7.321); near(I, 8.866); near(Z, 25.94); near(cphi, 0.564, .002)
G.append(prob('4.1', 'Resistencia y bobina en paralelo',
    f'Una resistencia de {R} Ω y una bobina ideal de {es(L,1)} H se conectan en paralelo a una red de {V} V y {f} Hz.',
    [('Calcula la corriente de cada rama y la corriente total.', 1), ('Calcula la impedancia equivalente y el factor de potencia.', .75),
     ('Calcula las potencias activa, reactiva y aparente, y comprueba que S = V·I.', .75)],
    f'a) I<sub>R</sub> = V/R = {V}/{R} = <b>{es(IR,0)} A</b> (en fase con V) · X<sub>L</sub> = 2π·{f}·{es(L,1)} = {es(XL)} Ω ⇒ I<sub>L</sub> = {V}/{es(XL)} = <b>{es(IL,3)} A</b> (retrasada 90°) · I = √(I<sub>R</sub>² + I<sub>L</sub>²) = <b>{es(I,3)} A</b><br>'
    f'b) Z = V/I = {V}/{es(I,3)} = <b>{es(Z)} Ω</b> · cos φ = I<sub>R</sub>/I = <b>{es(cphi,3)}</b> (inductivo, φ = {es(degrees(acos(cphi)))}°)<br>'
    f'c) P = V·I<sub>R</sub> = <b>{es(Pa,0)} W</b> · Q = V·I<sub>L</sub> = <b>{es(Qr,1)} var</b> · S = √(P² + Q²) = <b>{es(Sa,1)} VA</b> = {V}·{es(I,3)} ✓',
    ojo='En paralelo la tensión es común: se toma como referencia y las corrientes se suman como vectores.', res=f'I = {es(I,3)} A; Z = {es(Z)} Ω; cos φ = {es(cphi,3)}',
    fig=('FIG.circ({par:[[{t:"R",l:"R = 46 Ω",c:FIG.COL.R}],[{t:"L",l:"L = 0,1 H",c:FIG.COL.L}]],gen:["230 V","50 Hz"],Ib:["' + TS('I', 'R') + '","' + TS('I', 'L') + '"]})', 'Circuito del problema.')))
V = 100; Z1 = complex(8, 6); Z2 = complex(0, -20)
I1 = V / Z1; I2 = V / Z2; It = I1 + I2; Zt = V / It; Sc = V * It.conjugate()
near(abs(It), 8.062); near(Sc.real, 800); near(Sc.imag, 100)
G.append(prob('4.2', 'Un motor con un condensador en paralelo',
    f'Un motor, que se comporta como una resistencia de 8 Ω en serie con una reactancia inductiva de 6 Ω, se conecta a {V} V. En paralelo con él se coloca un condensador de 20 Ω de reactancia.',
    [('Expresa la impedancia de cada rama en forma binómica y polar.', .75), ('Calcula la corriente de cada rama y la total, en módulo y ángulo.', 1),
     ('Calcula P, Q, S y el factor de potencia total. ¿Qué efecto tiene el condensador?', .75)],
    f'a) Z̄₁ = <b>{bino(Z1,0)} Ω</b> = <b>{pol(Z1)} Ω</b> · Z̄₂ = <b>{bino(Z2,0)} Ω</b> = <b>{pol(Z2)} Ω</b><br>'
    f'b) Tomando V̄ = {V}∠0° V: Ī₁ = V̄/Z̄₁ = <b>{pol(I1)} A</b> = {bino(I1,0)} A · Ī₂ = V̄/Z̄₂ = <b>{pol(I2)} A</b> = {bino(I2,0)} A · Ī = Ī₁ + Ī₂ = {bino(It,0)} = <b>{pol(It,3)} A</b><br>'
    f'c) S̄ = V̄·Ī* = {bino(Sc,0)} ⇒ P = <b>{es(Sc.real,0)} W</b> · Q = <b>{es(Sc.imag,0)} var</b> · S = <b>{es(abs(Sc),1)} VA</b> · cos φ = <b>{es(Sc.real/abs(Sc),4)}</b>. '
    f'Sin condensador la corriente sería {es(abs(I1),0)} A con cos φ = 0,8: el condensador aporta la reactiva que pide el motor y la corriente de la línea baja a {es(abs(It),2)} A.',
    ojo='Con complejos, suma en binómica y multiplica o divide en polar. Por potencias (Boucherot): P = 10²·8 = 800 W, Q = 10²·6 − 5²·20 = 100 var.',
    res=f'I = {pol(It,3)} A; P = 800 W; Q = 100 var; cos φ = {es(Sc.real/abs(Sc),4)}',
    fig=('FIG.circ({par:[[{t:"R",l:"R = 8 Ω",c:FIG.COL.R},{t:"L",l:"X' + '<tspan dy=\\"3\\" font-size=\\"9\\">L</tspan><tspan dy=\\"-3\\"> = 6 Ω</tspan>' + '",c:FIG.COL.L}],[{t:"C",l:"X' + '<tspan dy=\\"3\\" font-size=\\"9\\">C</tspan><tspan dy=\\"-3\\"> = 20 Ω</tspan>' + '",c:FIG.COL.C}]],gen:["100 V"],Ib:["I₁","I₂"]})', 'Circuito del problema.')))
V = 230; R1 = 10; ZL = complex(0, 20); R2 = 20
Zp = ZL * R2 / (ZL + R2); Zt = R1 + Zp; It = V / Zt; VR1 = abs(It) * R1; Vp = It * Zp; IL_ = abs(Vp / ZL); IR2 = abs(Vp / R2); cphi = cos(cmath.phase(Zt))
near(abs(Zt), 22.36); near(abs(It), 10.286); near(abs(Vp), 145.46); near(IL_, 7.273); near(cphi, 0.8944)
G.append(prob('4.3', 'Circuito mixto (ampliación)',
    f'Una resistencia R₁ = {R1} Ω está en serie con un grupo en paralelo formado por una bobina de reactancia X<sub>L</sub> = 20 Ω y una resistencia R₂ = {R2} Ω. El conjunto se conecta a {V} V.',
    [('Calcula la impedancia equivalente en forma binómica y polar.', 1), ('Calcula la corriente total, la tensión en R₁ y la tensión del paralelo.', .75),
     ('Calcula la corriente de cada rama del paralelo y el factor de potencia del circuito.', .75)],
    f'a) Z̄<sub>p</sub> = (j20·20)/(20 + j20) = <b>{bino(Zp,0)} Ω</b> · Z̄ = R₁ + Z̄<sub>p</sub> = <b>{bino(Zt,0)} Ω</b> = <b>{pol(Zt)} Ω</b><br>'
    f'b) I = V/Z = {V}/{es(abs(Zt))} = <b>{es(abs(It),3)} A</b> · V<sub>R1</sub> = I·R₁ = <b>{es(VR1)} V</b> · V<sub>p</sub> = I·|Z̄<sub>p</sub>| = {es(abs(It),3)}·{es(abs(Zp),3)} = <b>{es(abs(Vp))} V</b><br>'
    f'c) I<sub>L</sub> = V<sub>p</sub>/X<sub>L</sub> = <b>{es(IL_,3)} A</b> · I<sub>R2</sub> = V<sub>p</sub>/R₂ = <b>{es(IR2,3)} A</b> · cos φ = R/Z = {es(Zt.real,0)}/{es(abs(Zt))} = <b>{es(cphi,4)}</b> (inductivo)',
    ojo='V<sub>R1</sub> + V<sub>p</sub> no da 230 V: son fasores desfasados.', res=f'Z̄ = {bino(Zt,0)} Ω; I = {es(abs(It),3)} A; V<sub>p</sub> = {es(abs(Vp))} V',
    fig=('FIG.circ({ser:[{t:"R",l:"R₁ = 10 Ω",c:FIG.COL.R}],par:[[{t:"L",l:"X' + '<tspan dy=\\"3\\" font-size=\\"9\\">L</tspan><tspan dy=\\"-3\\"> = 20 Ω</tspan>' + '",c:FIG.COL.L}],[{t:"R",l:"R₂ = 20 Ω",c:FIG.COL.R}]],gen:["230 V"],Ib:["' + TS('I', 'L') + '","' + TS('I', 'R2') + '"]})', 'Circuito del problema.')))
B.append(('paralelo', 'Simulación 4 · Paralelo y mixtos', 'Corrientes de rama, suma fasorial, impedancia equivalente y circuitos mixtos.', G))
# =============================================================== 5 · POTENCIAS
G = []
V = 230; cargas = [(5000, 0.8), (2000, 1.0), (3000, 0.7)]
Qs = [p * tan(acos(c)) for p, c in cargas]; Pt = sum(p for p, _ in cargas); Qt = sum(Qs); St = sqrt(Pt ** 2 + Qt ** 2); ct = Pt / St; It = St / V
Is = [p / (V * c) for p, c in cargas]
near(Qs[0], 3750); near(Qs[2], 3060.6); near(St, 12098.9); near(ct, 0.8265); near(It, 52.60)
G.append(prob('5.1', 'Un taller con tres receptores',
    f'Un taller conectado a {V} V y 50 Hz tiene un motor de 5 kW con cos φ = 0,8, el alumbrado y las estufas (2 kW, resistivos) y otro motor de 3 kW con cos φ = 0,7, todos en paralelo.',
    [('Calcula la potencia reactiva de cada receptor y las potencias activa y reactiva totales.', 1), ('Calcula la potencia aparente, el factor de potencia y la corriente de la línea.', .75),
     ('Dibuja el triángulo de potencias y explica por qué la corriente total no es la suma de las corrientes de los receptores.', .75)],
    f'a) Q = P·tg φ: Q₁ = 5000·tg(arccos 0,8) = <b>{es(Qs[0],0)} var</b> · Q₂ = <b>0 var</b> · Q₃ = 3000·tg(arccos 0,7) = <b>{es(Qs[2],1)} var</b> · P = <b>{es(Pt,0)} W</b> · Q = <b>{es(Qt,1)} var</b> (teorema de Boucherot)<br>'
    f'b) S = √(P² + Q²) = <b>{es(St,1)} VA</b> · cos φ = P/S = <b>{es(ct,4)}</b> · I = S/V = <b>{es(It)} A</b><br>'
    f'c) P en horizontal, Q hacia arriba (inductiva) y S en la hipotenusa, con φ = {es(degrees(acos(ct)))}°. Las corrientes de los receptores ({es(Is[0])} + {es(Is[1])} + {es(Is[2])} = {es(sum(Is))} A) están desfasadas entre sí y se suman como vectores: por eso la total ({es(It)} A) es menor que su suma aritmética.',
    ojo='Se suman las P y las Q; las S y las corrientes, no.', res=f'P = 10 kW; Q = {es(Qt,1)} var; cos φ = {es(ct,4)}; I = {es(It)} A',
    fig=('FIG.circ({par:[[{t:"M",l:"5 kW · 0,8",c:FIG.COL.L}],[{t:"Lamp",l:"2 kW",c:FIG.COL.R}],[{t:"M",l:"3 kW · 0,7",c:FIG.COL.L}]],gen:["230 V","50 Hz"],Ib:["I₁","I₂","I₃"]})', 'Instalación del taller.')))
Pp, c1, c2, V, f = 10000, 0.7, 0.95, 230, 50
ph1, ph2 = acos(c1), acos(c2); Q1 = Pp * tan(ph1); S1 = Pp / c1; I1 = S1 / V; Qc = Pp * (tan(ph1) - tan(ph2)); Cc = Qc / (2 * pi * f * V * V); I2 = Pp / (V * c2)
near(Qc, 6915.2); near(Cc * 1e6, 416.1); near(I2, 45.77)
G.append(prob('5.2', 'Mejora del factor de potencia',
    f'Una nave industrial consume {es(Pp/1000,0)} kW con un factor de potencia de {es(c1,1)} (inductivo) a {V} V y {f} Hz. Se quiere llevar el factor de potencia a {es(c2,2)} con una batería de condensadores en paralelo.',
    [('Calcula la potencia reactiva, la aparente y la corriente antes de corregir.', .75), ('Calcula la potencia reactiva de la batería y su capacidad.', 1),
     ('Calcula la corriente después de corregir y explica dos ventajas de mejorar el factor de potencia.', .75)],
    f'a) φ₁ = arccos {es(c1,1)} = {es(degrees(ph1))}° · Q₁ = P·tg φ₁ = <b>{es(Q1,1)} var</b> · S₁ = P/cos φ₁ = <b>{es(S1,1)} VA</b> · I₁ = S₁/V = <b>{es(I1)} A</b><br>'
    f'b) φ₂ = arccos {es(c2,2)} = {es(degrees(ph2))}° · Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) = {es(Pp,0)}·({es(tan(ph1),4)} − {es(tan(ph2),4)}) = <b>{es(Qc,1)} var</b> · C = Q<sub>C</sub>/(ω·V²) = {es(Qc,1)}/(2π·{f}·{V}²) = <b>{es(Cc*1e6,1)} µF</b><br>'
    f'c) I₂ = P/(V·cos φ₂) = <b>{es(I2)} A</b>, un {es((1-I2/I1)*100,1)} % menos. Ventajas: menos pérdidas por efecto Joule en las líneas (∝ I²), cables y transformadores más pequeños y no pagar el recargo por energía reactiva.',
    ojo='La batería no cambia la potencia activa: solo reduce la reactiva que circula por la línea.', res=f'Q<sub>C</sub> = {es(Qc,1)} var; C = {es(Cc*1e6,1)} µF; I₂ = {es(I2)} A'))
V, I, Pw, f = 230, 8, 1500, 50
S = V * I; cphi = Pw / S; ph = degrees(acos(cphi)); Q = sqrt(S * S - Pw * Pw); R = Pw / I ** 2; X = Q / I ** 2; L = X / (2 * pi * f)
near(cphi, 0.8152); near(Q, 1065.6); near(R, 23.44); near(X, 16.65); near(L * 1000, 53.0)
G.append(prob('5.3', 'Medidas con vatímetro, voltímetro y amperímetro',
    f'Para estudiar un receptor inductivo se conecta a la red de {f} Hz con un voltímetro, un amperímetro y un vatímetro. Marcan {V} V, {I} A y {Pw} W.',
    [('Calcula la potencia aparente y el factor de potencia.', .75), ('Calcula la potencia reactiva y el ángulo de desfase.', .75),
     ('Calcula la resistencia y la reactancia del circuito serie equivalente, y la inductancia.', 1)],
    f'a) S = V·I = {V}·{I} = <b>{es(S,0)} VA</b> · cos φ = P/S = {Pw}/{es(S,0)} = <b>{es(cphi,4)}</b><br>'
    f'b) Q = √(S² − P²) = √({es(S,0)}² − {Pw}²) = <b>{es(Q,1)} var</b> · φ = arccos {es(cphi,4)} = <b>{es(ph)}°</b><br>'
    f'c) R = P/I² = {Pw}/{I}² = <b>{es(R)} Ω</b> · X = Q/I² = <b>{es(X)} Ω</b> · L = X/(2π·f) = <b>{es(L,4)} H</b> = {es(L*1000,1)} mH',
    ojo='El vatímetro mide la potencia activa; V·I es la aparente.', res=f'S = 1840 VA; cos φ = {es(cphi,4)}; R = {es(R)} Ω; X = {es(X)} Ω'))
B.append(('potencias', 'Simulación 5 · Potencias y factor de potencia', 'Triángulo de potencias, teorema de Boucherot, medidas y corrección del factor de potencia.', G))
# =============================================================== 6 · TRIFÁSICA (AMPLIACIÓN)
G = []
VL = 400; Zf = complex(16, 12)
Vf = VL / S3; If = Vf / abs(Zf); cphi = Zf.real / abs(Zf); Pt = S3 * VL * If * cphi; Qt = S3 * VL * If * sqrt(1 - cphi ** 2); St = S3 * VL * If
near(Vf, 230.94); near(If, 11.547); near(Pt, 6400)
G.append(prob('6.1', 'Carga equilibrada en estrella (ampliación)',
    f'Tres impedancias iguales de {bino(Zf,0)} Ω se conectan en estrella a una red trifásica de {VL} V (tensión de línea) y 50 Hz.',
    [('Calcula la tensión de fase y el módulo de la impedancia.', .75), ('Calcula la corriente de fase y la de línea.', .75), ('Calcula las potencias activa, reactiva y aparente.', 1)],
    f'a) V<sub>f</sub> = V<sub>L</sub>/√3 = {VL}/√3 = <b>{es(Vf)} V</b> · Z = √(16² + 12²) = <b>{es(abs(Zf),0)} Ω</b><br>'
    f'b) I<sub>f</sub> = V<sub>f</sub>/Z = <b>{es(If,3)} A</b> · en estrella I<sub>L</sub> = I<sub>f</sub> = <b>{es(If,3)} A</b><br>'
    f'c) cos φ = R/Z = {es(cphi,1)} · P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ = <b>{es(Pt,0)} W</b> · Q = √3·V<sub>L</sub>·I<sub>L</sub>·sen φ = <b>{es(Qt,0)} var</b> · S = √3·V<sub>L</sub>·I<sub>L</sub> = <b>{es(St,0)} VA</b>',
    res=f'V<sub>f</sub> = {es(Vf)} V; I<sub>L</sub> = {es(If,3)} A; P = 6400 W'))
Vf2 = VL; If2 = Vf2 / abs(Zf); IL2 = S3 * If2; P2 = S3 * VL * IL2 * cphi; Q2 = S3 * VL * IL2 * sqrt(1 - cphi ** 2); S2 = S3 * VL * IL2
near(If2, 20); near(IL2, 34.64); near(P2, 19200)
G.append(prob('6.2', 'La misma carga en triángulo (ampliación)',
    f'Las tres impedancias de {bino(Zf,0)} Ω del problema anterior se conectan ahora en triángulo a la misma red de {VL} V.',
    [('Calcula la tensión y la corriente de cada fase de la carga.', .75), ('Calcula la corriente de línea.', .75),
     ('Calcula las potencias activa, reactiva y aparente y compáralas con las de la conexión en estrella.', 1)],
    f'a) En triángulo cada impedancia está entre dos fases: V<sub>f</sub> = V<sub>L</sub> = <b>{VL} V</b> · I<sub>f</sub> = {VL}/20 = <b>{es(If2,0)} A</b><br>'
    f'b) I<sub>L</sub> = √3·I<sub>f</sub> = <b>{es(IL2)} A</b><br>'
    f'c) P = √3·{VL}·{es(IL2)}·0,8 = <b>{es(P2,0)} W</b> · Q = <b>{es(Q2,0)} var</b> · S = <b>{es(S2,0)} VA</b>: el triple que en estrella. Por eso los motores grandes arrancan en estrella (menos corriente) y luego pasan a triángulo.',
    res=f'I<sub>f</sub> = 20 A; I<sub>L</sub> = {es(IL2)} A; P = 19 200 W (el triple)'))
VL, Pu, eta, cphi = 400, 7500, 0.88, 0.85
Pab = Pu / eta; IL = Pab / (S3 * VL * cphi); S_ = Pab / cphi; Q_ = sqrt(S_ ** 2 - Pab ** 2)
near(Pab, 8522.7); near(IL, 14.47); near(S_, 10026.7); near(Q_, 5281.9)
G.append(prob('6.3', 'Motor trifásico (ampliación)',
    f'Un motor trifásico da una potencia útil de {es(Pu/1000,1)} kW con un rendimiento del {es(eta*100,0)} % y un factor de potencia de {es(cphi,2)}. Se conecta a una red de {VL} V.',
    [('Calcula la potencia eléctrica que absorbe de la red.', .75), ('Calcula la corriente de línea.', 1), ('Calcula las potencias aparente y reactiva.', .75)],
    f'a) P<sub>abs</sub> = P<sub>u</sub>/η = {es(Pu,0)}/{es(eta,2)} = <b>{es(Pab,1)} W</b><br>'
    f'b) I<sub>L</sub> = P/(√3·V<sub>L</sub>·cos φ) = {es(Pab,1)}/(√3·{VL}·{es(cphi,2)}) = <b>{es(IL)} A</b><br>'
    f'c) S = P/cos φ = <b>{es(S_,1)} VA</b> · Q = √(S² − P²) = <b>{es(Q_,1)} var</b>',
    ojo='La potencia que figura en la placa de un motor es la útil (mecánica); la que absorbe de la red es mayor.', res=f'P<sub>abs</sub> = {es(Pab,1)} W; I<sub>L</sub> = {es(IL)} A'))
B.append(('trifasica', 'Simulación 6 · Sistemas trifásicos (ampliación)', 'Estrella, triángulo, corrientes de fase y de línea y potencia de motores trifásicos.', G))

# =============================================================== SALIDA JS
def js_html(x):
    s_ = json.dumps(x['html'], ensure_ascii=False)
    if not x['fig']: return s_
    expr, cap = x['fig']
    return '()=>' + s_.replace('@@FIG@@', '"+FIG.cfig(' + expr + ',' + json.dumps(cap, ensure_ascii=False) + ')+"')
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por simulación con el formato de los ejercicios de la PAU: contexto real, apartados con su puntuación (2,5 puntos en total) y solución razonada con unidades. '
         'Los enunciados son originales, con el estilo de los modelos de la UCLM y de las pruebas de otras comunidades. Los de circuitos mixtos y trifásica son de ampliación.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/gen_banco_alterna.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'alterna', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
