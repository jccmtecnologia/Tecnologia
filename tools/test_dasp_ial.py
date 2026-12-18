"""Pruebas del laboratorio RA4 de Digitalización aplicada a los sectores productivos (src/dasp/ia):
motor frente a modelos independientes en Python (perceptrón reentrenado a partir de las piezas en pantalla; inspección con
umbral y coste de los errores; velocidad de corte frente al óptimo analítico de Taylor; curva de aprendizaje y rentabilidad;
modelo de lenguaje leído del texto visible), calculadora, teoría, banco, ayudas, tests, retos, portal, versión de un solo
archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8886
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/ia/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(4665)
# ---------------- modelos independientes (no usan ial.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
USOS = ['ver', 'pre', 'opt', 'len', 'pre', 'ver', 'opt', 'len']; LENG = ['py', 'cp', 'sq', 'r', 'js', 'st']
def perceptron(L, pasadas):   # en centésimas, con enteros: evita diferencias de coma flotante salvo el signo exacto del cero
    w = [0, 0, 0]; e = None
    for _ in range(pasadas):
        e = 0
        for a, b, y in L:
            r = 1 if w[0] * a + w[1] * b + w[2] * 10000 >= 0 else 0
            if r != y: e += 1; w = [w[0] + (y - r) * a, w[1] + (y - r) * b, w[2] + (y - r)]
    return w, e
def acierta(w, L): return 100 * sum((1 if w[0] * a + w[1] * b + w[2] * 10000 >= 0 else 0) == y for a, b, y in L) / len(L)
def Q(z): return .5 * math.erfc(z / math.sqrt(2))
def camara(U, S, P, t, cf, cn):
    s, f = Q((U - 50 - S / 2) / 12), Q((U - 50 + S / 2) / 12); malas = P * t / 100; fp, fn = (P - malas) * f, malas * (1 - s); return 100 * s, 100 * f, fp, fn, fp * cf + fn * cn + 20
def corte(v, C, n, m, tc, ch):
    t = math.pi * 50 * 100 / (200 * v); T = (C / v) ** (1 / n); u = t / T; return t, T, m * (t + .5) + u * (m * tc + ch), 60 / (t + .5 + u * tc)
def optima(C, n, m, tc, ch): return C / ((1 / n - 1) * (tc + ch / m)) ** n   # derivada nula del coste por pieza
def renta(N, q, c, A, be, H, V, F, Y):
    base = A - (A - 50) * (100 / N) ** be; a = 50 + (base - 50) * (1 - q / 50); ing = max(0, a - H) * V * Y; d, f = N * c, F + F * .15 * Y; return a, a - H, ing, d, f, ing - d - f, 100 * (ing - d - f) / (d + f)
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
SIMS = ['aprender', 'inspeccion', 'optimizar', 'rentable', 'lenguaje', 'calculos']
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
    tab(pg, 'aprender'); ok(clasif('us', USOS, 8), 'simulación 1: los ocho usos se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []; est = set()
    def piezas(i): return [(round(float(a.replace(',', '.')) * 100), round(float(b.replace(',', '.')) * 100), int(c == 'D')) for a, b, c in re.findall(r'\(([\d,]+); ([\d,]+)\) ([BD])', pg.locator('#' + i).text_content())]
    for k in range(50):
        if k % 2: pg.click('#apNew')
        a = rangos(pg, ['apN', 'apM', 'apK']); K = a['apK']
        if k % 7 == 0: K = 0; setv(pg, 'apK', 0)
        if k % 7 == 3 and K < 30: pg.click('#apUna'); K += 1
        L, N_ = piezas('apLis'), piezas('apLis2'); w, e = perceptron(L, K); t = kt(pg, 'apKp'); pl = 'Sin entrenar' if not K else 'Ya no corrige' if e == 0 else 'Sigue corrigiendo'; est.add(pl)
        if len(L) != a['apN'] or len(N_) != 40 or sum(y for *_, y in N_) != 20 or not cmp(kv(pg, 'apKp'), [w[0] / 100, w[1] / 100, w[2], e, acierta(w, L), acierta(w, N_)], [.00051, .00051, 0, 0, .0051, .0051]) or pg.locator('#apTxt .pill').inner_text() != pl: bad.append((a, K, t, w, e))
    ok(not bad and len(est) == 3, f'simulación 1: 50 entrenamientos repetidos con las piezas de la lista (pesos, correcciones y aciertos) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'inspeccion'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['inU', 'inS', 'inP', 'inT', 'inF', 'inN', 'inH', 'inC', 'inI']); U, S_, P, t, cf, cn, hh, ch, inv = a.values()
        if k % 2: U = random.randint(40, 65); setv(pg, 'inU', U)
        if k % 5 == 0: pg.click('#inBest'); U = pg.evaluate("+document.getElementById('inU').value")
        e = camara(U, S_, P, t, cf, cn); act = P * (1 - t / 100) * .01 * cf + P * t / 100 * (1 - hh / 100) * cn + ch; ah = (act - e[4]) * 220; todos = [camara(u, S_, P, t, cf, cn)[4] for u in range(101)]; mj = min(todos); T_ = kt(pg, 'inKp'); g = kv(pg, 'inKp')
        pl = 'No compensa' if ah <= 0 else 'Bien ajustada' if abs(U - g[6]) <= 1 else 'Demasiado estricta' if U < g[6] else 'Demasiado permisiva'; est.add(pl)
        if not cmp(g, list(e) + [act], [.0051] * 6) or not close(todos[int(g[6])], mj, 1e-6, 1e-6) or (T_[7] == 'Nunca') != (ah <= 0) or (ah > 0 and not close(g[7], inv / ah * 12, 1e-6, .051)) or pg.locator('#inTxt .pill').inner_text() != pl or (k % 5 == 0 and U != g[6]): bad.append((a, U, T_, e, act, pl))
    ok(not bad and len(est) == 4, f'simulación 2: 60 cámaras (detección, falsas alarmas, costes, mejor umbral de 101 y recuperación) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'optimizar'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['opV', 'opN', 'opC', 'opE', 'opM', 'opT', 'opH', 'opQ']); v, N, *o_, q = a.values(); t = kt(pg, 'opKp'); g = kv(pg, 'opKp'); tr, T, c, hh = corte(v, *o_)
        if k % 3 == 0: v = round(min(400, max(40, optima(*o_)))); setv(pg, 'opV', v); t = kt(pg, 'opKp'); g = kv(pg, 'opKp'); tr, T, c, hh = corte(v, *o_)
        en = [(float(x.replace('.', '').replace(',', '.')), float(y.replace('.', '').replace(',', '.'))) for x, y in re.findall(r': ([\d.,]+) m/min → ([\d.,]+) €', pg.locator('#opLis').text_content())]; cr = min(y for _, y in en); vb = min((x for x, y in en if y <= cr + 1.1e-5), key=lambda x: abs(x - g[3]))
        copt = corte(min(400, max(40, optima(*o_))), *o_)[2]; pl = pg.locator('#opTxt .pill').inner_text(); est.add(pl); d = c - cr
        mal = len(en) != N or any(not close(y, corte(x, *o_)[2], 4e-4, 1.1e-5) for x, y in en) or cr < copt - 1e-5 or (N >= 12 and cr > copt * 1.01) or not (40 <= vb <= 400)
        if mal or not cmp(g[:3], [tr, T, c], [.00051, .0051, .000051]) or not close(g[3], vb, 0, .06) or not close(g[4], cr, 2e-4, .00006) or not close(g[6], d * q, 0, max(1, 3e-5 * q)) or (pl == 'Ganas tú' and c > cr) or (pl == 'Casi óptima' and d > cr * .0101) or (pl == 'Vas lento' and v >= vb) or (pl == 'Vas deprisa' and v <= vb): bad.append((a, v, t, en[:2], copt, pl))
    ok(not bad and len(est) == 4, f'simulación 3: 60 mecanizados; cada ensayo cumple el modelo y, desde 12, el hallado queda a menos del 1 % del óptimo analítico {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'rentable'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['reN', 'reQ', 'reC', 'reA', 'reB', 'reH', 'reV', 'reF', 'reY'])
        if k % 2: a['reQ'] = random.randint(0, 6); a['reH'] = random.randint(50, 75); setv(pg, 'reQ', a['reQ']); setv(pg, 'reH', a['reH'])
        if k % 5 == 0: pg.click('#reBest'); a['reN'] = pg.evaluate("+document.getElementById('reN').value")
        e = renta(*a.values()); r = list(a.values()); top = max(renta(n, *r[1:])[5] for n in range(100, 20001, 100)); l = renta(r[0], 0, *r[2:]); g = kv(pg, 'reKp'); pl = 'Peor que ahora' if e[1] <= 0 else 'No es rentable' if e[5] <= 0 else 'Rentable'; est.add(pl); sm = pg.locator('#reKp .kcard small').all_inner_texts()
        if not cmp(g, list(e[:6]) + [None, l[5]], [.0051, .0051, .51, .51, .51, .51, 0, .51]) or not close(renta(int(g[6]), *r[1:])[5], top, 1e-9, 1e-6) or not close(num(sm[5]), e[6], 0, .051) or pg.locator('#reTxt .pill').inner_text() != pl or (k % 5 == 0 and g[6] != a['reN']): bad.append((a, kt(pg, 'reKp'), e, top, pl))
    ok(not bad and len(est) == 3, f'simulación 4: 60 proyectos (acierto, ingresos, costes, resultado, retorno y mejor cantidad entre 200) {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'lenguaje'); ok(clasif('lg', LENG, 6), 'simulación 5: las seis tareas se corrigen bien')
    fr = [f.split() for f in pg.locator('#moTxtC').inner_text().split('.') if f.strip()]; big = {}
    for f in fr:
        for x, y in zip(['.'] + f, f + ['.']): big.setdefault(x, {}); big[x][y] = big[x].get(y, 0) + 1
    vals = pg.evaluate("[...document.getElementById('moW').options].map(o=>o.value)"); ok(sorted(vals) == sorted(big), f'simulación 5: la lista ofrece las {len(big) - 1} palabras del texto y el comienzo de la frase')
    bad = []; est = set()
    def pr(x, T): c = big[x]; s = sum(n ** (1 / T) for n in c.values()); return {y: n ** (1 / T) / s for y, n in c.items()}
    for k in range(90):
        w0 = vals[k % len(vals)] if k < 45 else random.choice(['.', 'el', 'el']); sel(pg, 'moW', w0); T = rangos(pg, ['moT'])['moT']; p_ = pr(w0, T); h_ = -sum(x * math.log2(x) for x in p_.values()); t = kt(pg, 'moKp'); sm = pg.locator('#moKp .kcard small').all_inner_texts()
        fig = sorted(num(x) for x in pg.locator('#moFig text').all_text_contents() if x.endswith('%')); top = {'fin de la frase' if y == '.' else y for y, x in p_.items() if x > max(p_.values()) - 1e-12}
        if num(t[0]) != len(p_) or t[1] not in top or not close(num(sm[1]), 100 * max(p_.values()), 0, .0051) or not close(num(t[2]), h_, 0, .00051) or any(not close(x, 100 * y, 0, .0051) for x, y in zip(fig, sorted(p_.values()))) or len(fig) != len(p_): bad.append((w0, T, t, p_))
        pg.click('#moGen'); F = pg.locator('#moF').inner_text().split(); P = num(pg.locator('#moP').inner_text()); cam = ([] if w0 == '.' else [w0]); q = 1; ant = w0; resto = F[len(cam):]
        for y in resto + (['.'] if len(F) < 12 else []): q *= pr(ant, T).get(y, 0); ant = y
        s = ' ' + ' '.join(F) + ' '; cop = any(s in ' ' + ' '.join(f) + ' ' for f in fr); est.add(cop)
        if F[:len(cam)] != cam or q == 0 or not close(P, 100 * q, 0, .00051) or pg.locator('#moTxt .pill').inner_text() != ('Copiada' if cop else 'Inventada'): bad.append((w0, T, F, P, q))
    ok(not bad and len(est) == 2, f'simulación 5: 90 distribuciones y frases (probabilidad, indecisión, copiada o inventada) comprobadas con el texto visible {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    neg = lambda i: [num(x.replace('−', '-')) for x in pg.locator(f'#{i} b').all_inner_texts()]
    for _ in range(10):
        a, b, p1, p2, u = U(0, 1, 2), U(0, 1, 2), U(-5, 5, 1), U(-5, 5, 1), U(-4, 4, 1); setc(c1a=cm(a), c1b=cm(b), c1p=cm(p1), c1q=cm(p2), c1u=cm(u)); s = a * p1 + b * p2 + u; g = neg('c1o')
        if not cmp([g[0], g[2]], [s, 1 / (1 + math.exp(-s))], [.000051] * 2) or (abs(s) > 1e-6 and g[1] != (s > 0)): bad.append(('c1', out('c1o'), s))
        A, B, C, E = R(1, 90), R(0, 40), R(0, 40), R(0, 900); setc(c2a=str(A), c2b=str(B), c2c=str(C), c2d=str(E))
        if not cmp(bolds('c2o'), [100 * (A + E) / (A + B + C + E), 100 * A / (A + B), 100 * A / (A + C)], [.0051] * 3): bad.append(('c2', out('c2o')))
        P, t, s, f, x, y = R(100, 9000), U(0, 20, 1), R(0, 100), R(0, 30), U(0, 9, 1), R(0, 90); setc(c3p=str(P), c3t=cm(t), c3s=str(s), c3f=str(f), c3x=cm(x), c3y=str(y)); m = P * t / 100; fp, fn = (P - m) * f / 100, m * (100 - s) / 100
        if not cmp(bolds('c3o'), [fp, fn, fp * x + fn * y], [.0051] * 3): bad.append(('c3', out('c3o')))
        C, n, v = R(100, 400), U(.15, .6, 2), R(60, 300); setc(c4c=str(C), c4n=cm(n), c4v=str(v))
        if not cmp(bolds('c4o'), [(C / v) ** (1 / n)], [.00051]): bad.append(('c4', out('c4o')))
        i, a, m, Y = R(1000, 60000), R(5000, 40000), R(0, 4000), R(1, 9); setc(c5i=str(i), c5a=str(a), c5m=str(m), c5y=str(Y)); r = (a - m) * Y - i
        if not cmp(neg('c5o'), [12 * i / (a - m), r, 100 * r / i], [.0051] * 3): bad.append(('c5', out('c5o')))
        l, T = [R(1, 20) for _ in range(R(2, 5))], U(.2, 3, 1); setc(c6l='; '.join(map(str, l)), c6t=cm(T)); s = sum(x ** (1 / T) for x in l)
        if not cmp(bolds('c6o'), [100 * x ** (1 / T) / s for x in l], [.0051] * len(l)): bad.append(('c6', out('c6o')))
    for k, i in [(dict(c1a='x'), 'c1o'), (dict(c2a='0', c2b='0'), 'c2o'), (dict(c3s='101'), 'c3o'), (dict(c4n='1'), 'c4o'), (dict(c5i='0'), 'c5o'), (dict(c6l='3'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 6, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Criterio 4.{c}' in todo for c in 'abcdef') and 'PAU' not in todo, 'teoría: trabaja los seis criterios (4.a a 4.f) y no nombra la PAU')
    sinc = []
    for s in ('optimizar', 'bigdata', 'automatizar'):
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30)
        if pg.evaluate("[...document.querySelectorAll('#teoriaApp figure svg')].some(x=>![...x.querySelectorAll('polyline')].some(p=>p.getAttribute('points').split(' ').length>50))"): sinc.append(s)
    ok(not sinc, f'teoría: las gráficas de curvas se dibujan enteras {sinc}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(x, k).replace('-', '−'); s1 = 4 * .8 + 3 * .7 - 3.5
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); c21 = 1960 * .04 * 2 + 40 * .05 * 20 + 20; ah = (319.2 - c21) * 220; pt = [4 / 11, 3 / 11]; v1, v2 = (240 / 120) ** 4, (240 / 160) ** 4
    exp = [f'{D_(s1)}→defectuosa', f'{D_(4 * .3 + 3 * .4 - 3.5)}→buena', f'={D_(4 - .8)}y', f'={D_(3 - .7)};', D_(-3.5 - 1), f'{D_(3.2 * .8 + 2.3 * .7 - 4.5)}→buena', f'{D_(15800 / 160)}%', f'{D_(2900 / 40)}%', f'={D_(1960 * .04)}', f'{D_(c21)}€/día', f'{D_(24000 / ah * 12)}meses',
           f'{90 * 2 + 2 * 20}€', f'{12 * 2 + 8 * 20}€', f'{90 * 2 + 2 * 100}€', f'{12 * 2 + 8 * 100}€', f'{D_(v1)}min', f'{D_(v2)}min', f'{int(v1 / .65)}piezas', f'{int(v2 / .49)}piezas', f'{D_(.11 * 60000)}€/año', f'{D_(12000 / 6600 * 12)}meses',
           '21600€', '3000€', '17400€', '1200€', f'{D_(1200 / 204)}%', f'{D_(50 + 40 * .8)}%', f'{D_(100 * pt[0])}%', f'{D_(100 * pt[1])}%', f'{D_(1600 / 41)}%', f'{D_(900 / 41)}%', f'{D_(100 * 4 / 11 / 4 / 3)}%']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    q = pr('el', 1)['filtro'], pr('filtro', 1)['está'], pr('está', 1)['gastado'], pr('gastado', 1)['.']; ok(close(q[0], 4 / 11) and close(q[1], 1 / 4) and close(q[2], 1 / 3) and q[3] == 1 and close(pr('el', 1)['rodamiento'], 3 / 11), 'banco: las probabilidades de los problemas 5.1 y 5.2 salen del texto de la simulación')
    ct = (round(math.pi * 25 / 120, 2), round(math.pi * 25 / 160, 2)); ok(ct == (.65, .49), f'banco: los tiempos del problema 3.1 son los de la simulación 3 {ct}')
    txt = abre('resueltos'); exp = [f'={D_(s1)}≥0', '98,6%', f'{D_(3800 / 50)}%', f'{D_(3800 / 40)}%', '96%', f'{D_(v1)}min', f'{D_(v2)}min', f'{D_(24000 / 22000 * 12)}meses', f'{D_(100 * pt[0])}%', f'{D_(100 * pt[1])}%']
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
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_ial_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Inteligencia artificial en el sector' in t and 'RA 4 ·' in t and '4.a a 4.f' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="ia/"]').count() == 1, 'portal de DASP: el laboratorio del RA4 está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_ial_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_ia_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'inspeccion')
    ok(not ferr and f.locator('#inKp .kv').count() == 8, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de inteligencia artificial en el sector de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
