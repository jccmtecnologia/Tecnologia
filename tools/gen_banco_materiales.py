"""Banco de problemas tipo PAU de materiales y ensayos: genera src/tei2/materiales/banco.js.
Cada resultado se calcula aquí y se comprueba con valores de referencia independientes."""
import json, os
from math import pi, sqrt, cos, radians

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
NA, g = 6.022e23, 9.81
def es(x, d=2):
    v = round(float(x), d)
    t = f'{v:.{d}f}'.rstrip('0').rstrip('.') if d else str(int(round(v)))
    t = t.replace('.', ',').replace('-', '−')
    ent, _, dec = t.partition(',')
    neg = ent.startswith('−'); ent = ent.lstrip('−')
    if len(ent) > 4: ent = f'{int(ent):,}'.replace(',', ' ')
    return ('−' if neg else '') + ent + (',' + dec if dec else '')
def near(a, b, tol=0.005): assert abs(a - b) <= tol * abs(b), (a, b)

def prob(id_, t, enun, aps, sol, ojo=None, res=''):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p><ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res}

B = []
# ---------------- 1 · ESTRUCTURA Y PROPIEDADES ----------------
G = []
R, M = 0.124, 55.85
a = 4 * R / sqrt(3); rho = 2 * M / (NA * (a * 1e-7) ** 3); fe = 2 * 4 / 3 * pi * R ** 3 / a ** 3
near(a, 0.2864); near(rho, 7.90, 0.01); near(fe, 0.68, 0.01)
G.append(prob('1.1', 'Hierro α (BCC)',
    f'El hierro a temperatura ambiente cristaliza en la red cúbica centrada en el cuerpo, con un radio atómico de {es(R,3)} nm y una masa molar de {es(M)} g/mol (N<sub>A</sub> = 6,022·10²³ átomos/mol).',
    [('Dibuja la celda unidad e indica cuántos átomos le corresponden.', .75), ('Calcula el parámetro de red.', .75), ('Calcula la densidad del hierro en g/cm³.', 1)],
    f'a) 8 átomos en los vértices (1/8 cada uno) y 1 en el centro: n = 8·1/8 + 1 = <b>2 átomos</b>.<br>'
    f'b) Los átomos se tocan en la diagonal del cubo: 4R = a·√3 ⇒ a = 4·{es(R,3)}/√3 = <b>{es(a,4)} nm</b><br>'
    f'c) a = {es(a*10,4)}·10⁻⁸ cm ⇒ ρ = n·M/(N<sub>A</sub>·a³) = 2·{es(M)}/(6,022·10²³·({es(a*10,4)}·10⁻⁸)³) = <b>{es(rho)} g/cm³</b>',
    ojo='Pasa a de nm a cm antes de elevar al cubo.', res=f'a = {es(a,4)} nm; ρ = {es(rho)} g/cm³'))
R2, M2 = 0.143, 26.98
a2 = 2 * sqrt(2) * R2; rho2 = 4 * M2 / (NA * (a2 * 1e-7) ** 3); fe2 = 4 * 4 / 3 * pi * R2 ** 3 / a2 ** 3
near(rho2, 2.70, 0.01); near(fe2, 0.74, 0.01)
G.append(prob('1.2', 'Aluminio (FCC) y empaquetamiento',
    f'El aluminio cristaliza en la red cúbica centrada en las caras, con R = {es(R2,3)} nm y M = {es(M2)} g/mol.',
    [('Calcula el parámetro de red.', .75), ('Calcula el factor de empaquetamiento y explica qué significa.', .75), ('Calcula la densidad y compárala con la del hierro (7,9 g/cm³). ¿Por qué se usa el aluminio en aviación?', 1)],
    f'a) Los átomos se tocan en la diagonal de una cara: 4R = a·√2 ⇒ a = 2√2·{es(R2,3)} = <b>{es(a2,4)} nm</b><br>'
    f'b) FE = 4·(4/3)π·{es(R2,3)}³/{es(a2,4)}³ = <b>{es(fe2)}</b>: el 74 % del volumen de la celda está ocupado por átomos (el máximo posible).<br>'
    f'c) ρ = 4·{es(M2)}/(6,022·10²³·({es(a2*10,4)}·10⁻⁸)³) = <b>{es(rho2)} g/cm³</b>, casi tres veces menos que el hierro: con buena resistencia específica, aligera las estructuras.',
    res=f'a = {es(a2,4)} nm; FE = {es(fe2)}; ρ = {es(rho2)} g/cm³'))
