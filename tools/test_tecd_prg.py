"""Pruebas del laboratorio C de Tecnología y Digitalización (src/tecd/programacion-robotica): motor frente a modelos independientes en Python
(orden de pasos por precedencias, diagramas con huecos con sus 27 combinaciones, tortuga con números complejos, mando de una app, clasificador
del vecino más cercano, luz de un día con histéresis, averías de red por alcanzabilidad, robot sigue-líneas y seis programas con errores), programas
de Arduino corregidos en la placa virtual, copia de EducAppMotor sin editar, calculadora, teoría, banco, ayudas, tests, retos, portal, un solo
archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, json, cmath
from decimal import Decimal, ROUND_HALF_UP
from itertools import product, permutations
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8898
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BANCO = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/programacion-robotica/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8898)
# ---------------- modelos independientes (no usan prb.js) ----------------
# 1A: grafo de precedencias escrito a mano
PREC = [{1: {0}, 2: {1}, 3: {2}, 4: {3}, 5: {4}}, {1: {0}, 2: {0}, 3: {0, 2}, 4: {1, 2, 3}}]
def primero_mal(k, o):
    pos = {p: i for i, p in enumerate(o)}
    mal = [i for i, p in enumerate(o) if any(pos[q] > i for q in PREC[k].get(p, ()))]
    return min(mal) if mal else None
# 1B: resultado de cada diagrama
def pasillo(g, luz, mov, antes):
    acc = lambda i: {0: 1, 1: 0, 2: antes}[i]
    return acc(g[1]) if [luz < 300, luz > 300, luz == 300][g[0]] and mov else acc(g[2])
def visitas(g, aforo):
    n = [0, 1, aforo][g[0]]; e = 0
    while [n < aforo, n <= aforo, n > aforo][g[1]]:
        e += 1
        if e > 100: return None
        n = [n + 1, n - 1, 1][g[2]]
    return e, n == aforo
def termostato(g, T, cal):
    if [T < 19, T > 19, T < 21][g[0]]: return 1
    if [T > 21, T < 21, T > 19][g[1]]: return 0
    return [cal, 1, 0][g[2]]
CPAS = [(100, 1, 0), (100, 0, 1), (299, 1, 0), (300, 1, 1), (300, 0, 0), (700, 1, 0), (700, 0, 1), (299, 0, 0)]; CVIS = [1, 3, 5, 8]; CTER = [(t, c) for t in (17, 19, 20, 21, 23) for c in (0, 1)]
def aciertos_hueco(k, g):
    if k == 0: return [pasillo(g, *c) == int(c[0] < 300 and c[1]) for c in CPAS]
    if k == 1: return [visitas(g, a) == (a, True) for a in CVIS]
    return [termostato(g, t, c) == (1 if t < 19 else 0 if t > 21 else c) for t, c in CTER]
# 2: tortuga con números complejos; un dibujo es un conjunto de trozos de 10 cm redondeados
def tortuga(P):
    z, h, lado, tr = 0j, 0, 10, []
    def va(l):
        nonlocal z, h, lado
        for b in l:
            if b[0] in 'as':
                d = b[1] or lado; u = cmath.exp(1j * math.radians(h))
                if b[0] == 'a': tr.extend((z + 10 * k * u, z + 10 * (k + 1) * u) for k in range(d // 10))
                z += d * u
            elif b[0] == 'd': h += b[1]
            elif b[0] == 'i': h -= b[1]
            elif b[0] == '+': lado += 10
            else: [va(b[2]) for _ in range(b[1])]
    va(P); return tr, h % 360, lado
def mismos(A, B):
    c = lambda a, b: min(abs(a[0] - b[0]) + abs(a[1] - b[1]), abs(a[0] - b[1]) + abs(a[1] - b[0])) < .2
    return all(any(c(a, b) for b in B) for a in A), all(any(c(a, b) for b in A) for a in B)
bloques = lambda P: sum(1 + (bloques(b[2]) if b[0] == 'r' else 0) for b in P)
MODELO = [  # geometría directa, sin tortuga: vértices consecutivos
    [[0, 60, 60 + 60j, 60j, 0]], [[0, 60, 60 + 60 * cmath.exp(2j * math.pi / 3), 0]],
    [[complex(20 * ((k + 1) // 2), -20 * (k // 2)) for k in range(9)]], [[20 * k, 20 * k + 10] for k in range(5)],
    [[sum((60 * cmath.exp(1j * math.radians(144 * j)) for j in range(k)), 0j) for k in range(6)]],
    [[0, 40 * u, 40 * u * (1 + 1j), 40j * u, 0] for u in (cmath.exp(1j * math.pi * k / 3) for k in range(6))],
    [[sum((10 * (j + 1) * 1j ** j for j in range(k)), 0j) for k in range(9)]]]
def trozos(M):
    out = []
    for l in M:
        for a, b in zip(l, l[1:]): n = round(abs(b - a) / 10); out += [(a + (b - a) * k / n, a + (b - a) * (k + 1) / n) for k in range(n)]
    return out
SOL = [[('r', 4, [('a', 60), ('d', 90)])], [('r', 3, [('a', 60), ('d', 120)])], [('r', 4, [('a', 20), ('i', 90), ('a', 20), ('d', 90)])], [('r', 5, [('a', 10), ('s', 10)])],
       [('r', 5, [('a', 60), ('d', 144)])], [('r', 6, [('r', 4, [('a', 40), ('d', 90)]), ('d', 60)])], [('r', 8, [('a', 0), ('d', 90), ('+',)])]]
MAXB = [3, 3, 5, 3, 3, 5, 4]
# 3: eventos, mando y vecino más cercano
CEV = ['to', 'ar', 're', 'me', 'ag', 'ab', 'es']
def accion(a, b): return [b, 0, 100, 10, b + 10, b - 10, min(b + 10, 100), max(b - 10, 0)][a]
PRU = ['0', '1', '0' * 7, '1' * 7, '2', '3', '20', '31']
def mando(r, l, b=50):
    for e in l: b = accion(r[int(e)], b)
    return b
DEBE = [60, 40, 100, 0, 0, 100, 10, 90]
def vecino(E, d):
    r = sorted((sum(x != y for x, y in zip(m, d)), c) for c, m in E); return r[0][0], {c for n, c in r if n == r[0][0]}
# 4: un día de luz cada 5 minutos, reglas con margen y red como grafo
LUZ = []
for k in range(288):
    t = k / 12; b = 900 * math.sin(math.pi * (t - 7) / 13) if 7 < t < 20 else 0
    LUZ.append((max(0, math.floor(b + (60 * math.sin(2.7 * k) if b > 0 else 0) + 10 + .5)), b < 300))
def porche(U, H, menor):
    x = [(l, n) if menor else (-l, n) for l, n in LUZ]; u = U if menor else -U; on = x[0][0] < u; h = mal = cam = 0
    for l, n in x:
        a = on; on = True if l < u else False if l >= u + H else on; cam += a != on; h += on; mal += on != n
    e = 'No se enciende nunca' if not h else 'Siempre encendida' if h == 288 else 'Al revés' if not menor else 'Umbral mal elegido' if mal > 9 else 'Parpadea' if cam > 2 else 'Funciona bien'
    return h / 12, mal * 5, cam, e
RUTA = [['enchufe'], ['enchufe', 'router'], ['enchufe', 'router', 'internet', 'nube'], ['enchufe', 'router', 'internet', 'nube'], ['enchufe', 'router', 'internet', 'nube'], []]
CORTE = {'i': 'internet', 'w': 'router', 'n': 'nube', 'e': 'enchufe'}
# 5A: robot con ángulos y distancia a la línea calculada con vectores complejos
def pista(k):
    a = [2 * math.pi * i / 240 for i in range(240)]
    return [complex(40 * math.cos(t), 24 * math.sin(t)) if not k else (30 + 7 * math.cos(3 * t)) * cmath.exp(1j * t) for t in a]
def lejos(T, z):
    m, im = 1e9, 0
    for i in range(240):
        a = T[i]; v = T[(i + 1) % 240] - a; u = ((z - a) * v.conjugate()).real / abs(v) ** 2; d = abs(z - a - min(1, max(0, u)) * v)
        if d < m: m, im = d, i
    return m, im
def robot(k, regla, sep, v):
    T = pista(k); z = T[0]; h = cmath.phase(T[1] - T[0]); des = giro = ant = 0
    for n in range(6000):
        if n % 5 == 0:
            u = cmath.exp(1j * h); izq, der = (int(lejos(T, z + 4 * u + s * 1j * u * sep / 2)[0] <= 1) for s in (-1, 1)); a = regla[2 * izq + der]
        if a == 'p': return 'Se ha parado', n * .02, giro / 240, des
        h += {'r': 0, 'd': v / 10, 'i': -v / 10}[a] * .02; z += (v if a == 'r' else v / 2) * .02 * cmath.exp(1j * h); d, i = lejos(T, z); des = max(des, d)
        q = i - ant; giro += q - 240 if q > 120 else q + 240 if q < -120 else q; ant = i
        if d > 8: return 'Se ha salido', (n + 1) * .02, giro / 240, des
        if giro >= 240: return 'Vuelta completa', (n + 1) * .02, 1, des
    return 'Se acabó el tiempo', 120, giro / 240, des
# 5B: qué dice cada programa, original (None) y con cada cambio, escrito a mano en Python; None = no termina
def cuenta_atras(i, ini=None, tope=0, paso=1):
    n = i if ini is None else ini; o = []
    while n > tope:
        o.append(n); n += paso
        if len(o) > 60: return None
    return o
def mayor(d, m, menor=False):
    for x in d: m = x if (x < m if menor else x > m) else m
    return m
BUGS = [
 ([1, 2, 5], lambda m: [4 * m], [lambda m: [m], lambda m: [m], lambda m: [m], lambda m: [4 * m], lambda m: [m]]),
 ([3, 1, 5], lambda i: list(range(i, 0, -1)), [cuenta_atras, lambda i: cuenta_atras(i, 0), lambda i: cuenta_atras(i, None, 1), lambda i: cuenta_atras(i, None, 0, -1), lambda i: cuenta_atras(i, None, 3)]),
 ([10, 11, 12, 13], lambda e: ['pasa' if e >= 12 else 'espera'], [lambda e: ['pasa' if e > 12 else 'espera'], lambda e: ['pasa' if e < 12 else 'espera'], lambda e: ['pasa' if e == 12 else 'espera'], lambda e: ['pasa' if e >= 12 else 'espera'], lambda e: ['pasa']]),
 ([[18, 20, 22], [10, 20], [16, 18, 20, 26]], lambda d: [sum(d) / len(d)], [lambda d: [sum(d) / 3], lambda d: [(sum(d) + 3) / 3], lambda d: [d[-1] / 3], lambda d: [sum(d) / 2], lambda d: [sum(d) / len(d)]]),
 ([[4, 9, 7], [12, 3], [-5, -2, -8]], lambda d: [max(d)], [lambda d: [mayor(d, 0)], lambda d: [mayor(d, d[0])], lambda d: [mayor(d, 100)], lambda d: [mayor(d, 0, True)], lambda d: [d[-1]]]),
 ([[3, 8, 1], [2, 4, 3], [9, 10], [1, 5]], lambda d: [sum(x < 5 for x in d)], [lambda d: [int(d[-1] < 5)], lambda d: [int(d[-1] <= 5)], lambda d: [sum(x < 5 for x in d)], lambda d: [int(d[-1] < 5)], lambda d: [1 + int(d[-1] < 5)]])]
BUENO = [3, 3, 3, 4, 1, 2]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(5)
def marca(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_): return len(got) >= len(exp) and all(e is None or close(g, e, 1e-9, a) for g, e, a in zip(got, exp, abs_))
def rangos(pg, ids):   # valor al azar dentro de los límites y el paso reales de cada deslizador
    out = {}
    for i in ids:
        a, b, s = pg.evaluate(f"(e=>[+e.min,+e.max,+e.step])(document.getElementById('{i}'))"); out[i] = round(a + random.randint(0, int(round((b - a) / s))) * s, 4); setv(pg, i, out[i])
    return out
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
SIMS = ['algoritmos', 'dibujar', 'appia', 'control', 'robot', 'calculos']
ok(open(os.path.join(D, 'src/tecd/programacion-robotica/educapp-motor.js'), 'rb').read() == open(os.path.join(D, 'poc/tin1-electronics/paquete/educapp-motor.js'), 'rb').read() or __import__('hashlib').sha1(open(os.path.join(D, 'src/tecd/programacion-robotica/educapp-motor.js'), 'rb').read()).hexdigest() == '85f47d25009a06da00e3c7ef5e110cf1696160d3', 'EducAppMotor: la copia es la del paquete publicado o la 1.0.0 original, sin editar')
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); cx = br.new_context(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce'); pg = cx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9 and pg.evaluate('EducAppMotor.VERSION') == '1.0.0', 'nueve pestañas y EducAppMotor 1.0.0')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&!e.getAttribute('aria-label')&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'demostración independiente', 'no se han comparado con un montaje real')), 'inicio: niveles como propuesta y límites del banco virtual')
    MONT = set(re.findall(r'id:"([a-z0-9-]+)"', open(os.path.join(D, 'poc/tin1-electronics/montajes/montajes.js'), encoding='utf-8').read()))
    en = {h.split('=')[1] for h in pg.evaluate("[...document.querySelectorAll('a[href*=\"?montaje=\"]')].map(a=>a.href)") if h.startswith(BANCO)}; ok(en and en <= MONT, f'los montajes enlazados existen en el banco {sorted(en - MONT)}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    txt_ = lambda i: pg.locator('#' + i).inner_text()
    def pon(i, v): pg.evaluate("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}", [i, str(v)])
    # ---- simulación 1A: se ordena con los botones, como en clase
    tab(pg, 'algoritmos'); bad = []; validos = [0, 0]
    PASOS = pg.evaluate('PRB.ORD.map(o=>o.p.map(p=>p[0]))')
    def lista(): return [x.strip() for x in pg.locator('#orBox li span').all_inner_texts()]
    def ordena(k, o):
        for i, q in enumerate(o):
            while (j := lista().index(PASOS[k][q])) > i: pg.click(f'#orBox [data-k="{j}"][data-d="-1"]')
    for k in (0, 1):
        n = len(PASOS[k]); todos = list(permutations(range(n))); buenos = [o for o in todos if primero_mal(k, o) is None]; validos[k] = len(buenos)
        r = pg.evaluate('([k,l])=>l.map(o=>{const r=PRB.ordena(k,o);return r.ok?null:r.i})', [k, [list(o) for o in todos]]); bad += [(k, o, x) for o, x in zip(todos, r) if x != primero_mal(k, o)]
        sel(pg, 'orK', k); inicial = [PASOS[k].index(x) for x in lista()]; bad += [] if primero_mal(k, inicial) is not None else [(k, 'ya ordenado')]
        for o in random.sample(todos, 3) + buenos[:3]:
            ordena(k, o); pg.click('#orChk'); m = primero_mal(k, o); t = pill('orOut')
            if t != ('Funciona' if m is None else f'Se para en el paso {m + 1}') or pg.locator('#orBox li.mal').count() != (m is not None): bad.append((k, o, t))
        pg.click('#orRes'); bad += [] if [PASOS[k].index(x) for x in lista()] == inicial and txt_('orOut') == '' else [(k, 'reinicio')]
    ok(not bad and validos == [1, 3], f'simulación 1A: las 840 ordenaciones frente a las precedencias, con {validos} órdenes correctos {bad[:1]}')
    # ---- simulación 1B
    bad = []; unicas = []
    for k in range(3):
        sel(pg, 'huK', k); b = []
        for g in product(range(3), repeat=3):
            for i, v in enumerate(g): pg.evaluate("([i,v])=>{const e=document.getElementById('hu'+i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}", [i, v])
            pg.evaluate("document.getElementById('huChk').click()"); a = aciertos_hueco(k, g); m = pg.evaluate("[...document.querySelectorAll('#huTab tbody tr')].map(r=>r.lastElementChild.textContent.startsWith('✔'))")
            if m != a or pill('huOut') != f'{sum(a)} de {len(a)}': bad.append((k, g, m, a))
            if all(a): b.append(g)
        unicas.append(b)
    ok(not bad and unicas == [[(0, 0, 1)], [(0, 0, 0)], [(0, 0, 0)]], f'simulación 1B: las 81 combinaciones de huecos, con una sola correcta en cada diagrama {unicas} {bad[:1]}')
    # ---- simulación 2: se construye cada programa con los bloques
    tab(pg, 'dibujar'); bad = []; ULT = {'a': 'av', 's': 'sa', 'd': 'de', 'i': 'iz', '+': 'mas', 'r': 're'}
    def limpia(): pg.click('#toCl'); pg.evaluate("document.activeElement.blur()")
    def pide(k, P, esperado):
        limpia(); construye(P); pg.click('#toChk'); t = pill('toTxt')
        if t != esperado: bad.append((k, P, t, esperado))
    def construye(P):           # bloque a bloque; los valores se fijan después de insertar, con el bloque señalado
        def nivel(l):
            for b in l:
                pg.click(f'#toPal [data-b="{ULT[b[0]]}"]')
                r = pg.locator('#toProg [aria-pressed=true]').get_attribute('data-p')
                if b[0] == 'r':
                    pg.click(f'#toProg [data-p="{r[:-2]}"]'); sel(pg, 'toN', b[1]); pg.click(f'#toProg [data-p="{r}"]') ; nivel(b[2]); pg.click(f'#toProg [data-p="{r[:-2]}"]')
                elif b[0] in 'as': sel(pg, 'toD', b[1])
                elif b[0] in 'di': sel(pg, 'toG', b[1])
        nivel(P)
    for k in range(7):
        sel(pg, 'toM', k); A, h, lado = tortuga(SOL[k]); assert mismos(A, trozos(MODELO[k])) == (True, True) and bloques(SOL[k]) == MAXB[k]
        pide(k, SOL[k], 'Conseguido'); t = kt(pg, 'toKp'); bad += [] if t[0] == f'{MAXB[k]} de {MAXB[k]}' and num(t[2]) == h and num(t[3]) == lado else [(k, 'datos', t, h, lado)]
    ok(not bad, f'simulación 2: los siete dibujos se resuelven con los bloques justos y coinciden con su geometría {bad[:1]}')
    bad = []; sel(pg, 'toM', 0); pide(0, [('a', 60), ('d', 90)] * 4, 'Está bien, pero es largo'); pide(0, [('r', 3, [('a', 60), ('d', 90)])], 'Incompleto'); pide(0, [('r', 4, [('a', 60), ('i', 90)])], 'No coincide'); pide(0, [('r', 4, [('a', 60), ('d', 90)]), ('i', 90), ('a', 10)], 'Sobra algo'); pide(0, [], 'Sin programa')
    limpia(); construye([('r', 4, [('a', 60), ('d', 90)])]); pg.click('#toRes'); [pg.click('#toStep') for _ in range(3)]; paso3 = (txt_('toTxt'), pg.locator('#toProg .on').count()); pg.click('#toRun'); fin = txt_('toTxt'); pg.click('#toProg [data-p="m.0.a.1"]'); pg.click('#toUp'); arriba = pg.locator('#toProg [data-p="m.0.a.0"]').inner_text(); pg.click('#toDel'); q = pg.locator('#toProg .b').count()
    ok(not bad and paso3 == ('Paso 3.', 1) and 'terminado' in fin and '90° a la derecha' in arriba and q == 2, f'simulación 2: avisos de largo, incompleto, distinto, sobrante y vacío; paso a paso, subir y quitar {bad[:1]} {paso3} {arriba} {q}')
    bad = []
    def alea(n, h=0):
        l = []
        for _ in range(random.randint(1, 3)):
            c = random.choice('aaasddi+' + ('rr' if h < 2 else '')); l.append({'a': ('a', random.choice([0, 10, 20, 40])), 's': ('s', random.choice([10, 20])), 'd': ('d', random.choice([30, 60, 90, 144])), 'i': ('i', random.choice([45, 72, 90])), '+': ('+',), 'r': None}[c] or ('r', random.choice([2, 3, 4]), alea(n, h + 1)))
        return l
    JS = lambda P: [{'t': ULT[b[0]], **({'d': b[1]} if b[0] in 'as' else {'g': b[1]} if b[0] in 'di' else {'n': b[1], 'a': JS(b[2])} if b[0] == 'r' else {})} for b in P]
    for _ in range(60):
        P = alea(3); A, h, lado = tortuga(P); r = pg.evaluate("P=>{const r=PRB.tortuga(P),u=r.tr[r.tr.length-1];return {pz:r.pz,h:u.h,l:u.lado,py:PRB.python(P).map(x=>x[0]).join('\\n')}}", JS(P))
        if len(A) < 400 and (mismos(A, [(complex(*q[:2]), complex(*q[2:])) for q in r['pz']]) != (True, True) or len(A) != len(r['pz'])) or r['h'] != h or r['l'] != lado: bad.append((P, h, r['h']))
        tr = []; est = {'z': 0j, 'h': 0, 'on': True}     # el código en Python se ejecuta con una tortuga falsa
        def fw(d): u = cmath.exp(1j * math.radians(est['h'])); est['on'] and tr.extend((est['z'] + 10 * k * u, est['z'] + 10 * (k + 1) * u) for k in range(d // 10)); est['z'] += d * u
        exec(r['py'].split('\n', 1)[1], {'forward': fw, 'right': lambda g: est.update(h=est['h'] + g), 'left': lambda g: est.update(h=est['h'] - g), 'penup': lambda: est.update(on=False), 'pendown': lambda: est.update(on=True)})
        if len(tr) != len(A) or any(abs(x[0] - y[0]) + abs(x[1] - y[1]) > 1e-6 for x, y in zip(tr, A)): bad.append(('python', r['py']))
    ok(not bad, f'simulación 2: 60 programas al azar y su traducción a Python, ejecutada de verdad {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'appia'); bad = []
    for i, c in enumerate(CEV): sel(pg, f'ev{i}', c)
    pg.click('#evChk'); b1 = pill('evOut'); sel(pg, 'ev0', 'ag'); sel(pg, 'ev1', ''); limpio = txt_('evOut') == ''; pg.click('#evChk'); b2 = pill('evOut'); r0, r1 = txt_('ev0R'), txt_('ev1R'); pg.click('#evRes')
    ok(b1 == '7 de 7' and limpio and b2 == '5 de 7' and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator('#ev2').input_value() == '', 'simulación 3A: los siete eventos se corrigen bien')
    casos = [(6, 7, 1, 2), (4, 5, 1, 2), (0, 0, 0, 0)] + [tuple(random.randint(0, 7) for _ in range(4)) for _ in range(30)]
    for r in casos:
        for i, a in enumerate(r): sel(pg, f'mn{i}', a)
        pg.click('#mnChk'); da = [mando(r, l) for l in PRU]; f = [[num(x) for x in t.split('\t')[1:]] for t in pg.locator('#mnTab tbody tr').all_inner_texts()]; n = sum(x == y for x, y in zip(da, DEBE))
        if [x[1] for x in f] != da or [x[0] for x in f] != DEBE or pill('mnOut') != f'{n} de 8': bad.append((r, f, da))
        s = [random.randint(0, 3) for _ in range(7)]; [pg.click(f'#mnPal [data-e="{e}"]') for e in s]; b = mando(r, s)
        if num(pg.locator('#mnTxt b').inner_text()) != b or (pg.locator('#mnTxt .pill').count() == 1) != (b < 0 or b > 100): bad.append((r, s, b))
    unica = [r for r in product(range(8), repeat=4) if [mando(r, l) for l in PRU] == DEBE]; ok(not bad and unica == [(6, 7, 1, 2)], f'simulación 3B: 33 mandos con sus pruebas y pulsaciones; solo una de las 4096 programaciones es correcta {bad[:1]}')
    EJ, TE = pg.evaluate('[PRB.EJE.map(e=>e.l),PRB.TES]'); bad = []; notas = []; NOMC = {'o': 'aro', 'x': 'cruz', 'r': 'raya'}
    ok(all(len(m) == 25 and set(m) <= {'#', '.'} for l in EJ + [TE] for _, m in l) and [len(l) for l in EJ] == [3, 9, 9] and not {m for _, m in TE} & {m for l in EJ for _, m in l}, 'simulación 3C: los dibujos del examen no están entre los ejemplos')
    for k in range(3):
        sel(pg, 'iaE', k); mios = []
        for paso in range(6):
            E = EJ[k] + mios; n = [vecino(E, m)[1] == {c} for c, m in TE]; t = kt(pg, 'iaKp')
            if paso == 0: notas.append(sum(n))
            if num(t[0]) != len(E) or not t[1].startswith(f'{sum(n)} de 12') or [int(x[0]) for x in t[2:]] != [sum(v for v, (c, _) in zip(n, TE) if c == q) for q in 'oxr']: bad.append((k, paso, t, sum(n)))
            pg.click('#iaCl'); d = ['.'] * 25
            for i in random.sample(range(25), random.randint(3, 10)): pg.click(f'#iaPix [data-i="{i}"]'); d[i] = '#'
            d = ''.join(d); m, c = vecino(E, d); x = txt_('iaTxt')
            if (len(c) > 1) != ('duda' in x) or f'{m} casilla' not in x.replace('en 1 casilla', '1 casilla') or (len(c) == 1 and f'dice: {NOMC[[*c][0]]}' not in x): bad.append((k, d, m, c, x))
            q = random.choice('oxr'); sel(pg, 'iaC', q); pg.click('#iaAdd'); mios.append([q, d])
        pg.click('#iaRes')
    ok(not bad and notas == [5, 5, 10], f'simulación 3C: vecino más cercano con 18 dibujos enseñados; notas de partida {notas} {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'control'); bad = []; est = set()
    for U, H, op in list(product((0, 120, 200, 240, 260, 300, 340, 600, 1000), (0, 80, 200), '<')) + [(U, H, '>') for U in (0, 300, 500, 1000) for H in (0, 100)]:
        pg.evaluate("([U,H,o])=>{for(const [i,v] of [['luU',U],['luH',H],['luO',o]])document.getElementById(i).value=v;document.getElementById('luU').dispatchEvent(new Event('input'))}", [U, H, op]); H = H // 20 * 20; h, mal, cam, e = porche(U, H, op == '<'); est.add(e)
        if not cmp(kv(pg, 'luKp'), [h, mal, cam], [.0051, .51, 0]) or pill('luTxt') != e: bad.append((U, H, op, kt(pg, 'luKp'), h, mal, cam, e))
    ok(not bad and len(est) == 6, f'simulación 4A: 35 reglas para un día de 288 lecturas y seis diagnósticos {sorted(est)} {bad[:1]}')
    ARR = {'timbre': ('== HIGH', '== LOW'), 'porche': ('UMBRAL = 700', 'UMBRAL = 300'), 'margen': ('} else {', '} else if (lectura > 400) {'), 'errores': None}; bad = []
    escr = lambda t: pg.evaluate("t=>{const e=document.getElementById('paC');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))}", t)   # el <textarea> queda debajo del cuadro de CodeMirror
    for k, c in ARR.items():
        sel(pg, 'paP', k); o = pg.locator('#paC').input_value(); pg.click('#paChk'); a = pill('paTxt'); n = o.replace(*c) if c else o.replace('pinMode(LUZ, OUTPUT)', 'pinMode(LUZ, OUTPUT);').replace('digitalwrite', 'digitalWrite').replace('delay(espera)', 'delay(500)')
        if n == o: bad.append((k, 'sin cambio'))
        escr(n); pg.click('#paChk'); b = pill('paTxt'); m = re.match(r'(\d) de (\d)', b)
        if not m or m.group(1) != m.group(2) or (re.match(r'(\d) de \1', a) if c else a != 'Hay errores de escritura'): bad.append((k, a, b, txt_('paTxt')))
        pg.click('#paRes'); bad += [] if pg.locator('#paC').input_value() == o else [(k, 'no recupera')]
    f = pg.evaluate("(()=>{const t=PRB.ARD.errores[1],q=s=>PRB.carga(s).avisos.map(a=>a.linea),a=t.replace('OUTPUT)','OUTPUT);'),b=a.replace('digitalwrite','digitalWrite');return [q(t),q(a),q(b),PRB.carga(b.replace('espera','500')).ok]})()"); ok(not bad and all(f[:3]) and f[3], f'simulación 4B: los cuatro programas fallan como están y funcionan al corregirlos {bad[:1]} {f}')
    sel(pg, 'paP', 'porche'); escr(pg.locator('#paC').input_value().replace('700', '300')); bad = []
    pon('paV', 120); pg.click('#paRun'); pg.wait_for_timeout(700); a = pg.locator('#paFig').text_content(); pon('paV', 800); pg.wait_for_timeout(800); b = pg.locator('#paFig').text_content(); serie = txt_('paSer'); pg.click('#paStop')
    ok('100 %' in a and '0 %' in b and '100 %' not in b and '120' in serie and '800' in serie, f'simulación 4B: la placa en marcha enciende con 120, apaga con 800 y lo envía por el puerto serie {serie[-20:]!r}')
    bad = []
    for f in 'iwne':
        sel(pg, 'ioF', f); sigue = [CORTE[f] not in r for r in RUTA]
        for i, s in enumerate(sigue): sel(pg, f'io{i}', int(s))
        pg.click('#ioChk'); b1 = pill('ioOut'); sel(pg, 'io0', int(not sigue[0])); sel(pg, 'io5', ''); pg.click('#ioChk'); b2 = pill('ioOut')
        if b1 != '6 de 6' or b2 != '4 de 6' or not txt_('io0R').startswith('✘') or 'Sin responder' not in txt_('io5R'): bad.append((f, b1, b2))
    ok(not bad, f'simulación 4C: cuatro averías y seis servicios {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'robot'); bad = []; est = set()
    casos = [(k, 'rdir', s, v) for k in (0, 1) for s, v in ((4, 15), (2, 25), (6, 40), (8, 60), (5, 30))] + [(0, 'rrrr', 4, 15), (0, 'ridr', 4, 15), (1, 'pdir', 4, 20), (0, 'rdip', 2, 10), (0, 'iiii', 4, 5), (1, 'rdii', 3, 20), (0, 'drrr', 5, 5), (0, 'iddr', 4, 5)]
    for k, r, s, v in casos:
        pg.evaluate("([k,r,s,v])=>{const p=(i,x)=>{document.getElementById(i).value=x};p('roK',k);[...r].forEach((c,i)=>p('ro'+i,c));p('roS',s);p('roV',v);document.getElementById('roK').dispatchEvent(new Event('input'));document.getElementById('roEnd').click()}", [k, r, s, v])
        e, t, a, d = robot(k, r, s, v); est.add(e)
        if pill('roTxt') != e or not cmp(kv(pg, 'roKp'), [max(0, a) * 100, t, d], [.51, .051, .051]): bad.append(((k, r, s, v), kt(pg, 'roKp'), e, t, a, d))
    ok(not bad and {'Vuelta completa', 'Se ha salido', 'Se ha parado'} <= est, f'simulación 5A: {len(casos)} recorridos del robot frente al modelo en Python {sorted(est)} {bad[:1]}')
    pg.click('#roRes'); pg.click('#roRun'); e = pill('roTxt'); [sel(pg, f'ro{i}', x) for i, x in enumerate('rdir')]; pg.click('#roRun'); ok(e == 'Se ha salido' and pill('roTxt') == 'Vuelta completa', 'simulación 5A: con todo «recto» se sale; con la regla correcta completa la vuelta')
    bad = []; f2 = lambda x: dc(x, 2) if not isinstance(x, str) else x
    for k, (cs, bien, progs) in enumerate(BUGS):
        sel(pg, 'buK', k); buenos = []
        for j, pr in enumerate(progs):
            sel(pg, 'buF', '' if j == 0 else j - 1); fil = [r.split('\t') for r in pg.locator('#buTab tbody tr').all_inner_texts()]; res = [pr(c) for c in cs]; exp = [bien(c) for c in cs]; good = [r == e for r, e in zip(res, exp)]
            for c, x, r, e, g in zip(cs, fil, res, exp, good):
                if x[1] != ', '.join(map(f2, e)) or x[2].startswith('✔') != g or (r is None) != ('no termina' in x[2]) or (r is not None and x[2][2:] != (', '.join(map(f2, r)) or 'nada')): bad.append((k, j, c, x, r))
            t = pill('buTxt'); esp = f'Falla en {len(cs) - sum(good)} de {len(cs)}' if j == 0 else 'Error cazado' if all(good) else 'Todavía falla'
            if t != esp: bad.append((k, j, t, esp))
            if all(good): buenos.append(j)
        if buenos != [BUENO[k]]: bad.append((k, 'soluciones', buenos))
    ok(not bad, f'simulación 5B: seis programas con sus 30 versiones; un solo cambio arregla cada uno {bad[:2]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        n, l = R_(3, 24), U(5, 80, 1); setc(c1n=str(n), c1l=cm(l)); bad += [] if cmp(bolds('c1o'), [360 / n, n * l], [.0051, .0051]) else [('c1', txt_('c1o'))]
        a, p_ = R_(-5, 10), R_(1, 7); b = a + R_(0, 60); L_ = list(range(a, b + 1, p_)); setc(c2a=str(a), c2b=str(b), c2p=str(p_)); bad += [] if cmp(bolds('c2o'), [len(L_), L_[-1], sum(L_)], [0, 0, 0]) else [('c2', a, b, p_, txt_('c2o'))]
        l = R_(0, 1023); setc(c3l=str(l)); t = pg.locator('#c3o b').all_inner_texts(); bad += [] if cmp([num(x) for x in t[:2]], [l * 5 / 1023, l / 10.23], [.0051, .051]) and t[2] == ('encendida' if l < 300 else 'apagada') else [('c3', l, t)]
        q = R_(0, 100); setc(c4p=str(q)); v = (q * 255 + 50) // 100; bad += [] if cmp(bolds('c4o'), [q * 2.55, v, v / 2.55], [.0051, 0, .0051]) else [('c4', q, txt_('c4o'))]
        d, r, s = U(3, 12, 1), R_(10, 300), R_(10, 900); setc(c5d=cm(d), c5r=str(r), c5s=str(s)); u = math.pi * d; bad += [] if cmp(bolds('c5o'), [u, u * r / 60, s * 60 / u / r], [.0051] * 3) else [('c5', txt_('c5o'))]
        t = R_(5, 90); a = R_(0, t); u = R_(0, 900); setc(c6a=str(a), c6t=str(t), c6u=str(u)); bad += [] if cmp(bolds('c6o'), [a / t * 100, (t - a) * u / t], [.051, .051]) else [('c6', txt_('c6o'))]
    for k, i in [(dict(c1n='2'), 'c1o'), (dict(c2p='0'), 'c2o'), (dict(c3l='1024'), 'c3o'), (dict(c4p='101'), 'c4o'), (dict(c5d='x'), 'c5o'), (dict(c6a='999'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in txt_(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = []
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; niv.append(pg.locator('#teoriaApp p.muted .niv').first.inner_text() if pg.locator('#teoriaApp p.muted .niv').count() else '')
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 14, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv[1:14] == [{'1': 'Base · 1.º', '3': 'Ampliación · 3.º'}[x] for x in '1113133133131'] and all(f'Saber C.0{k}' in todo for k in range(1, 6)) and 'PAU' not in todo and '017' in todo, f'teoría: nivel de cada apartado, los cinco saberes y el teléfono de ayuda, sin nombrar la PAU {niv}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k)
    ia = [sum(vecino(E, m)[1] == {c} for c, m in TE) for E in EJ]; txt = abre('ia'); ok(f'{ia[1]}aciertosde12' in txt and f'{ia[2]}aciertosde12' in txt, f'teoría: las notas de la máquina son las del modelo {ia}')
    txt = abre('mover'); ok(f'{D_(math.pi * 6.5)}cm/s' in txt and '1,5cmsinmirar' in txt and '6cm' in txt and sum(range(10, 90, 10)) == 360 and '360cm' in abre('variables') and porche(240, 80, True)[2] == 2 and porche(240, 0, True)[3] == 'Parpadea', 'teoría: rueda, distancia a ciegas, caracol y margen de la luz')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    def cambios(l, enc, apa):
        on = False; n = 0; s = []
        for x in l: a = on; on = True if enc(x) else False if apa(x) else on; n += a != on; s.append(on)
        return n, s
    T_ = [19.5, 20.5] * 3; c1 = cambios(T_, lambda x: x < 20, lambda x: x >= 20)[0]; c2 = cambios(T_, lambda x: x < 19, lambda x: x > 21)[0]; L4 = [420, 310, 290, 305, 280]; c4, s4 = cambios(L4, lambda x: x < 300, lambda x: x >= 300); u = math.pi * 6
    enc = [x for x, s in zip(L4, s4) if s]
    exp = [f':{c1}cambios', f':{c2}cambios', f'={360 // 5}°', f'={5 * 40}cm', '10bloques', '3bloques', f'={sum(range(10, 101, 10))}cm', f'={70 + 50}', f'={120 - 30}', f'={100 - 30}', f'={3400 // 40}%', f'={6 * 200 // 40}fallos', f'Con{enc[0]}ycon{enc[1]}', f':{c4}cambios', f'={24 * 60 // 10}mensajes', f'={D_(144 * 50 / 1000)}kB', f'={3 * 60 // 10}mensajes', f'={210 // 15}s', f'={D_(u)}cm', f'{D_(u * 1.5)}cm/s', f'={D_(200 / (u * 1.5))}s', f'={D_(u * .15)}cm']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and pasillo((0, 0, 1), 250, 1, 0) == 1 and pasillo((0, 0, 1), 300, 1, 1) == 0, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); exp = [f'={360 // 8}°', f'={5 * 2}órdenes', f'={5 * 10}cm', f'={2 ** 3}casos', f'={80 + 40}', f'={4500 // 60}%', f'={15 * 200 // 60}fallos', f'={D_(512 * 5 / 1023, 1)}V', f'={30 // 10}cm']; miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: 8 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id],#{s} textarea[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
    sin = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars).filter(v=>!LAB.help.V[v])"); ok(not bad and not sin, f'ayudas: cada control tiene ficha y aparece en la ayuda de su simulación, sin sobrantes {bad} {sin[:3]}')
    bad = []
    for q in ['teoria'] + SIMS + ['general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) >= 75 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in SIMS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    def serie_(a, enc, apa): n, s = cambios(a, enc, apa); return sum(s), n
    CASOS = [('algoritmos', 0, lambda a: (2 ** a[0], 2 ** a[0] * a[1])), ('algoritmos', 1, lambda a: (a[0] - a[1], a[0] + 1)), ('algoritmos', 2, lambda a: serie_(a[2:], lambda x: x < 19, lambda x: x > 21)),
             ('dibujar', 0, lambda a: (360 / a[0], a[0] * a[1])), ('dibujar', 1, lambda a: (a[0] * a[1], a[1] + 1)), ('dibujar', 2, lambda a: ((l := [a[0] + k * a[2] for k in range(int(a[1]))])[-1], sum(l))),
             ('appia', 0, lambda a: (a[0] + a[1] * a[2], min(a[3], a[0] + a[1] * a[2]))), ('appia', 1, lambda a: (100 * a[0] / a[1], a[2] * (a[1] - a[0]) / a[1])), ('appia', 2, lambda a: (min(range(3), key=lambda i: a[2 + i]) + 1, 4 * (25 - min(a[2:5])))),
             ('control', 0, lambda a: serie_(a[1:], lambda x: x < a[0], lambda x: x >= a[0])), ('control', 1, lambda a: (a[0] + a[1], cambios(a[2:], lambda x: x < a[0], lambda x: x >= a[0] + a[1])[0])), ('control', 2, lambda a: (1440 / a[0], 1.44 * a[1] / a[0])),
             ('robot', 0, lambda a: (a[0] / a[1], a[0] / a[1] * a[2])), ('robot', 1, lambda a: (math.pi * a[0], math.pi * a[0] * a[1] / 60)), ('robot', 2, lambda a: (a[0] + a[1] * a[2], a[2])),
             ('calculos', 0, lambda a: (a[0] * a[3] / a[2], 100 * a[0] / a[2])), ('calculos', 1, lambda a: (v := (int(a[0]) * 255 + 50) // 100, 255 - v)), ('calculos', 2, lambda a: (len(l := range(int(a[0]), int(a[1]) + 1, int(a[2]))), sum(l)))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(8):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); tx = re.sub(r'<span class="niv.*?</span>', '', c['t']); tx = tx.split('(1, aro')[0] + tx.split('raya)')[-1] if '(1, aro' in tx else tx.split('?')[0] if (q, i) in (('algoritmos', 2), ('control', 0), ('control', 1)) else tx.split('(1 kB')[0]; a = n1(re.sub(r'<[^>]+>', '', tx)); vistos += 1
            try: e = f(a)
            except Exception as x: e = repr(x); bad.append((q, i, a, e)); break
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 144, f'retos: las soluciones de los 18 generadores, recalculadas a partir del enunciado {bad[:2]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_prg_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Programación y robótica' in t and '5.1, 5.2 y 5.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="programacion-robotica/"]').count() == 1, 'portal de TECD: el laboratorio de programación y robótica está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_prg_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_programacion-robotica_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'robot')
    ok(not ferr and f.locator('#buTab tbody tr').count() == 3, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de programación y robótica de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
