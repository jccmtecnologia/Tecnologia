"""Componentes de robótica del motor E1 frente a un modelo independiente en Python.
Otro método: análisis nodal modificado (la corriente de fuentes, contactos y amperímetros son incógnitas) y, para los diodos,
prueba de todas las combinaciones de «conduce» y «no conduce» hasta dar con la única coherente. Sin dependencias."""
import itertools, json, math, os, random, subprocess, sys

POC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RON, GOFF = 1e-3, 1e-12
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


def motor(circuitos):
    js = "const k=require('./motor/e1/catalogo.js'),s=require('./motor/e1/calculo.js');let t='';process.stdin.on('data',d=>t+=d).on('end',()=>{" \
         "const out=JSON.parse(t).map(c=>s.solve({id:'x',schemaVersion:'1.1.0',name:'x',components:c.p.map(p=>k.build(...p)),nets:[],wires:c.w.map((w,i)=>({id:'w'+i,from:w[0],to:w[1]})),boards:[],views:[],metadata:{}}));" \
         "process.stdout.write(JSON.stringify(out))})"
    return json.loads(subprocess.run(['node', '-e', js], input=json.dumps(circuitos), capture_output=True, text=True, cwd=POC, check=True).stdout)


def gauss(A, b):
    n = len(b); M = [A[i][:] + [b[i]] for i in range(n)]
    for k in range(n):
        p = max(range(k, n), key=lambda r: abs(M[r][k]))
        if abs(M[p][k]) < 1e-14: return None
        M[k], M[p] = M[p], M[k]
        for r in range(k + 1, n):
            f = M[r][k] / M[k][k]
            if f:
                for j in range(k, n + 1): M[r][j] -= f * M[k][j]
    x = [0.0] * n
    for i in reversed(range(n)): x[i] = (M[i][n] - sum(M[i][j] * x[j] for j in range(i + 1, n))) / M[i][i]
    return x


def ldr(lux): return 10000 * (lux / 10) ** -0.7
def ntc(t): return 10000 * math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15))


def modelo(n, el, E):
    """Nodo 0 = negativo, nodo 1 = positivo. el: (tipo, id, a, b, valor). Devuelve tensiones de nodo y corriente por elemento."""
    dio = [e for e in el if e[0] in ('diode', 'led')]
    for estado in itertools.product((False, True), repeat=len(dio)):
        on = {e[1]: s for e, s in zip(dio, estado)}
        ramas = [e for e in el if e[0] in ('ammeter', 'switch') or on.get(e[1])]
        N = n - 1 + 1 + len(ramas); A = [[0.0] * N for _ in range(N)]; b = [0.0] * N
        def g(a, c, y):
            for p, q in ((a, c), (c, a)):
                if p: A[p - 1][p - 1] += y
                if p and q: A[p - 1][q - 1] -= y
        for t, i, a, c, v in el:
            if t == 'resistor': g(a, c, 1 / v)
            elif t == 'ldr': g(a, c, 1 / ldr(v))
            elif t == 'ntc': g(a, c, 1 / ntc(v))
            elif t in ('diode', 'led') and not on[i]: g(a, c, GOFF)
        A[0][n - 1] += 1; A[n - 1][0] = 1; b[n - 1] = E
        for k, (t, i, a, c, v) in enumerate(ramas, n):
            if a: A[a - 1][k] += 1; A[k][a - 1] += 1
            if c: A[c - 1][k] -= 1; A[k][c - 1] -= 1
            if t in ('diode', 'led'): A[k][k] = -RON; b[k] = v
        x = gauss(A, b)
        if x is None: continue
        V = [0.0] + x[:n - 1]; I = {e[1]: x[k] for k, e in enumerate(ramas, n)}
        if all((I[e[1]] >= -1e-9) if on[e[1]] else (V[e[2]] - V[e[3]] - e[4] <= 1e-10) for e in dio):
            for t, i, a, c, v in el:
                if i not in I: I[i] = {'resistor': lambda: (V[a] - V[c]) / v, 'ldr': lambda: (V[a] - V[c]) / ldr(v), 'ntc': lambda: (V[a] - V[c]) / ntc(v)}.get(t, lambda: 0.0)()
            return V, I, -x[n - 1]
    return None