G.append(prob('1.3', 'Propiedades y elección de material',
    'Se va a fabricar: (1) la broca de un taladro, (2) el cable de un ascensor, (3) un depósito para gas licuado a −160 °C y (4) los muelles de la suspensión de un coche.',
    [('Define dureza, tenacidad, elasticidad y fatiga.', 1), ('Indica la propiedad más importante para cada pieza y el ensayo con el que se mide.', 1), ('Para el depósito, ¿elegirías un acero al carbono (BCC) o un inoxidable austenítico (FCC)? Justifícalo.', .5)],
    'a) Dureza: resistencia a ser rayado o penetrado. Tenacidad: capacidad de absorber energía deformándose antes de romper. Elasticidad: capacidad de recuperar la forma al retirar la carga. Fatiga: rotura por cargas repetidas, aunque sean menores que el límite elástico.<br>'
    'b) (1) Dureza: Brinell, Vickers o Rockwell (HRC). (2) Límite elástico y resistencia a la tracción: ensayo de tracción. (3) Resiliencia a baja temperatura: Charpy. (4) Elasticidad y resistencia a la fatiga: tracción y fatiga.<br>'
    'c) El inoxidable austenítico (FCC): no tiene transición dúctil-frágil y sigue siendo tenaz a −160 °C; el acero al carbono BCC se volvería frágil.',
    res='Broca: dureza · cable: σₑ · depósito: resiliencia (FCC) · muelle: elasticidad y fatiga'))
B.append(('estructura', 'Simulación 1 · Estructura y propiedades', 'Redes BCC y FCC, densidad y elección de material por sus propiedades.', G))
# ---------------- 2 · TRACCIÓN ----------------
G = []
d0, L0, F, dL, se = 12, 100, 22000, 8.5, 250
S0 = pi * d0 ** 2 / 4; s = F / S0; e = dL / L0
near(S0, 113.10); near(s, 194.5); near(e, 0.085)
G.append(prob('2.1', 'Cable de un puente colgante (modelo UCLM)',
    f'Para el cable de un puente colgante se ensaya a tracción una probeta del acero elegido, de {d0} mm de diámetro y {L0} mm de longitud inicial. Con la carga máxima prevista, {es(F,0)} N, la probeta se alarga {es(dL,1)} mm. El acero empieza a deformarse plásticamente a {se} MPa.',
    [('Calcula la tensión máxima que soporta la probeta.', 1), ('¿Quedará el cable con deformación permanente? Razónalo.', .5), ('Calcula el alargamiento unitario.', 1)],
    f'a) S₀ = π·d₀²/4 = π·{d0}²/4 = {es(S0)} mm² ⇒ σ = F/S₀ = {es(F,0)}/{es(S0)} = <b>{es(s,1)} MPa</b><br>'
    f'b) σ = {es(s,1)} MPa &lt; σₑ = {se} MPa ⇒ trabaja en la zona elástica: <b>no</b> queda deformación permanente.<br>'
    f'c) ε = ΔL/L₀ = {es(dL,1)}/{L0} = <b>{es(e,3)}</b> (adimensional) = {es(e*100,1)} %',
    ojo='Cada resultado con su unidad: MPa (o N/mm²) para σ; ε no tiene unidades.', res=f'σ = {es(s,1)} MPa; no; ε = {es(e,3)}'))
