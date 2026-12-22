"""Pruebas del laboratorio RA1 de Digitalización aplicada a los sectores productivos (src/dasp/digitalizacion):
motor frente a modelos independientes en Python (retorno de digitalizar un proceso; clasificaciones; disponibilidad en serie
y con un equipo duplicado; cartera de tecnologías con requisitos y búsqueda de la mejor; caudal, retraso y nivel de decisión;
caminos en tres organizaciones de red; cadena de seis etapas), calculadora, teoría, banco, ayudas, tests, retos, portal con la
etiqueta «RA», fuentes de consulta, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from itertools import combinations
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8882
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/digitalizacion/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(1665)
# ---------------- modelos independientes (no usan dig.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
def proceso(N, tp, tt, ep, td, ed, tc, ch, inv, cu, Y):
    papel = N * (tp + tt) / 60 + N * ep / 100 * tc / 60; dig = N * td / 60 + N * ed / 100 * tc / 60
    am = (papel - dig) * ch - cu
    return [papel, dig, papel - dig, N * ep / 100, N * ed / 100, am, inv / am if am > 0 else None, 12 * Y * am - inv]
CASOS = 'zdtzdt'; ELEM = ['ot', 'it', 'ot', 'it', 'ot', 'it', 'fr', 'ot', 'it', 'fr']
def dispo(eq, red, H, c):
    A = [1 - r / (b + r) for b, r in eq]
    if red >= 0: A[red] = A[red] * (2 - A[red])
    s = A[0] * A[1] * A[2]; return [100 * a for a in A] + [100 * s, H * (1 - s), H * (1 - s) * c]
TEC = {'sen': (12, 3, ''), 'sca': (18, 6, 'sen'), 'mes': (30, 14, 'sca'), 'gem': (25, 8, 'sca'), 'gma': (10, 5, ''), 'pre': (15, 9, 'sen gma'),
       'erp': (28, 9, ''), 'crm': (8, 3, ''), 'bi': (9, 4.5, 'erp'), 'por': (14, 6, 'erp crm'), 'int': (12, 10, 'mes erp')}
PLANTA, NEGOCIO = {'sen', 'sca', 'mes', 'gem', 'gma', 'pre'}, {'erp', 'crm', 'bi', 'por'}
def cartera(s, Y):
    act = set()
    while True:   # punto fijo: se activan las que ya tienen activos sus requisitos
        n = {t for t in s if set(TEC[t][2].split()) <= act}
        if n == act: break
        act = n
    c = sum(TEC[t][0] for t in s); b = sum(TEC[t][1] for t in act)
    return dict(c=c, cp=sum(TEC[t][0] for t in s if t in PLANTA), cn=sum(TEC[t][0] for t in s if t in NEGOCIO), b=b, pay=c / b if b else None, v=Y * b - c, falta=set(s) - act)
def mejor(P, Y):
    v = [(cartera(s, Y)) for k in range(12) for s in combinations(TEC, k)]
    v = [x for x in v if x['c'] <= P and not x['falta']]; m = max(x['v'] for x in v); return m, min(x['c'] for x in v if abs(x['v'] - m) < 1e-9)
def flujo(m, v, B, T1, T2, T3, T4):
    bits = m * v * B * 8; R = [T1 / 1000, T1 / 1000 + T2, T1 / 1000 + T2 + 60 * T3, T1 / 1000 + T2 + 60 * T3 + 3600 * T4]
    return [bits * 1000 / T1 / 1000, bits / T2 / 1000, 3 * bits / (60 * T3), 5 * m * B * 8 / (3600 * T4), 60 * T3 * 1000 / T1 / 3, m * v * B * 365 * 86400 / T2 / 1e9], R
PLAZO = {'eje': .05, 'vel': .5, 'avi': 60, 'rep': 7200, 'fac': 172800}; NIV = ['Autómata (nivel 1)', 'SCADA (nivel 2)', 'MES (nivel 3)', 'ERP (nivel 4)']
NOD = ['rem', 'pc', 'erp', 'his', 'sca', 'plc', 'rob']; IT, OT = {'rem', 'pc', 'erp'}, {'sca', 'plc', 'rob'}
def aristas(q):
    if q == 'plana': return {(a, b) for a in NOD for b in NOD if a != b}
    z2 = OT | {'his'} if q == 'fw' else OT
    e = {(a, b) for z in (IT, z2) for a in z for b in z if a != b}
    return e | ({('erp', 'sca'), ('sca', 'erp')} if q == 'fw' else {(a, 'his') for a in ('rem', 'pc', 'erp', 'sca')})
def saltos(q, a):   # distancias por relajación repetida (Bellman-Ford), no por anchura
    d = {a: 0}; E = aristas(q)
    for _ in NOD:
        for x, y in E:
            if x in d and d[x] + 1 < d.get(y, 99): d[y] = d[x] + 1
    return d
ETA = [(1, 6, 4), (2, 8, 3), (2, 16, 3), (12, 10, 5), (2, 6, 2), (3, 8, 3)]
def cadena(on, fe, fr, tr, Dd, h):
    val = sum(e[0] for e in ETA); esp = sum(e[1] * (fe / 100 if i in on else 1) for i, e in enumerate(ETA)); k = sum(i in on and i + 1 in on for i in range(5))
    tras = k * .1 + (5 - k) * tr; L = val + esp + tras; bien = math.prod(1 - e[2] / 100 * (fr / 100 if i in on else 1) for i, e in enumerate(ETA)); L0 = 22 + 54 + 5 * tr
    return [L, val, esp, tras, val / L * 100, Dd * L / h, (1 - bien) * 100, (L0 - L) / L0 * 100], k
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
def seg(t):   # «1,01 s», «5,02 min», «24,08 h» o «10 ms» → segundos y tolerancia del redondeo
    u = t.split()[-1]; f = {'ms': .001, 's': 1, 'min': 60, 'h': 3600}[u]; return num(t) * f, f * (.51 if u == 'ms' else .0051)
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
SIMS = ['proceso', 'entornos', 'tecnologias', 'conexion', 'cadena', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    # ---- simulación 1
    tab(pg, 'proceso'); bad = []; P1 = ['prN', 'prTp', 'prTt', 'prEp', 'prTd', 'prEd', 'prTc', 'prCh', 'prInv', 'prCu', 'prY']; no = 0
    for _ in range(40):
        a = rangos(pg, P1); e = proceso(*a.values()); g = kv(pg, 'prKp'); t = kt(pg, 'prKp'); no += e[6] is None
        if not cmp(g, e, [.0051, .0051, .0051, .051, .051, .0051, .0051, .0051]) or (e[6] is None) != (t[6] == 'No se recupera'): bad.append((a, g, e))
    ok(not bad and 0 < no < 40, f'simulación 1: 40 procesos (horas, errores, ahorro, recuperación y resultado; {no} sin recuperación) {bad[:1]}')
    pg.click('#prRes'); ok(cmp(kv(pg, 'prKp'), [73, 22, 51, 24, 6, 1032, 8.72, 28152], [0, 0, 0, 0, 0, 0, .001, 0]), 'simulación 1: ejemplo del taller (51 h liberadas, 8,72 meses)')
    def clasif(pre, clave, n):
        for i, c in enumerate(clave): sel(pg, f'{pre}{i}', c)
        pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]; sel(pg, f'{pre}0', otra); sel(pg, f'{pre}1', ''); limpio = pg.locator(f'#{pre}Out').inner_text() == ''
        pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    ok(clasif('cs', CASOS, 6), 'simulación 1: las seis situaciones se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    # ---- simulación 2
    tab(pg, 'entornos'); ok(clasif('el', ELEM, 10), 'simulación 2: los diez equipos y departamentos se corrigen bien')
    bad = []
    for k in range(40):
        red = k % 4 - 1; sel(pg, 'dsRed', red); a = rangos(pg, ['dsB1', 'dsR1', 'dsB2', 'dsR2', 'dsB3', 'dsR3', 'dsH', 'dsC']); e = dispo([(a[f'dsB{i}'], a[f'dsR{i}']) for i in (1, 2, 3)], red, a['dsH'], a['dsC']); g = kv(pg, 'dsKp')
        peor = ['Autómata', 'Red industrial', 'Servidor'][min(range(3), key=lambda i: e[i])]
        if not cmp(g, e, [.000051] * 4 + [.0051, .0051]) or kt(pg, 'dsKp')[6] != peor: bad.append((red, a, g, e, peor))
    ok(not bad, f'simulación 2: 40 cadenas en serie con y sin equipo duplicado (disponibilidad, parada, coste y punto débil) {bad[:1]}')
    pg.click('#dsRes'); c0 = kv(pg, 'dsKp')[5]; sel(pg, 'dsRed', 2); ok(close(c0, 12420.1, 0, .01) and kv(pg, 'dsKp')[5] < c0 / 10, 'simulación 2: duplicar el servidor reduce más de diez veces el coste de las paradas del ejemplo')
    # ---- simulación 3
    tab(pg, 'tecnologias'); bad = []; inc = 0
    def ponc(s): [marca(pg, 'te_' + t, t in s) for t in TEC]
    for k in range(40):
        s = [t for t in TEC if random.random() < .5]; ponc(s); a = rangos(pg, ['teP', 'teY']); e = cartera(s, a['teY']); g = kv(pg, 'teKp'); t = pg.locator('#teTxt').inner_text(); inc += bool(e['falta'])
        estado = 'Elige al menos' if not s else 'Faltan requisitos' if e['falta'] else 'Fuera de presupuesto' if e['c'] > a['teP'] else 'Cartera viable'
        if not cmp(g, [e['c'], e['cp'], e['cn'], e['b'], e['pay'], e['v']], [0, 0, 0, 0, .0051, .051]) or estado not in t: bad.append((s, a, g, e, t))
    ok(not bad and inc, f'simulación 3: 40 carteras (coste por zona, beneficio con requisitos, recuperación, valor y aviso; {inc} con requisitos sin cumplir) {bad[:1]}')
    bad = []
    for P, Y in [(90, 5), (60, 3), (40, 4), (120, 5), (180, 8), (10, 8), (30, 1), (75, 2), (100, 6)]:
        setv(pg, 'teP', P); setv(pg, 'teY', Y); pg.click('#teBest'); g = kv(pg, 'teKp'); m, c = mejor(P, Y)
        s = [t for t in TEC if pg.is_checked('#te_' + t)]; e = cartera(s, Y)
        if not (close(g[5], m, 0, .051) and close(g[0], c, 0, .051) and not e['falta'] and close(e['v'], m)): bad.append((P, Y, g, m, c, s))
        if not s and 'Ninguna compensa' not in pg.locator('#teTxt').inner_text(): bad.append((P, Y, 'vacía'))
    ok(not bad, f'simulación 3: la mejor cartera coincide con la búsqueda exhaustiva independiente en 9 casos {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'conexion'); bad = []; vistos = set()
    for k in range(40):
        T4 = random.choice([1, 4, 8, 24]); f = list(PLAZO)[k % 5]; sel(pg, 'flT4', T4); sel(pg, 'flF', f); a = rangos(pg, ['flM', 'flV', 'flB', 'flT1', 'flT2', 'flT3']); e, R = flujo(*a.values(), T4); g = kv(pg, 'flKp'); t = kt(pg, 'flKp')
        n = [i for i in range(4) if R[i] <= PLAZO[f] + 1e-9]; d = NIV[n[-1]] if n else 'Ningún nivel'; vistos.add(d); (x, tx), (y, ty) = seg(t[6]), seg(t[7])
        if not cmp(g, e, [.0051, .00051, .0051, .00051, .51, .0051]) or not close(x, R[3], 0, tx) or not close(y, R[3] / 2, 0, ty) or t[8] != d: bad.append((a, T4, f, t, e, R, d))
    ok(not bad and len(vistos) == 5, f'simulación 4: 40 flujos (caudal en 4 niveles, reducción, histórico, retrasos y nivel de decisión; salen los {len(vistos)} resultados posibles) {bad[:1]}')
    bad = []
    for q in ['plana', 'fw', 'dmz']:
        sel(pg, 'rdQ', q)
        for a in NOD:
            sel(pg, 'rdA', a); d = saltos(q, a); pr = random.choice(range(5, 101, 5)); setv(pg, 'rdP', pr)
            for b in NOD:
                sel(pg, 'rdB', b); t = kt(pg, 'rdKp'); g = kv(pg, 'rdKp'); n = d.get(b) if a != b else None
                if t[0] != ('Mismo equipo' if a == b else 'Permitida' if (a, b) in aristas(q) else 'Bloqueada') or t[1] != ('—' if a == b else 'No se llega' if n is None else str(n)) \
                   or not close(g[2], (pr / 100) ** n * 100 if n else 0, 0, .0051) or t[3] != f'{len(d) - 1} de 6' or t[4] != f'{len((set(d) - {a}) & OT)} de {len(OT - {a})}': bad.append((q, a, b, t, n))
    ok(not bad, f'simulación 4: las 147 combinaciones de red, origen y destino (permiso, saltos, probabilidad y alcance) {bad[:1]}')
    ok(not (set(saltos('dmz', 'rem')) & OT) and saltos('fw', 'rem')['plc'] == 3 and not BAD.search(pg.locator('#conexion').inner_text()), 'simulación 4: con la DMZ ninguna conexión de IT llega a la planta; con el cortafuegos hacen falta 3 saltos')
    # ---- simulación 5
    tab(pg, 'cadena'); bad = []; TOL = [.0051, .051, .0051, .0051, .0051, .0051, .0051, .0051]
    def lee(): t = kt(pg, 'caKp'); return [num(x) for x in t]
    for k in range(40):
        on = {i for i in range(6) if random.random() < .55}; [marca(pg, f'ca{i}', i in on) for i in range(6)]; a = rangos(pg, ['caFe', 'caFr', 'caTr', 'caD', 'caH']); e, kk = cadena(on, *a.values()); g = lee()
        if not cmp(g, e, TOL) or f'{kk} de 5 integrados' not in pg.locator('#caKp').inner_text(): bad.append((on, a, g, e))
    ok(not bad, f'simulación 5: 40 cadenas (plazo, esperas, traspasos, eficiencia, pedidos en curso, errores y mejora) {bad[:1]}')
    pg.click('#caRes'); r = [lee()[0]]
    for b in ['caIs', 'caCo', 'caTo']: pg.click('#' + b); r.append(lee()[0])
    ok(r == [96, 79.2, 70.2, 44.1], f'simulación 5: papel, tres islas, tres seguidas y extremo a extremo {r}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(10):
        inv, ah, cu, Y = R(500, 50000), R(1500, 20000), R(0, 1400), R(1, 10); setc(c1i=str(inv), c1a=str(ah), c1c=str(cu), c1y=str(Y)); n = (ah - cu) * Y - inv
        if not cmp(bolds('c1o'), [ah - cu, inv / (ah - cu), n, 100 * n / inv], [.0051, .00051, .0051, .0051]): bad.append(('c1', bolds('c1o')))
        b, r_, H = R(100, 50000), U(.5, 80, 1), R(1000, 8760); setc(c2b=str(b), c2r=cm(r_), c2h=str(H)); u = r_ / (b + r_)
        if not cmp(bolds('c2o'), [100 - 100 * u, H * u, 100 - 100 * u * u], [.000051, .00051, .0000051]): bad.append(('c2', bolds('c2o')))
        l = [U(80, 99.99, 2) for _ in range(R(2, 5))]; setc(c3l='; '.join(map(cm, l))); s = math.prod(x / 100 for x in l); w = min(l) / 100
        if not cmp(bolds('c3o'), [100 * s, 100 * s / w * (1 - (1 - w) ** 2)], [.000051] * 2): bad.append(('c3', l, bolds('c3o')))
        v, B, T = R(1, 2000), R(1, 32), U(.1, 60, 1); setc(c4v=str(v), c4b=str(B), c4t=cm(T))
        if not cmp(bolds('c4o'), [v * B * 8 / T, v * B * 31536000 / T / 1e9], [.0051, .00051]): bad.append(('c4', bolds('c4o')))
        t, L, Dd, h = R(1, 40), R(41, 200), R(1, 50), R(6, 24); setc(c5v=str(t), c5l=str(L), c5d=str(Dd), c5h=str(h))
        if not cmp(bolds('c5o'), [100 * t / L, L / h, Dd * L / h], [.0051, .00051, .0051]): bad.append(('c5', bolds('c5o')))
        n, q, N = R(1, 12), U(0, 20, 1), R(10, 2000); setc(c6n=str(n), c6p=cm(q), c6d=str(N)); P = 1 - (1 - q / 100) ** n
        if not cmp(bolds('c6o'), [100 * P, N * P], [.00051, .0051]): bad.append(('c6', bolds('c6o')))
    for k, i in [(dict(c1i='0'), 'c1o'), (dict(c2b='x'), 'c2o'), (dict(c3l='99; 101'), 'c3o'), (dict(c4t='0'), 'c4o'), (dict(c5v='500'), 'c5o'), (dict(c6n='2,5'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    setc(c1i='1000', c1a='100', c1c='200'); bad += [] if 'no se recupera' in out('c1o') else ['c1 sin retorno']
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 8, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Criterio 1.{c}' in todo for c in 'abcdefg') and 'PAU' not in todo, 'teoría: trabaja los siete criterios (1.a a 1.g) y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    p11 = proceso(600, 6, 4, 10, 2, 1, 15, 20, 12000, 150, 2); p12 = proceso(40, 10, 0, 5, 5, 2, 30, 20, 1, 80, 1); d0 = dispo([(30000, 6), (3000, 15), (1, 0)], -1, 5000, 600); d1 = dispo([(30000, 6), (3000, 15), (1, 0)], 1, 5000, 600)
    c31 = [cartera(s.split(), 5) for s in ('sca mes erp', 'sen sca mes erp', 'sen sca mes erp int')]; A, Bb = cartera(['sen', 'gma', 'pre'], 4), cartera(['erp', 'bi'], 4); f41, r41 = flujo(8, 25, 4, 20, 2, 10, 8)
    papel, todoD = cadena(set(), 40, 25, 4, 10, 8)[0], cadena(set(range(6)), 40, 25, 4, 10, 8)[0]; isl, con = cadena({0, 2, 4}, 40, 25, 4, 10, 8), cadena({0, 1, 2}, 40, 25, 4, 10, 8)
    mil = lambda x, k=0: (lambda e, d: (f'{int(e)}' if len(e) < 5 else f'{e[:-3]}{e[-3:]}') + (',' + d if d else ''))(*(dc(x, k).split(',') + [''])[:2])
    exp = [f'{dc(p11[0], 2)}h', f'{dc(p11[1], 2)}h', f'{dc(p11[5], 2)}€/mes', f'{dc(p11[6], 2)}meses', f'{mil(p11[7])}€', f'{dc(p12[2], 2)}h', f'−{dc(-p12[5], 2)}€/mes', f'{math.ceil(80 / (p12[2] / 40 * 20))}partes',
           f'{dc(d0[0], 4)}%', f'{dc(d0[1], 4)}%', f'{dc(d0[3], 4)}%', f'{dc(d0[4], 2)}h', f'{mil(d0[5], 2)}€', f'{dc(d1[3], 4)}%', f'{mil(d0[5] - d1[5], 2)}€',
           f'{dc(400000 / 4040, 4)}%', f'{dc(8000 * 40 / 4040, 2)}h', f'{dc(400000 / 4004, 4)}%', f'{dc(8000 * 4 / 4004, 2)}h',
           f'{c31[0]["c"]}k€', f'({c31[0]["b"]}k€/año)', f'{c31[1]["c"]}k€', f'{c31[1]["b"]}k€/año', f'{c31[1]["v"]}k€', f'{c31[2]["v"]}k€', f'{A["c"]}k€', f'{A["b"]}k€/año', f'{dc(Bb["b"], 1)}k€/año', f'{A["v"]}k€', f'{dc(Bb["v"], 0)}k€', f'{dc(A["pay"], 2)}años', f'{dc(Bb["pay"], 2)}años',
           f'{dc(f41[0], 2)}kbit/s', f'{dc(f41[1], 2)}kbit/s', f'{dc(f41[5], 2)}GB', f'{dc(r41[1], 2)}s', '40%', f'{saltos("fw", "rem")["plc"]}saltos', f'{dc(.4 ** 3 * 100, 2)}%',
           f'{dc(papel[0], 1)}h', f'{dc(papel[4], 2)}%', f'{dc(papel[5], 0)}pedidos', f'{dc(todoD[0], 1)}h', f'{dc(todoD[5], 2)}pedidos', f'{dc(isl[0][0], 1)}h', f'{dc(con[0][0], 1)}h', f'{isl[1]}de5', f'{con[1]}de5']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); e1 = proceso(300, 8, 5, 8, 4, 2, 20, 22, 9000, 90, 3); u = 24 / 5024
    exp = [f'{dc(e1[0], 2)}h', f'{dc(e1[1], 2)}h', f'{dc(e1[2], 2)}halmes', f'{dc(e1[5], 2)}€/mes', f'{dc(e1[6], 2)}meses', f'{dc(100 - 100 * u, 4)}%', f'{dc(100 - 100 * u * u, 4)}%', f'{dc(12 * 20 * 64 / .01 / 1e6, 3)}Mbit/s', f'{dc(12 * 20 * 64 / 1000, 2)}kbit/s', '12,5%', f'{dc(2200 / 96, 2)}%', '12jornadas', '120pedidos', f'{dc(100 - 100 * .97 ** 5, 2)}%']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: 8 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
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
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_dig_{t}.png'), full_page=True)
    # ---- portal y fuentes
    J = json.load(open(os.path.join(D, 'src/dasp/asignatura.json'), encoding='utf-8')); disp_ = sum(os.path.exists(os.path.join(D, 'src/dasp', l['id'], 'lab.json')) for l in J['labs'])
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tx = pg.locator('main').inner_text(); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(tarj) == disp_ and pg.locator('.pt-card.off').count() == 6 - disp_ and any('Digitalización e IT/OT' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="digitalizacion/"]').count() == 1, f'portal de DASP: {disp_} disponibles y {6 - disp_} próximos')
    ok('RA 1 · Digitalización y entornos IT/OT' in tx and 'Resultados de aprendizaje' in tx and 'Bloque' not in tx and 'saberes básicos' not in tx and '50 horas' in tx and '30 horas' in tx, 'portal de DASP: etiqueta «RA» en lugar de «Bloque», y 50 h del ciclo con 30 h de referencia estatal')
    refs = json.load(open(os.path.join(D, 'src/dasp/consulta.json'), encoding='utf-8'))['referencias']; h = pg.content()
    ok(len(refs) == 6 and all(r['url'].replace('&', '&amp;') in h for r in refs), 'portal de DASP: las seis fuentes de consulta aprobadas están enlazadas')
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(300); tx = pg.locator('main').inner_text(); ok('Bloque A ·' in tx and 'Bloques de saberes básicos' in tx, 'las demás asignaturas conservan «Bloque»')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_dig_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_digitalizacion_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'proceso')
    ok(not ferr and f.locator('#prKp .kv').count() == 8, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de digitalización e IT/OT de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