PROP = {'resistor': 'resistance', 'led': 'forwardVoltage', 'diode': 'forwardVoltage', 'ldr': 'illuminance', 'ntc': 'temperature'}
def pieza(t, i, v): return [t, i, i, {PROP[t]: v} if t in PROP else {'closed': True} if t == 'switch' else {}]


def circuito(el, E):
    nodo = {0: ['SRC:1'], 1: ['SRC:0']}
    for t, i, a, b, v in el: nodo.setdefault(a, []).append(i + ':0'); nodo.setdefault(b, []).append(i + ':1')
    return {'p': [['source', 'SRC', 'Fuente', {'voltage': E, 'waveform': 'dc', 'frequency': 50}]] + [pieza(t, i, v) for t, i, a, b, v in el],
            'w': [[q[0], x] for q in nodo.values() for x in q[1:]]}


# 1. Circuitos al azar: un árbol de resistencias y sensores, más diodos, LED, amperímetros, contactos y voltímetros
random.seed(41); casos = []
while len(casos) < 1500:
    n = random.randint(2, 6); el = []; num = itertools.count(1)
    def mete(t, a, b, v=None): el.append((t, f'X{next(num)}', a, b, v))
    def resistivo(a, b):
        t = random.choice(['resistor', 'resistor', 'ldr', 'ntc'])
        mete(t, a, b, {'resistor': lambda: random.choice([10, 47, 100, 220, 330, 1000, 4700, 10000, 100000]), 'ldr': lambda: random.choice([1, 10, 100, 1000, 10000]), 'ntc': lambda: random.randint(-20, 100)}[t]())
    for k in range(1, n): resistivo(*random.sample([k, random.randrange(k)], 2))
    for _ in range(random.randint(1, 5)):
        a, b = random.sample(range(n), 2); q = random.random()
        if q < .65: mete(*random.choice([('led', a, b, random.choice([1.8, 2, 2.1, 3])), ('diode', a, b, .7)]))
        else: resistivo(a, b)
    for k in random.sample(range(len(el)), min(len(el), random.randint(0, 2))):   # en serie con un elemento: nodo nuevo
        t, i, a, b, v = el[k]; el[k] = (t, i, n, b, v); mete(random.choice(['ammeter', 'switch']), a, n); n += 1
    if random.random() < .6: mete('voltmeter', *random.sample(range(n), 2))
    casos.append((n, el, round(random.uniform(1, 12), 1)))
res = motor([circuito(el, E) for n, el, E in casos]); malos = []; cortos = conduce = corta = 0
for k, ((n, el, E), r) in enumerate(zip(casos, res)):
    m = modelo(n, el, E)
    if m is None: malos.append((k, 'el modelo no encuentra solución')); continue
    V, I, total = m
    if any(abs(I[e[1]]) > 50 for e in el if e[0] in ('led', 'diode')):
        cortos += 1
        if r['status'] != 'short' or r['diagnostics'][0]['code'] != 'NO_CURRENT_LIMIT': malos.append((k, 'sin límite', r['status']))
        continue
    if not r['ok']: malos.append((k, r['status'], r['diagnostics'][0]['message'])); continue
    esc = max(abs(total), max(abs(x) for x in I.values()), 1e-9)
    if abs(r['source']['current']['value'] - total) > 1e-5 * esc + 1e-9: malos.append((k, 'fuente', r['source']['current']['value'], total))
    for t, i, a, b, v in el:
        c = r['components'][i]
        if t in ('led', 'diode'): conduce += c['conducting']; corta += not c['conducting']
        if abs(c['current']['value'] - I[i]) > 1e-5 * esc + 1e-9: malos.append((k, t, i, 'I', c['current']['value'], I[i]))
        if abs(c['voltage']['value'] - (V[a] - V[b])) > 1e-4: malos.append((k, t, i, 'V', c['voltage']['value'], V[a] - V[b]))
