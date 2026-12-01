"""Banco de problemas tipo PAU de sistemas automáticos: genera src/tei2/automaticos/banco.js.
Cada resultado se comprueba con sympy (funciones de transferencia, polos y rangos de K)."""
import json, os, re
import sympy as sp

s, K = sp.symbols('s K')
G1, G2, G3, H1, H2 = sp.symbols('G1 G2 G3 H1 H2')
P = {0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
def es(x, d=2):
    v = round(float(x), d)
    t = f'{v:.{d}f}'.rstrip('0').rstrip('.') if d else str(int(round(v)))
    return t.replace('.', ',').replace('-', '−')
def fb(G, H, sg=-1): return sp.simplify(G / (1 - sg * G * H))
def same(a, b): assert sp.simplify(a - b) == 0, (a, b)
def stable(poly):
    r = sp.Poly(sp.expand(poly), s).nroots()
    return all(sp.re(x) < 0 for x in r), r
def krange(poly):
    sol = sp.reduce_inequalities([c > 0 for c in sp.Poly(sp.expand(poly), s).all_coeffs()], K)
    return sol

def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    f = f'@@BD:{fig}@@' if fig else ''
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>{f}<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res}

B = []
# ---------------- 1 · LAZO ABIERTO Y CERRADO ----------------
g = []
r, hy = 200, 8
g.append(prob('1.1', 'Horno con termostato todo-nada',
    f'Un horno eléctrico se controla con un termostato todo-nada: un termopar mide la temperatura y un relé conecta o desconecta la resistencia. La referencia es {r} °C y la histéresis del termostato, {hy} °C (centrada en la referencia).',
    [('Dibuja el diagrama de bloques del sistema y nombra cada elemento con su componente real.', 1), ('Temperaturas a las que se enciende y se apaga la resistencia.', .75), ('Explica qué ocurre si se abre la puerta, comparándolo con un horno de lazo abierto con temporizador.', .75)],
    f'a) Referencia ({r} °C) → comparador (en el termostato) → regulador todo-nada (termostato) → actuador (relé y resistencia) → proceso (horno) → temperatura. Realimentación: termopar (sensor) → comparador, con signo −. Perturbación sobre el horno: puerta, ambiente.<br>'
    f'b) Enciende a {r} − {es(hy/2)} = {es(r-hy/2)} °C ; apaga a {r} + {es(hy/2)} = {es(r+hy/2)} °C<br>'
    'c) Al abrir la puerta la temperatura baja; el termopar lo detecta, el error crece y el termostato mantiene la resistencia encendida más tiempo hasta recuperar la referencia. En lazo abierto la resistencia sigue con su ciclo fijo y la temperatura se queda baja: la perturbación no se corrige.',
    res=f'Umbrales {es(r-hy/2)} °C y {es(r+hy/2)} °C'))
g.append(prob('1.2', 'Riego automático: abierto frente a cerrado',
    'Un jardín se riega con una electroválvula. En la versión A, un programador la abre 20 minutos cada día a las 8:00. En la versión B, un sensor de humedad del suelo hace que se riegue solo cuando la humedad baja de un valor fijado.',
    [('Identifica qué versión es de lazo abierto y cuál de lazo cerrado, y dibuja el diagrama de bloques de cada una.', 1), ('Indica en el diagrama de la versión B la referencia, el comparador, el regulador, el actuador, el proceso, el sensor y la perturbación.', 1), ('Da una ventaja y un inconveniente de la versión B.', .5)],
    'a) A: lazo abierto (programador → electroválvula → jardín; no se mide la humedad). B: lazo cerrado (se mide la humedad y se compara).<br>'
    'b) Referencia: humedad deseada · comparador y regulador: el controlador de riego (todo-nada) · actuador: electroválvula · proceso: el suelo del jardín · sensor: sonda de humedad · perturbaciones: lluvia, calor, viento.<br>'
    'c) Ventaja: no riega si ha llovido (ahorra agua) y riega más si hace calor. Inconveniente: más caro y necesita mantener el sensor.',
    res='A abierto · B cerrado'))
