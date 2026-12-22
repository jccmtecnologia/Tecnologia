"""Pruebas del laboratorio de materiales y fabricación de Tecnología e Ingeniería I (src/tei1/materiales):
motor frente a modelos independientes en Python (propiedades, selección, ciclo de vida, control de calidad, pie de rey,
impresión 3D, punto de equilibrio), calculadora, teoría, banco de problemas, ayudas, tests, retos, portal, versión de un solo
archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8878
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/materiales/'
random.seed(29)
# ---------------- modelos independientes (no usan mat.js; la tabla se copia a mano del enunciado del laboratorio) ----------------
FAM = {'acero': 'Metal férreo', 'inox': 'Metal férreo', 'aluminio': 'Metal no férreo', 'cobre': 'Metal no férreo', 'titanio': 'Metal no férreo', 'pla': 'Polímero termoplástico',
       'abs': 'Polímero termoplástico', 'pead': 'Polímero termoplástico', 'epoxi': 'Polímero termoestable', 'pino': 'Madera', 'vidrio': 'Cerámico y vidrio', 'alumina': 'Cerámico y vidrio',
       'gfrp': 'Material compuesto', 'cfrp': 'Material compuesto'}
MATS = {  # ρ, E, σ, k, precio, CO₂, k_rec
    'acero': (7850, 210, 275, 50, 0.9, 1.9, 0.4), 'inox': (7900, 193, 215, 16, 3.5, 5.5, 0.35), 'aluminio': (2700, 69, 275, 167, 3, 9, 0.07), 'cobre': (8940, 120, 70, 390, 9, 4, 0.3),
    'titanio': (4430, 114, 880, 7, 30, 40, 0.3), 'pla': (1240, 3.5, 50, 0.13, 2.5, 2, 0.6), 'abs': (1050, 2.2, 40, 0.17, 2.5, 3.5, 0.5), 'pead': (960, 1, 26, 0.45, 1.4, 1.9, 0.5),
    'epoxi': (1200, 3, 60, 0.2, 6, 6, 1), 'pino': (500, 10, 40, 0.12, 0.6, 0.4, 1), 'vidrio': (2500, 70, 45, 1, 1.2, 1.1, 0.7), 'alumina': (3900, 370, 300, 30, 20, 3, 1),
    'gfrp': (1900, 25, 250, 0.4, 4.5, 7, 1), 'cfrp': (1600, 70, 600, 5, 40, 30, 1)}
FRAGIL = {'vidrio', 'alumina'}
def pieza(i, V): r = MATS[i]; m = r[0] * V * 1e-6; return [m, m * r[4], m * r[5]]
def tirante(i, F, L, d, n):
    rho, E, sy = MATS[i][:3]; Ar = n * F * 1e3 / sy; Ak = F * 1e3 * L * 1e3 / (E * 1e3 * d); A = max(Ar, Ak); m = rho * A * 1e-6 * L
    return dict(id=i, s=A, sr=Ar, sk=Ak, manda='resistencia' if Ar >= Ak else 'rigidez', m=m, c=m * MATS[i][4], h=m * MATS[i][5])
def voladizo(i, F, L, d, n):
    rho, E, sy = MATS[i][:3]; br = (6 * n * F * L / sy) ** (1 / 3); bk = (4 * F * L ** 3 / (E * 1e3 * d)) ** .25; b = max(br, bk); m = rho * b * b * L * 1e-9
    return dict(id=i, s=b, sr=br, sk=bk, manda='resistencia' if br >= bk else 'rigidez', m=m, c=m * MATS[i][4], h=m * MATS[i][5])
def ranking(modo, F, L, d, n, wm, wc, wh):
    f = voladizo if modo == 'voladizo' else tirante; l = [f(i, F, L, d, n) for i in MATS if i not in FRAGIL]
    bm, bc, bh = min(x['m'] for x in l), min(x['c'] for x in l), min(x['h'] for x in l); W = (wm + wc + wh) or 1
    for x in l: x['p'] = (wm * bm / x['m'] + wc * bc / x['c'] + wh * bh / x['h']) / W
    return sorted(l, key=lambda x: -x['p'])
PROC = {'inyeccion': 2, 'mecanizado': 3, 'deformacion': 0.6, 'fundicion': 2.5, 'fdm': 15}; TRANS = {'camion': 0.1, 'tren': 0.03, 'barco': 0.015, 'avion': 0.8}
def acv(i, m, r, proc, D_, modo, P, h, an, f, rf):
    c, k = MATS[i][5], MATS[i][6]; mat = m * ((1 - r) * c + r * c * k); fab = m * PROC[proc] * f; tra = m / 1000 * D_ * TRANS[modo]; uso = P * h * an * f / 1000; fin = -m * rf * c * (1 - k)
    return [mat, fab, tra, uso, fin, mat + fab + tra + uso + fin]
def control(xs, nom, tol):
    n = len(xs); me = sum(xs) / n; s = math.sqrt(sum((x - me) ** 2 for x in xs) / (n - 1)); LSI, LSS = nom - tol, nom + tol
    return [me, s, min(xs), max(xs), sum(1 for x in xs if x < LSI - 1e-9 or x > LSS + 1e-9), 2 * tol / (6 * s), min(LSS - me, me - LSI) / (3 * s)]
def fdm(forma, a, b, c, rell, capa, per, caudal, precio):
    V = math.pi * a * a / 4 * c if forma == 'cilindro' else a * b * c; S_ = math.pi * a * c + 2 * math.pi * a * a / 4 if forma == 'cilindro' else 2 * (a * b + a * c + b * c)
    Vp = min(V, S_ * per * .4); Vf = Vp + (V - Vp) * rell; masa = Vf / 1000 * 1.24; t = Vf / caudal / 3600
    return [V / 1000, Vf / 1000, masa, Vf / (math.pi * .875 ** 2) / 1000, t * 60, math.ceil(c / capa - 1e-9), 120 * t, masa / 1000 * precio + t * 1.5]
TEC = {'fdm': (0, 3), 'sla': (0, 6), 'laser': (30, 1.5), 'cnc': (120, 8), 'iny': (4000, .4)}
TECN = {'fdm': 'Impresión 3D FDM', 'sla': 'Impresión 3D de resina (SLA)', 'cnc': 'Fresado CNC', 'iny': 'Moldeo por inyección'}
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.'))
def close(a, b, tol=0.006, ab=0.0): return a is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) if re.search(r'\d', x) else None for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return pg.locator(f'#{id} .kv').all_inner_texts()
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(10)
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, tols): return len(got) >= len(exp) and all(close(a, b, .006, t) for a, b, t in zip(got, exp, tols))
def fmt(x, d=2):
    s = f'{round(x, d):,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
    if ',' in s: s = s.rstrip('0').rstrip(',')
    return s.replace('.', '') if re.fullmatch(r'-?\d{1,3}(\.\d{3})', s) else s
rng = lambda a, b, s: random.choice([round(a + k * s, 4) for k in range(int(round((b - a) / s)) + 1)])
dc = lambda x, k: f'{x:.{k}f}'.replace('.', ',')
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ok(pg.evaluate('MAT.MATS.length') == 14 and pg.evaluate('MAT.MATS.map(m=>m.id)') == list(MATS), 'la tabla del motor tiene los 14 materiales del modelo, en el mismo orden')
    # ---- simulación 1: propiedades
    tab(pg, 'propiedades'); bad = []
    for i in MATS:
        V = rng(10, 5000, 10); sel(pg, 'mpM', i); setv(pg, 'mpV', V); sel(pg, 'mpP', random.choice(['rho', 'E', 'sy', 'Esp', 'Ssp', 'k', 'precio', 'co2']))
        r = MATS[i]; exp = [r[0], r[1], r[2], r[1] * 1000 / r[0], r[2] * 1000 / r[0], r[3]] + pieza(i, V); got = kv(pg, 'mpKp')
        if kt(pg, 'mpKp')[0].strip() != FAM[i] or not cmp(got[1:], exp, [.5, .05, .5, .006, .06, .006, .0006, .006, .006]): bad.append((i, V, got, exp))
    ok(not bad and not BAD.search(pg.locator('#propiedades').inner_text()), f'simulación 1: los 14 materiales frente al modelo (familia, 6 propiedades, masa, coste y huella) {bad[:1]}')
    ok(pg.locator('#mpFig svg rect').count() == 14, 'simulación 1: la gráfica compara los 14 materiales')
    sel(pg, 'mpM', 'cfrp'); ok('nueva generación' in pg.locator('#mpTxt').inner_text() and 'nuevo material' in pg.locator('#mpKp').inner_text(), 'simulación 1: la fibra de carbono se identifica como nuevo material')
    # ---- simulación 2: selección
    tab(pg, 'seleccion'); bad = []
    for k in range(30):
        modo = 'tirante' if k % 2 == 0 else 'voladizo'; sel(pg, 'slModo', modo)
        a = dict(slF=rng(1, 50, 1), slL=rng(.5, 5, .1), slD=rng(.2, 10, .1)) if modo == 'tirante' else dict(slF=rng(10, 1000, 10), slL=rng(100, 2000, 50), slD=rng(.2, 10, .1))
        a.update(slN=rng(1, 4, .1), slWm=rng(0, 5, 1), slWc=rng(0, 5, 1), slWh=rng(0, 5, 1))
        if a['slWm'] + a['slWc'] + a['slWh'] == 0: a['slWm'] = 1
        for q, v in a.items(): setv(pg, q, v)
        exp = ranking(modo, a['slF'], a['slL'], a['slD'], a['slN'], a['slWm'], a['slWc'], a['slWh'])
        rows = pg.evaluate("[...document.querySelectorAll('#slTab tbody tr')].map(r=>[r.dataset.id,...[...r.cells].map(c=>c.innerText)])")
        okr = len(rows) == 12 and [r[0] for r in rows] == [x['id'] for x in exp]
        for r, x in zip(rows, exp):
            if not (close(num(r[3]), x['s'], .006, .06) and r[4] == x['manda'] and close(num(r[5]), x['m'], .006, .0006) and close(num(r[6]), x['c'], .006, .006) and close(num(r[7]), x['h'], .006, .006) and close(num(r[8]), x['p'], .006, .0006)): okr = False
        g = kv(pg, 'slKp'); b0 = exp[0]
        if not okr or not cmp(g[1:], [b0['s'], b0['sr'], b0['sk'], b0['m'], b0['c'], b0['h']], [.06, .06, .06, .0006, .006, .006]): bad.append((modo, a, rows[:2], exp[:1]))
    ok(not bad and not BAD.search(pg.locator('#seleccion').inner_text()), f'simulación 2: 30 selecciones (tirante y ménsula): orden, secciones, masa, coste, huella y puntuación de los 12 materiales {bad[:1]}')
    ok(pg.locator('#slTab').inner_text().count('Vidrio') == 0 and 'Alúmina' not in pg.locator('#slTab').inner_text(), 'simulación 2: el vidrio y la alúmina, frágiles, no entran en la selección estructural')
    sel(pg, 'slModo', 'voladizo'); ok(pg.locator('#slFU').inner_text() == 'N' and pg.locator('#slLU').inner_text() == 'mm' and pg.evaluate("document.getElementById('slF').max") == '1000', 'simulación 2: la ménsula cambia las unidades y los rangos de F y L')
    pg.click('#slRes'); ok(pg.evaluate("document.getElementById('slModo').value") == 'tirante' and pg.locator('#slFU').inner_text() == 'kN', 'simulación 2: «valores del ejemplo» vuelve al tirante')
    # ---- simulación 3: ciclo de vida
    tab(pg, 'ciclo'); bad = []
    for _ in range(25):
        i = random.choice(list(MATS)); pr = random.choice(list(PROC)); mo = random.choice(list(TRANS)); sel(pg, 'cvM', i); sel(pg, 'cvP', pr); sel(pg, 'cvT', mo)
        a = dict(cvMa=rng(.1, 20, .1), cvR=rng(0, 100, 5), cvD=rng(0, 20000, 100), cvPo=rng(0, 500, 5), cvH=rng(0, 8760, 20), cvA=rng(1, 20, 1), cvF=rng(0, .8, .01), cvE=rng(0, 100, 5))
        for q, v in a.items(): setv(pg, q, v)
        exp = acv(i, a['cvMa'], a['cvR'] / 100, pr, a['cvD'], mo, a['cvPo'], a['cvH'], a['cvA'], a['cvF'], a['cvE'] / 100); got = kv(pg, 'cvKp')
        dom = ['Materia prima', 'Fabricación', 'Transporte', 'Uso'][max(range(4), key=lambda q: (exp[q], -q))]
        if not cmp(got[:6] + got[7:], exp + [a['cvPo'] * a['cvH'] * a['cvA'] / 1000], [.006] * 6 + [.06]) or kt(pg, 'cvKp')[6].strip() != dom: bad.append((i, pr, mo, a, got, exp))
    ok(not bad and not BAD.search(pg.locator('#ciclo').inner_text()), f'simulación 3: 25 ciclos de vida frente al modelo (5 fases, total, fase dominante y energía) {bad[:1]}')
    pg.click('#cvRes'); ok(cmp(kv(pg, 'cvKp'), [18, .9, .3, 15, -8.37, 25.83], [.006] * 6) and 'materia prima' in pg.locator('#cvTxt').inner_text(), 'simulación 3: ejemplo de la carcasa de aluminio (25,83 kg CO₂e, domina la materia prima)')
    setv(pg, 'cvPo', 200); ok('uso' in pg.locator('#cvTxt').inner_text() and kt(pg, 'cvKp')[6].strip() == 'Uso', 'simulación 3: con 200 W domina la fase de uso')
    # ---- simulación 4: calidad y pie de rey
    tab(pg, 'calidad'); bad = []; dist = []
    for k in range(20):
        a = dict(qcNom=rng(5, 100, 1), qcTol=rng(.01, .5, .01), qcMu=rng(-.2, .2, .005), qcS=rng(.002, .1, .001), qcN=rng(5, 60, 1))
        for q, v in a.items(): setv(pg, q, v)
        if k % 3 == 0: pg.click('#qcNew'); pg.wait_for_timeout(10)
        xs = [num(x) for x in pg.locator('#qcList').text_content().split(';')]
        exp = control(xs, a['qcNom'], a['qcTol']); got = kv(pg, 'qcKp'); ver = 'Capaz' if exp[6] >= 1.33 else 'Justo' if exp[6] >= 1 else 'No capaz'
        if len(xs) != a['qcN'] or not cmp(got, exp, [.00006, .00006, .0006, .0006, 0, .006, .006]) or kt(pg, 'qcKp')[7].strip() != ver: bad.append((a, got, exp))
        dist.append(abs(exp[0] - a['qcNom'] - a['qcMu']) <= 5 * a['qcS'] / math.sqrt(a['qcN']) and .3 * a['qcS'] <= exp[1] <= 2.2 * a['qcS'])
    ok(not bad and not BAD.search(pg.locator('#calidad').inner_text()), f'simulación 4: 20 muestras: media, s, extremos, piezas fuera, Cp, Cpk y veredicto calculados de las medidas mostradas {bad[:1]}')
    ok(sum(dist) >= 19, f'simulación 4: la muestra sigue el centrado y la dispersión pedidos ({sum(dist)} de 20)')
    l1 = pg.locator('#qcList').text_content(); pg.click('#qcNew'); ok(pg.locator('#qcList').text_content() != l1, 'simulación 4: «nueva muestra» cambia las medidas')
    pg.click('#qcRes'); l2 = pg.locator('#qcList').text_content(); pg.click('#qcNew'); pg.click('#qcRes'); ok(pg.locator('#qcList').text_content() == l2, 'simulación 4: la muestra es reproducible con la misma semilla')
    setv(pg, 'qcMu', .04); setv(pg, 'qcS', .005); ok('descentrado' in pg.locator('#qcTxt').inner_text(), 'simulación 4: con poca dispersión y la media desplazada se diagnostica un proceso descentrado')
    bad = []
    for n in [10, 20, 50]:
        sel(pg, 'pnN', n)
        for _ in range(6):
            L0 = rng(0, 150, 1); k = random.randint(0, n - 1); setv(pg, 'pnL', L0); setv(pg, 'pnK', k)
            if not cmp(kv(pg, 'pnKp'), [1 / n, L0 + k / n, n - 1], [.001, .001, 0]): bad.append((n, L0, k, kv(pg, 'pnKp')))
    ok(not bad and pg.locator('#pnFig svg').count() == 1, f'simulación 4: 18 lecturas del pie de rey con nonios de 10, 20 y 50 divisiones {bad[:1]}')
    # ---- simulación 5: fabricación
    tab(pg, 'fabricacion'); bad = []
    for k in range(25):
        forma = 'prisma' if k % 2 == 0 else 'cilindro'; sel(pg, 'fdF', forma)
        a = dict(fdA=rng(5, 150, 1), fdB=rng(5, 150, 1), fdC=rng(1, 150, 1), fdR=rng(0, 100, 5), fdH=rng(.08, .4, .02), fdP=rng(1, 6, 1), fdQ=rng(2, 20, 1), fdPr=rng(10, 60, 1))
        for q, v in a.items(): setv(pg, q, v)
        exp = fdm(forma, a['fdA'], a['fdB'], a['fdC'], a['fdR'] / 100, a['fdH'], a['fdP'], a['fdQ'], a['fdPr']); got = kv(pg, 'fdKp')
        if not cmp(got, exp, [.006, .006, .006, .006, .06, 0, .06, .006]): bad.append((forma, a, got, exp))
    ok(not bad and not BAD.search(pg.locator('#fabricacion').inner_text()), f'simulación 5: 25 presupuestos de impresión 3D (prisma y cilindro) frente al modelo {bad[:1]}')
    sel(pg, 'fdF', 'cilindro'); ok(pg.locator('.fdB').is_hidden(), 'simulación 5: el cilindro oculta la medida b')
    bad = []
    for t1 in TEC:
        for t2 in TEC:
            N = random.randint(1, 10000); sel(pg, 'tcA', t1); sel(pg, 'tcB', t2); setv(pg, 'tcN', N)
            (a1, b1), (a2, b2) = TEC[t1], TEC[t2]; C1, C2 = a1 + b1 * N, a2 + b2 * N; Ne = (a2 - a1) / (b1 - b2) if b1 != b2 else None; Ne = Ne if Ne and Ne > 0 else None
            best = min(['fdm', 'sla', 'cnc', 'iny'], key=lambda q: TEC[q][0] + TEC[q][1] * N); g = kv(pg, 'tcKp'); tx = kt(pg, 'tcKp')
            if not cmp(g[:4], [C1, C2, C1 / N, C2 / N], [.006] * 4) or (Ne is None) != ('No hay' in tx[4]) or (Ne and not close(g[4], Ne, .006, .06)) or tx[5].strip() != TECN[best]: bad.append((t1, t2, N, g, tx))
    ok(not bad, f'simulación 5: 25 pares de técnicas: costes, punto de equilibrio y técnica 3D más barata {bad[:1]}')
    sel(pg, 'tcA', 'fdm'); sel(pg, 'tcB', 'iny'); setv(pg, 'tcN', 500); ok(close(kv(pg, 'tcKp')[4], 4000 / 2.6, .001) and 'FDM' in pg.locator('#tcTxt').inner_text(), 'simulación 5: FDM frente a inyección: N* = 1538,5 y con 500 piezas gana la impresión')
    bad = []
    for q in ['fdm', 'laser', 'cnc', 'taladro', 'soldadura', 'resinas']:
        sel(pg, 'sgP', q)
        if pg.locator('#sgOut li').count() < 6: bad.append(q)
    ok(not bad and 'PVC' in (sel(pg, 'sgP', 'laser') or pg.locator('#sgOut').inner_text()), f'simulación 5: seis procesos con riesgos y medidas de protección {bad}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(20)
    def out(id): return pg.locator('#' + id).inner_text()
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts() if re.search(r'\d', x)]
    for _ in range(8):
        i = random.choice(list(MATS)); V = round(random.uniform(1, 3000), 1); sel(pg, 'c1m', i); setc('c1v', dc(V, 1))
        if not cmp(bolds('c1o'), pieza(i, V), [.00006, .006, .0006]): bad.append(('c1', i, V, bolds('c1o')))
        F, A, E_, L = random.randint(100, 50000), round(random.uniform(5, 500), 1), random.choice([2.2, 69, 110, 210]), random.randint(100, 5000)
        setc('c2f', str(F)); setc('c2a', dc(A, 1)); setc('c2e', dc(E_, 1)); setc('c2l', str(L)); s_ = F / A
        if not cmp(bolds('c2o'), [s_, s_ / (E_ * 1000) * 100, s_ / (E_ * 1000) * L], [.006, .00006, .00006]): bad.append(('c2', F, A, E_, L, bolds('c2o')))
        i = random.choice(list(MATS)); F, n = random.randint(1, 100), random.choice([1, 1.5, 2, 3]); sel(pg, 'c3m', i); setc('c3f', str(F)); setc('c3n', dc(n, 1)); A3 = n * F * 1000 / MATS[i][2]
        if not cmp(bolds('c3o'), [A3, math.sqrt(4 * A3 / math.pi)], [.006, .006]): bad.append(('c3', i, F, n, bolds('c3o')))
        nom = random.choice([10, 20, 25]); tol = random.choice([.02, .05, .1]); xs = [round(nom + random.gauss(0, tol / 2), 3) for _ in range(random.randint(4, 12))]
        setc('c4l', '; '.join(dc(x, 3) for x in xs)); setc('c4n', str(nom)); setc('c4t', dc(tol, 2)); e4 = control(xs, nom, tol)
        if not cmp(bolds('c4o'), [e4[0], e4[1], e4[4], e4[5], e4[6]], [.00006, .00006, 0, .0006, .0006]): bad.append(('c4', xs, bolds('c4o'), e4))
        a5, b5, c5, d5 = random.randint(0, 200), round(random.uniform(2, 10), 2), random.randint(1000, 8000), round(random.uniform(.1, 1), 2)
        setc('c5a', str(a5)); setc('c5b', dc(b5, 2)); setc('c5c', str(c5)); setc('c5d', dc(d5, 2))
        if not close(bolds('c5o')[0], (c5 - a5) / (b5 - d5), .006, .006): bad.append(('c5', a5, b5, c5, d5, bolds('c5o')))
        i = random.choice(list(MATS)); m6, r6 = round(random.uniform(.5, 50), 1), random.randint(0, 100); sel(pg, 'c6m', i); setc('c6k', dc(m6, 1)); setc('c6r', str(r6))
        c, kr = MATS[i][5], MATS[i][6]; v6 = m6 * c; h6 = m6 * ((1 - r6 / 100) * c + r6 / 100 * c * kr)
        if not cmp(bolds('c6o'), [v6, h6, (v6 - h6) / v6 * 100], [.0006, .0006, .06]): bad.append(('c6', i, m6, r6, bolds('c6o')))
    setc('c1v', '-3'); bad += [] if 'Revisa' in out('c1o') else ['c1 negativo']
    setc('c4l', '20'); bad += [] if 'Revisa' in out('c4o') else ['c4 una sola medida']
    setc('c5b', '0,4'); setc('c5d', '0,4'); bad += [] if 'No hay punto' in out('c5o') else ['c5 costes por pieza iguales']
    setc('c6r', '120'); bad += [] if 'Revisa' in out('c6o') else ['c6 más del 100 %']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 10, 'banco: 10 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    p11a, p11b = pieza('acero', 120), pieza('aluminio', 120); p12a, p12b = pieza('cobre', 40), pieza('aluminio', 40)
    t21a, t21b = tirante('acero', 10, 2, 1, 2), tirante('aluminio', 10, 2, 1, 2); v22a, v22b = voladizo('pino', 200, 500, 2, 2), voladizo('aluminio', 200, 500, 2, 2)
    a31 = acv('aluminio', 2, 0, 'mecanizado', 1500, 'camion', 20, 1000, 5, .15, .5); a31b = acv('aluminio', 2, .6, 'mecanizado', 1500, 'camion', 20, 1000, 5, .15, .5)
    a32 = acv('abs', .5, 0, 'inyeccion', 8000, 'barco', 10, 1000, 5, .15, 0); x41 = [25.02, 24.98, 25.03, 25.01, 24.97, 25.04, 25.00, 25.03]; c41 = control(x41, 25, .05)
    f51 = fdm('prisma', 30, 30, 30, .2, .2, 2, 8, 20); N52 = (4000 - 120) / (8 - .4)
    exp = [f'{dc(p11a[0], 3)}kg', f'{dc(p11b[0], 3)}kg', f'{dc(210e3 / 7850, 2)}MJ/kg', f'{dc(69e3 / 2700, 2)}MJ/kg', f'{dc(p11a[1], 2)}€', f'{dc(p11a[2], 2)}kgCO₂e', f'{dc(p11b[1], 2)}€', f'{dc(p11b[2], 2)}kgCO₂e',
           f'{dc(p12a[0], 3)}kg', f'{dc(p12b[0], 3)}kg', f'{dc(390 / 167, 2)}veces', f'{dc(p12a[1], 2)}€', f'{dc(p12b[1], 2)}€',
           f'{dc(t21a["sr"], 2)}mm²', f'{dc(t21a["sk"], 2)}mm²', f'{dc(t21b["sk"], 2)}mm²', f'{dc(t21a["m"], 2)}kg', f'{dc(t21a["h"], 2)}kgCO₂e', f'{dc(t21b["m"], 2)}kg', f'{dc(t21b["h"], 2)}kgCO₂e',
           f'{dc(v22a["sr"], 2)}mm', f'{dc(v22a["sk"], 2)}mm', f'{dc(v22b["sr"], 2)}mm', f'{dc(v22b["sk"], 2)}mm', f'{dc(v22a["m"], 2)}kg', f'{dc(v22b["m"], 2)}kg',
           f'{fmt(a31[0])}kg', f'{fmt(a31[1])}kg', f'{fmt(a31[2])}kg', f'{fmt(a31[3])}kg', f'−{dc(-a31[4], 2)}kg', f'{dc(a31[5], 2)}kgCO₂e', f'{dc(a31b[5], 2)}kgCO₂e',
           f'{fmt(a32[0])}kg', f'{fmt(a32[1])}kg', f'{fmt(a32[2])}kg', f'{fmt(a32[3])}kg', f'{dc(a32[5], 2)}kgCO₂e', f'{dc(a32[3] / a32[5] * 100, 1)}%',
           f'{dc(c41[0], 2)}mm', f'{dc(c41[1], 4)}mm', f'<b>0</b>'.replace('<b>', '').replace('</b>', ''), dc(c41[5], 2), dc(c41[6], 2),
           '0,02mm', f'{dc(12 + 34 / 50, 2)}mm', f'{dc(45 + 6 / 10, 1)}mm', '19mm', f'{dc(19 / 20, 2)}mm',
           f'{fmt(4320, 0)}mm³', f'{fmt(f51[1] * 1000, 0)}mm³', f'{dc(f51[2], 2)}g', f'{dc(f51[4], 2)}min', f'{f51[5]}', f'{dc(f51[7], 2)}€',
           dc(N52, 1), f'{120 + 8 * 300}€', f'{dc(4000 + .4 * 300, 0)}€', f'{dc((120 + 8 * 300) / 300, 2)}€', f'{dc((4000 + .4 * 300) / 300, 2)}€']
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'banco: los resultados del solucionario coinciden con el modelo ({len(exp)} valores) {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    r1 = pieza('aluminio', 240); A2 = 2 * 20000 / 275
    exp = [f'{dc(r1[0], 3)}kg', f'{dc(r1[1], 2)}€', f'{dc(r1[2], 2)}kgCO₂e', f'{dc(A2, 2)}mm²', f'{dc(math.sqrt(4 * A2 / math.pi), 2)}mm', '100MPa', f'{dc(100 / 210000 * 1000, 3)}mm', '1,67', '1,33', dc(4000 / 2.6, 1), '23,35mm', f'{dc(10 * (.4 * 9 + .6 * 9 * .07), 2)}kgCO₂e', f'{dc((90 - 10 * (.4 * 9 + .6 * 9 * .07)) / 90 * 100, 1)}%']
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'cuestiones resueltas: resultados coherentes con el modelo ({len(exp)} valores) {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['propiedades', 'seleccion', 'ciclo', 'calidad', 'fabricacion', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    ids = pg.evaluate("[...document.querySelectorAll(['propiedades','seleccion','ciclo','calidad','fabricacion','calculos'].map(t=>'#'+t+' input, #'+t+' select').join(','))].map(e=>e.id).filter(Boolean)"); sin = [i for i in ids if not pg.evaluate(f"!!LAB.help.V['{i}']")]
    ok(not sin, f'ayudas: todos los controles ({len(ids)}) tienen ficha de variable {sin[:5]}')
    bad = []
    for q in ['teoria', 'propiedades', 'seleccion', 'ciclo', 'calidad', 'fabricacion', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de seis apartados y prueba general completados {bad}')
    nb = pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)'); ok(all(n >= 10 for n in nb) and sum(nb) >= 45, f'cada banco de preguntas tiene al menos 10 ({sum(nb)} en total)')
    nn = 0; bad = []
    for q in ['propiedades', 'seleccion', 'ciclo', 'calidad', 'fabricacion', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- portal: los laboratorios con lab.json están disponibles y el resto aparece como «próximamente»
    _labs = json.load(open(os.path.join(D, 'src/tei1/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/tei1', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/tei1/'); pg.wait_for_timeout(500)
    tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Materiales' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="materiales/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de materiales')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'propiedades', 'seleccion', 'ciclo', 'calidad', 'fabricacion', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_materiales_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"propiedades\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#mpKp .kv').count() == 10, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de materiales y fabricación de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
