#!/usr/bin/env python3
"""Genera src/tei2/neumatica/banco.js: 21 problemas tipo EvAU (3 por laboratorio).
Todos los resultados se calculan aquí; las soluciones de esquemas (opción a) se redactan a mano."""
import json, os
from math import pi, sqrt

def es(x, d=2):
    s = f"{x:,.{d}f}".replace(',', '§').replace('.', ',').replace('§', ' ')
    return s
P = {0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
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
# ---------------- 2 · AIRE COMPRIMIDO ----------------
g = []
V, pon, poff, Qc, Qu = 500, 6, 8, 400, 150
dV = V * (poff - pon); ton = dV / (Qc - Qu); toff = dV / Qu; T = ton + toff; arr = 60 / T; fr = Qu / Qc
g.append(prob('2.1', 'Ciclo de trabajo del compresor',
    f'Un compresor de {Qc} L/min (aire libre) alimenta un depósito de {V} L. El presostato lo arranca a {pon} bar y lo para a {poff} bar. La instalación consume {Qu} L/min de aire libre de forma continua (1 bar = 1 atm, temperatura constante).',
    [('Aire útil que entrega el depósito entre la presión de parada y la de arranque.', .5), ('Tiempo que el compresor está en marcha y tiempo que está parado en cada ciclo.', 1.25), ('Porcentaje del tiempo que trabaja el compresor y número de arranques por hora.', .75)],
    f'a) ΔV = V·[(p<sub>off</sub> + 1) − (p<sub>on</sub> + 1)] = {V}·({poff} − {pon}) = {es(dV,0)} L de aire libre<br>'
    f'b) En marcha la presión sube con el caudal neto Qc − Qu: t<sub>on</sub> = {es(dV,0)}/({Qc} − {Qu}) = {es(ton,2)} min<br>   Parado, solo consume la instalación: t<sub>off</sub> = {es(dV,0)}/{Qu} = {es(toff,2)} min<br>'
    f'c) Trabajo = t<sub>on</sub>/(t<sub>on</sub> + t<sub>off</sub>) = {es(ton,2)}/{es(T,2)} = {es(fr*100,1)} % (= Qu/Qc)<br>   Arranques/h = 60/{es(T,2)} = {es(arr,1)}',
    'El porcentaje de trabajo solo depende de Qu/Qc. El depósito y el diferencial de presión deciden cuántas veces arranca.',
    f'ΔV = {es(dV,0)} L; t_on = {es(ton,2)} min; t_off = {es(toff,2)} min; {es(fr*100,1)} %; {es(arr,1)} arranques/h'))
Qc, Qu, Nmax, pon, poff = 500, 250, 10, 6, 8
T = 60 / Nmax; dVmin = T * Qu * (Qc - Qu) / Qc; Vmin = dVmin / (poff - pon)
SERV = [100, 150, 200, 270, 300, 500, 750, 1000]; Vn = next(x for x in SERV if x >= Vmin); Tn = Vn * (poff - pon) * Qc / (Qu * (Qc - Qu)); Nn = 60 / Tn
g.append(prob('2.2', 'Dimensionar el depósito',
    f'Un compresor de {Qc} L/min alimenta una instalación que consume {Qu} L/min. Para no desgastar el motor no debe arrancar más de {Nmax} veces por hora. El presostato trabaja entre {pon} y {poff} bar. Depósitos comerciales: {", ".join(map(str, SERV))} L.',
    [('Duración mínima de cada ciclo de marcha y paro.', .5), ('Volumen mínimo del depósito.', 1.25), ('Depósito comercial elegido y arranques por hora que tendrá.', .75)],
    f'a) T = 60/{Nmax} = {es(T,1)} min<br>'
    f'b) T = ΔV/(Qc − Qu) + ΔV/Qu = ΔV·Qc/[Qu·(Qc − Qu)] ⇒ ΔV = T·Qu·(Qc − Qu)/Qc = {es(T,0)}·{Qu}·{Qc-Qu}/{Qc} = {es(dVmin,0)} L<br>   V = ΔV/(p<sub>off</sub> − p<sub>on</sub>) = {es(dVmin,0)}/{poff-pon} = {es(Vmin,0)} L<br>'
    f'c) Se elige el inmediatamente superior: {Vn} L ⇒ T = {Vn}·{poff-pon}·{Qc}/({Qu}·{Qc-Qu}) = {es(Tn,2)} min ⇒ {es(Nn,1)} arranques/h',
    'El caso más desfavorable es Qu = Qc/2: es cuando el compresor arranca más veces por hora.',
    f'T = {es(T,0)} min; Vmín = {es(Vmin,0)} L → {Vn} L; {es(Nn,1)} arranques/h'))
p = 6; Ase = A(4); Vse = Ase * 10 * (p + 1) / 1000; nse = 20; Ade, ade = A(6.3), A(2); Vde = (Ade + Ade - ade) * 25 * (p + 1) / 1000; nde = 8
Qcy = 2 * Vse * nse + Vde * nde; fug = .2; Qu = Qcy * (1 + fug); Qc = 300; frac = Qu / Qc; Pm = 2.2; h = 8; E = Pm * h * frac; Ef = Pm * h * (Qcy * fug / Qc)
g.append(prob('2.3', 'Consumo de una instalación con fugas',
    f'Un taller tiene 2 cilindros de simple efecto (D = 40 mm, L = 100 mm, {nse} ciclos/min) y 1 de doble efecto (D = 63 mm, d = 20 mm, L = 250 mm, {nde} ciclos/min), todos a {p} bar. Las fugas suponen un {es(fug*100,0)} % más del consumo de los cilindros. El compresor da {Qc} L/min y su motor absorbe {es(Pm,1)} kW. El taller trabaja {h} h al día.',
    [('Consumo de los cilindros en condiciones normales.', 1), ('Consumo total con fugas y porcentaje del tiempo que trabaja el compresor.', .75), ('Energía diaria que consume el compresor y la parte que se pierde por las fugas.', .75)],
    f'a) Simple efecto: V = {es(Ase,3)}·10·{p+1} = {es(Vse*1000,1)} cm³ ⇒ 2·{es(Vse,3)}·{nse} = {es(2*Vse*nse,2)} L/min<br>   Doble efecto: V = ({es(Ade,3)} + {es(Ade-ade,3)})·25·{p+1} = {es(Vde*1000,0)} cm³ ⇒ {es(Vde,3)}·{nde} = {es(Vde*nde,2)} L/min<br>   Total cilindros: {es(Qcy,2)} L/min<br>'
    f'b) Qu = {es(Qcy,2)}·{es(1+fug,2)} = {es(Qu,2)} L/min ⇒ trabajo = Qu/Qc = {es(frac*100,1)} %<br>'
    f'c) E = P·t·fracción = {es(Pm,1)} kW·{h} h·{es(frac,3)} = {es(E,2)} kWh/día ; fugas: {es(Pm,1)}·{h}·{es(Qcy*fug/Qc,4)} = {es(Ef,2)} kWh/día',
    'Las fugas son la principal pérdida de las instalaciones de aire comprimido: revisarlas es una medida sencilla de ahorro energético.',
    f'Cilindros {es(Qcy,1)} L/min; total {es(Qu,1)} L/min; {es(frac*100,1)} %; {es(E,2)} kWh/día ({es(Ef,2)} por fugas)'))
B.append(('aire', 'Simulación 2 · Aire comprimido', 'Compresor, depósito y presostato: ciclos de trabajo, dimensionado y consumo con fugas.', g))
# ---------------- 3 · CILINDROS ----------------
g = []
L, p, Vc, n, mu, ro = 20, 6, 1.1, 15, 6, 10
Ac = Vc * 1000 / (L * (p + 1)); D = sqrt(4 * Ac / pi); F = p * 1e5 * Ac * 1e-4; Fe = F * (1 - (mu + ro) / 100)
g.append(prob('3.1', 'Cilindro de simple efecto (formato del modelo UCLM)',
    f'Un cilindro neumático de simple efecto tiene una carrera de {L} cm y una presión de operación de {p} bar. Consume {es(Vc,1)} L de aire en condiciones normales por ciclo (1 bar = 1 atm).',
    [(f'Consumo de aire en condiciones normales a {n} ciclos por minuto.', .5), ('Diámetro del cilindro.', 1), (f'Fuerza efectiva de avance si las pérdidas por el muelle y por rozamiento son el {mu} % y el {ro} % de la fuerza teórica.', 1)],
    f'a) Q = V·n = {es(Vc,1)}·{n} = {es(Vc*n,1)} L/min<br>b) V = A·L·(p + 1)/1 ⇒ A = {es(Vc*1000,0)} cm³/({L} cm·{p+1}) = {es(Ac,3)} cm² ⇒ D = √(4A/π) = {es(D,3)} cm = {es(D*10,1)} mm<br>'
    f'c) F = p·A = {es(p*1e5,0)} Pa·{es(Ac*1e-4,7)} m² = {es(F,1)} N<br>   Fef = F − {mu} %·F − {ro} %·F = {es(1-(mu+ro)/100,2)}·{es(F,1)} = {es(Fe,1)} N',
    'Es el mismo planteamiento que el modelo de la UCLM 2025-26 (Ejercicio 3 b), con datos de un cilindro real.',
    f'{es(Vc*n,1)} L/min; D = {es(D*10,1)} mm; Fef = {es(Fe,1)} N'))
D, d, L, p, ro, n = 80, 25, 400, 7, 8, 6
Am, am = A(D / 10), A(d / 10); Fa = p * 1e5 * Am * 1e-4 * (1 - ro / 100); Fr = p * 1e5 * (Am - am) * 1e-4 * (1 - ro / 100); Vcy = (Am + Am - am) * (L / 10) * (p + 1)
g.append(prob('3.2', 'Cilindro de doble efecto: fuerzas y consumo',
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
g.append(prob('3.3', 'Elegir el diámetro de un cilindro',
    f'Una prensa neumática necesita una fuerza efectiva de avance de {Freq} N. Se usará un cilindro de doble efecto a {p} bar con un {ro} % de pérdidas por rozamiento y un vástago de {d} mm. Diámetros normalizados disponibles: {", ".join(map(str, SERIE))} mm.',
    [('Diámetro mínimo del émbolo.', 1), ('Diámetro normalizado elegido y fuerza efectiva de avance que da.', .75), ('Fuerza efectiva de retroceso. ¿Llega también a los 2500 N?', .75)],
    f'a) Fef = p·A·(1 − {es(ro/100,2)}) ⇒ A = {Freq}/({es(p*1e5,0)}·{es(1-ro/100,2)}) = {es(Amin,2)} cm² ⇒ D = √(4A/π) = {es(Dmin,1)} mm<br>'
    f'b) Se elige el inmediatamente superior: D = {Dn} mm ⇒ A = {es(A(Dn/10),2)} cm² ⇒ Fav = {es(Fn,1)} N<br>'
    f'c) A − a = {es(A(Dn/10)-A(d/10),2)} cm² ⇒ Fret = {es(Frn,1)} N, que {"no llega" if Frn < Freq else "sí llega"} a {Freq} N',
    'Elegir siempre el diámetro normalizado inmediatamente superior: con el inferior no se alcanza la fuerza.',
    f'Dmín = {es(Dmin,1)} mm → {Dn} mm; Fav = {es(Fn,0)} N; Fret = {es(Frn,0)} N'))
B.append(('cilindros', 'Simulación 3 · Cilindros', 'Fuerza teórica y efectiva, área anular, consumo y elección de diámetro.', g))
# ---------------- 3 · VÁLVULAS (opción a) ----------------
g = []
g.append(prob('4.1', 'Mando indirecto de un cilindro de doble efecto (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento.', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 biestable, accionada por pilotaje neumático en los dos lados (14 y 12). 1.2 y 1.3 válvulas 3/2 normalmente cerradas, accionadas por pulsador y con retorno por muelle. Fuentes de presión en la vía 1 de cada válvula y escapes en 3 y 5.<br>'
    'b) En reposo, 1.1 comunica 1 con 2 y 4 con 5: la cámara delantera tiene presión y el cilindro está dentro. Al pulsar 1.2, su vía 2 pilota la entrada 14 de 1.1, que cambia y comunica 1 con 4 y 2 con 3: el cilindro avanza. Al soltar 1.2, 1.1 se queda en esa posición (es biestable) y el cilindro sigue fuera. Al pulsar 1.3 se pilota la entrada 12: 1.1 vuelve a comunicar 1 con 2 y el cilindro retrocede. Es un mando indirecto: los pulsadores solo dan señales y la válvula 1.1 gobierna el cilindro.',
    'Si se pulsan 1.2 y 1.3 a la vez, la 5/2 recibe señales contrarias y se queda en la posición que tenía: hay que evitarlo en el diseño.',
    'Elementos nombrados y funcionamiento por estados', ['c3']))
g.append(prob('4.2', 'Mando desde dos puntos (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento y para qué sirve la válvula 1.6.', 1.5)],
    'a) 1.0 cilindro de simple efecto con retorno por muelle. 1.2 y 1.4 válvulas 3/2 normalmente cerradas, accionadas por pulsador y con retorno por muelle. 1.6 válvula selectora (función O). Fuentes de presión y escapes.<br>'
    'b) En reposo no llega aire a la selectora y el cilindro está dentro. Si se pulsa 1.2, el aire entra por la izquierda de 1.6, la bola cierra la entrada derecha y el aire sale por 2 hacia el cilindro, que avanza. Lo mismo ocurre si se pulsa 1.4. Al soltar, la cámara se descarga a través de la selectora y de la vía 3 de la válvula soltada, y el muelle hace retroceder el cilindro. La selectora es necesaria: si se unieran directamente las dos salidas, el aire de 1.2 escaparía por la vía 3 de 1.4.',
    None, 'Elementos nombrados y función O justificada', ['cOr']))
g.append(prob('4.3', 'Mando directo de un doble efecto (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento. ¿Qué cambiarías para que el cilindro se quede fuera al soltar la palanca?', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 accionada por palanca y con retorno por muelle. Fuente de presión en 1 y escapes en 3 y 5.<br>'
    'b) En reposo, 1.1 comunica 1 con 2 y 4 con 5: la cámara delantera recibe aire, la trasera se descarga y el cilindro está dentro. Al accionar la palanca, comunica 1 con 4 y 2 con 3: entra aire por detrás, se descarga la cámara delantera y el cilindro avanza. Al soltar, el muelle devuelve la válvula y el cilindro retrocede. Para que se quede fuera hay que usar una válvula biestable: una 5/2 con palanca con enclavamiento (o con accionamiento en los dos lados).',
    None, 'Elementos, funcionamiento y propuesta de válvula biestable', ['c2']))
B.append(('valvulas', 'Simulación 4 · Válvulas y esquemas', 'Opción a de la EvAU: identificar los elementos de un esquema y explicar su funcionamiento.', g))
# ---------------- 5 · CIRCUITOS (opción a) ----------------
g = []
g.append(prob('5.1', 'Avance por pulsador y retroceso automático (opción a)',
    'Observa el esquema. a1 es un final de carrera que pisa el vástago al llegar al final de su carrera.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento. ¿Qué ocurre si se mantiene pulsado 1.2?', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 biestable, accionada por pilotaje neumático en los dos lados (14 y 12). 1.2 válvula 3/2 normalmente cerrada, accionada por pulsador y con retorno por muelle. a1 (1.3) válvula 3/2 normalmente cerrada, accionada por rodillo (final de carrera) y con retorno por muelle. Fuentes de presión y escapes.<br>'
    'b) En reposo, 1.1 comunica 1 con 2: la cámara delantera tiene presión y el cilindro está dentro. Al pulsar 1.2 se pilota la entrada 14 de 1.1, que comunica 1 con 4 y 2 con 3: el cilindro avanza (A+). Al llegar al final, el vástago pisa a1, que pilota la entrada 12: 1.1 vuelve a comunicar 1 con 2 y el cilindro retrocede solo (A−). Si 1.2 sigue pulsado cuando el vástago pisa a1, la válvula recibe dos señales contrarias y no cambia: el cilindro se queda fuera hasta que se suelta 1.2 (señal permanente).',
    'Para evitar la señal permanente se usa un pulsador que dé solo un impulso o un rodillo abatible (que solo actúa en un sentido).',
    'Elementos nombrados, ciclo A+ A− y señal permanente', ['NC7']))
g.append(prob('5.2', 'Ciclo automático continuo (opción a)',
    'Observa el esquema. a0 y a1 son finales de carrera que detectan el cilindro dentro y fuera.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento y para qué sirve la válvula 1.8.', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/2 biestable pilotada por los dos lados. 1.8 válvula de simultaneidad (función Y). 1.2 válvula 3/2 normalmente cerrada, accionada por palanca (marcha/paro) y con retorno por muelle. a0 (1.4) y a1 (1.3) válvulas 3/2 normalmente cerradas, accionadas por rodillo y con retorno por muelle. Fuentes de presión y escapes.<br>'
    'b) Con el cilindro dentro, a0 está pisado. Al poner la palanca 1.2 en marcha, 1.8 recibe las dos señales (marcha y a0) y pilota la entrada 14 de 1.1: el cilindro sale (A+) y deja de pisar a0. Al llegar fuera pisa a1, que pilota la entrada 12: el cilindro vuelve (A−). Al llegar dentro pisa a0 y, si la marcha sigue puesta, empieza otro ciclo. Al quitar la marcha, el cilindro termina el ciclo y se para dentro. La válvula 1.8 hace que un ciclo solo pueda empezar con el cilindro dentro (marcha Y a0).',
    None, 'Elementos, secuencia A+ A− continua y función Y', ['NC8']))
g.append(prob('5.3', 'Parada intermedia con válvula 5/3 (opción a)',
    'Observa el esquema.',
    [('Nombra los elementos del circuito y sus accionamientos.', 1), ('Explica su funcionamiento. ¿Sería precisa la parada si el cilindro moviera una carga variable?', 1.5)],
    'a) 1.0 cilindro de doble efecto. 1.1 válvula 5/3 de centro cerrado, accionada por palanca en los dos sentidos y centrada por muelles. Fuente de presión en 1 y escapes en 3 y 5.<br>'
    'b) Sin accionar, los muelles centran 1.1: todas las vías están cerradas y el cilindro está quieto. Accionando la palanca hacia el lado 14, se comunica 1 con 4 y 2 con 3: el cilindro avanza mientras se mantenga. Si se suelta a mitad de carrera, la válvula vuelve al centro, el aire queda encerrado en las dos cámaras y el cilindro se para donde está. Hacia el lado 12, se comunica 1 con 2 y 4 con 5: el cilindro retrocede. Con carga variable la parada no es precisa: el aire es compresible y el vástago cede un poco; para posicionar con precisión se usa la hidráulica.',
    None, 'Elementos, tres posiciones y limitación por compresibilidad', ['NC9']))
B.append(('circuitos', 'Simulación 5 · Circuitos', 'Opción a de la EvAU con automatismos: finales de carrera, ciclo continuo y parada intermedia.', g))
# ---------------- 6 · HIDRÁULICA ----------------
g = []
D, F, pt = 100, 60, 120
Ah = A(D / 10) * 1e-4; pn = F * 1000 / Ah; Fm = pt * 1e5 * Ah; F2 = 100
g.append(prob('6.1', 'Prensa con válvula limitadora',
    f'Una prensa hidráulica usa un cilindro de {D} mm de diámetro. La válvula limitadora está tarada a {pt} bar.',
    [(f'Presión que marca el manómetro al prensar una pieza que opone {F} kN.', .75), ('Fuerza máxima que puede dar la prensa.', .75), (f'¿Qué ocurre si la pieza opone {F2} kN? Explica el papel de la válvula limitadora.', 1)],
    f'a) A = π·0,1²/4 = {es(Ah,6)} m² ⇒ p = F/A = {F*1000}/{es(Ah,6)} = {es(pn,0)} Pa = {es(pn/1e5,1)} bar<br>'
    f'b) F<sub>máx</sub> = p<sub>tarado</sub>·A = {es(pt*1e5,0)}·{es(Ah,6)} = {es(Fm,0)} N = {es(Fm/1000,1)} kN<br>'
    f'c) {F2} kN > {es(Fm/1000,1)} kN: la presión sube hasta {pt} bar, la limitadora abre y devuelve el caudal al tanque. El cilindro se para y la prensa no aplasta la pieza; el circuito queda protegido.',
    'La presión no la da la bomba: la impone la carga. La bomba solo da caudal.',
    f'{es(pn/1e5,1)} bar; Fmáx = {es(Fm/1000,1)} kN; se para'))
D, d, L, Q = 80, 45, 600, 18
Am, am = A(D / 10) * 1e-4, A(d / 10) * 1e-4; Qs = Q / 60000; va = Qs / Am; vr = Qs / (Am - am); ta = L / 1000 / va; tr = L / 1000 / vr; vobj = .1; Qn = vobj * Am * 60000
g.append(prob('6.2', 'Velocidades y tiempo de ciclo',
    f'Un cilindro hidráulico de doble efecto tiene un émbolo de {D} mm, un vástago de {d} mm y una carrera de {L} mm. La bomba da {Q} L/min.',
    [('Velocidades de avance y de retroceso.', 1), ('Duración de un ciclo completo (avance y retroceso).', .75), ('Caudal que haría falta para que avance a 10 cm/s.', .75)],
    f'A = π·0,08²/4 = {es(Am,6)} m² ; a = π·0,045²/4 = {es(am,6)} m² ; A − a = {es(Am-am,6)} m² ; Q = {es(Qs,6)} m³/s<br>'
    f'a) v<sub>av</sub> = Q/A = {es(va,4)} m/s = {es(va*100,2)} cm/s ; v<sub>ret</sub> = Q/(A − a) = {es(vr,4)} m/s = {es(vr*100,2)} cm/s<br>'
    f'b) t = L/v<sub>av</sub> + L/v<sub>ret</sub> = {es(ta,2)} + {es(tr,2)} = {es(ta+tr,2)} s<br>'
    f'c) Q = v·A = 0,1·{es(Am,6)} = {es(Qn/60000,6)} m³/s = {es(Qn,1)} L/min',
    'El retroceso es más rápido porque el aceite llena un área menor.',
    f'v_av = {es(va*100,2)} cm/s; v_ret = {es(vr*100,2)} cm/s; {es(ta+tr,2)} s; {es(Qn,1)} L/min'))
p, Q, eta, pt = 90, 25, .8, 140
Qs = Q / 60000; Ph = p * 1e5 * Qs; Pm = Ph / eta; Pc = pt * 1e5 * Qs
g.append(prob('6.3', 'Potencia y pérdidas en un grupo hidráulico',
    f'Un grupo hidráulico da {Q} L/min. Al avanzar, el cilindro trabaja a {p} bar. El rendimiento del grupo motor-bomba es del {es(eta*100,0)} % y la limitadora está tarada a {pt} bar. La distribuidora es una 4/3 de centro cerrado.',
    [('Potencia hidráulica al avanzar.', .75), ('Potencia que absorbe el motor eléctrico.', .75), ('Potencia que se pierde en calor con la válvula en el centro y la bomba en marcha. ¿Cómo se podría evitar?', 1)],
    f'a) P = p·Q = {es(p*1e5,0)}·{es(Qs,6)} = {es(Ph,0)} W<br>'
    f'b) P<sub>motor</sub> = P/η = {es(Ph,0)}/{es(eta,2)} = {es(Pm,0)} W<br>'
    f'c) Con el centro cerrado todo el caudal sale por la limitadora a {pt} bar: P = {es(pt*1e5,0)}·{es(Qs,6)} = {es(Pc,0)} W, que se convierten en calor y calientan el aceite. Se evita con una distribuidora de centro en tándem o abierto (la bomba descarga al tanque a baja presión), parando la bomba o con una bomba de caudal variable.',
    'Esa potencia perdida es mayor que la útil del avance: un diseño así obliga a refrigerar el aceite.',
    f'P = {es(Ph,0)} W; Pmotor = {es(Pm,0)} W; pérdidas {es(Pc,0)} W'))
B.append(('hidraulica', 'Simulación 6 · Hidráulica', 'Presión impuesta por la carga, limitadora, velocidades, potencia y pérdidas.', g))
# ---------------- 7 · CALCULADORA ----------------
g = []
L, p, Vc, n, mu, ro = 30, 7, 2.4, 10, 5, 10
Ac = Vc * 1000 / (L * (p + 1)); D = sqrt(4 * Ac / pi); F = p * 1e5 * Ac * 1e-4; Fe = F * (1 - (mu + ro) / 100)
g.append(prob('7.1', 'Variante del modelo UCLM con datos realistas',
    f'Un cilindro de simple efecto tiene una carrera de {L} cm y trabaja a {p} bar. Consume {es(Vc,1)} L de aire en condiciones normales por ciclo (1 bar = 1 atm). Las pérdidas por el muelle y el rozamiento son el {mu} % y el {ro} % de la fuerza teórica.',
    [(f'Consumo a {n} ciclos por minuto.', .5), ('Diámetro del cilindro.', 1), ('Fuerza efectiva de avance.', 1)],
    f'a) Q = {es(Vc,1)}·{n} = {es(Vc*n,0)} L/min<br>b) A = {es(Vc*1000,0)}/({L}·{p+1}) = {es(Ac,2)} cm² ⇒ D = √(4·{es(Ac,2)}/π) = {es(D,3)} cm = {es(D*10,1)} mm<br>'
    f'c) F = {es(p*1e5,0)}·{es(Ac*1e-4,6)} = {es(F,1)} N ⇒ Fef = {es(1-(mu+ro)/100,2)}·{es(F,1)} = {es(Fe,1)} N',
    'Comprueba siempre si el diámetro es razonable: aquí sale un cilindro normal de unos 36 mm.',
    f'{es(Vc*n,0)} L/min; D = {es(D*10,1)} mm; Fef = {es(Fe,1)} N'))
mk, Dh, Qh, eta = 3000, 100, 30, .85
F = mk * G; Ah = A(Dh / 10) * 1e-4; ph = F / Ah; Qs = Qh / 60000; v = Qs / Ah; Ph = ph * Qs; Pm = Ph / eta
g.append(prob('7.2', 'Plataforma elevadora hidráulica',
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
g.append(prob('7.3', 'Consumo de una instalación y elección del compresor',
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
    def f(m):
        k = m.group(1)
        if k.startswith('NC'): return '"+bfig(NCIRC.make(NCIRC.CATALOG[' + k[2:] + ']).svg({static:true}),"Esquema del problema.")+"'
        return '"+bfig(FIG.' + k + '(),"Esquema del problema.")+"'
    return '()=>' + re.sub(r'@@FIG:(\w+)@@', f, s)
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x['html']), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Cada laboratorio tiene <b>tres problemas completos</b> con el formato del ejercicio de neumática de la EvAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los de las simulaciones 4 y 5 son de tipo <b>opción a</b> (esquemas); el resto, de tipo <b>opción b</b> (cálculo). Los enunciados son originales, con el estilo de los modelos de la UCLM.</p>'
         '<p class="muted">Convención 1 bar = 1 atm. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo EvAU · datos (generados y verificados con Python: tools/gen_banco_neumatica.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n'
       '/* las figuras de los esquemas se insertan al mostrar el problema */\n'
       'const bfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'neumatica', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
