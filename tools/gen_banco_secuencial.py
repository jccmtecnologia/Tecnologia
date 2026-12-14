"""Banco de problemas tipo PAU de electrónica digital secuencial: genera src/tei2/digital-secuencial/banco.js.
Cada resultado se calcula aquí con un modelo independiente (funciones características de los biestables,
contadores, registros y máquinas de estados escritos en Python) y se comprueba con valores esperados.
Los cronogramas se dibujan en el navegador con FIG.crono."""
import json, os

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
ov = lambda s: f'<span class="ov">{s}</span>'
def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>' + ('@@FIG@@' if fig else '') + f'<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res, 'fig': fig}

# ---------- modelo independiente ----------
def nxt(tipo, q, **i):
    if tipo == 'D': return i['D']
    if tipo == 'T': return 1 - q if i['T'] else q
    if tipo == 'JK':
        J, K = i['J'], i['K']
        return 1 - q if J and K else 1 if J else 0 if K else q
    S, R = i['S'], i['R']
    assert not (S and R)
    return 1 if S else 0 if R else q
def run_ff(tipo, q, seq):
    out = []
    for e in seq: q = nxt(tipo, q, **e); out.append(q)
    return out
sp = lambda a: ' '.join(str(x) for x in a)
def shift(st, e, modo='serie'):
    last = st[-1]
    new = last if modo == 'anillo' else 1 - last if modo == 'johnson' else e
    return [new] + st[:-1]