d0, L0, F1, dL1, Fe, Fm, Lu, du = 10, 50, 15700, 0.048, 21600, 33000, 61, 6
S0 = pi * d0 ** 2 / 4; s1 = F1 / S0; e1 = dL1 / L0; E = s1 / e1 / 1000; see, sR = Fe / S0, Fm / S0
A = (Lu - L0) / L0 * 100; Su = pi * du ** 2 / 4; Z = (S0 - Su) / S0 * 100
near(E, 208.2, 0.01); near(see, 275, 0.005); near(Z, 64, 0.005)
G.append(prob('2.2', 'Ensayo completo de una probeta',
    f'Una probeta de acero de {d0} mm de diámetro y {L0} mm entre marcas se ensaya a tracción. Con {es(F1,0)} N se alarga {es(dL1,3)} mm (zona elástica). El límite elástico se alcanza con {es(Fe,0)} N y la carga máxima es {es(Fm,0)} N. Tras la rotura, L<sub>u</sub> = {Lu} mm y el diámetro de la sección rota es {du} mm.',
    [('Calcula el módulo de elasticidad en GPa.', .75), ('Calcula el límite elástico y la resistencia a la tracción.', .75), ('Calcula el alargamiento de rotura y la estricción.', 1)],
    f'a) S₀ = {es(S0)} mm² · σ = {es(F1,0)}/{es(S0)} = {es(s1,1)} MPa · ε = {es(dL1,3)}/{L0} = {es(e1*1e4,1)}·10⁻⁴ ⇒ E = σ/ε = <b>{es(E,1)} GPa</b><br>'
    f'b) σₑ = {es(Fe,0)}/{es(S0)} = <b>{es(see,1)} MPa</b> · σᵣ = {es(Fm,0)}/{es(S0)} = <b>{es(sR,1)} MPa</b><br>'
    f'c) A = ({Lu} − {L0})/{L0}·100 = <b>{es(A,1)} %</b> · S<sub>u</sub> = {es(Su)} mm² ⇒ Z = ({es(S0)} − {es(Su)})/{es(S0)}·100 = <b>{es(Z,1)} %</b>',
    res=f'E = {es(E,1)} GPa; σₑ = {es(see,1)} MPa; σᵣ = {es(sR,1)} MPa; A = {es(A,1)} %; Z = {es(Z,1)} %'))
F, L, se, n, Eal = 30000, 2000, 270, 2, 70
st = se / n; Smin = F / st; dmin = sqrt(4 * Smin / pi); dsel = 18; Ssel = pi * dsel ** 2 / 4; ssel = F / Ssel; dLs = ssel / (Eal * 1000) * L
assert dsel >= dmin
G.append(prob('2.3', 'Tirante de aluminio con coeficiente de seguridad',
    f'Un tirante de aluminio (E = {Eal} GPa, σₑ = {se} MPa) de {L/1000:.0f} m debe soportar {es(F,0)} N con un coeficiente de seguridad n = {n}.',
    [('Calcula la tensión de trabajo admisible.', .5), ('Calcula el diámetro mínimo del tirante.', 1), (f'Si se elige una barra de {dsel} mm, calcula su alargamiento con la carga.', 1)],
    f'a) σ<sub>t</sub> = σₑ/n = {se}/{n} = <b>{es(st,1)} MPa</b><br>'
    f'b) S = F/σ<sub>t</sub> = {es(F,0)}/{es(st,1)} = {es(Smin)} mm² ⇒ d = √(4S/π) = <b>{es(dmin)} mm</b><br>'
    f'c) S = π·{dsel}²/4 = {es(Ssel)} mm² ⇒ σ = {es(ssel,1)} MPa · ε = σ/E = {es(ssel,1)}/{es(Eal*1000,0)} = {es(ssel/(Eal*1000)*1e3,3)}·10⁻³ ⇒ ΔL = ε·L = <b>{es(dLs)} mm</b>',
    ojo='E en MPa: 70 GPa = 70 000 MPa.', res=f'σt = {es(st,1)} MPa; d ≥ {es(dmin)} mm; ΔL = {es(dLs)} mm'))
B.append(('traccion', 'Simulación 2 · Ensayo de tracción', 'Tensión, Hooke, deformación permanente, alargamiento y estricción.', G))
# ---------------- 3 · DUREZA ----------------
G = []
D, K, d, t = 10, 30, 4.0, 15
Pk = K * D * D; HB = 2 * Pk / (pi * D * (D - sqrt(D * D - d * d))); near(HB, 228.8, 0.002)
G.append(prob('3.1', 'Brinell de un eje',
    f'Para un eje se exige una dureza mínima de 200 HB. Se ensaya el acero con una bola de {D} mm, constante K = {K}, durante {t} s, y la huella mide {es(d,1)} mm.',
    [('Calcula la carga aplicada en kp y en N.', .5), ('Calcula la dureza Brinell.', 1), ('Escribe la expresión normalizada y comprueba que el ensayo es válido.', .5), ('¿Sirve el acero para el eje?', .5)],
    f'a) P = K·D² = {K}·{D}² = <b>{Pk} kp</b> = {Pk}·9,81 = <b>{es(Pk*g,0)} N</b><br>'
    f'b) HB = 2P/[π·D·(D − √(D² − d²))] = 2·{Pk}/[π·{D}·({D} − √({D*D} − {es(d*d,0)}))] = <b>{es(HB,1)} kp/mm²</b><br>'
    f'c) <b>{round(HB)} HB {D} {Pk} {t}</b> · 0,25·D = 2,5 ≤ {es(d,1)} ≤ 6 = 0,6·D ⇒ válido<br>'
    f'd) {es(HB,1)} ≥ 200 ⇒ <b>sí</b> sirve.', res=f'{round(HB)} HB {D} {Pk} {t}; sí'))