ok(not malos, f'1.500 circuitos al azar: {conduce} diodos que conducen, {corta} cortados y {cortos} sin límite de corriente {malos[:2]}')

# 2. A mano, con los datos del laboratorio C de PROR
def uno(el, E): return motor([circuito(el, E)])[0]
def cerca(a, b, t=1e-4): return abs(a - b) <= t * max(abs(b), 1e-9)
r = uno([('resistor', 'R1', 1, 2, 220), ('led', 'D1', 2, 0, 1.8)], 5)
ok(cerca(r['source']['current']['value'], 3.2 / 220) and not r['diagnostics'], 'LED rojo con 220 Ω a 5 V: I = (5 − 1,8)/220 = 14,5 mA, sin avisos')
r = uno([('resistor', 'R1', 1, 2, 220), ('led', 'D1', 0, 2, 1.8)], 5)
ok(r['source']['current']['value'] == 0 and cerca(r['components']['D1']['voltage']['value'], -5) and r['diagnostics'][0]['code'] == 'DIODE_REVERSED', 'LED al revés: no pasa corriente y soporta toda la tensión')
r = uno([('resistor', 'R1', 1, 2, 220), ('led', 'D1', 2, 3, 3), ('led', 'D2', 3, 0, 3)], 5)
ok(r['source']['current']['value'] == 0 and {d['code'] for d in r['diagnostics']} <= {'DIODE_BELOW_DROP'}, 'dos LED azules en serie a 5 V: no llegan a encender')
codigos = [uno([('resistor', 'R1', 1, 2, R), ('led', 'D1', 2, 0, 1.8)], 5)['diagnostics'] for R in (160, 150, 107, 100)]
ok([d[0]['code'] if d else '' for d in codigos] == ['', 'LED_OVERCURRENT', 'LED_OVERCURRENT', 'LED_BURNT'], 'avisos del LED: hasta 20 mA, hasta 30 mA y por encima')
r = uno([('led', 'D1', 1, 0, 1.8)], 5); ok(not r['ok'] and r['diagnostics'][0]['code'] == 'NO_CURRENT_LIMIT' and r['components'] is None, 'LED sin resistencia: se avisa y no se da ningún número')
r = uno([('led', 'D1', 1, 0, 1.8)], 1.5); ok(r['ok'] and r['source']['current']['value'] == 0, 'LED a una pila de 1,5 V: no enciende ni se quema')
mal = []
for lux, R in ((10, 10000), (500, ldr(500)), (5, ldr(5))):
    r = uno([('ldr', 'L1', 1, 2, lux), ('resistor', 'R1', 2, 0, 10000), ('voltmeter', 'V1', 2, 0, None)], 5)
    if not cerca(r['components']['V1']['voltage']['value'], 5 * 10000 / (10000 + R)): mal.append(f'LDR a {lux} lx')
for t in (25, 10, 40):
    r = uno([('ntc', 'N1', 1, 2, t), ('resistor', 'R1', 2, 0, 10000), ('voltmeter', 'V1', 2, 0, None)], 5)
    if not cerca(r['components']['V1']['voltage']['value'], 5 * 10000 / (10000 + ntc(t))): mal.append(f'NTC a {t} °C')
ok(not mal, f'divisores con LDR y NTC: 2,5 V a 10 lx y a 25 °C, como en el laboratorio C {mal}')
# Coincidencia con el laboratorio C de PROR: solo informa. Son dos desarrollos independientes y uno no puede bloquear al otro
elr = subprocess.run(['node', '-e', "const fs=require('fs');const E=new Function(fs.readFileSync('../../src/pror/electronica/elr.js','utf8')+';return ELR')();console.log(JSON.stringify({l:[1,5,10,500].map(E.SENS.ldr.R),n:[-10,10,25,40].map(E.SENS.ntc.R)}))"], capture_output=True, text=True, cwd=POC)
try:
    d = json.loads(elr.stdout); igual = all(cerca(x, ldr(q), 1e-12) for x, q in zip(d['l'], (1, 5, 10, 500))) and all(cerca(x, ntc(q), 1e-12) for x, q in zip(d['n'], (-10, 10, 25, 40)))
    print('INFO curvas de LDR y NTC ' + ('iguales a las de PROR' if igual else 'DISTINTAS de las de PROR: conviene revisarlo'))
