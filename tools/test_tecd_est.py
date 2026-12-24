"""Pruebas del laboratorio A.2 de Tecnología y Digitalización (src/tecd/estructuras-mecanismos): motor frente a modelos independientes en
Python (perfiles por integración de la sección, estabilidad con vectores, rigidez de entramados por conteo de Laman, palancas por momentos,
poleas por trabajo, transmisión y trenes con fracciones, mecanismos por geometría, ascensor), calculadora, teoría, banco, ayudas, tests,
retos, portal, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from itertools import product, combinations
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8895
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/estructuras-mecanismos/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8895)
fr = lambda x: F_(str(x))
# ---------------- modelos independientes (no usan esm.js) ----------------
ESF = ['tr', 'co', 'fl', 'to', 'cr', 'tr', 'fl', 'co']
def ancho(k, t, y):                                # ancho de material a la altura y
    if k == 'plana': return 80
    if k == 'ele': return 40 if y < t else t
    if k == 'u': return 40 if y < t else 2 * t
    return 20 if y < t or y > 20 - t else 2 * t
def inercia(k, t):                                 # integra la sección por franjas entre los cambios de ancho (exacto: polinomios a trozos)
    t = fr(t); H = {'plana': t, 'ele': F_(40), 'u': F_(20), 'tubo': F_(20)}[k]; c = sorted({F_(0), t, H - t if k == 'tubo' else H, H}); c = [x for x in c if 0 <= x <= H]
    tr = [(a, b, ancho(k, t, (a + b) / 2)) for a, b in zip(c, c[1:]) if b > a]; A = sum(w * (b - a) for a, b, w in tr); G = sum(w * (b * b - a * a) / 2 for a, b, w in tr) / A
    return sum(w * ((b - G) ** 3 - (a - G) ** 3) / 3 for a, b, w in tr)
def flecha(k, t, L, F): return fr(F) * L ** 3 / (48 * 2000 * inercia(k, t))
def vuelco(b, h, m, a):                            # momento del peso respecto de la esquina: el signo de la abscisa de G tras girar
    c = (500 * h + 2 * m) / (500 + m); q = math.radians(a); x = -b / 2 * math.cos(q) + c * math.sin(q); return c, math.degrees(math.atan2(b / 2, c)), x > 1e-12
NUD = [4, 6, 6]; BAR = ['ab bc cd da', 'ab bc cd de ef fa be', 'ab bc cd de ef fa']; DIAG = ['ac bd', 'ae bf bd ce', 'ac ad ae ce']
def libres(n, bs):                                 # Laman: tamaño del mayor conjunto de barras en el que ningún grupo de v nudos tiene más de 2v − 3
    ind = []
    for e in bs:
        c = ind + [e]
        if all(sum(set(x) <= set(g) for x in c) <= 2 * len(g) - 3 for v in range(2, n + 1) for g in combinations('abcdef'[:n], v)): ind = c
    return 2 * n - 3 - len(ind), len(bs) - len(ind)
G9 = F_(98, 10)
TR = {'correa': 1, 'cruzada': -1, 'engranajes': -1, 'cadena': 1}
def mueve(k, s, a):
    q = math.radians(a)
    if k == 'cremallera': return math.radians(a) * s / 2, 2 * math.pi * s / 2
    if k == 'tornillo': return s * a / 360, s
    if k == 'biela': return (s + 3 * s) - (s * math.cos(q) + 3 * s * math.cos(math.asin(math.sin(q) / 3))), 2 * s
    return s - s * math.cos(q), 2 * s
def ascensor(z, d, m):
    w = 5000 * 2 * math.pi / 60 / z; v = w * d / 2 / 10; P = m / 1000 * 9.8 * v / 100 / .4; T = P / (5000 * 2 * math.pi / 60) * 1000   # par por potencia: W/(rad/s) → mN·m
    return 5000 / z, v, 40 / v, T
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
SIMS = ['esfuerzos', 'estabilidad', 'palancas', 'giro', 'movimiento', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('pelo largo', 'Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta')), 'inicio: seguridad en el taller y niveles como propuesta')
    def clasif(pre, clave):
        n = len(clave)
        for i, c in enumerate(clave): sel(pg, f'{pre}{i}', c)
        pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]; sel(pg, f'{pre}0', otra); sel(pg, f'{pre}1', ''); limpio = pg.locator(f'#{pre}Out').inner_text() == ''
        pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    opciones = lambda i: pg.evaluate(f"[...document.getElementById('{i}').options].map(o=>o.value)")
    def azar(i): v = random.choice(opciones(i)); sel(pg, i, v); return v
    pill = lambda i: pg.locator(f'#{i} .pill').inner_text()
    small = lambda i: pg.locator(f'#{i} .kcard small').all_inner_texts()
    # ---- simulación 1
    tab(pg, 'esfuerzos'); ok(clasif('es', ESF), 'simulación 1A: los ocho esfuerzos se corrigen bien'); bad = []; est = set()
    for k, f in enumerate(['plana', 'ele', 'u', 'tubo'] * 25):
        a = rangos(pg, ['viT', 'viL', 'viF']); sel(pg, 'viK', f); t, L, F = a.values(); I = inercia(f, t); x = flecha(f, t, L, F); r = kt(pg, 'viKp'); e = 'Firme' if x <= F_(int(L), 200) else 'Se comba' if x <= F_(int(L), 20) else 'Se dobla'; est.add((f, e))
        if not close(num(r[0]), float(I / inercia('plana', t)), 0, .051) or not close(num(r[1]), float(I), 0, .051) or not close(num(r[2]), L / 20 if e == 'Se dobla' else float(x), 0, .051 if e == 'Se dobla' else .0051) or r[2].startswith('más de') != (e == 'Se dobla') or not close(num(r[3]), L / 200, 0, .0051) or pill('viTxt') != e: bad.append((f, a, r, float(I), float(x), e))
    ok(not bad and {e for _, e in est} == {'Firme', 'Se comba', 'Se dobla'}, f'simulación 1B: 100 vigas (momento de inercia por integración, rigidez relativa, flecha y diagnóstico) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'estabilidad'); bad = []; est = set()
    for k in range(120):
        a = rangos(pg, ['toB', 'toH', 'toA', 'toM']); b, h, i, m = a.values()
        if k % 3 == 0: i = min(45, max(0, round(vuelco(b, h, m, 0)[1]) + random.choice([-2, -1, 1]))); setv(pg, 'toA', i)
        c, am, v = vuelco(b, h, m, i); e = 'Vuelca' if v else 'Al límite' if am - i < 3 else 'Estable'; est.add(e); r = kv(pg, 'toKp'); r[2] = num(kt(pg, 'toKp')[2].replace('−', '-'))
        if not cmp(r, [c, am, am - i], [.051, .051, .051]) or pill('toTxt') != e or ('dentro' in pg.locator('#toFig').text_content()) != (not v): bad.append((b, h, i, m, r, c, am, e))
    ok(not bad and len(est) == 3, f'simulación 2A: 120 torres (centro de gravedad, ángulo de vuelco y diagnóstico por momentos) {bad[:1]}')
    bad = []; est = set()
    for k in range(3):
        sel(pg, 'maK', k); n = NUD[k]; ds = DIAG[k].split(); vis = [pg.locator(f'#maL{i}').is_visible() for i in range(4)]
        if vis != [i < len(ds) for i in range(4)] or [pg.locator(f'#maN{i}').inner_text() for i in range(len(ds))] != ['Diagonal ' + d.upper() for d in ds]: bad.append((k, 'nombres'))
        for on in product((0, 1), repeat=len(ds)):
            for i, x in enumerate(on): marca(pg, f'ma{i}', x)
            bs = BAR[k].split() + [d for d, x in zip(ds, on) if x]; fa, so = libres(n, bs); e = 'Se deforma' if fa else 'Rígida'; est.add((e, so > 0))
            lon = pg.evaluate(f"(()=>{{const on={list(on)},m=ESM.MARCO[{k}],P=ESM.empuja({k},on),d=(Q,i,j)=>Math.hypot(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1]);return [Math.max(...ESM.rigidez({k},on).B.map(([i,j])=>Math.abs(d(P,i,j)-d(m.p,i,j)))),Math.max(...P.map((q,i)=>Math.hypot(q[0]-m.p[i][0],q[1]-m.p[i][1])))]}})()")
            if kv(pg, 'maKp') != [len(bs), 2 * n - 3, fa, so] or pill('maTxt') != e or lon[0] > .5 or (lon[1] > 8) != (fa > 0): bad.append((k, on, kt(pg, 'maKp'), fa, so, lon))
    ok(not bad and len(est) == 4, f'simulación 2B: las 36 combinaciones de diagonales frente al conteo de Laman; el dibujo empujado respeta las longitudes y solo se mueve si falta alguna {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'palancas'); bad = []; gen = set()
    for k in range(100):
        a = rangos(pg, ['paM', 'paR', 'paF']); m, r, f = a.values(); s = azar('paS')
        if k % 9 == 0: f = r; setv(pg, 'paF', f)
        R = G9 * int(m); F = R * int(r) / int(f); g = '1.er' if s == 'op' else '—' if r == f else ['2.º', '3.er'][r > f]; gen.add(g); t = kt(pg, 'paKp'); e = 'Ganas fuerza' if f > r else 'Pierdes fuerza' if f < r else 'En equilibrio igual'
        if not cmp([num(x) for x in t[:3]], [float(R), float(F), f / r], [.051, .051, .0051]) or t[3] != g or pill('paTxt') != e: bad.append((a, s, t, float(F), g))
    ok(not bad and len(gen) == 4, f'simulación 3A: 100 palancas (peso, fuerza, ventaja y género) {bad[:1]}')
    bad = []
    for k in range(60):
        q = azar('poK'); a = rangos(pg, ['poM', 'poH']); m, h = a.values(); n = {'fija': 1, 'movil': 2, 'dos': 4, 'tres': 6}[q]; R = G9 * int(m); W = R * fr(h); c = n * fr(h)   # la fuerza sale del trabajo
        if not cmp(kv(pg, 'poKp'), [float(R), float(W / c), float(c), float(W)], [.051] * 4) or pill('poTxt') != ('Más cómodo' if n == 1 else f'Fuerza entre {n}') or f'{n} tramo' not in pg.locator('#poFig').text_content(): bad.append((q, a, kt(pg, 'poKp')))
    ok(not bad, f'simulación 3B: 60 montajes de poleas (fuerza por conservación del trabajo) {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'giro'); bad = []; est = set()
    for k in range(100):
        q = azar('giK'); a = rangos(pg, ['gi1', 'gi2', 'giN', 'giA']); x, y, n, g = map(int, a.values())
        if k % 8 == 0: y = x; setv(pg, 'gi2', y)
        i = F_(x, y); t = kt(pg, 'giKp'); e = 'Reductor' if i < 1 else 'Multiplicador' if i > 1 else 'Misma velocidad'; est.add(e); u = pg.locator('.giU').first.inner_text().strip()
        if not close(num(t[0]), float(i), 0, .00051) or not close(num(t[1]), float(n * i), 0, .051) or not close(num(t[2]), float(1 / i), 0, .0051) or t[3] != ('el mismo' if TR[q] > 0 else 'contrario') or not close(num(t[4]), float(g * i), 0, .051) or pill('giTxt') != e or u != ('dientes' if q in ('engranajes', 'cadena') else 'mm'): bad.append((q, a, t, u))
    ok(not bad and len(est) == 3, f'simulación 4A: 100 transmisiones (relación, velocidad, fuerza de giro, sentido y ángulo) {bad[:1]}')
    bad = []; est = set()
    for k in range(80):
        a = rangos(pg, ['tn1', 'tn2', 'tn3', 'tn4', 'tnN']); z1, z2, z3, z4, n = map(int, a.values())
        if k % 10 == 0: z4, z3 = z1, z2; setv(pg, 'tn3', z3); setv(pg, 'tn4', z4)
        i1, i2 = F_(z1, z2), F_(z3, z4); i = i1 * i2; e = 'Reductor' if i < 1 else 'Multiplicador' if i > 1 else 'Misma velocidad'; est.add(e)
        if not cmp(kv(pg, 'tnKp'), [float(x) for x in (i1, i2, i, n * i1, n * i)], [.00051, .00051, .000051, .051, .051]) or pill('tnTxt') != e or (i != 1 and not close(num(re.search(r'(?:cada|da) ([\d.,]+) (?:de|vueltas)', pg.locator('#tnTxt').inner_text()).group(1)), float(max(i, 1 / i)), 0, .051)): bad.append((a, kt(pg, 'tnKp'), pg.locator('#tnTxt').inner_text()))
    ok(not bad and len(est) == 3, f'simulación 4B: 80 trenes de engranajes con fracciones {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'movimiento'); bad = []
    for k in range(100):
        q = ['cremallera', 'tornillo', 'biela', 'leva'][k % 4]; sel(pg, 'mvK', q); a = rangos(pg, ['mvS', 'mvA']); s, g = a.values(); x, u = mueve(q, s, g); r = kv(pg, 'mvKp'); vv = q in ('biela', 'leva')
        if not cmp(r[:3], [g / 360, x, u], [.00051, .0051, .0051]) or kt(pg, 'mvKp')[3] != ('de vaivén' if vv else 'en línea recta') or pg.locator('#mvEn .niv').inner_text() != ('Ampliación · 3.º' if vv else 'Base · 1.º'): bad.append((q, a, r, x, u))
    ok(not bad, f'simulación 5A: 100 posiciones de los cuatro mecanismos {bad[:1]}')
    sel(pg, 'mvK', 'cremallera'); setv(pg, 'mvS', 20); xs = []
    for g in (0, 90): setv(pg, 'mvA', g); xs.append(pg.evaluate("+document.querySelector('#mvFig rect').getAttribute('x')"))
    ok(xs[1] < xs[0], 'simulación 5A: con el piñón a la derecha, la cremallera de debajo va a la izquierda')
    bad = []; est = set()
    for k in range(120):
        a = rangos(pg, ['asZ', 'asD', 'asM'])
        if k % 3 == 0: a['asM'] = random.choice([50, 60, 80, 100]); setv(pg, 'asM', a['asM'])
        r = ascensor(*a.values()); e = 'Motor sin fuerza' if r[3] > 1 + 1e-9 else 'Demasiado rápido' if r[1] > 6 else 'Demasiado lento' if r[1] < 2 else 'Buen ascensor'; est.add(e)
        if not cmp(kv(pg, 'asKp'), r, [.051, .0051, .051, .0051]) or (abs(r[3] - 1) > 1e-6 and pill('asTxt') != e): bad.append((a, kt(pg, 'asKp'), r, e))
    ok(not bad and len(est) == 4, f'simulación 5B: 120 ascensores (velocidad, tiempo, par a partir de la potencia y cuatro diagnósticos) {sorted(est)} {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        R, a, b = U(10, 900, 1), U(5, 90, 1), U(5, 200, 1); setc(c1r=cm(R), c1a=cm(a), c1b=cm(b)); bad += [] if cmp(bolds('c1o'), [R * a / b], [.00051]) else [('c1', out('c1o'))]
        m, n, h = U(1, 200, 1), R_(1, 10), U(.5, 9, 1); setc(c2m=cm(m), c2n=str(n), c2h=cm(h)); bad += [] if cmp(bolds('c2o'), [m * 9.8 / 2 / n, 2 * n * h], [.00051, .00051]) else [('c2', out('c2o'))]
        a, b, n = R_(8, 90), R_(8, 90), R_(10, 3000); setc(c3a=str(a), c3b=str(b), c3n=str(n)); bad += [] if cmp(bolds('c3o'), [a / b, n * a / b], [.000051, .00051]) else [('c3', out('c3o'))]
        z = [R_(8, 60) for _ in range(4)]; setc(c4a=str(z[0]), c4b=str(z[1]), c4c=str(z[2]), c4d=str(z[3]), c4n=str(n)); i = z[0] / z[1] * z[2] / z[3]; bad += [] if cmp(bolds('c4o'), [i, n * i], [.0000051, .00051]) else [('c4', out('c4o'))]
        q = random.choice('tc'); s, v = U(.5, 40, 1), U(.5, 30, 1); sel(pg, 'c5k', q); setc(c5s=cm(s), c5n=cm(v)); bad += [] if cmp(bolds('c5o'), [s * v * (1 if q == 't' else math.pi)], [.00051]) and out('c5L') == {'t': 'Paso (mm)', 'c': 'Diámetro (mm)'}[q] else [('c5', out('c5o'))]
        b, h = U(2, 60, 1), U(2, 90, 1); setc(c6b=cm(b), c6h=cm(h)); bad += [] if cmp(bolds('c6o'), [b / 2 / h, math.degrees(math.atan2(b / 2, h))], [.000051, .0051]) else [('c6', out('c6o'))]
    for k, i in [(dict(c1b='0'), 'c1o'), (dict(c2n='1,5'), 'c2o'), (dict(c3a='x'), 'c3o'), (dict(c4d=''), 'c4o'), (dict(c5n='-1'), 'c5o'), (dict(c6h='0'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 18, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-1131111113131---' and 'Saber A.04' in todo and 'Saber A.05' in todo and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes A.04 y A.05 y no nombra la PAU {niv}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    pide('palanca', f'={D_(F_(600 * 20, 120))}N'); pide('poleas', f'={D_(G9 * 20)}N', f'={D_(G9 * 20 / 4)}N'); pide('transmision', f'={D_(F_(300 * 12, 36))}rpm'); pide('trenes', f'salen{D_(1200 * F_(10, 40) * F_(12, 36))}rpm'); pide('lineal', '=15vueltas')
    q = ascensor(50, 10, 200); pide('vaiven', f'={D_(q[0])}rpm', f'={D_(math.pi * 10, 1)}mm', f'={D_(q[1] * 10, 1)}mm/s', f'={D_(q[1], 1)}cm/s'); pide('perfiles', *[f'×{D_(inercia(k, 1) / inercia("plana", 1), 0)}' for k in ('ele', 'u', 'tubo')])
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); I1, I2 = F_(30 * 10 ** 3, 12), F_(10 * 30 ** 3, 12); v1, v2 = vuelco(16, 40, 0, 0), vuelco(16, 40, 500, 0); a52 = ascensor(40, 8, 100); valla = 'ab bc cd ef fg gh ae bf cg dh'.split()
    def lib8(bs): # misma cuenta con 8 nudos
        ind = []
        for e in bs:
            c = ind + [e]
            if all(sum(set(x) <= set(g) for x in c) <= 2 * len(g) - 3 for v in range(2, 9) for g in combinations('abcdefgh', v)): ind = c
        return 13 - len(ind)
    ok(lib8(valla) == 3 and lib8(valla + ['af', 'bg', 'ch']) == 0 and lib8(valla + ['af', 'be', 'bg']) == 1, 'banco: la valla de tres huecos necesita una diagonal en cada uno y con dos en el mismo sigue suelta')
    exp = [f'={D_(I1)}mm⁴', '=22500mm⁴', f'={D_(I2 / I1)}veces', '=8veces', '=13=10+3', f'→{D_(v1[1])}°', f'={D_(v2[0])}cm', f'→{D_(v2[1])}°', f'={D_(F_(900 * 30, 150))}N', f'={D_(F_(900 * 30, 150))}cm', f'={D_(G9 * 120)}N', f'={D_(G9 * 20)}N', '=9m', f'={D_(G9 * 180)}J', f'={60 * 48 // 16}rpm', f'={60 * 48 // 32}rpm', f'={3000 * 8 // 40}rpm', '=100dientes', '=0,02',
           f'={D_(math.pi * 20)}mm', f'={D_(120 / math.pi / 20)}vueltas', '=60vueltas', f'={D_(a52[0])}rpm', f'={D_(a52[1])}cm/s', f'={D_(30 / a52[1])}s']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and txt.count('1764J') >= 2, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); exp = ['8−3=5', f'={D_(F_(400 * 50, 125))}N', f'={1500 * 10 // 50}rpm', '=12mm', f'={D_(G9 * 90)}N', f'={D_(G9 * 15)}N', f'={D_(vuelco(12, 15, 0, 0)[1], 1)}°', f'→{D_(1 / (F_(8, 40) * F_(10, 50)))}vueltas']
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
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    CASOS = [('esfuerzos', 1, lambda a: (float(F_(int(a[0]) * int(a[1]) ** 3, 12)), (a[1] / a[0]) ** 2)), ('estabilidad', 2, lambda a: (vuelco(a[0], a[1], 0, 0)[1], a[0] / 2)), ('palancas', 0, lambda a: (a[0] * a[1] / a[2], a[2] / a[1])), ('palancas', 2, lambda a: (2 * a[0], a[1] * 9.8 / (2 * a[0]))),
             ('giro', 0, lambda a: (a[0] / a[2], a[1] * a[0] / a[2])), ('movimiento', 1, lambda a: (math.pi * a[0], math.pi * a[0] * a[1])), ('calculos', 2, lambda a: ascensor(a[1], a[2], 100)[:2])]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 84, f'retos: 84 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_est_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Estructuras y mecanismos' in t and '3.1 y 3.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="estructuras-mecanismos/"]').count() == 1 and pg.locator('a[href="electricidad/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de electricidad')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_est_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_estructuras-mecanismos_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'giro')
    ok(not ferr and f.locator('#giKp .kv').count() == 5, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de estructuras y mecanismos de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
