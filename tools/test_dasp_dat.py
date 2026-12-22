"""Pruebas del laboratorio RA5 de Digitalización aplicada a los sectores productivos (src/dasp/datos):
motor frente a modelos independientes en Python (ciclo de vida y limpieza de lecturas; volumen, velocidad y variedad; recta de
consumo y avisos; niveles de almacenamiento, crecimiento y copias; medidas de seguridad con presupuesto y datos personales),
calculadora, teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con
`python3 build.py`."""
import itertools, subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8885
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/datos/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(5665)
# ---------------- modelos independientes (no usan dat.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
CICLO = ['cap', 'alm', 'tra', 'uso', 'com', 'arc', 'eli']; PERS = ['no', 'si', 'es', 'si', 'es', 'no', 'si', 'es']; ORDEN = [4, 1, 7, 3, 6, 2, 5]
PERD = [12000, 9600, 2500, 4800]   # pérdida anual esperada sin medidas: secuestro, correo fraudulento, robo y error humano
MED = {'cop': (1800, 's', [30, 100, 80, 15]), 'mfa': (600, 'e', [60, 40, 100, 100]), 'act': (900, 'e', [60, 80, 100, 100]), 'cif': (300, 'e', [100, 100, 25, 100]),
       'seg': (2500, 's', [50, 100, 100, 100]), 'for': (1200, 'g', [70, 50, 80, 60]), 'per': (400, 'g', [80, 90, 100, 60]), 'pla': (1000, 'g', [70, 80, 90, 80])}
def seguridad(s):
    q = list(PERD)
    for m in s: q = [x * f / 100 for x, f in zip(q, MED[m][2])]
    c = sum(MED[m][0] for m in s); return q, c, len({MED[m][1] for m in s})
def volumen(S, F, C, I, K, Dd, M, T):
    a, b, c = S * F * 16 * .0864 / 1000, C * I * 1.44 * K / 1000, Dd / 2000; d = a + b + c; lee = d * 5 / 60
    return [d, d * .365, S * F + C * I / 60 + Dd / 86400, 100 * a / d, 100 * (b + c) / d, lee, max(1, math.ceil(round(lee / T, 9))), M * 1000 / d]
def ajuste(x, y):
    n = len(x); sx, sy, sxy, sxx, syy = sum(x), sum(y), sum(a * b for a, b in zip(x, y)), sum(a * a for a in x), sum(b * b for b in y); dx, dy, dxy = n * sxx - sx * sx, n * syy - sy * sy, n * sxy - sx * sy
    b = dxy / dx; a = (sy - b * sx) / n; return a, b, dxy ** 2 / (dx * dy), math.sqrt(max(0, dy - dxy ** 2 / dx)) / n