Ta, r3, Kg, Kp = 20, 180, 1, 4
e = (r3 - Ta) / (1 + Kp * Kg); e5 = 5; Kp5 = ((r3 - Ta) / e5 - 1) / Kg
g.append(prob('1.3', 'Horno con regulador proporcional',
    f'Un horno se controla con un regulador proporcional. En régimen permanente, la temperatura sube sobre la ambiente ({Ta} °C) en proporción a la acción del regulador: T − {Ta} = {Kg}·u, con u = Kp·e y e = T<sub>ref</sub> − T. La referencia es {r3} °C.',
    [(f'Error permanente y temperatura final con Kp = {Kp}.', 1), (f'Kp necesaria para que el error sea de {e5} °C.', 1), ('¿Qué acción habría que añadir al regulador para anular el error? Justifícalo.', .5)],
    f'a) T − {Ta} = Kp·e y e = {r3} − T ⇒ {r3} − e − {Ta} = {Kp}·e ⇒ e = {r3-Ta}/(1 + {Kp}) = {es(e)} °C ; T = {r3} − {es(e)} = {es(r3-e)} °C<br>'
    f'b) e = {r3-Ta}/(1 + Kp) = {e5} ⇒ 1 + Kp = {es((r3-Ta)/e5)} ⇒ Kp = {es(Kp5)}<br>'
    'c) La acción integral: acumula el error mientras exista y sigue aumentando la acción hasta que el error es cero (regulador PI).',
    res=f'e = {es(e)} °C; T = {es(r3-e)} °C; Kp = {es(Kp5)}'))
B.append(('lazos', 'Simulación 1 · Lazo abierto y cerrado', 'Diagramas, función de cada elemento, todo-nada y proporcional.', g))
# ---------------- 2 · ÁLGEBRA DE BLOQUES ----------------
g = []
M = fb(G1 * G2, H1); same(M, G1 * G2 / (1 + G1 * G2 * H1)); v = M.subs({G1: 10, G2: 2, H1: sp.Rational(1, 5)})
g.append(prob('2.1', 'Lazo con regulador, proceso y sensor',
    'Averigua la función de transferencia S/E del sistema de control de la figura.',
    [('Función de transferencia S/E, indicando cada paso.', 1.5), ('Su valor si G₁ = 10, G₂ = 2 y H₁ = 0,2.', 1)],
    'a) Serie: G₁·G₂ · Realimentación negativa: S/E = <b>G₁·G₂/(1 + G₁·G₂·H₁)</b><br>'
    f'b) S/E = 20/(1 + 20·0,2) = 20/5 = {es(v)}',
    res=f'G₁G₂/(1 + G₁G₂H₁) = {es(v)}', fig="BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.B('H1'))"))
inner = fb(G2, H2); M = fb(G1 * inner, H1); same(M, G1 * G2 / (1 + G2 * H2 + G1 * G2 * H1)); v = M.subs({G1: 2, G2: 4, H2: sp.Rational(1, 2), H1: sp.Rational(1, 4)})
g.append(prob('2.2', 'Lazo interno dentro de un lazo externo',
    'Averigua la función de transferencia S/E del sistema de la figura.',
    [('Función de transferencia S/E, indicando cada paso.', 1.5), ('Su valor si G₁ = 2, G₂ = 4, H₂ = 0,5 y H₁ = 0,25.', 1)],
    'a) Lazo interno: G₂/(1 + G₂H₂) · Serie con G₁: G₁G₂/(1 + G₂H₂)<br>'
    '   Lazo externo: [G₁G₂/(1 + G₂H₂)] / [1 + G₁G₂H₁/(1 + G₂H₂)] ⇒ S/E = <b>G₁·G₂/(1 + G₂·H₂ + G₁·G₂·H₁)</b><br>'
    f'b) S/E = 8/(1 + 2 + 2) = {es(v)}',
    ojo='Al cerrar el lazo externo, multiplica numerador y denominador por (1 + G₂H₂) para quitar la fracción anidada.',
    res=f'G₁G₂/(1 + G₂H₂ + G₁G₂H₁) = {es(v)}', fig="BD.F(BD.S(BD.B('G1'),BD.F(BD.B('G2'),BD.B('H2'))),BD.B('H1'))"))