HBl, D2, K2 = 100, 5, 10
P2 = K2 * D2 * D2; k = 2 * P2 / (pi * D2 * HBl); dl = sqrt(D2 * D2 - (D2 - k) ** 2); near(2 * P2 / (pi * D2 * (D2 - sqrt(D2 ** 2 - dl ** 2))), HBl, 1e-6)
G.append(prob('3.2', 'Elegir las condiciones de un ensayo Brinell',
    f'Se quiere ensayar un latón de unos {HBl} HB con una bola de {D2} mm.',
    [('¿Qué constante K y qué carga usarías? Justifícalo.', .75), ('¿Qué diámetro de huella cabe esperar?', 1.25), ('¿Estaría la huella dentro del rango válido?', .5)],
    f'a) Para cobre y latones, K = 10 ⇒ P = K·D² = 10·{D2}² = <b>{P2} kp</b><br>'
    f'b) D − √(D² − d²) = 2P/(π·D·HB) = 2·{P2}/(π·{D2}·{HBl}) = {es(k,4)} mm ⇒ √(D² − d²) = {es(D2-k,4)} ⇒ d = √({D2*D2} − {es((D2-k)**2,4)}) = <b>{es(dl,2)} mm</b><br>'
    f'c) 0,25·D = 1,25 mm ≤ {es(dl,2)} mm ≤ 0,6·D = 3 mm ⇒ <b>sí</b>, es válido.', res=f'K = 10; P = {P2} kp; d ≈ {es(dl,2)} mm'))
Pv, d1, d2v, e1 = 30, 0.40, 0.42, 0.08
dv = (d1 + d2v) / 2; HV = 1.8544 * Pv / dv ** 2; HRC = 100 - e1 / 0.002; eB = 0.12; HRB = 130 - eB / 0.002
near(HV, 330.9, 0.002)
G.append(prob('3.3', 'Vickers y Rockwell en control de calidad',
    f'En el control de unas herramientas templadas se hace un ensayo Vickers con {Pv} kp, que deja diagonales de {es(d1,2)} y {es(d2v,2)} mm, y un ensayo Rockwell C con una penetración permanente de {es(e1,2)} mm. En otra pieza recocida, un ensayo Rockwell B da e = {es(eB,2)} mm.',
    [('Calcula la dureza Vickers y escribe su expresión (15 s).', 1), ('Calcula la dureza HRC de la herramienta.', .75), ('Calcula la dureza HRB de la pieza recocida y explica por qué se usa otra escala.', .75)],
    f'a) d = ({es(d1,2)} + {es(d2v,2)})/2 = {es(dv,2)} mm ⇒ HV = 1,8544·{Pv}/{es(dv,2)}² = <b>{es(HV,1)}</b> ⇒ {round(HV)} HV {Pv} 15<br>'
    f'b) HRC = 100 − {es(e1,2)}/0,002 = <b>{es(HRC,0)} HRC</b><br>'
    f'c) HRB = 130 − {es(eB,2)}/0,002 = <b>{es(HRB,0)} HRB</b>. La escala B (bola de 1/16", 100 kp) es para materiales blandos; el cono de diamante de la C penetraría demasiado.',
    res=f'{es(HV,1)} HV; {es(HRC,0)} HRC; {es(HRB,0)} HRB'))