def almacen(G, L, C, A, Y): return [.02 * G * C, .01 * G * C + .01 * G * L / 100, .002 * G * C + .02 * G * L / 100], G * (1 + A / 100) ** Y
def copias(G, c, h, R, V):
    n = math.ceil(168 / h) - 1; w = G * (1 + c / 2400 * h * n); return [n, w, w * R, w * R / 100, h, w * 8 / V * 1000 / 3600]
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
SIMS = ['informacion', 'bigdata', 'ciencia', 'guardar', 'seguridad', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    def clasif(pre, clave, n):
        for i, c in enumerate(clave): sel(pg, f'{pre}{i}', c)
        pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]; sel(pg, f'{pre}0', otra); sel(pg, f'{pre}1', ''); limpio = pg.locator(f'#{pre}Out').inner_text() == ''
        pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1
    tab(pg, 'informacion'); ok(clasif('ci', CICLO, 7), 'simulación 1: las siete fases se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []; est = set()
    for k in range(50):
        a = rangos(pg, ['leN', 'leF', 'leL', 'leH']); n, _, lo, hi = a.values(); v, r, i = [random.random() < .6 for _ in range(3)]
        if k % 3 == 0: lo, hi = 150, 210; setv(pg, 'leL', lo); setv(pg, 'leH', hi); v = r = i = True
        for q, b in (('leV', v), ('leR', r), ('leI', i)): marca(pg, q, b)
        if k % 5 == 0: pg.click('#leNew')
        L = [(int(m), None if x == 'vacío' else float(x.replace(',', '.'))) for m, x in (y.split(': ') for y in pg.locator('#leLis').text_content().split('; '))]
        uso, vis = [], set()
        for m, x in L:
            if r and m in vis: continue
            vis.add(m)
            if x is None:
                if not v: uso.append(0)
            elif not i or lo <= x <= hi: uso.append(x)
        buenos = len({m for m, x in L if x not in (None, 0, 999)}); todo0 = [x or 0 for _, x in L]; me = sum(uso) / len(uso) if uso else None; t = kt(pg, 'leKp'); g = kv(pg, 'leKp')
        s_ = math.sqrt(sum((x - me) ** 2 for x in uso) / len(uso)) if uso else None; pl = 'Sin datos' if not uso else 'Información fiable' if abs(me - 180) <= 2 and s_ < 6 else 'Media engañosa'; est.add(pl)
        if len({m for m, _ in L}) != n or not cmp(g, [len(L), len(uso), 100 * buenos / n, sum(todo0) / len(todo0), me], [0, 0, .0051, .0051, .0051]) or (uso and (not close(g[6], s_, 0, .0051) or t[5] != f'{dc(min(uso), 1)} / {dc(max(uso), 1)} °C')) or pg.locator('#leTxt .pill').inner_text() != pl: bad.append((a, (v, r, i), t, me, pl))
    ok(not bad and len(est) >= 2, f'simulación 1: 50 limpiezas leídas de la propia lista de registros (usados, completitud, medias, extremos y dispersión) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'bigdata'); bad = []; est = set()
    for k in range(50):
        a = rangos(pg, ['bdS', 'bdF', 'bdC', 'bdI', 'bdK', 'bdD', 'bdM', 'bdT'])
        if k % 3 == 0: a['bdS'], a['bdF'], a['bdC'] = random.randrange(10, 500, 10), 1, random.randint(0, 1); [setv(pg, q, a[q]) for q in ('bdS', 'bdF', 'bdC')]
        if k % 3 == 1: a['bdC'] = a['bdD'] = 0; [setv(pg, q, 0) for q in ('bdC', 'bdD')]
        e = volumen(*a.values()); y = [e[1] >= 10, e[2] >= 1000, e[4] >= 20]; pl = 'Cerca del big data' if sum(y) >= 2 else 'Todavía no'; est.add(tuple(y))
        if not cmp(kv(pg, 'bdKp'), e, [.0051, .0051, .051, .0051, .0051, .0051, 0, .051]) or pg.locator('#bdTxt .pill').inner_text() != pl or [x.startswith('✔') for x in pg.locator('#bdLis li').all_inner_texts()] != y: bad.append((a, kt(pg, 'bdKp'), e, y))
    ok(not bad and len(est) >= 4, f'simulación 2: 50 plantas (volumen, velocidad, variedad, lectura, equipos y disco; {len(est)} combinaciones de condiciones) {bad[:1]}')
    pg.click('#bdRes'); ok(cmp(kv(pg, 'bdKp'), [155.84, 56.88, 206, .18, 99.82, 12.99, 3, 64.2], [.0051, .0051, .051, .0051, .0051, .0051, 0, .051]), 'simulación 2: ejemplo (155,84 GB al día; tres equipos para leerlo en 5 minutos)')
    # ---- simulación 3
    tab(pg, 'ciencia'); ok(clasif('et', [str(x) for x in ORDEN], 7), 'simulación 3: las siete etapas se corrigen bien')
    bad = []; est = set()
    for k in range(50):
        a = rangos(pg, ['dsB', 'dsE', 'dsR', 'dsF', 'dsK', 'dsP']); sin = k % 2 == 0; marca(pg, 'dsS', sin)
        if k % 4 == 0: pg.click('#dsNew')
        if k % 5 == 0: a['dsF'], a['dsR'] = 200, 5; setv(pg, 'dsF', 200); setv(pg, 'dsR', 5)
        Q = [(int(x), int(y), float(z.replace('.', '').replace(',', '.')), bool(w)) for x, y, z, w in re.findall(r'(\d+): (\d+) piezas, ([\d.,]+) kWh( \(parada\))?', pg.locator('#dsLis').text_content())]
        Q = [q for q in Q if not (sin and q[3])]; tr = [q for q in Q if q[0] <= 30]; nu = [q for q in Q if q[0] > 30]; A, B_, R2, s_ = ajuste([q[1] for q in tr], [q[2] for q in tr]); ex = [q[2] - A - B_ * q[1] for q in nu]; al = [x for x in ex if x > a['dsK'] * s_]; t = kt(pg, 'dsKp'); est.add(len(al) >= 3)
        if not cmp(kv(pg, 'dsKp'), [len(tr), A, B_, R2, s_, a['dsK'] * s_, len(al), sum(al)], [0, .0051, .000051, .000051, .0051, .0051, 0, .051]) or t[6] != f'{len(al)} de {len(nu)}' or len(tr) != (27 if sin else 30) or ('Algo ha cambiado' in pg.locator('#dsTxt').inner_text()) != (len(al) >= 3): bad.append((a, sin, t, (A, B_, R2, s_, len(al), sum(al))))
    ok(not bad and len(est) == 2, f'simulación 3: 50 ajustes leídos de la lista de los 40 días (recta, R², error, límite, avisos y energía de más) {bad[:1]}')
    pg.click('#dsRes'); sucio = kv(pg, 'dsKp')[6]; marca(pg, 'dsS', True); limpio = kv(pg, 'dsKp')[6]; ok(limpio > sucio, f'simulación 3: en el ejemplo, limpiar los datos descubre más días con fuga ({sucio:.0f} → {limpio:.0f})')
    # ---- simulación 4
    tab(pg, 'guardar'); bad = []; est = set(); NV = ['Frecuente', 'Esporádico', 'Archivo']
    for k in range(50):
        a = rangos(pg, ['alG', 'alL', 'alC', 'alA', 'alY']); inm = random.random() < .6; marca(pg, 'alI', inm); c, fin = almacen(*a.values()); v = range(2 if inm else 3); mej = min(v, key=lambda i: round(c[i], 9)); est.add(NV[mej]); t = kt(pg, 'alKp')
        if not cmp(kv(pg, 'alKp'), c + [None, fin, c[mej] * fin / a['alG']], [.0051] * 3 + [0, .51, .0051]) or t[3] != NV[mej]: bad.append((a, inm, t, c, fin))
    ok(not bad and len(est) == 3, f'simulación 4: 50 almacenes (coste por nivel, crecimiento y recomendado) {bad[:1]}')
    bad = []; est = set()
    for k in range(50):
        a = rangos(pg, ['coG', 'coC', 'coH', 'coR', 'coV', 'coN']); c = [True] * 4 if k % 6 == 0 else [random.random() < .6 for _ in range(4)]; [marca(pg, q, b) for q, b in zip(['coS', 'coF', 'coD', 'coP'], c)]
        if k % 6 == 0: a['coN'] = random.randint(3, 5); setv(pg, 'coN', a['coN'])
        q = [a.pop('coN') >= 3] + c; e = copias(*a.values()); pl = 'Copia sólida' if all(q) else 'Frágil ante un secuestro' if not q[3] else 'Copia sin probar' if not q[4] else 'Incompleta'; est.add(pl)
        if kt(pg, 'coKp')[0] != f'1 + {e[0]}': bad.append(('copias', a, kt(pg, 'coKp')))
        if not cmp(kv(pg, 'coKp')[1:], e[1:] + [sum(q)], [.0051, .0051, .0051, 0, .0051, 0]) or pg.locator('#coTxt .pill').inner_text() != pl or [x.startswith('✔') for x in pg.locator('#coLis li').all_inner_texts()] != q: bad.append((a, q, kt(pg, 'coKp'), e, pl))
    ok(not bad and len(est) == 4, f'simulación 4: 50 planes de copias (incrementales, espacio, coste, RPO, RTO y regla 3-2-1 ampliada) {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'seguridad'); ok(clasif('pe', PERS, 8), 'simulación 5: los ocho datos se corrigen bien')
    bad = []; est = set()
    def pon(s): [marca(pg, 'me_' + m, m in s) for m in MED]
    def lee(): return {m for m in MED if pg.evaluate(f"document.getElementById('me_{m}').checked")}
    def kp5(s): q, c, z = seguridad(s); r = sum(q); return [28900, r, c, r + c, 28900 - r - c, 100 - r / 289, z], [0, .0051, 0, .0051, .0051, .0051, 0]
    for k in range(60):
        P = rangos(pg, ['meP'])['meP']; s = {m for m in MED if random.random() < (.2 if k % 2 else .5)}; pon(s); e, ab = kp5(s); pl = None if not s else 'Fuera de presupuesto' if e[2] > P else 'Defensa incompleta' if e[6] < 3 else 'Defensa en profundidad'; est.add(pl); w = pg.locator('#meTxt .pill')
        if not cmp(kv(pg, 'meKp'), e, ab) or (w.inner_text() if w.count() else None) != pl: bad.append((P, s, kt(pg, 'meKp'), e, pl))
    ok(not bad and len(est) >= 4, f'simulación 5: 60 combinaciones de medidas (pérdida, coste, ahorro, reducción y ámbitos) {bad[:1]}')
    bad = []
    for P in [0, 300, 900, 2000, 3000, 4300, 6000, 10000]:
        setv(pg, 'meP', P); pg.click('#meBest'); s = lee(); e, ab = kp5(s); top = min(kp5(c)[0][3] for n in range(9) for c in itertools.combinations(MED, n) if kp5(c)[0][2] <= P)
        if not close(e[3], top, 0, 1e-6) or e[2] > P or not cmp(kv(pg, 'meKp'), e, ab): bad.append((P, s, e[3], top))
    ok(not bad, f'simulación 5: el botón encuentra el menor coste total con ocho presupuestos (256 combinaciones) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(10):
        n, b, f = R(1, 900), R(1, 64), U(.1, 100, 1); setc(c1n=str(n), c1b=str(b), c1f=cm(f)); q = n * b * f
        if not cmp(bolds('c1o'), [q, q * 8.64e-5, q * 3.1536e-5], [.0051, .000051, .000051]): bad.append(('c1', bolds('c1o')))
        T, v, h = U(.1, 50, 1), R(20, 900), U(.2, 20, 1); setc(c2t=cm(T), c2v=str(v), c2h=cm(h)); t = T * 1e6 / v / 3600
        if not cmp(bolds('c2o'), [t, math.ceil(round(t / h, 9))], [.00051, 0]): bad.append(('c2', bolds('c2o')))
        n = R(3, 7); x, y = random.sample(range(1, 900), n), random.sample(range(1, 900), n); setc(c3x='; '.join(map(str, x)), c3y='; '.join(map(str, y))); A, B_, R2, _s = ajuste(x, y)
        if not cmp(bolds('c3o'), [B_, A, R2], [.000051] * 3): bad.append(('c3', bolds('c3o'), (A, B_, R2)))
        G, r, Y = R(1, 9000), U(0, 90, 1), R(0, 12); setc(c4g=str(G), c4r=cm(r), c4y=str(Y)); w = (1 + r / 100) ** Y
        if not cmp(bolds('c4o'), [G * w, w], [.0051, .00051]): bad.append(('c4', bolds('c4o')))
        G, c, n, v = R(1, 5000), U(0, 15, 1), R(0, 30), R(10, 1000); setc(c5g=str(G), c5c=cm(c), c5n=str(n), c5v=str(v)); e = G + n * G * c / 100
        if not cmp(bolds('c5o'), [e, e * 8 / v / 3.6], [.0051, .00051]): bad.append(('c5', bolds('c5o')))
        P, f, r, c = R(100, 90000), U(.01, 3, 2), R(0, 100), R(0, 5000); setc(c6p=str(P), c6f=cm(f), c6r=str(r), c6c=str(c)); a = P * f
        if not cmp([num(x.replace('−', '-')) for x in pg.locator('#c6o b').all_inner_texts()], [a, a - a * r / 100, a * r / 100 - c], [.0051] * 3): bad.append(('c6', out('c6o')))
    for k, i in [(dict(c1n='0'), 'c1o'), (dict(c2v='0'), 'c2o'), (dict(c3y='1; 2'), 'c3o'), (dict(c4g='x'), 'c4o'), (dict(c5n='-1'), 'c5o'), (dict(c6r='101'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 15 and not bad and figs >= 6, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Criterio 5.{c}' in todo for c in 'abcdefghi') and 'PAU' not in todo, 'teoría: trabaja los nueve criterios (5.a a 5.i) y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); D_ = lambda x, k=2: dc(x, k)
    cam, sen = 2 * 20 * 1440 * .5 / 1000, 50 * 10 * 16 * 86400 / 1e9; A, B_, _, _ = ajuste([400, 600, 800], [510, 590, 700]); al, fin = almacen(3000, 5, 2, 20, 4); cp = copias(400, 3, 12, 3, 100); sg, cs, _ = seguridad(['cop', 'mfa'])
    exp = [f'{D_((179 + 181 + 181 + 999 + 183 + 177) / 7)}°C', f'{D_((179 + 181 + 183 + 177) / 4)}°C', f'{D_(400 / 6)}%', f'{D_(sen)}GB', f'{D_(cam)}GB', f'{D_(100 * cam / (cam + sen))}%', f'{D_((cam + sen) * .365)}TB', f'{D_(6e6 / 200 / 3600)}h', f'{math.ceil(6e6 / 200 / 3600)}equipos',
           f'{D_(300 + 400)}kWh', '90kWh', '45kWh', '900kWh', f'{D_(900 * .15)}€', f'{D_(B_, 4)}kWh/pieza', f'{D_(A)}kWh', f'{D_(A + 1000 * B_)}kWh'] + [f'{D_(x)}€' for x in al] + [f'{D_(fin)}GB', f'{cp[0]}incrementales', f'{D_(cp[1])}GB', f'{D_(cp[2])}GB', f'{D_(cp[5])}h'] + [f'{D_(x)}€' for x in sg] + [f'{D_(28900 - sum(sg) - cs)}€/año', 'lunesalas18:00']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'{50 * 16 * 10}B/s', f'{D_(8000 * 86400 / 1e9, 4)}GB', '8,33h', '9equipos', '90kWh', f'{D_(3000 * 1.2 ** 4)}GB', '11horas', f'{D_(60000 * .2)}€/año', f'{D_(12000 * .7 - 1800)}€/año']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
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
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_dat_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Datos y su protección' in t and 'RA 5 ·' in t and '5.a a 5.i' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="datos/"]').count() == 1, 'portal de DASP: el laboratorio del RA5 está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_dat_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_datos_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'seguridad')
    ok(not ferr and f.locator('#meKp .kv').count() == 7, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de datos y su protección de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
