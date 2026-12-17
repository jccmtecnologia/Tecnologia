"""Pruebas del laboratorio de tecnología sostenible de Tecnología e Ingeniería I (src/tei1/sostenible):
motor frente a modelos independientes en Python (centrales hidráulica, eólica, fotovoltaica y térmica; casación marginalista
del mercado; factura con tres periodos; cambio de lámparas y consumo en espera; circuitos interiores y caída de tensión;
calefacción y ACS con cinco sistemas; autoconsumo fotovoltaico con compensación), calculadora, teoría, banco de problemas,
ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8880
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/sostenible/'
random.seed(47)
# ---------------- modelos independientes (no usan sos.js; las ecuaciones se escriben a partir del enunciado del laboratorio) ----------------
HOGAR = 3500
FCOMB = {'gas': 0.202, 'carbon': 0.341}
def central(tipo, a):
    h = a['geHo']; Pv = None
    if tipo == 'hidraulica': P = 1000 * 9.81 * a['geQ'] * a['geH'] * a['geEta'] / 100 / 1e6
    elif tipo == 'eolica':
        Pv = 0.5 * 1.225 * math.pi * a['geD'] ** 2 / 4 * a['geV'] ** 3 / 1e6
        P = a['geN'] * (min(a['geCp'] / 100 * Pv, a['gePn']) if 3 <= a['geV'] <= 25 else 0)
    elif tipo == 'fotovoltaica': P = a['gePp']; h = a['geIr'] * a['gePR'] / 100
    else: P = a['geP']
    E = P * h / 1000; co2 = 0
    if tipo == 'hidraulica': Ep = E / (a['geEta'] / 100)
    elif tipo == 'eolica': Ep = a['geN'] * Pv * h / 1000
    elif tipo == 'fotovoltaica': Ep = a['gePp'] * 1000 / (a['geEm'] / 100) * a['geIr'] / 1e6
    else: Ep = E / (a['geEt'] / 100); co2 = Ep * FCOMB[a['comb']]
    return [P, E, h, h / 8760 * 100, Ep, (E / Ep * 100 if Ep > 0 else None), co2, (co2 / E * 1000 if E > 0 else 0), E * 1e6 / HOGAR]
def ofertas(w, s, gas, co2):
    return [('Eólica', 28000 * w, 0, 0, 1), ('Solar fotovoltaica', 30000 * s, 0, 0, 1), ('Nuclear', 7000, 5, 0, 0), ('Hidráulica', 8000, 40, 0, 1),
            ('Cogeneración y otras', 4000, 60, 0.3, 0), ('Ciclo combinado', 25000, (gas + co2 * 0.202) / 0.55, 0.202 / 0.55, 0), ('Carbón', 2000, (12 + co2 * 0.341) / 0.38, 0.341 / 0.38, 0)]
def casar(of, Dm):
    of = sorted(enumerate(of), key=lambda x: (x[1][2], x[0])); acc = 0; marg = None; cas = []
    for _, (n, q, p, f, r) in of:
        c = max(0, min(q, Dm - acc)); cas.append((n, c, p, f, r))
        if marg is None and acc + q >= Dm: marg = (n, p)
        acc += q
    ren = sum(c * r for n, c, p, f, r in cas); em = sum(c * f for n, c, p, f, r in cas); tot = sum(c for n, c, p, f, r in cas)
    return dict(precio=marg[1], marg=marg[0], ren=ren / Dm * 100, em=em, int=em / tot * 1000, coste=marg[1] * Dm / 1e6, ing=ren * marg[1] / 1e6, cas={n: c for n, c, p, f, r in cas})
def factura(Pc, E, pu, va, d):
    va = min(va, 1 - pu); ll = 1 - pu - va; mv = E * pu * d
    tp = Pc * 0.08 * 30; te = (E * pu - mv) * 0.20 + E * ll * 0.13 + (E * va + mv) * 0.09; iee = (tp + te) * 0.051127; alq = 0.027 * 30
    base = tp + te + iee + alq; iva = base * 0.21; return [tp, te, iee, alq, iva, base + iva, (base + iva) / E]
LAMP = {'incandescente': (60, 1000, 1), 'halogena': (42, 2000, 2.5), 'compacta': (14, 8000, 5), 'led': (8.5, 15000, 4)}
def lamparas(a, b, n, h, pr, f):
    A, B = LAMP[a], LAMP[b]; EA = n * A[0] * h * 365 / 1000; EB = n * B[0] * h * 365 / 1000; dE = EA - EB; ah = dE * pr; inv = n * B[2]
    rep = lambda L: math.ceil(round(h * 3650 / L[1], 9))
    return [EA, EB, dE, ah, inv, (inv / ah if ah > 0 else None), 10 * EA * pr + n * rep(A) * A[2], 10 * EB * pr + n * rep(B) * B[2], dE * f]
CIRC = {'C1': (10, 1.5), 'C2': (16, 2.5), 'C3': (25, 6), 'C4': (20, 4), 'C5': (16, 2.5)}
def circuito(c, P, L, Sc, fp):
    pia, smin = CIRC[c]; I = P / (230 * fp); R = 2 * L / (48 * Sc); dU = R * I * fp; pct = dU / 230 * 100
    okk = I <= pia + 1e-9 and Sc >= smin - 1e-9 and pct <= 3 + 1e-9
    return [I, pia, smin, dU, pct, R * I * I, pia * 230 * fp], okk
SIST = {'gas': (0.92, 0.09, 0.202), 'gasoleo': (0.88, 0.11, 0.27), 'electrico': (1, 0.15, 0.15), 'bomba': (3.5, 0.15, 0.15), 'biomasa': (0.85, 0.07, 0.018)}
def clima(sis, U, A, GD, L, fs):
    r, p, f = SIST[sis]; Qc = U * A * GD * 24 / 1000; Qa = L * 4.18 * 45 * 365 / 3600; sol = Qa * fs; Ef = (Qc + Qa - sol) / r
    return [Qc, Qa, sol, Ef, Ef * p, Ef * f]
def autoconsumo(kw, he, C, s, pc, pe, ci):
    prod = kw * he; au = min(prod * s, C); exc = prod - au; red = C - au; comp = min(exc * pe, red * pc); ah = au * pc + comp; inv = kw * ci
    return [prod, au, exc, red, au / C * 100, ah, inv, (inv / ah if ah > 0 else None), 25 * ah - inv, prod * 0.15]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.006, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(10)
def selh(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")  # control oculto
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_):
    return len(got) >= len(exp) and all(e is None or close(g, e, .006, a) for g, e, a in zip(got, exp, abs_))
rng = lambda a, b, s: random.choice([round(a + k * s, 4) for k in range(int(round((b - a) / s)) + 1)])
dc = lambda x, k: format(Decimal(repr(x)).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f').replace('.', ',')  # redondeo como toLocaleString
A2, A0 = .0051, .51  # medio último decimal mostrado (2 decimales o enteros)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos en la página {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    # ---- simulación 1: centrales
    tab(pg, 'generacion'); bad = []; vis = []
    for k in range(28):
        tipo = ['hidraulica', 'eolica', 'fotovoltaica', 'termica'][k % 4]; sel(pg, 'geT', tipo); comb = random.choice(['gas', 'carbon']); selh(pg, 'geC', comb)
        a = dict(geQ=rng(1, 200, 1), geH=rng(10, 300, 5), geEta=rng(70, 95, 1), geN=rng(1, 50, 1), geD=rng(40, 150, 5), geV=rng(0, 30, .5), geCp=rng(20, 50, 1), gePn=rng(1, 6, .5),
                 gePp=rng(1, 200, 1), geIr=rng(1200, 2200, 50), gePR=rng(60, 90, 1), geEm=rng(15, 24, .5), geP=rng(50, 1000, 10), geEt=rng(30, 62, 1), geHo=rng(500, 8000, 100))
        if k == 1: a['geV'] = 2  # aerogenerador parado
        if k == 5: a['geV'] = 25.5
        for q, v in a.items(): setv(pg, q, v)
        e = central(tipo, dict(a, comb=comb)); g = kv(pg, 'geKp')
        if not cmp(g, e, [A2, A2, A0, A2, A2, A2, A2, A0, A0]) or ((e[5] is None) != (kt(pg, 'geKp')[5] == '—')): bad.append((tipo, comb, a, g, e))
        vis.append(pg.evaluate("['.geHi','.geEo','.geFv','.geTe','.geHo'].map(s=>!document.querySelector(s).hidden)"))
    okv = all(v == [t == 'hidraulica', t == 'eolica', t == 'fotovoltaica', t == 'termica', t != 'fotovoltaica'] for v, t in zip(vis, ['hidraulica', 'eolica', 'fotovoltaica', 'termica'] * 7))
    ok(not bad and okv and not BAD.search(pg.locator('#generacion').inner_text()), f'simulación 1: 28 centrales (hidráulica, eólica con paradas por viento, fotovoltaica y térmica de gas o carbón) frente al modelo: potencia, energía, horas, factor de capacidad, primaria, rendimiento, CO₂, intensidad y hogares {bad[:1]}')
    pg.click('#geRes'); ok(cmp(kv(pg, 'geKp')[:2], [27.62496, 82.87488], [A2, A2]), 'simulación 1: ejemplo de la central hidráulica (27,62 MW y 82,87 GWh)')
    # ---- simulación 2A: mercado
    tab(pg, 'mercado'); bad = []; margs = set()
    for k in range(24):
        a = dict(mkD=rng(20000, 45000, 500), mkW=rng(0, 80, 1), mkS=rng(0, 80, 1), mkG=rng(10, 120, 1), mkC=rng(0, 150, 1))
        if k == 0: a.update(mkD=20000, mkW=80, mkS=80)
        if k == 1: a.update(mkD=45000, mkW=0, mkS=0)
        for q, v in a.items(): setv(pg, q, v)
        e = casar(ofertas(a['mkW'] / 100, a['mkS'] / 100, a['mkG'], a['mkC']), a['mkD']); g = kv(pg, 'mkKp'); t = kt(pg, 'mkKp'); margs.add(e['marg'])
        if not cmp([g[0], g[2], g[3], g[4], g[5], g[6]], [e['precio'], e['ren'], e['em'], e['int'], e['coste'], e['ing']], [A2, A2, A0, A0, .00051, .00051]) or t[1] != e['marg']: bad.append((a, t, e))
    ok(not bad and len(margs) >= 4, f'simulación 2: 24 horas del mercado frente a la casación del modelo (precio, tecnología marginal, renovable, emisiones, intensidad, coste e ingresos); marcan el precio {len(margs)} tecnologías {bad[:1]}')
    pg.click('#mkRes'); ok(kt(pg, 'mkKp')[1] == 'Ciclo combinado' and close(kv(pg, 'mkKp')[0], (35 + 70 * .202) / .55, 0, A2), 'simulación 2: en el ejemplo marca el precio el ciclo combinado ((35 + 70·0,202)/0,55 €/MWh)')
    # ---- simulación 2B: factura
    bad = []
    for k in range(20):
        a = dict(faPc=rng(2.3, 9.2, .1), faE=rng(50, 800, 10), faPu=rng(0, 100, 1), faVa=rng(0, 100, 1), faD=rng(0, 100, 5))
        for q, v in a.items(): setv(pg, q, v)
        pu, va, d = a['faPu'] / 100, a['faVa'] / 100, a['faD'] / 100; e = factura(a['faPc'], a['faE'], pu, va, d); e.append(factura(a['faPc'], a['faE'], pu, va, 0)[5] - e[5])
        if not cmp(kv(pg, 'faKp'), e, [A2] * 6 + [.000051, A2]): bad.append((a, kv(pg, 'faKp'), e))
    ok(not bad and not BAD.search(pg.locator('#mercado').inner_text()), f'simulación 2: 20 facturas (potencia, energía por periodos, impuesto, contador, IVA, total, precio medio y ahorro por desplazar) {bad[:1]}')
    # ---- simulación 3: consumo
    tab(pg, 'consumo'); bad = []; nret = 0
    for k in range(24):
        la, lb = random.choice(list(LAMP)), random.choice(list(LAMP)); sel(pg, 'lpA', la); sel(pg, 'lpB', lb)
        a = dict(lpN=rng(1, 40, 1), lpH=rng(.5, 12, .5), lpPr=rng(.05, .4, .01), lpF=rng(.05, .5, .01))
        for q, v in a.items(): setv(pg, q, v)
        e = lamparas(la, lb, a['lpN'], a['lpH'], a['lpPr'], a['lpF']); g = kv(pg, 'lpKp'); t = kt(pg, 'lpKp')
        if e[5] is None: nret += 1
        if not cmp(g, e, [A2] * 9) or ((e[5] is None) != (t[5] == 'No se recupera')): bad.append((la, lb, a, g, e))
        ee = dict(eeN=rng(1, 20, 1), eeW=rng(.5, 10, .5), eeH=rng(1, 24, 1))
        for q, v in ee.items(): setv(pg, q, v)
        E = ee['eeN'] * ee['eeW'] * ee['eeH'] * 365 / 1000
        if not cmp(kv(pg, 'eeKp'), [E, E * a['lpPr'], E * a['lpF'], E / HOGAR * 100], [A2] * 4): bad.append(('espera', ee, kv(pg, 'eeKp')))
    ok(not bad and nret and not BAD.search(pg.locator('#consumo').inner_text()), f'simulación 3: 24 cambios de iluminación ({nret} sin ahorro) y consumos en espera frente al modelo {bad[:1]}')
    pg.click('#lpRes'); ok(cmp(kv(pg, 'lpKp')[:4], lamparas('halogena', 'led', 12, 4, .15, .15)[:4], [A2] * 4), 'simulación 3: ejemplo de halógenas a LED')
    # ---- simulación 4: instalaciones
    tab(pg, 'instalaciones'); bad = []; nok = nko = 0
    for k in range(30):
        c, Sc = random.choice(list(CIRC)), random.choice(['1.5', '2.5', '4', '6', '10']); sel(pg, 'ieC', c); sel(pg, 'ieS', Sc)
        a = dict(ieP=rng(100, 7000, 50), ieL=rng(2, 40, 1), ieFp=rng(.8, 1, .01))
        for q, v in a.items(): setv(pg, q, v)
        e, okk = circuito(c, a['ieP'], a['ieL'], float(Sc), a['ieFp']); g = kv(pg, 'ieKp'); t = kt(pg, 'ieKp')
        nok += okk; nko += not okk
        if not cmp(g, e, [A2, 0, 0, A2, A2, A2, A0]) or t[7] != ('Cumple' if okk else 'No cumple'): bad.append((c, Sc, a, g, e, okk))
    ok(not bad and nok and nko, f'simulación 4: 30 circuitos (intensidad, PIA, sección, caída de tensión, pérdidas, potencia máxima; {nok} cumplen y {nko} no) {bad[:1]}')
    bad = []
    for k in range(20):
        sis = list(SIST)[k % 5]; sel(pg, 'clSis', sis)
        a = dict(clU=rng(.3, 2.5, .1), clA=rng(100, 400, 10), clGD=rng(800, 3000, 50), clL=rng(50, 300, 10), clFs=rng(0, 80, 5))
        for q, v in a.items(): setv(pg, q, v)
        e = clima(sis, a['clU'], a['clA'], a['clGD'], a['clL'], a['clFs'] / 100)
        if not cmp(kv(pg, 'clKp'), e, [A0, A0, A0, A0, A2, A0]): bad.append((sis, a, kv(pg, 'clKp'), e))
    ok(not bad and not BAD.search(pg.locator('#instalaciones').inner_text()), f'simulación 4: 20 viviendas con los cinco sistemas (demandas, aporte solar, energía final, coste y emisiones) {bad[:1]}')
    # ---- simulación 5: autoconsumo
    tab(pg, 'autoconsumo'); bad = []; lim = 0
    for k in range(24):
        a = dict(auKw=rng(1, 10, .5), auHe=rng(1000, 1900, 50), auC=rng(1500, 8000, 100), auS=rng(20, 90, 1), auPc=rng(.08, .35, .01), auPe=rng(0, .1, .005), auCi=rng(800, 2000, 50))
        for q, v in a.items(): setv(pg, q, v)
        e = autoconsumo(a['auKw'], a['auHe'], a['auC'], a['auS'] / 100, a['auPc'], a['auPe'], a['auCi'])
        prod = a['auKw'] * a['auHe']; au = min(prod * a['auS'] / 100, a['auC']); lim += (prod - au) * a['auPe'] > (a['auC'] - au) * a['auPc'] + 1e-9
        if not cmp(kv(pg, 'auKp'), e, [A0, A0, A0, A0, A2, A2, A0, A2, A0, A0]): bad.append((a, kv(pg, 'auKp'), e))
    ok(not bad and lim and not BAD.search(pg.locator('#autoconsumo').inner_text()), f'simulación 5: 24 instalaciones de autoconsumo ({lim} con la compensación limitada) frente al modelo {bad[:1]}')
    pg.click('#auRes'); ok(cmp(kv(pg, 'auKp')[:2], [4500, 2025], [A0, A0]) and 'Compensación limitada' not in pg.locator('#auTxt').inner_text(), 'simulación 5: ejemplo de 3 kWp sin compensación limitada')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts() if re.search(r'\d', x)]
    def out(id): return pg.locator('#' + id).inner_text()
    for _ in range(8):
        Q, H, eta, h = round(random.uniform(1, 300), 1), round(random.uniform(5, 500), 1), random.randint(50, 95), random.randint(100, 8760)
        for q, v in zip(['c1q', 'c1h', 'c1e', 'c1t'], [dc(Q, 1), dc(H, 1), str(eta), str(h)]): setc(q, v)
        P = 1000 * 9.81 * Q * H * eta / 100 / 1e6
        if not cmp(bolds('c1o'), [P, P * h / 1000, h / 87.6], [.0006, .0006, .006]): bad.append(('c1', bolds('c1o')))
        Dd, v, cp = random.randint(10, 160), round(random.uniform(0, 25), 1), random.randint(20, 59)
        for q, x in zip(['c2d', 'c2v', 'c2c'], [str(Dd), dc(v, 1), str(cp)]): setc(q, x)
        Ar = math.pi * Dd * Dd / 4; Pv = 0.5 * 1.225 * Ar * v ** 3 / 1000
        if not cmp(bolds('c2o'), [Ar, Pv, Pv * cp / 100], [.006, .006, .006]): bad.append(('c2', bolds('c2o')))
        Pc, E, pe, pp, dd = round(random.uniform(1, 15), 2), random.randint(0, 1500), round(random.uniform(.05, .4), 3), round(random.uniform(.02, .2), 3), random.randint(1, 62)
        for q, x in zip(['c3p', 'c3e', 'c3m', 'c3k', 'c3d'], [dc(Pc, 2), str(E), dc(pe, 3), dc(pp, 3), str(dd)]): setc(q, x)
        tp, te = Pc * pp * dd, E * pe; iee = (tp + te) * .051127; alq = .027 * dd; iva = (tp + te + iee + alq) * .21
        if not cmp(bolds('c3o'), [tp, te, iee, alq, iva, tp + te + iee + alq + iva], [A2] * 6): bad.append(('c3', bolds('c3o')))
        P1, P2, hh, pr, inv = random.randint(100, 5000), random.randint(0, 3000), random.randint(10, 8760), round(random.uniform(.05, .4), 2), random.randint(0, 5000)
        for q, x in zip(['c4a', 'c4b', 'c4h', 'c4p', 'c4i'], [str(P1), str(P2), str(hh), dc(pr, 2), str(inv)]): setc(q, x)
        dE = (P1 - P2) * hh / 1000; ah = dE * pr
        if ah > 0 and not cmp(bolds('c4o'), [dE, ah, inv / ah], [A2, A2, A2]) or (ah <= 0 and 'no se recupera' not in out('c4o')): bad.append(('c4', P1, P2, bolds('c4o')))
        Pw, L, Sc = random.randint(100, 9000), random.randint(1, 60), random.choice([1.5, 2.5, 4, 6, 10])
        for q, x in zip(['c5p', 'c5l', 'c5s'], [str(Pw), str(L), dc(Sc, 1)]): setc(q, x)
        I = Pw / 230; dU = 2 * L * I / (48 * Sc)
        if not cmp(bolds('c5o'), [I, dU, dU / 2.3], [.0006, .0006, .0006]) or (('cumple el 3' in out('c5o')) != (dU / 2.3 <= 3)): bad.append(('c5', bolds('c5o')))
        U, Ae, GD = round(random.uniform(.2, 3), 2), random.randint(50, 600), random.randint(0, 4000)
        for q, x in zip(['c6u', 'c6a', 'c6g'], [dc(U, 2), str(Ae), str(GD)]): setc(q, x)
        if not cmp(bolds('c6o'), [U * Ae, U * Ae * GD * 24 / 1000], [A2, A2]): bad.append(('c6', bolds('c6o')))
    setc('c1e', '120'); bad += [] if 'Revisa' in out('c1o') else ['c1 η > 100 %']
    setc('c3d', ''); bad += [] if 'Revisa' in out('c3o') else ['c3 sin días']
    setc('c4a', '500'); setc('c4b', '900'); bad += [] if 'no se recupera' in out('c4o') else ['c4 sin ahorro']
    setc('c5s', '0'); bad += [] if 'Revisa' in out('c5o') else ['c5 sección nula']
    setc('c6g', ''); bad += [] if 'Revisa' in out('c6o') else ['c6 sin grados-día']
    setc('c2c', '70'); bad += [] if 'Betz' in out('c2o') else ['c2 por encima de Betz']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 10, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 10, 'banco: 10 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    b = dict(geQ=6, geH=45, geEta=85, geHo=4200); c11 = central('hidraulica', b); c12 = central('termica', dict(geP=400, geEt=55, geHo=4000, comb='gas'))
    of21 = [('Eólica', 9000, 0, 0, 1), ('Solar', 6000, 0, 0, 1), ('Nuclear', 7000, 5, 0, 0), ('Hidráulica', 5000, 40, 0, 1), ('Ciclo combinado', 10000, 95, 0, 0)]
    m1 = casar(of21, 30000); m2 = casar([('Eólica', 13000, 0, 0, 1)] + of21[1:], 30000)
    f0 = factura(3.45, 300, .25, .4, 0); f6 = factura(3.45, 300, .25, .4, .6)
    l31 = lamparas('halogena', 'led', 15, 5, .16, .15); E32 = 10 * 2.5 * 22 * 365 / 1000
    e41, _ = circuito('C3', 4600, 18, 6, 1); e41b, _ = circuito('C2', 4600, 18, 2.5, 1)
    g42 = clima('gas', 1.1, 220, 1800, 130, .6); b42 = clima('bomba', 1.1, 220, 1800, 130, .6); a51 = autoconsumo(3.5, 1550, 4000, .5, .16, .05, 1300)
    fv = central('fotovoltaica', dict(gePp=20, geIr=1900, gePR=80, geEm=21, geHo=0)); A52 = math.pi * 90 ** 2 / 4; Pv52 = .5 * 1.225 * A52 * 8 ** 3 / 1000
    exp = [f'{dc(c11[0], 2)}MW', f'{dc(c11[1], 2)}GWh', f'{dc(c11[3], 2)}%', f'{dc(c11[8], 0)}hogares',
           f'{dc(c12[1], 0)}GWh', f'{dc(c12[4], 2)}GWh', f'{dc(c12[6], 2)}kt', f'{dc(c12[7], 2)}g/kWh', f'{math.ceil(c12[1] / 7.5)}aerogeneradores',
           f'{dc(m1["precio"], 0)}€/MWh', f'{dc(m1["cas"]["Ciclo combinado"], 0)}MW', f'{dc(m1["ren"], 2)}%', f'{dc(m1["coste"], 2)}M€', f'{dc(m2["precio"], 0)}€/MWh', f'{dc(m2["coste"], 1)}M€', f'{dc(m2["ren"], 2)}%',
           f'{dc(f0[0], 2)}€', f'{dc(f0[1], 2)}€', f'{dc(f0[2], 2)}€', f'{dc(f0[4], 2)}€', f'{dc(f0[5], 2)}€', f'{dc(f0[5] - f6[5], 2)}€',
           f'{dc(l31[0], 2)}kWh', f'{dc(l31[1], 2)}kWh', f'{dc(l31[2], 2)}kWh', f'{dc(l31[3], 2)}€/año', f'{dc(l31[4], 0)}€', f'{dc(l31[5], 2)}años', f'{dc(l31[6], 2)}€', f'{dc(l31[7], 2)}€', f'{dc(l31[8], 2)}kg/año',
           f'{dc(260 * .15, 0)}€/año', f'{dc(650 / 39, 2)}años', f'{dc(E32, 2)}kWh', f'{dc(E32 * .15, 2)}€/año',
           f'{dc(e41[0], 0)}A', f'{dc(e41[3], 1)}V', f'{dc(e41[4], 2)}%', f'{dc(e41[5], 0)}W', f'{dc(e41b[4], 2)}%',
           f'{dc(g42[0], 1)}kWh', f'{dc(g42[1], 2)}kWh', f'{dc(g42[2], 2)}kWh', f'{dc(g42[3], 2)}kWh', f'{dc(g42[4], 2)}€', f'{dc(b42[3], 2)}kWh', f'{dc(b42[4], 2)}€', f'{dc(g42[5], 2)}kg', f'{dc(b42[5], 2)}kg',
           f'{dc(a51[0], 0)}kWh', f'{dc(a51[1], 1)}kWh', f'{dc(a51[3], 1)}kWh', f'{dc(a51[4], 2)}%', f'{dc(a51[5] - a51[1] * .16, 2)}€', f'{dc(a51[5], 2)}€', f'{dc(a51[7], 2)}años', f'{dc(a51[8], 2)}€',
           f'{dc(fv[1], 1)}GWh', f'{dc(fv[2], 0)}h', f'{dc(fv[3], 2)}%', f'{dc(20000 / .21 / 1e4, 2)}ha', f'{dc(fv[8], 0)}hogares', f'{dc(Pv52, 2)}kW', f'{dc(Pv52 * .42, 2)}kW']
    miss = [x for x in exp if x not in txt]
    ok(not miss, f'banco: los resultados del solucionario coinciden con el modelo ({len(exp)} valores) {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    A3 = math.pi * 80 ** 2 / 4; P3 = .5 * 1.225 * A3 * 1000 / 1e6; I7 = 3000 / 230; U7 = 2 * 20 * I7 / (48 * 2.5)
    exp = ['0,3kWh', '1,08MJ', f'{dc(1000 * 9.81 * 20 * 50 * .9 / 1e6, 2)}MW', f'{dc(A3, 2)}m²', f'{dc(P3, 2)}MW', f'{dc(P3 * .4, 2)}MW', f'{dc((50 + 80 * .202) / .55, 2)}€/MWh',
           f'{dc(4.6 * .08 * 30, 2)}€', '4años', f'{dc(I7, 2)}A', f'{dc(U7, 2)}V', f'{dc(U7 / 2.3, 2)}%', '2000kWh', '7000kWh']
    miss = [x for x in exp if x not in txt]
    ok(not miss, f'cuestiones resueltas: resultados coherentes con el modelo ({len(exp)} valores) {miss}')
    # ---- ayudas, tests, retos
    SIMS = ['generacion', 'mercado', 'consumo', 'instalaciones', 'autoconsumo']
    bad = []
    for k in SIMS + ['calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    ids = pg.evaluate("[...document.querySelectorAll(" + repr(SIMS + ['calculos']) + ".map(t=>'#'+t+' input, #'+t+' select').join(','))].map(e=>e.id).filter(Boolean)"); sin = [i for i in ids if not pg.evaluate(f"!!LAB.help.V['{i}']")]
    hv = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars)"); ok(not sin and set(ids) <= set(hv), f'ayudas: todos los controles ({len(ids)}) tienen ficha de variable y aparecen en la ayuda de su simulación {sin[:5]}')
    bad = []
    for q in ['teoria'] + SIMS + ['calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    nb = pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)'); ok(all(n >= 10 for n in nb) and sum(nb) >= 45, f'cada banco de preguntas tiene al menos 10 ({sum(nb)} en total)')
    nn = 0; bad = []
    for q in SIMS + ['calculos']:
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
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Tecnología sostenible' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="sostenible/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de tecnología sostenible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio'] + SIMS + ['calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_sostenible_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"generacion\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#geKp .kv').count() == 9, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de tecnología sostenible de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