except (ValueError, KeyError):
    print('INFO no se han podido comparar las curvas con las de PROR (no cuenta como PASS)')

# 3. Instrumentos
def cod(r): return [x['code'] for x in r['diagnostics']]
r = uno([('ammeter', 'A1', 1, 2, None), ('resistor', 'R1', 2, 0, 100), ('voltmeter', 'V1', 2, 0, None)], 6)
ok(cerca(r['components']['A1']['current']['value'], .06) and cerca(r['components']['V1']['voltage']['value'], 6) and not r['diagnostics'], 'amperímetro en serie y voltímetro en paralelo: no alteran el circuito')
r = uno([('ammeter', 'A1', 0, 2, None), ('resistor', 'R1', 2, 1, 100)], 6); ok(cerca(r['components']['A1']['current']['value'], -.06), 'amperímetro al revés: corriente negativa')
r = uno([('ammeter', 'A1', 1, 0, None), ('resistor', 'R1', 1, 0, 100)], 6); ok(r['status'] == 'short' and 'en serie' in r['diagnostics'][0]['message'], 'amperímetro entre los dos polos: cortocircuito explicado')
r = uno([('voltmeter', 'V1', 1, 2, None), ('resistor', 'R1', 2, 0, 100)], 6); ok(r['status'] == 'open' and cerca(r['components']['V1']['voltage']['value'], 6) and r['source']['current']['value'] == 0, 'voltímetro en serie: corta la corriente y marca la tensión de la fuente')
r = uno([('resistor', 'R1', 1, 0, 100), ('voltmeter', 'V1', 1, 2, None)], 6); ok(r['components']['V1']['voltage'] is None and cod(r) == ['VOLTMETER_FLOATING'], 'voltímetro con una punta al aire: sin lectura')
r = uno([('ammeter', 'A1', 1, 2, None), ('switch', 'S1', 1, 2, None), ('resistor', 'R1', 2, 0, 100)], 6); ok(r['components']['A1']['current'] is None and cod(r) == ['AMMETER_BYPASSED'] and cerca(r['source']['current']['value'], .06), 'amperímetro puenteado: sin lectura y explicado')
r = uno([('ammeter', 'A1', 1, 2, None), ('switch', 'S1', 2, 3, None), ('resistor', 'R1', 3, 0, 100), ('resistor', 'R2', 2, 0, 200), ('ammeter', 'A2', 4, 0, None), ('resistor', 'R3', 3, 4, 300)], 6)
ok(cerca(r['components']['A1']['current']['value'], .11) and cerca(r['components']['S1']['current']['value'], .08) and cerca(r['components']['A2']['current']['value'], .02), 'varios amperímetros y contactos seguidos: cada uno, su corriente')
# 4. Transistor, potenciómetro, motor y varias pilas: mismo método, con cuatro estados por transistor
VBE, VCE = .7, .2
PROP.update({'motor': 'ratedVoltage', 'supply': 'voltage', 'transistor': 'gain', 'potentiometer': 'position'})


def pieza3(t, i, v):
    if t == 'motor': return [t, i, i, {'ratedVoltage': v[0], 'ratedCurrent': v[1]}]
    if t == 'potentiometer': return [t, i, i, {'resistance': v[0], 'position': v[1]}]
    return pieza(t, i, v)


def circuito3(el, E):
    nodo = {0: ['SRC:1'], 1: ['SRC:0']}
    for t, i, ns, v in el:
        for k, q in enumerate(ns): nodo.setdefault(q, []).append(f'{i}:{k}')
    return {'p': [['source', 'SRC', 'Fuente', {'voltage': E, 'waveform': 'dc', 'frequency': 50}]] + [pieza3(t, i, v) for t, i, ns, v in el],
            'w': [[q[0], x] for q in nodo.values() for x in q[1:]]}