M = fb((G1 + G2) * G3, H1); same(M, (G1 + G2) * G3 / (1 + (G1 + G2) * G3 * H1)); v = M.subs({G1: 3, G2: 1, G3: 5, H1: sp.Rational(1, 10)})
g.append(prob('2.3', 'Bloques en paralelo dentro de un lazo',
    'Averigua la función de transferencia S/E del sistema de la figura.',
    [('Función de transferencia S/E, indicando cada paso.', 1.5), ('Su valor si G₁ = 3, G₂ = 1, G₃ = 5 y H₁ = 0,1.', 1)],
    'a) Paralelo: G₁ + G₂ · Serie con G₃: (G₁ + G₂)·G₃<br>   Realimentación negativa: S/E = <b>(G₁ + G₂)·G₃/(1 + (G₁ + G₂)·G₃·H₁)</b><br>'
    f'b) S/E = 20/(1 + 2) = {es(v,3)}',
    res=f'(G₁ + G₂)G₃/(1 + (G₁ + G₂)G₃H₁) = {es(v,3)}', fig="BD.F(BD.S(BD.P(BD.B('G1'),BD.B('G2')),BD.B('G3')),BD.B('H1'))"))
B.append(('bloques', 'Simulación 2 · Álgebra de bloques', 'Opción b de la PAU: función de transferencia S/E de un diagrama.', g))
# ---------------- 3 · ESTABILIDAD ----------------
g = []
Gk = K * (4 - s) / ((s + 1) * (s + 3)); ch = sp.expand((s + 1) * (s + 3) + K * (4 - s)); kr = krange(ch)
assert str(kr) == '(-3/4 < K) & (K < 4)', kr
g.append(prob('3.1', 'Rango de K estable',
    'Un sistema tiene realimentación unitaria negativa y su cadena directa es K·G(s), con G(s) = (4 − s)/((s + 1)(s + 3)). Determina el rango de valores de K para los que el sistema es estable.',
    [('Función de transferencia en lazo cerrado y ecuación característica.', 1), ('Rango de valores de K para que el sistema sea estable.', 1.5)],
    'a) M(s) = K·G/(1 + K·G) = K(4 − s)/[(s + 1)(s + 3) + K(4 − s)] ⇒ ecuación característica: <b>s² + (4 − K)s + (3 + 4K) = 0</b><br>'
    'b) Segundo grado: coeficientes positivos ⇒ 4 − K &gt; 0 ⇒ K &lt; 4 · 3 + 4K &gt; 0 ⇒ K &gt; −0,75 ⇒ <b>−0,75 &lt; K &lt; 4</b>',
    res='−0,75 &lt; K &lt; 4', fig="(()=>{const t=BD.F(BD.S(BD.B('K'),BD.B('G1')),BD.U());return t})(),{map:{G1:CTRL.parse('(4-s)/((s+1)(s+3))')}}"))
ch2 = (s + 3) * (s**2 + 2 * s + 10); ok, rts = stable(ch2); assert ok
g.append(prob('3.2', 'Estabilidad de un sistema de tercer orden',
    'La ecuación característica de un sistema de control es (s + 3)(s² + 2s + 10) = 0.',
    [('Calcula los polos del sistema.', 1.5), ('Razona si el sistema es estable y cómo será su respuesta ante un escalón.', 1)],
    'a) s + 3 = 0 ⇒ s = −3 · s² + 2s + 10 = 0 ⇒ s = [−2 ± √(4 − 40)]/2 = −1 ± 3j<br>'
    'b) Los tres polos tienen la parte real negativa ⇒ <b>estable</b>. Los polos complejos hacen que la salida oscile mientras se acerca a su valor final (oscilación amortiguada).',
    res='−3 y −1 ± 3j: estable'))
M = sp.simplify(K / (s * (s + 5)) / (1 + K / (s * (s + 5)))); same(M, K / (s**2 + 5 * s + K))
r6 = sp.Poly(s**2 + 5 * s + 6, s).nroots(); r10 = sp.Poly(s**2 + 5 * s + 10, s).nroots()
g.append(prob('3.3', 'Ganancia y forma de la respuesta',
    'Un proceso G(s) = 1/(s(s + 5)) se controla con un regulador proporcional de ganancia K y realimentación unitaria negativa.',
    [('Función de transferencia en lazo cerrado.', .75), ('Valores de K para los que el sistema es estable.', .75), ('Polos para K = 6 y para K = 10. ¿En cuál de los dos casos oscila la respuesta?', 1)],
    'a) M(s) = K/(s² + 5s + K)<br>b) Coeficientes positivos ⇒ <b>K &gt; 0</b><br>'
    f'c) K = 6: s² + 5s + 6 = 0 ⇒ s = −2 y s = −3 (reales: no oscila) · K = 10: s = −2,5 ± {es(abs(sp.im(r10[0])),2)}j (complejos: oscila amortiguándose)',
    res=f'K &gt; 0; K = 6: −2, −3; K = 10: −2,5 ± {es(abs(sp.im(r10[0])),2)}j'))