# cronograma: valores por cuartos de periodo (reloj a 0 en los dos primeros cuartos); n = 4N + 2
clk = lambda n: [1 if t % 4 >= 2 else 0 for t in range(n)]
def quarters(vals, mode, n):
    """valor de una entrada en cada cuarto: cambia a mitad de camino entre flancos activos"""
    N = len(vals)
    if mode == 'subida': return [vals[min(N - 1, t // 4)] for t in range(n)]
    return [vals[min(N - 1, max(0, (t + 2) // 4 - 1))] for t in range(n)]
def crono_js(mode, ins, q0):
    N = len(next(iter(ins.values()))); n = 4 * N + 2
    rows = [{'n': 'CLK', 'clk': 1, 'v': clk(n)}] + [{'n': k, 'v': quarters(v, mode, n)} for k, v in ins.items()]
    first = 2 if mode == 'subida' else 4
    rows.append({'n': 'Q', 'v': [q0 if t < first else None for t in range(n)], 'c': '#7ee8b4', 'w': 3})
    # comprobación: el valor de cada entrada justo antes de cada flanco es el dado
    edges = [t for t in range(n) if (t % 4 == 2 if mode == 'subida' else t % 4 == 0 and t > 0)]
    assert len(edges) == N
    for k, v in ins.items():
        qv = quarters(v, mode, n); assert [qv[e - 1] for e in edges] == v, k
    return f"FIG.crono({json.dumps(rows, ensure_ascii=False)},{{W:640,edges:SQ.edges('{mode}',{n}),edgeType:'{mode}',nums:true,lbl:'Cronograma del enunciado'}})"

B = []
# =============================================================== 1 · BIESTABLES
G = []
G.append(prob('1.1', 'Circuitos combinacionales y secuenciales',
    'Responde a estas cuestiones sobre circuitos digitales.',
    [('Explica la diferencia entre un circuito combinacional y uno secuencial.', .75),
     ('Clasifica como combinacionales o secuenciales: un decodificador, un contador, un multiplexor, un registro de desplazamiento, un sumador completo y un biestable JK.', 1),
     ('¿Qué es un biestable? ¿Cuántos biestables hacen falta para guardar un byte?', .75)],
    'a) En un circuito <b>combinacional</b> las salidas dependen solo de las entradas de ese instante: no tiene memoria. En uno <b>secuencial</b> las salidas dependen de las entradas y del <b>estado</b>, es decir, de lo que ha ocurrido antes: tiene memoria (biestables) y realimentación, y normalmente una señal de reloj.<br>'
    'b) Combinacionales: decodificador, multiplexor y sumador completo. Secuenciales: contador, registro de desplazamiento y biestable JK.<br>'
    'c) Un biestable es el circuito secuencial elemental: tiene dos estados estables (Q = 0 y Q = 1) y guarda <b>un bit</b>. Un byte son 8 bits ⇒ <b>8 biestables</b> (un registro de 8 bits).',
    res='Secuenciales: contador, registro y biestable; 8 biestables'))
q = 0; seq = [(1, 0), (0, 0), (0, 1), (0, 0), (1, 0), (0, 0)]; Q12 = run_ff('RS', q, [{'S': s, 'R': r} for s, r in seq])
assert Q12 == [1, 1, 0, 0, 1, 1]
G.append(prob('1.2', 'Biestable RS con puertas NOR',
    'Un biestable RS asíncrono hecho con dos puertas NOR (entradas S y R activas a nivel alto) parte de Q = 0. Se aplican, en este orden, las combinaciones (S, R) = (1, 0), (0, 0), (0, 1), (0, 0), (1, 0) y (0, 0).',
    [('¿Cuánto vale Q después de cada combinación?', 1), ('¿Qué ocurre con S = R = 1 y por qué se evita?', .75), ('Si el biestable se hiciera con puertas NAND, ¿cómo serían sus entradas?', .75)],
    f'a) (1, 0): set ⇒ Q = 1 · (0, 0): mantiene ⇒ 1 · (0, 1): reset ⇒ 0 · (0, 0): mantiene ⇒ 0 · (1, 0): set ⇒ 1 · (0, 0): mantiene ⇒ 1. Q = <b>{sp(Q12)}</b><br>'
    f'b) Es la combinación <b>prohibida</b>: las dos NOR dan 0, así que Q = {ov("Q")} = 0 (dejan de ser complementarias) y, al volver S y R a 0 a la vez, el estado final es imprevisible.<br>'
    f'c) Con NAND las entradas son activas a nivel bajo ({ov("S")} y {ov("R")}): {ov("S")} = 0 pone Q a 1, {ov("R")} = 0 lo pone a 0, {ov("S")} = {ov("R")} = 1 mantiene y {ov("S")} = {ov("R")} = 0 es la prohibida.',
    res=f'Q = {sp(Q12)}'))
Q13 = run_ff('JK', 0, [{'J': j, 'K': k} for j, k in [(1, 0), (1, 1), (0, 0), (1, 1), (0, 1)]]); assert Q13 == [1, 0, 0, 1, 0]
G.append(prob('1.3', 'Biestables JK y T',
    'Un biestable JK activo por flanco de subida tiene Q = 0 y recibe cinco flancos de subida con (J, K) = (1, 0), (1, 1), (0, 0), (1, 1) y (0, 1).',
    [('¿Cuánto vale Q después de cada flanco?', 1), ('¿Cómo se convierte un biestable JK en un biestable T?', .75), ('Un biestable T con T = 1 recibe un reloj de 2 kHz. ¿Qué frecuencia tiene su salida Q?', .75)],
    f'a) 10: set ⇒ 1 · 11: bascula ⇒ 0 · 00: mantiene ⇒ 0 · 11: bascula ⇒ 1 · 01: reset ⇒ 0. Q = <b>{sp(Q13)}</b><br>'
    'b) Uniendo J y K: esa entrada común es T. Con T = 0 (J = K = 0) mantiene y con T = 1 (J = K = 1) bascula.<br>'
    'c) Con T = 1, Q cambia en cada flanco de subida: hacen falta dos flancos para un periodo completo de Q ⇒ f<sub>Q</sub> = f/2 = 2000/2 = <b>1000 Hz</b>. Es un divisor de frecuencia entre 2.',
    res=f'Q = {sp(Q13)}; f = 1000 Hz'))
B.append(('biestables', 'Simulación 1 · Biestables', 'Combinacional y secuencial, RS, JK y T.', G))

# =============================================================== 2 · CRONOGRAMAS
G = []
D21 = [1, 1, 0, 1, 0, 0, 1, 1]; Q21 = run_ff('D', 0, [{'D': d} for d in D21]); ch21 = sum(1 for a, b in zip([0] + Q21, Q21) if a != b)
assert Q21 == D21 and ch21 == 5
G.append(prob('2.1', 'Cronograma de un biestable D',
    'El cronograma muestra el reloj CLK y la entrada D de un biestable D activo por flanco de subida, que parte de Q = 0.',
    [('Dibuja la salida Q: indica su valor después de cada flanco de subida.', 1.5), ('¿Cuántas veces cambia Q?', .5), ('Explica qué hace un biestable D.', .5)],
    f'a) En cada flanco de subida, Q toma el valor que tiene D justo antes: Q = <b>{sp(Q21)}</b><br>'
    f'b) Partiendo de 0, Q cambia en los flancos 1, 3, 4, 5 y 7: <b>{ch21} veces</b>.<br>'
    'c) Copia D en Q en cada flanco activo y lo mantiene hasta el siguiente: Q es la entrada D retrasada hasta el flanco (biestable de dato o de retardo).',
    res=f'Q = {sp(Q21)}; {ch21} cambios', fig=(crono_js('subida', {'D': D21}, 0), 'Cronograma del problema 2.1: dibuja Q.')))
J22 = [1, 0, 1, 1, 0, 1, 0, 0]; K22 = [0, 0, 1, 1, 1, 0, 0, 1]; Q22 = run_ff('JK', 0, [{'J': j, 'K': k} for j, k in zip(J22, K22)])
tog22 = [i + 1 for i, (j, k) in enumerate(zip(J22, K22)) if j and k]
assert Q22 == [1, 1, 0, 1, 0, 1, 1, 0] and tog22 == [3, 4]
G.append(prob('2.2', 'Cronograma de un biestable JK',
    'El cronograma muestra el reloj CLK y las entradas J y K de un biestable JK activo por <b>flanco de bajada</b>, que parte de Q = 0.',
    [('Dibuja la salida Q: indica su valor después de cada flanco de bajada.', 1.5), ('¿En qué flancos bascula el biestable?', .5), ('¿Qué combinación de J y K hace que el biestable mantenga su estado?', .5)],
    f'a) Flanco a flanco (J K → acción): 10 set · 00 mantiene · 11 bascula · 11 bascula · 01 reset · 10 set · 00 mantiene · 01 reset. Q = <b>{sp(Q22)}</b><br>'
    f'b) Bascula cuando J = K = 1: en los flancos <b>{tog22[0]} y {tog22[1]}</b>.<br>'
    'c) J = K = 0: el biestable mantiene Q.',
    res=f'Q = {sp(Q22)}', fig=(crono_js('bajada', {'J': J22, 'K': K22}, 0), 'Cronograma del problema 2.2: dibuja Q.')))
T23 = [1, 1, 0, 1, 1, 1, 0, 0]; Q23 = run_ff('T', 0, [{'T': t} for t in T23]); assert Q23 == [1, 0, 0, 1, 0, 1, 1, 1]
G.append(prob('2.3', 'Cronograma de un biestable T',
    'El cronograma muestra el reloj CLK y la entrada T de un biestable T activo por flanco de subida, que parte de Q = 0.',
    [('Dibuja la salida Q: indica su valor después de cada flanco de subida.', 1.25), ('¿Cuántas veces cambia Q en los ocho flancos?', .75), ('¿Cómo se construye un biestable T con un biestable D?', .5)],
    f'a) Con T = 1 bascula y con T = 0 mantiene: Q = <b>{sp(Q23)}</b><br>'
    f'b) Cambia una vez por cada flanco con T = 1: <b>{sum(T23)} veces</b>.<br>'
    'c) Con una puerta XOR: D = T ⊕ Q. Si T = 0, D = Q y se mantiene; si T = 1, D = Q̅ y cambia.',
    res=f'Q = {sp(Q23)}; {sum(T23)} cambios', fig=(crono_js('subida', {'T': T23}, 0), 'Cronograma del problema 2.3: dibuja Q.')))
B.append(('cronogramas', 'Simulación 2 · Cronogramas', 'La salida de un biestable flanco a flanco.', G))

# =============================================================== 3 · CONTADORES
G = []
f31 = 4000; st31 = 13 % 8
assert st31 == 5
G.append(prob('3.1', 'Contador asíncrono de 3 bits',
    'Un contador asíncrono ascendente tiene tres biestables T (con T = 1) activos por flanco de bajada: el reloj, de 4 kHz, entra en el primero y la salida Q de cada uno es el reloj del siguiente. Parte de 000.',
    [('¿Cuántos estados tiene? ¿Cuál es el último antes de volver a 0?', .5), ('¿En qué estado está después de 13 pulsos? Dalo en decimal y en binario.', .75), ('Calcula la frecuencia de las salidas Q0, Q1 y Q2.', 1.25)],
    'a) Con 3 biestables, 2³ = <b>8 estados</b>: del 0 (000) al <b>7</b> (111).<br>'
    f'b) 13 = 1·8 + 5 ⇒ estado <b>5</b> = <b>101</b> (Q2 = 1, Q1 = 0, Q0 = 1).<br>'
    f'c) Cada biestable divide entre 2: f(Q0) = 4000/2 = <b>2000 Hz</b> · f(Q1) = 4000/4 = <b>1000 Hz</b> · f(Q2) = 4000/8 = <b>500 Hz</b>.',
    res='8 estados; 5 = 101; 2000, 1000 y 500 Hz'))
st32 = 27 % 10; assert st32 == 7
G.append(prob('3.2', 'Contador de décadas (módulo 10)',
    'Se quiere un contador asíncrono ascendente de módulo 10 (cuenta de 0 a 9) con biestables T y una puerta NAND que lo pone a cero. El reloj es de 1 kHz.',
    [('¿Cuántos biestables necesita?', .5), ('¿Qué estado se detecta para ponerlo a cero y qué salidas van a la NAND?', 1), ('¿En qué estado está después de 27 pulsos? ¿Qué frecuencia tiene Q3?', 1)],
    'a) El menor n con 2ⁿ ≥ 10: n = <b>4</b> (2⁴ = 16 estados posibles; se usan 10).<br>'
    'b) Al llegar a <b>10</b> = <b>1010</b> se activan las entradas CLR̅: la NAND recibe las salidas que valen 1 en ese estado, <b>Q1 y Q3</b>. El estado 10 dura un instante y el contador pasa a 0000.<br>'
    'c) 27 = 2·10 + 7 ⇒ estado <b>7</b> (0111). Q3 hace un ciclo cada 10 pulsos: f = 1000/10 = <b>100 Hz</b> (no es una onda simétrica).',
    res='4 biestables; 1010 (Q1 y Q3); estado 7; 100 Hz'))
# contador síncrono de módulo 6 con JK: comprobación por simulación de las ecuaciones
def mod6(q2, q1, q0):
    J2, K2, J1, K1, J0, K0 = q1 & q0, q0, (1 - q2) & q0, q0, 1, 1
    f = lambda q, J, K: 1 - q if J and K else 1 if J else 0 if K else q
    return f(q2, J2, K2), f(q1, J1, K1), f(q0, J0, K0)
s = (0, 0, 0); seq6 = []
for _ in range(7):
    s = mod6(*s); seq6.append(s[0] * 4 + s[1] * 2 + s[2])
assert seq6 == [1, 2, 3, 4, 5, 0, 1]
G.append(prob('3.3', 'Contador síncrono de módulo 6',
    'Se diseña un contador síncrono ascendente que cuenta 0, 1, 2, 3, 4, 5, 0… con biestables JK activos por el mismo flanco del reloj.',
    [('¿Cuántos biestables hacen falta? ¿Cuántos estados quedan sin usar?', .5), ('A partir de la tabla de excitación del JK, obtén J y K de los biestables Q2 y Q1 (los estados 6 y 7 son indiferencias).', 1.25), ('Con un reloj de 600 Hz, ¿qué frecuencia tiene Q2?', .75)],
    'a) 2³ = 8 ≥ 6 ⇒ <b>3 biestables</b>; quedan <b>2</b> estados sin usar (110 y 111).<br>'
    f'b) Tabla de excitación del JK: 0→0: J = 0, K = X · 0→1: J = 1, K = X · 1→0: J = X, K = 1 · 1→1: J = X, K = 0. Simplificando con Karnaugh: '
    f'<b>J2 = Q1·Q0</b>, <b>K2 = Q0</b>, <b>J1 = {ov("Q2")}·Q0</b>, <b>K1 = Q0</b>, J0 = K0 = 1.<br>'
    'c) Q2 vale 1 en los estados 4 y 5 y completa un ciclo cada 6 pulsos: f = 600/6 = <b>100 Hz</b>.',
    res='3 biestables; J2 = Q1·Q0, K2 = Q0, J1 = Q̅2·Q0, K1 = Q0; 100 Hz'))
B.append(('contadores', 'Simulación 3 · Contadores', 'Asíncronos, de módulo N y síncronos.', G))

# =============================================================== 4 · REGISTROS
G = []
st = [0, 0, 0, 0]; hist = []
for e in [1, 1, 0, 1]: st = shift(st, e); hist.append(''.join(map(str, st)))
assert hist == ['1000', '1100', '0110', '1011']
G.append(prob('4.1', 'Registro serie-paralelo',
    'Un registro de desplazamiento de 4 bits con biestables D desplaza hacia la derecha (el dato entra por Q0 y pasa a Q1, Q2 y Q3). Parte de Q0Q1Q2Q3 = 0000 y entran por la entrada serie, uno en cada pulso, los bits 1, 1, 0 y 1.',
    [('¿Qué contiene (Q0Q1Q2Q3) después del 2.º pulso y después del 4.º?', 1.25), ('¿Cuántos pulsos hacen falta para meter una palabra de 4 bits?', .5), ('¿Qué tipo de registro es y para qué sirve?', .75)],
    f'a) Pulso 1: 1000 · pulso 2: <b>{hist[1]}</b> · pulso 3: 0110 · pulso 4: <b>{hist[3]}</b><br>'
    'b) Un bit por pulso: <b>4 pulsos</b>.<br>'
    'c) Es un registro <b>serie-paralelo (SIPO)</b>: los bits entran uno a uno por la entrada serie y, tras 4 pulsos, se leen los cuatro a la vez en Q0…Q3. Sirve para convertir datos que llegan en serie (por un solo cable) en una palabra en paralelo.',
    res='1100 y 1011; 4 pulsos; SIPO'))
st = [1, 0, 0, 0]; ring = []
for _ in range(8): st = shift(st, 0, 'anillo'); ring.append(''.join(map(str, st)))
st = [0, 0, 0, 0]; jo = []
for _ in range(10): st = shift(st, 0, 'johnson'); jo.append(''.join(map(str, st)))
nring = ring.index('1000') + 1; njo = jo.index('0000') + 1
assert nring == 4 and ring[5] == '0010' and njo == 8 and jo[4] == '0111'
G.append(prob('4.2', 'Contadores en anillo y Johnson',
    'Con cuatro biestables D en un registro que desplaza hacia la derecha (Q0 → Q1 → Q2 → Q3) se montan dos contadores: en anillo (la salida Q3 vuelve a la entrada) y Johnson (vuelve Q̅3).',
    [('El contador en anillo parte de Q0Q1Q2Q3 = 1000. ¿Cuántos estados recorre? ¿Qué contiene después de 6 pulsos?', 1.25), ('El contador Johnson parte de 0000. ¿Cuántos estados recorre? ¿Qué contiene después de 5 pulsos?', 1.25)],
    f'a) El 1 recorre el registro: 1000 → 0100 → 0010 → 0001 → 1000… <b>{nring} estados</b> (uno por biestable). Tras 6 pulsos (6 = 4 + 2): <b>{ring[5]}</b><br>'
    f'b) Entran unos hasta llenarlo y después ceros: 0000 → 1000 → 1100 → 1110 → 1111 → 0111 → 0011 → 0001 → 0000… <b>{njo} estados</b> (el doble de biestables). Tras 5 pulsos: <b>{jo[4]}</b>',
    res=f'Anillo: {nring} estados, {ring[5]}; Johnson: {njo} estados, {jo[4]}'))
num = lambda b: int(b[::-1], 2)  # b = Q0Q1Q2Q3, Q0 de menos peso
def up(b): return '0' + b[:3]      # hacia Q3: entra 0 por Q0 (multiplica por 2)
def down(b): return b[1:] + '0'    # hacia Q0: entra 0 por Q3 (divide por 2)
n0 = '1010'  # Q0Q1Q2Q3 de 0101₂ = 5
assert num(n0) == 5
a1 = up(n0); a2 = up(a1); d1 = down(a1); d2 = down(d1)
assert (num(a1), num(a2), num(d1), num(d2)) == (10, 4, 5, 2)
G.append(prob('4.3', 'Multiplicar y dividir por 2',
    'Un registro de desplazamiento de 4 bits guarda el número N = Q3Q2Q1Q0 = 0101₂ (Q0 es el bit de menos peso). Puede desplazar hacia Q3 o hacia Q0; el bit que entra es siempre 0.',
    [('Se desplaza una vez hacia Q3. ¿Qué número guarda ahora (en binario y en decimal)?', .75), ('Se vuelve a desplazar hacia Q3. ¿Qué número guarda? ¿Por qué no es el doble?', .75), ('Desde el resultado del apartado a), se desplaza hacia Q0 una vez y después otra. ¿Qué números guarda?', 1)],
    f'a) Cada bit pasa a la posición de peso doble: 0101 → <b>1010</b> = <b>10</b> (5·2).<br>'
    f'b) 1010 → <b>0100</b> = <b>4</b>: el 1 de Q3 se sale del registro. 20 necesitaría 5 bits (10100): hay <b>desbordamiento</b>.<br>'
    f'c) Hacia Q0 se divide entre 2: 1010 → <b>0101</b> = <b>5</b> → <b>0010</b> = <b>2</b> (división entera: 5/2 = 2 y el resto, el bit que sale, se pierde).',
    res='1010 = 10; 0100 = 4 (desbordamiento); 5 y 2'))
B.append(('registros', 'Simulación 4 · Registros de desplazamiento', 'Serie-paralelo, anillo, Johnson y desplazamientos aritméticos.', G))

# =============================================================== 5 · ANÁLISIS DE CIRCUITOS (EDITOR)
G = []
def div2(n):
    q0 = q1 = 0; out = []
    for _ in range(n):
        old_nq0 = 1 - q0; q0 = 1 - q0
        if (1 - q0) == 1 and old_nq0 == 0: q1 = 1 - q1   # Q̅0 sube ⇒ flanco de subida en el segundo
        out.append(f'{q1}{q0}')
    return out
dv = div2(6); assert dv == ['01', '10', '11', '00', '01', '10']
G.append(prob('5.1', 'Divisor de frecuencia con biestables D',
    'Dos biestables D activos por flanco de subida tienen cada uno su entrada D unida a su propia salida Q̅. El reloj, de 8 kHz, entra en el primero (salida Q0) y la salida Q̅0 es el reloj del segundo (salida Q1). Parten de Q1Q0 = 00.',
    [('¿Qué frecuencia tienen Q0 y Q1?', 1), ('¿Cuánto vale Q1Q0 después de 3 pulsos? ¿Y después de 6?', 1), ('¿Cuenta hacia arriba o hacia abajo? Razónalo.', .5)],
    'a) Con D = Q̅, cada biestable cambia en cada flanco de su reloj y divide su frecuencia entre 2: f(Q0) = 8000/2 = <b>4000 Hz</b> y f(Q1) = 4000/2 = <b>2000 Hz</b>.<br>'
    f'b) Q1Q0 pasa por 01, 10, 11, 00, 01, 10…: tras 3 pulsos, <b>{dv[2]}</b>; tras 6, <b>{dv[5]}</b>.<br>'
    'c) Hacia <b>arriba</b> (0, 1, 2, 3): el segundo biestable cambia cuando Q̅0 sube, es decir, cuando Q0 pasa de 1 a 0, como en la suma binaria con acarreo.',
    res=f'4000 y 2000 Hz; {dv[2]} y {dv[5]}; ascendente'))
T52 = [1, 1, 0, 1, 0, 1]; Q52 = run_ff('T', 0, [{'T': t} for t in T52])
q = 0; chk = []
for t in T52: q = t ^ q; chk.append(q)   # D = T ⊕ Q
assert Q52 == chk == [1, 0, 0, 1, 1, 0]
G.append(prob('5.2', 'Biestable T hecho con un D',
    'La entrada de un biestable D activo por flanco de subida es D = T ⊕ Q, donde Q es su propia salida y T una entrada externa.',
    [('¿Cuánto vale D cuando T = 0? ¿Y cuando T = 1?', .75), ('Si Q parte de 0 y T vale 1, 1, 0, 1, 0 y 1 en seis flancos seguidos, ¿cuánto vale Q después de cada uno?', 1.25), ('¿A qué biestable equivale el conjunto?', .5)],
    'a) T = 0 ⇒ D = 0 ⊕ Q = Q (se mantiene); T = 1 ⇒ D = 1 ⊕ Q = Q̅ (cambia).<br>'
    f'b) Q = <b>{sp(Q52)}</b><br>'
    'c) A un biestable <b>T</b>: Q(t+1) = T ⊕ Q.',
    res=f'Q = {sp(Q52)}; biestable T'))
A53 = [1, 1, 0, 1, 1, 1, 0]; q0 = q1 = 0; F53 = []
for a in A53: q1, q0 = q0, a; F53.append(q0 & q1)
assert F53 == [0, 1, 0, 0, 1, 1, 0]
G.append(prob('5.3', 'Detector de dos unos seguidos',
    'Dos biestables D activos por el mismo flanco forman un registro: Q0 copia la entrada A y Q1 copia Q0. La salida es F = Q0·Q1. Parten de 0 y A vale, en siete flancos seguidos, 1, 1, 0, 1, 1, 1 y 0.',
    [('¿Cuánto vale F después de cada flanco?', 1.25), ('¿Cuántas veces vale F = 1?', .5), ('¿Es un circuito combinacional o secuencial? Razónalo.', .75)],
    f'a) Q0 = A del último flanco y Q1 = A del anterior: F = <b>{sp(F53)}</b><br>'
    f'b) <b>{sum(F53)} veces</b>: siempre que A ha valido 1 en los dos últimos flancos.<br>'
    'c) <b>Secuencial</b>: F no depende solo del valor actual de A, sino también de su valor anterior, guardado en los biestables.',
    res=f'F = {sp(F53)}; {sum(F53)} veces'))
B.append(('editor', 'Editor · Análisis de circuitos secuenciales', 'Divisores, conversiones entre biestables y detectores.', G))

# =============================================================== 6 · MÁQUINAS DE ESTADOS (AMPLIACIÓN)
G = []
NX = {0: (0, 1), 1: (2, 1), 2: (0, 3), 3: (2, 1)}
s = 0; Z61 = []
for x in [1, 1, 0, 1, 0, 1, 1]: s = NX[s][x]; Z61.append(1 if s == 3 else 0)
assert Z61 == [0, 0, 0, 1, 0, 1, 0]
# D0 = bit 0 del estado siguiente = X en todos los estados
assert all((NX[c][x] & 1) == x for c in range(4) for x in (0, 1))
G.append(prob('6.1', 'Detector de la secuencia 1-0-1 (ampliación)',
    'Una máquina de Moore pone Z = 1 cuando por su entrada X han llegado 1, 0 y 1 en tres pulsos seguidos (con solapamiento). Sus estados son S0 (esperando), S1 (ha llegado 1), S2 (1-0) y S3 (1-0-1, Z = 1), codificados 00, 01, 10 y 11 en Q1Q0.',
    [('¿Cuántos estados y cuántos biestables tiene?', .5), ('Partiendo de S0, X vale 1, 1, 0, 1, 0, 1 y 1. ¿Cuánto vale Z después de cada pulso? ¿Cuántas secuencias detecta?', 1.25), ('Con biestables D, ¿cuál es la ecuación de D0?', .75)],
    'a) <b>4 estados</b> ⇒ <b>2 biestables</b> (2² = 4).<br>'
    f'b) Estados: S1, S1, S2, S3, S2, S3, S1 ⇒ Z = <b>{sp(Z61)}</b>: <b>{sum(Z61)} detecciones</b>.<br>'
    'c) En la tabla de transiciones, el bit Q0 del estado siguiente coincide siempre con X: <b>D0 = X</b> (y D1 = Q0·X̅ + Q1·Q̅0·X; Z = Q1·Q0).',
    res=f'4 estados, 2 biestables; Z = {sp(Z61)}; D0 = X'))
NS = {0: (0, 1), 1: (2, 2), 2: (0, 0)}; col = ['Verde', 'Ámbar', 'Rojo']
s = 0; ss = []
for p in [0, 1, 0, 0, 1, 1]: s = NS[s][p]; ss.append(s)
assert [col[x] for x in ss] == ['Verde', 'Ámbar', 'Rojo', 'Verde', 'Ámbar', 'Rojo'] and ss.count(1) == 2
assert all((NS[c][p] >> 1) == (c & 1) for c in range(3) for p in (0, 1))  # D1 = Q0
G.append(prob('6.2', 'Semáforo con pulsador (ampliación)',
    'Un semáforo está en verde (V) hasta que un peatón pulsa P; entonces pasa a ámbar (A), después a rojo (R) y vuelve a verde, un pulso de reloj en cada color. Los estados se codifican Verde = 00, Ámbar = 01 y Rojo = 10 (Q1Q0).',
    [('¿Cuántos biestables hacen falta? ¿Cuántos códigos quedan libres?', .5), ('Partiendo de verde, P vale 0, 1, 0, 0, 1 y 1 en seis pulsos. ¿En qué color acaba? ¿Cuántos pulsos ha estado en ámbar?', 1), ('Con biestables D, obtén D1 y la salida V.', 1)],
    'a) 3 estados ⇒ <b>2 biestables</b>; queda <b>1</b> código libre (11), que se toma como indiferencia.<br>'
    'b) Verde, Ámbar, Rojo, Verde, Ámbar, Rojo: acaba en <b>rojo</b> y ha estado <b>2 pulsos</b> en ámbar.<br>'
    f'c) Se pasa a rojo (Q1 = 1) solo desde ámbar (Q0 = 1): <b>D1 = Q0</b>. Verde es el estado 00: <b>V = {ov("Q1")}·{ov("Q0")}</b> (con el 11 como indiferencia, A = Q0 y R = Q1).',
    res='2 biestables, 1 código libre; rojo, 2 pulsos; D1 = Q0, V = Q̅1·Q̅0'))
s = 0; P63 = []
for x in [1, 0, 1, 1, 0, 1]: s ^= x; P63.append(s)
assert P63 == [1, 1, 0, 1, 1, 0]
G.append(prob('6.3', 'Detector de paridad (ampliación)',
    'Una máquina de Moore tiene la entrada X y la salida P, que vale 1 si hasta ese momento ha llegado un número impar de unos. Estados: Par (P = 0) e Impar (P = 1).',
    [('¿Cuántos estados y biestables tiene?', .5), ('Partiendo de Par, X vale 1, 0, 1, 1, 0 y 1. ¿Cuánto vale P después de cada pulso?', 1), ('Con un biestable D, ¿cuál es su ecuación? ¿Qué biestable lo hace sin puertas?', 1)],
    'a) <b>2 estados</b> ⇒ <b>1 biestable</b> (Q = P).<br>'
    f'b) Cada 1 cambia la paridad: P = <b>{sp(P63)}</b><br>'
    'c) El estado cambia si X = 1: <b>D = Q ⊕ X</b>. Un biestable <b>T con T = X</b> hace lo mismo sin puertas.',
    res=f'2 estados, 1 biestable; P = {sp(P63)}; D = Q ⊕ X'))
B.append(('maquinas', 'Simulación 5 · Máquinas de estados (ampliación)', 'Diagramas de estados y diseño con biestables D.', G))

def js_html(x):
    s_ = json.dumps(x['html'], ensure_ascii=False)
    if not x['fig']: return s_
    expr, cap = x['fig']
    f = 'FIG.cfig(' + expr + ',' + json.dumps(cap, ensure_ascii=False) + ')'
    return '()=>' + s_.replace('@@FIG@@', '"+' + f + '+"')
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales. En la PAU de la UCLM la electrónica secuencial entra como teoría (diferencia entre circuitos combinacionales y secuenciales); los cronogramas, contadores y registros afianzan esa idea. Los de máquinas de estados son de ampliación.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución. En los cronogramas, dibuja Q sobre el papel y después compara.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/gen_banco_secuencial.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'digital-secuencial', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