def soluciones(n, el, E):
    """Todos los estados coherentes. Incógnitas: tensiones de nodo y corrientes de pilas y uniones que conducen."""
    dio = [e for e in el if e[0] in ('diode', 'led')]; npn = [e for e in el if e[0] == 'transistor']
    for est in itertools.product(*([(0, 1)] * len(dio) + [('off', 'act', 'sat', 'sin')] * len(npn))):
        st = {e[1]: s for e, s in zip(dio + npn, est)}; g = []; ramas = [('SRC', 1, 0, E, 0)]; dep = []
        for t, i, ns, v in el:
            if t == 'resistor': g.append((*ns, 1 / v))
            elif t == 'motor': g.append((*ns, v[1] / v[0]))
            elif t == 'potentiometer': g += [(ns[0], ns[2], 1 / (v[0] * v[1])), (ns[2], ns[1], 1 / (v[0] * (1 - v[1])))]
            elif t == 'supply': ramas.append((i, *ns, v, 0))
            elif t in ('diode', 'led'):
                if st[i]: ramas.append((i, *ns, v, RON))
                else: g.append((*ns, GOFF))
            elif t == 'transistor':
                c, e, b = ns
                if st[i] == 'off': g += [(b, e, GOFF), (c, e, GOFF)]
                else:
                    ramas.append((i + 'b', b, e, VBE, RON))
                    if st[i] == 'sat': ramas.append((i + 'c', c, e, VCE, RON))
                    else: g.append((c, e, GOFF))
                    if st[i] == 'act': dep.append((i, c, e, v))
        N = n - 1 + len(ramas); A = [[0.0] * N for _ in range(N)]; b = [0.0] * N; col = {r[0]: n - 1 + k for k, r in enumerate(ramas)}
        for p, q, y in g:
            for x, z in ((p, q), (q, p)):
                if x: A[x - 1][x - 1] += y
                if x and z: A[x - 1][z - 1] -= y
        for i, p, q, v, r in ramas:
            k = col[i]; A[k][k] = -r; b[k] = v
            if p: A[p - 1][k] += 1; A[k][p - 1] += 1
            if q: A[q - 1][k] -= 1; A[k][q - 1] -= 1
        for i, c, e, gan in dep:
            if c: A[c - 1][col[i + 'b']] += gan
            if e: A[e - 1][col[i + 'b']] -= gan
        x = gauss(A, b)
        if x is None: continue
        V = [0.0] + x[:n - 1]; I = {i: x[k] for i, k in col.items()}; bien = True
        for t, i, ns, v in dio: bien &= I[i] >= -1e-9 if st[i] else V[ns[0]] - V[ns[1]] - v <= 1e-9
        for t, i, (c, e, bb), gan in npn:
            be, ce = V[bb] - V[e], V[c] - V[e]
            if st[i] == 'off': bien &= be <= VBE + 1e-9
            else:
                ib = I[i + 'b']; bien &= ib >= -1e-9
                if st[i] == 'act': bien &= ce >= VCE - 1e-9
                if st[i] == 'sat': bien &= -1e-9 <= I[i + 'c'] <= gan * ib + 1e-6
                if st[i] == 'sin': bien &= ce <= VCE + 1e-9
        if bien: yield V, I, st