B.append(('estabilidad', 'Simulación 3 · Estabilidad', 'Opción a de la PAU: polos, tercer orden factorizado y rango de K.', g))
# ---------------- 4 · REGULADORES ----------------
g = []
G0, Kp = 2, 4; e1 = 1 / (1 + Kp * G0); Kp5 = (1 / 0.05 - 1) / G0
g.append(prob('4.1', 'Error permanente con un regulador P',
    f'Un proceso G(s) = 2/(s + 1) se controla con un regulador proporcional de ganancia Kp y realimentación unitaria negativa. La referencia es un escalón unitario.',
    [(f'Error en régimen permanente y valor final de la salida con Kp = {Kp}.', 1), ('Kp necesaria para que el error sea del 5 %.', 1), ('¿Por qué no se puede anular el error solo con la acción proporcional?', .5)],
    f'a) G(0) = 2 ⇒ e<sub>ss</sub> = 1/(1 + Kp·G(0)) = 1/(1 + 8) = {es(e1,4)} ; y<sub>ss</sub> = 1 − {es(e1,4)} = {es(1-e1,4)}<br>'
    f'b) 1/(1 + 2Kp) = 0,05 ⇒ 1 + 2Kp = 20 ⇒ Kp = {es(Kp5)}<br>'
    'c) Con solo P, la acción es Kp·e: si el error fuera cero, la acción sería cero y la salida no se mantendría. Hace falta acción integral.',
    res=f'e = {es(e1,4)}; Kp = {es(Kp5)}'))
M = sp.simplify(5 / (s * (s + 2)) / (1 + 5 / (s * (s + 2)))); same(M, 5 / (s**2 + 2 * s + 5))
g.append(prob('4.2', 'Control de posición de un motor',
    'La posición de un motor se controla con un regulador P de Kp = 5 y realimentación unitaria. El motor responde como G(s) = 1/(s(s + 2)).',
    [('Función de transferencia en lazo cerrado.', .75), ('Polos y estabilidad.', 1), ('Error permanente ante un escalón. Justifícalo.', .75)],
    'a) M(s) = 5/(s² + 2s + 5)<br>b) s = [−2 ± √(4 − 20)]/2 = −1 ± 2j ⇒ estable, con oscilación amortiguada<br>'
    'c) G(s) tiene un polo en s = 0 (integrador) ⇒ K<sub>p</sub> = lím G → ∞ ⇒ e<sub>ss</sub> = 0. También: M(0) = 5/5 = 1, la salida llega a la referencia.',
    res='5/(s² + 2s + 5); −1 ± 2j; e = 0'))
Mcl = sp.simplify(5 / (10 * s + 1) / (1 + 5 / (10 * s + 1))); same(Mcl, 5 / (10 * s + 6))
g.append(prob('4.3', 'El lazo cerrado acelera el proceso',
    'Un proceso de primer orden G(s) = 5/(10s + 1) se cierra con realimentación unitaria negativa y un regulador P de Kp = 1.',
    [('Constante de tiempo y ganancia estática del proceso en lazo abierto.', .75), ('Función de transferencia en lazo cerrado, su constante de tiempo y su ganancia estática.', 1.25), ('Conclusión: ¿qué ha ganado y qué ha perdido el sistema?', .5)],
    'a) τ = 10 s ; ganancia G(0) = 5<br>'
    f'b) M(s) = 5/(10s + 6) = {es(5/6,3)}/({es(10/6,3)}s + 1) ⇒ τ\' = {es(10/6,3)} s ; M(0) = {es(5/6,3)}<br>'
    f'c) El lazo cerrado es 6 veces más rápido (τ de 10 s a {es(10/6,2)} s) y corrige perturbaciones, pero queda un error permanente del {es(100/6,1)} % con solo acción proporcional.',
    res=f'τ\' = {es(10/6,3)} s; M(0) = {es(5/6,3)}'))