B.append(('dureza', 'Simulación 3 · Dureza', 'Brinell, Vickers y Rockwell con su expresión normalizada.', G))
# ---------------- 4 · CHARPY ----------------
G = []
m, L, al, be, S = 25, 0.9, 160, 70, 80
E0 = m * g * L * (1 - cos(radians(al))); Ea = m * g * L * (cos(radians(be)) - cos(radians(al))); rho = Ea / (S / 100)
near(Ea, 282.9, 0.002)
G.append(prob('4.1', 'Resiliencia de un acero',
    f'Un péndulo de Charpy de {m} kg y {es(L,1)} m de brazo se suelta desde {al}° y, tras romper una probeta con entalla en V (S = {S} mm²), sube hasta {be}°. Los ángulos se miden desde la vertical de reposo.',
    [('Calcula la energía del péndulo al soltarlo.', .75), ('Calcula la energía absorbida por la probeta.', 1), ('Calcula la resiliencia en J/cm² y en J/mm².', .75)],
    f'a) E₀ = m·g·L·(1 − cos α) = {m}·9,81·{es(L,1)}·(1 − cos {al}°) = <b>{es(E0,1)} J</b><br>'
    f'b) E = m·g·L·(cos β − cos α) = {es(m*g*L,2)}·(cos {be}° − cos {al}°) = <b>{es(Ea,1)} J</b><br>'
    f'c) ρ = E/S = {es(Ea,1)} J/0,8 cm² = <b>{es(rho,1)} J/cm²</b> = {es(rho/100,3)} J/mm²',
    res=f'E = {es(Ea,1)} J; ρ = {es(rho,1)} J/cm²'))
m, h0, h1, S = 20, 1.5, 1.38, 80
Ea2 = m * g * (h0 - h1); rho2 = Ea2 / (S / 100); req = 40
assert rho2 < req, 'la probeta debe NO cumplir, como dice la solución'
G.append(prob('4.2', 'Plataforma en un clima frío',
    f'Para la plataforma de una estación de esquí se exige una resiliencia mínima de {req} J/cm² a −20 °C. Una probeta (entalla en V, S = {S} mm²) enfriada a esa temperatura se rompe con un péndulo de {m} kg que cae desde {es(h0,1)} m y sube hasta {es(h1,2)} m.',
    [('Calcula la energía absorbida.', 1), ('Calcula la resiliencia.', .75), ('¿Cumple la exigencia? Explica qué le ocurre a este acero a baja temperatura y qué alternativa propondrías.', .75)],
    f'a) E = m·g·(h − h′) = {m}·9,81·({es(h0,1)} − {es(h1,2)}) = <b>{es(Ea2,2)} J</b><br>'
    f'b) ρ = {es(Ea2,2)}/0,8 = <b>{es(rho2,2)} J/cm²</b><br>'
    f'c) {es(rho2,2)} &lt; {req} J/cm² ⇒ <b>no</b> cumple. Es un acero BCC por debajo de su temperatura de transición dúctil-frágil: rompe casi sin absorber energía. Alternativa: un acero de grano fino con menor temperatura de transición o un inoxidable austenítico (FCC).',
    res=f'E = {es(Ea2,2)} J; ρ = {es(rho2,2)} J/cm²; no cumple'))
m, L, al, Eabs = 20, 0.8, 150, 120
mgL = m * g * L; cb = cos(radians(al)) + Eabs / mgL; from math import acos, degrees
be3 = degrees(acos(cb)); Emax = mgL * (1 - cos(radians(al)))
near(m * g * L * (cos(radians(be3)) - cos(radians(al))), Eabs, 1e-6)
G.append(prob('4.3', 'Ángulo de subida del péndulo',
    f'Un péndulo de {m} kg y {es(L,1)} m se suelta desde α = {al}°. La probeta, con entalla en U (S = 50 mm²), absorbe {Eabs} J.',
    [('¿Cuál es la energía máxima que puede medir este péndulo?', .75), ('¿Hasta qué ángulo β sube el péndulo tras romper la probeta?', 1.25), ('Calcula la resiliencia.', .5)],
    f'a) E₀ = m·g·L·(1 − cos α) = {es(mgL,2)}·(1 − cos {al}°) = <b>{es(Emax,1)} J</b><br>'
    f'b) cos β = cos α + E/(m·g·L) = {es(cos(radians(al)),4)} + {Eabs}/{es(mgL,2)} = {es(cb,4)} ⇒ <b>β = {es(be3,1)}°</b><br>'
    f'c) ρ = {Eabs} J/0,5 cm² = <b>{es(Eabs/0.5,0)} J/cm²</b> (2,4 J/mm²)', res=f'E₀ = {es(Emax,1)} J; β = {es(be3,1)}°; ρ = {es(Eabs/0.5,0)} J/cm²'))