random.seed(42); casos = []
while len(casos) < 2000:
    n = random.randint(3, 6); el = []; num = itertools.count(1)
    def pon(t, ns, v): el.append((t, f'X{next(num)}', ns, v))
    R = lambda: random.choice([47, 100, 220, 470, 1000, 4700, 10000])
    for k in range(1, n): pon('resistor', tuple(random.sample([k, random.randrange(k)], 2)), R())
    for _ in range(random.choice([1, 1, 2])): pon('transistor', tuple(random.sample(range(n), 3)), random.choice([50, 100, 200]))
    for _ in range(random.randint(1, 3)):
        a, b, c = random.sample(range(n), 3)
        random.choice([lambda: pon('motor', (a, b), (random.choice([3, 6, 12]), random.choice([.1, .3, .5]))), lambda: pon('potentiometer', (a, b, c), (random.choice([1000, 10000]), random.choice([.1, .5, .9]))),
                       lambda: pon('diode', (a, b), .7), lambda: pon('led', (a, b), 1.8), lambda: pon('resistor', (a, b), R())])()
    if random.random() < .6:                              # otra pila, en serie con una resistencia: nodo nuevo
        a, b = random.sample(range(n), 2); v = random.choice([1.5, 3, 4.5, 9]); pon('supply', (n, b), v); pon('resistor', (a, n), R()); n += 1
    casos.append((n, el, random.choice([3, 5, 6, 9, 12])))
res = motor([circuito3(el, E) for n, el, E in casos]); malos = []; cuenta = {'off': 0, 'active': 0, 'saturated': 0, 'limite': 0, 'varias': 0}
for k, ((n, el, E), r) in enumerate(zip(casos, res)):
    sol = list(soluciones(n, el, E))
    if not sol: malos.append((k, 'el modelo no encuentra solución', r['status'])); continue
    if r['status'] == 'short':
        cuenta['limite'] += 1
        if not any(abs(x) > 50 for V, I, st in sol for i, x in I.items()): malos.append((k, 'cortocircuito falso', r['diagnostics'][0]))
        continue
    if not r['ok']: malos.append((k, r['status'], r['diagnostics'][0]['message'])); continue
    def lejos(V, I, st):                                  # mayor diferencia relativa entre el motor y una solución del modelo
        esc = max(abs(x) for x in I.values()) + 1e-6; d = abs(r['source']['current']['value'] + I['SRC']) / esc
        for t, i, ns, v in el:
            c = r['components'][i]; d = max(d, abs(c['voltage']['value'] - V[ns[0]] + V[ns[1]]) / 12)
            if t == 'supply': d = max(d, abs(c['current']['value'] - I[i]) / esc)
            if t == 'transistor': d = max(d, abs(c['control']['current']['value'] - I.get(i + 'b', 0)) / esc, abs(c['current']['value'] - {'off': 0, 'sin': 0, 'act': v * I.get(i + 'b', 0), 'sat': I.get(i + 'c', 0)}[st[i]]) / esc)
            if t == 'potentiometer': d = max(d, abs(c['control']['voltage']['value'] - V[ns[2]] + V[ns[1]]) / 12, abs(c['current']['value'] - (V[ns[0]] - V[ns[2]]) / v[0] / v[1]) / esc)
        return d
    d = min(lejos(*s) for s in sol); cuenta['varias'] += len({tuple(round(x, 4) for x in s[0]) for s in sol}) > 1
    if d > 1e-4: malos.append((k, 'difiere', d))
    for t, i, ns, v in el:
        if t == 'transistor': cuenta[r['components'][i]['region']] += 1
    P = sum(c['power']['active'] for c in r['components'].values())
    if abs(P - r['source']['power']['active']) > 1e-6 * max(1, abs(P)): malos.append((k, 'balance de potencia', P, r['source']['power']['active']))
ok(not malos and min(cuenta[x] for x in ('off', 'active', 'saturated')) > 50, f'2.000 circuitos al azar con transistores, potenciómetros, motores y otra pila: {cuenta} {len(malos)} {malos[:3]}')


def uno3(el, E): return motor([circuito3(el, E)])[0]
def orden(Rb, gan=100, extra=(), E=5): return uno3([('resistor', 'R1', (1, 2), Rb), ('transistor', 'Q1', (4, 0, 2), gan), ('motor', 'M1', (3, 4), (6, .3)), ('supply', 'F1', (3, 0), 6), *extra], E)
mal = []
for Rb in (100, 470, 1000, 2200, 4700, 10000, 47000):     # fórmulas del laboratorio C de PROR
    ib = (5 - VBE) / Rb; sat = 5.8 / 20; ic = min(sat, 100 * ib); r = orden(Rb); q = r['components']['Q1']
    if not (cerca(q['current']['value'], ic, 2e-4) and cerca(q['control']['current']['value'], ib, 2e-4) and q['region'] == ('saturated' if 100 * ib > sat else 'active') and cerca(r['components']['M1']['voltage']['value'], ic * 20, 2e-4)): mal.append(Rb)