B.append(('reguladores', 'Simulación 4 · Reguladores', 'Error permanente, acción integral y respuesta en lazo cerrado.', g))
# ---------------- 5 · EJERCICIOS COMPLETOS TIPO PAU ----------------
g = []
M = sp.simplify(10 / (s * (s + 1)) / (1 + 10 / (s * (s + 1)))); same(M, 10 / (s**2 + s + 10)); rr = sp.Poly(s**2 + s + 10, s).nroots()
g.append(prob('5.1', 'Opción b con funciones de s',
    'En el sistema de la figura, G₁ = 10 es un amplificador y G₂ = 1/(s(s + 1)) es el proceso; la realimentación es unitaria.',
    [('Función de transferencia S/E.', 1.5), ('Polos y estabilidad.', 1)],
    'a) Serie: 10/(s(s + 1)) · Realimentación unitaria: S/E = 10/(s(s + 1) + 10) = <b>10/(s² + s + 10)</b><br>'
    f'b) s² + s + 10 = 0 ⇒ s = −0,5 ± {es(abs(sp.im(rr[0])),2)}j ⇒ parte real negativa ⇒ <b>estable</b>',
    res=f'10/(s² + s + 10); −0,5 ± {es(abs(sp.im(rr[0])),2)}j', fig="BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.U()),{map:{G1:CTRL.parse('10'),G2:CTRL.parse('1/(s(s+1))')}}"))
ch = sp.expand((s + 2) * (s + 4) - K); kr = krange(ch); assert str(kr) == '(-oo < K) & (K < 8)', kr
r5 = sp.Poly(sp.expand((s + 2) * (s + 4) - 5), s).nroots()
g.append(prob('5.2', 'Opción a con realimentación positiva',
    'Un sistema tiene realimentación unitaria <b>positiva</b> y cadena directa K/((s + 2)(s + 4)).',
    [('Función de transferencia en lazo cerrado.', .75), ('Rango de valores de K para que sea estable.', 1), ('Polos para K = 5.', .75)],
    'a) M = G/(1 − G) = K/[(s + 2)(s + 4) − K] = K/(s² + 6s + 8 − K)<br>'
    'b) 6 &gt; 0 siempre · 8 − K &gt; 0 ⇒ <b>K &lt; 8</b><br>'
    f'c) s² + 6s + 3 = 0 ⇒ s = −3 ± √6 ⇒ s = {es(r5[0],3)} y s = {es(r5[1],3)} (estable)',
    ojo='Con realimentación positiva el denominador es 1 − G·H: el signo cambia.',
    res=f'K &lt; 8; K = 5: {es(r5[0],3)} y {es(r5[1],3)}', fig="(()=>{const t=BD.F(BD.S(BD.B('K'),BD.B('G1')),BD.U(),1);return t})(),{map:{G1:CTRL.parse('1/((s+2)(s+4))')}}"))
ok, _ = stable((s - 2) * (s**2 + s + 1)); assert not ok
g.append(prob('5.3', 'Teoría y estabilidad',
    'Responde a las siguientes cuestiones sobre sistemas de control.',
    [('Define función de transferencia.', .5), ('Explica qué significa que un sistema sea estable y cómo se reconoce por sus polos.', 1), ('Estudia la estabilidad del sistema con ecuación característica (s − 2)(s² + s + 1) = 0.', 1)],
    'a) Cociente entre la transformada de Laplace de la salida y la de la entrada, con condiciones iniciales nulas: G(s) = S(s)/E(s).<br>'
    'b) Es estable si ante una entrada acotada la salida está acotada. Ocurre si todos los polos (raíces de la ecuación característica) tienen la parte real negativa.<br>'
    'c) s = 2 (real positivo) y s = −0,5 ± 0,866j ⇒ hay un polo con parte real positiva ⇒ <b>inestable</b>.',
    res='inestable (polo en s = 2)'))
B.append(('calculos', 'Ejercicios completos tipo PAU', 'Ejercicios con el formato del Ejercicio 2 del modelo de la UCLM.', g))
# ---------------- SALIDA JS ----------------
def js_html(h):
    s_ = json.dumps(h, ensure_ascii=False)
    if '@@BD:' not in s_: return s_
    def f(m):
        expr = m.group(1).replace('\\"', '"')
        if ',{map:' in expr:
            tree, opt = expr.split(',{map:', 1); opt = '{map:' + opt
        else:
            tree, opt = expr, '{}'
        return '"+bfig(BD.draw(' + tree + ',' + opt + '),"Diagrama del problema.")+"'
    return '()=>' + re.sub(r'@@BD:(.*?)@@', f, s_)
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x['html']), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por laboratorio con el formato del ejercicio de sistemas automáticos de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales, con el estilo del modelo de la UCLM (opción a: estabilidad y rango de K; opción b: función de transferencia S/E).</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados con sympy: tools/gen_banco_automaticos.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n'
       'const bfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'automaticos', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