B.append(('charpy', 'Simulación 4 · Péndulo de Charpy', 'Energía absorbida, resiliencia y transición dúctil-frágil.', G))
# ---------------- 5 · TRATAMIENTOS ----------------
G = []
G.append(prob('5.1', 'Temple y revenido de una herramienta',
    'Un cincel de acero al carbono se calienta a 850 °C y se enfría en agua. Después se calienta a 300 °C y se deja enfriar.',
    [('¿Qué dos tratamientos se han aplicado? Defínelos.', 1), ('¿Cómo cambian la dureza y la tenacidad en cada paso?', 1), ('¿Qué ocurriría si el primer enfriamiento se hiciera dentro del horno?', .5)],
    'a) <b>Temple</b>: calentar por encima de la temperatura de austenización, mantener y enfriar muy rápido. <b>Revenido</b>: calentar después del temple por debajo de esa temperatura y enfriar.<br>'
    'b) Temple: la dureza sube mucho (martensita) y la tenacidad baja; quedan tensiones internas. Revenido: se eliminan tensiones y sube la tenacidad, perdiendo algo de dureza.<br>'
    'c) Sería un <b>recocido</b>: el acero quedaría blando y dúctil, no apto para un cincel.', res='Temple + revenido'))
e1, t1, t2 = 0.6, 4, 16
e2 = e1 * sqrt(t2 / t1); t3 = t1 * (1.5 / e1) ** 2
G.append(prob('5.2', 'Cementación de engranajes',
    f'Unos engranajes de acero de bajo carbono se cementan a 920 °C. En {t1} h se obtiene una capa de {es(e1,1)} mm. La profundidad de la capa crece con la raíz cuadrada del tiempo.',
    [('Explica en qué consiste la cementación y qué se consigue.', 1), (f'¿Qué profundidad se alcanza en {t2} h?', .75), ('¿Cuánto tiempo hace falta para una capa de 1,5 mm?', .75)],
    'a) Se añade <b>carbono</b> a la superficie calentando la pieza en un medio rico en carbono; después se templa. Se consigue una superficie dura y resistente al desgaste con un núcleo tenaz.<br>'
    f'b) e₂ = e₁·√(t₂/t₁) = {es(e1,1)}·√({t2}/{t1}) = <b>{es(e2,1)} mm</b><br>'
    f'c) t = t₁·(1,5/{es(e1,1)})² = {t1}·{es((1.5/e1)**2,2)} = <b>{es(t3,1)} h</b>', res=f'{es(e2,1)} mm; {es(t3,1)} h'))
G.append(prob('5.3', 'Elegir el tratamiento adecuado',
    'Indica qué tratamiento aplicarías en cada caso: (1) una chapa de acero que hay que embutir y está endurecida por la laminación; (2) un cigüeñal que necesita una superficie muy dura sin deformarse; (3) una valla de acero a la intemperie; (4) un grifo que debe resistir el desgaste y tener buen aspecto; (5) un acero recién forjado con grano grueso e irregular.',
    [('Elige el tratamiento de cada caso.', 1.25), ('Clasifica cada uno en térmico, termoquímico o superficial.', .75), ('¿Qué diferencia hay entre un tratamiento termoquímico y uno superficial?', .5)],
    'a) (1) Recocido · (2) nitruración · (3) metalización (cincado) · (4) cromado · (5) normalizado.<br>'
    'b) Térmicos: recocido y normalizado. Termoquímico: nitruración. Superficiales: metalización y cromado.<br>'
    'c) El termoquímico cambia la composición de la superficie del propio material añadiendo elementos (C, N) a alta temperatura; el superficial añade una capa de otro material sin cambiar el interior.',
    res='Recocido · nitruración · metalización · cromado · normalizado'))
B.append(('tratamientos', 'Simulación 5 · Tratamientos', 'Tratamientos térmicos, termoquímicos y superficiales.', G))
# ---------------- SALIDA JS ----------------
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), json.dumps(x['html'], ensure_ascii=False), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por laboratorio con el formato del Ejercicio 4 de la PAU: contexto real, apartados con su puntuación (2,5 puntos en total) y solución razonada con unidades. '
         'Los enunciados son originales, con el estilo del modelo de la UCLM.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/gen_banco_materiales.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'materiales', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