ok(not mal, f'motor de 6 V y 300 mA con transistor: mismos estados y corrientes que las fórmulas del laboratorio C {mal}')
ok(cod(orden(470)) == [] and cod(orden(2200)) == ['TRANSISTOR_ACTIVE'], 'transistor: avisa cuando conduce a medias y calla cuando está saturado')
r = uno3([('resistor', 'R1', (1, 2), 470), ('transistor', 'Q1', (4, 5, 2), 100), ('motor', 'M1', (3, 4), (6, .3)), ('supply', 'F1', (3, 5), 6)], 5)
ok(r['ok'] and r['components']['M1']['current']['value'] == 0 and 'NO_COMMON_GROUND' in cod(r), 'sin masa común: el motor no recibe corriente y se explica')
r = uno3([('transistor', 'Q1', (2, 0, 1), 100), ('resistor', 'R1', (1, 2), 100)], 5); ok(not r['ok'] and cod(r) == ['NO_CURRENT_LIMIT'], 'base sin resistencia: nada limita la corriente')
r = uno3([('resistor', 'R1', (1, 2), 1000), ('transistor', 'Q1', (3, 0, 2), 100)], 5); ok('TRANSISTOR_NO_LOAD' in cod(r) and r['components']['Q1']['current']['value'] == 0, 'colector sin conectar: se explica')
mal = [x for x in (0, .25, .5, 1) if not cerca(uno3([('potentiometer', 'P1', (1, 0, 2), (10000, x)), ('voltmeter', 'V1', (2, 0), None)], 5)['components']['V1']['voltage']['value'], 5 * (1 - x))]
ok(not mal, f'potenciómetro: el cursor reparte la tensión, también en los extremos {mal}')
r = uno3([('potentiometer', 'P1', (1, 0, 2), (10000, 0)), ('resistor', 'R1', (2, 0), 100)], 5); ok(cerca(r['source']['current']['value'], 5 / 100 + 5 / 10000), 'potenciómetro a tope con carga')
r = uno3([('supply', 'F1', (1, 0), 3), ('resistor', 'R1', (1, 0), 100)], 5); ok(cod(r) == ['SOURCES_CONFLICT'], 'dos fuentes en paralelo: no se calcula y se explica')
r = uno3([('supply', 'F1', (1, 2), 3), ('supply', 'F2', (2, 0), 3)], 5); ok(cod(r) == ['SOURCES_CONFLICT'], 'pilas en serie que cierran un anillo con la fuente: igual')
r = uno3([('supply', 'F1', (2, 1), 3), ('resistor', 'R1', (2, 0), 100)], 5); ok(cerca(r['source']['current']['value'], .08) and cerca(r['components']['F1']['current']['value'], -.08), 'pila en serie con la fuente: se suman, 5 + 3 V')
r = uno3([('supply', 'F1', (1, 2), 3), ('resistor', 'R1', (2, 0), 100)], 5); ok(cerca(r['source']['current']['value'], .02) and r['components']['F1']['power']['active'] > 0, 'pila en oposición: se restan y recibe energía')
r = uno3([('motor', 'M1', (0, 1), (3, .1))], 6); ok(r['components']['M1']['voltage']['value'] == -6 and cod(r) == ['MOTOR_OVERVOLTAGE'], 'motor al revés y con el doble de tensión: signo contrario y aviso')
r = uno3([('diode', 'D1', (0, 1), .7), ('motor', 'M1', (1, 0), (6, .3))], 6); ok(cod(r) == [], 'diodo de protección en paralelo con el motor: no se señala como error')
print('TODO OK' if not fails else f'FALLAN {len(fails)}: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
