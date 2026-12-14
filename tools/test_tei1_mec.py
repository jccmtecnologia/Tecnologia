"""Pruebas del laboratorio de mecanismos de Tecnología e Ingeniería I (src/tei1/mecanismos):
motor frente a modelos independientes en Python, cuatro simulaciones, calculadora, teoría, banco de problemas, ayudas, tests, retos,
portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8790
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/mecanismos/'
random.seed(23)
# ---------------- modelos independientes (no usan mec.js) ----------------
W = lambda n: 2 * math.pi * n / 60
def polea(n1, d1, d2, M1, eta, C):
    i = d1 / d2; P1 = M1 * W(n1)
    return [i, n1 * i, eta * M1 / i, eta * P1, math.pi * d1 / 1000 * n1 / 60, 2 * C + math.pi * (d1 + d2) / 2 + (d2 - d1) ** 2 / (4 * C)]
def engr(m, z1, z2, n1, M1, eta):
    i = z1 / z2; return [i, n1 * i, eta * M1 / i, m * (z1 + z2) / 2, m * z1, m * z2]
def tren(z, n1, M1, eta):
    i = 1.0
    for j in range(0, len(z), 2): i *= z[j] / z[j + 1]
    k = len(z) // 2; e = eta ** k
    return [i, n1 * i, e * M1 / i, z[0] / z[1], z[2] / z[3], e * 100]
def sinfin(e, Z, n, M1, eta):
    i = e / Z; return [i, Z / e, n * i, eta * M1 / i, eta * M1 * W(n)]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    v = float(m.group(0).replace('.', '').replace(',', '.'))
    if re.search(r'\bm[AW]\b', s): v /= 1e3
    elif re.search(r'\bk[AWΩ]\b', s): v *= 1e3
    return v
def close(a, b, tol=0.006, ab=0.0): return abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) if re.search(r'\d', x) else None for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return pg.locator(f'#{id} .kv').all_inner_texts()
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, tols): return all(close(a, b, .006, t) for a, b, t in zip(got, exp, tols))
def fmt(x, d=2):
    s = f'{round(x, d):,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
    if ',' in s: s = s.rstrip('0').rstrip(',')
    return s.replace('.', '') if re.fullmatch(r'\d{1,3}(\.\d{3})', s) else s
rng = lambda a, b, s: random.choice([round(a + k * s, 4) for k in range(int(round((b - a) / s)) + 1)])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    # ---- simulación 1: poleas
    tab(pg, 'poleas'); bad = []
    for _ in range(30):
        a = dict(plN=rng(100, 3000, 50), plD1=rng(20, 200, 5), plD2=rng(20, 300, 5), plM=rng(.5, 10, .5), plEta=rng(70, 100, 1), plC=rng(300, 800, 10))
        for k, v in a.items(): setv(pg, k, v)
        exp = polea(a['plN'], a['plD1'], a['plD2'], a['plM'], a['plEta'] / 100, a['plC']); got = kv(pg, 'plKp')
        if not cmp(got, exp, [.001, .5, .006, .006, .006, .5]): bad.append((a, got, exp))
    ok(not bad and not BAD.search(pg.locator('#poleas').inner_text()), f'simulación 1: 30 combinaciones de poleas frente al modelo {bad[:1]}')
    ok(pg.locator('#plFig svg').count() == 1 and pg.locator('#plFig path').count() >= 1, 'simulación 1: esquema con correa dibujado')
    setv(pg, 'plD1', 100); setv(pg, 'plD2', 100); ok(close(kv(pg, 'plKp')[0], 1) and 'no cambia' in pg.locator('#plTxt').inner_text(), 'simulación 1: poleas iguales dan relación 1')
    # ---- simulación 2: engranajes
    tab(pg, 'engranajes'); bad = []
    pg.select_option('#enTipo', 'simple'); ok(pg.locator('.enC').first.is_hidden(), 'simulación 2: el par simple oculta las ruedas 3 y 4')
    for _ in range(25):
        a = dict(enM=rng(1, 4, .5), enZ1=rng(10, 60, 1), enZ2=rng(10, 80, 1), enN=rng(100, 3000, 50), enMo=rng(.5, 10, .5), enEta=rng(80, 100, 1))
        for k, v in a.items(): setv(pg, k, v)
        exp = engr(a['enM'], a['enZ1'], a['enZ2'], a['enN'], a['enMo'], a['enEta'] / 100); got = kv(pg, 'enKp')
        if not cmp(got, exp, [.001, .5, .006, .06, .06, .06]): bad.append((a, got, exp))
    ok(not bad and not BAD.search(pg.locator('#engranajes').inner_text()), f'simulación 2: 25 pares de engranajes frente al modelo {bad[:1]}')
    pg.select_option('#enTipo', 'compuesto'); bad = []; ok(pg.locator('.enC').first.is_visible(), 'simulación 2: el tren compuesto muestra las ruedas 3 y 4')
    for _ in range(25):
        a = dict(enZ1=rng(10, 60, 1), enZ2=rng(10, 80, 1), enZ3=rng(10, 60, 1), enZ4=rng(10, 80, 1), enN=rng(100, 3000, 50), enMo=rng(.5, 10, .5), enEta=rng(80, 100, 1))
        for k, v in a.items(): setv(pg, k, v)
        exp = tren([a['enZ1'], a['enZ2'], a['enZ3'], a['enZ4']], a['enN'], a['enMo'], a['enEta'] / 100); got = kv(pg, 'enKp')
        if not cmp(got, exp, [.001, .5, .006, .001, .001, .06]): bad.append((a, got, exp))
    ok(not bad and not BAD.search(pg.locator('#engranajes').inner_text()), f'simulación 2: 25 trenes compuestos frente al modelo {bad[:1]}')
    ok(pg.locator('#enFig svg').count() == 1 and 'mismo' in pg.locator('#enTxt').inner_text(), 'simulación 2: el tren compuesto conserva el sentido de giro')
    # ---- simulación 3: sin fin
    tab(pg, 'sinfin'); bad = []
    for _ in range(30):
        a = dict(sfE=rng(1, 4, 1), sfZ=rng(10, 80, 1), sfN=rng(100, 3000, 50), sfM=rng(.1, 5, .1), sfEta=rng(20, 95, 1))
        for k, v in a.items(): setv(pg, k, v)
        exp = sinfin(a['sfE'], a['sfZ'], a['sfN'], a['sfM'], a['sfEta'] / 100); got = kv(pg, 'sfKp')[:5]; irr = kt(pg, 'sfKp')[5].strip()
        if not cmp(got, exp, [.00006, .006, .06, .006, .006]) or irr != ('Sí' if a['sfEta'] < 50 else 'No'): bad.append((a, got, exp, irr))
    ok(not bad and not BAD.search(pg.locator('#sinfin').inner_text()), f'simulación 3: 30 combinaciones de sin fin e irreversibilidad frente al modelo {bad[:1]}')
    setv(pg, 'sfEta', 40); ok('irreversible' in pg.locator('#sfTxt').inner_text(), 'simulación 3: con η = 40 % el texto indica irreversibilidad')
    setv(pg, 'sfEta', 80); ok('reversible' in pg.locator('#sfTxt').inner_text() and 'irreversible' not in pg.locator('#sfTxt').inner_text().replace('podría ser <b>reversible', ''), 'simulación 3: con η = 80 % el texto indica que podría ser reversible')
    # ---- simulación 4: transformación
    tab(pg, 'movimiento'); bad = []
    pg.select_option('#mvTipo', 'cremallera'); ok(pg.locator('.mvB').first.is_hidden() and pg.locator('.mvS').first.is_hidden(), 'simulación 4: piñón-cremallera oculta los controles de las otras dos')
    for _ in range(15):
        m, z, n = rng(1, 4, .5), rng(8, 40, 1), rng(10, 600, 10)
        for k, v in dict(mvM=m, mvZ=z, mvN=n).items(): setv(pg, k, v)
        av = math.pi * m * z; exp = [av, av * n / 60, av * n / 60 * .06, m * z]; got = kv(pg, 'mvKp')
        if not cmp(got, exp, [.06, .06, .006, .06]): bad.append(('cremallera', m, z, n, got, exp))
    pg.select_option('#mvTipo', 'tornillo'); ok(pg.locator('.mvS').first.is_visible() and pg.locator('.mvK').first.is_hidden(), 'simulación 4: tornillo-tuerca muestra paso y entradas')
    for _ in range(15):
        pp, e, n = rng(.5, 5, .5), rng(1, 3, 1), rng(10, 600, 10)
        for k, v in dict(mvP=pp, mvE=e, mvN=n).items(): setv(pg, k, v)
        av = pp * e; v_ = av * n / 60; exp = [av, v_, v_ * .06, 100 / v_]; got = kv(pg, 'mvKp')
        if not cmp(got, exp, [.06, .006, .0006, .06]): bad.append(('tornillo', pp, e, n, got, exp))
    pg.select_option('#mvTipo', 'biela'); ok(pg.locator('.mvB').first.is_visible() and pg.locator('.mvV').first.is_hidden(), 'simulación 4: biela-manivela muestra manivela, biela y ángulo')
    for _ in range(25):
        r, Lb, th = rng(10, 60, 5), rng(70, 200, 10), rng(0, 360, 5)
        for k, v in dict(mvR=r, mvL=Lb, mvT=th).items(): setv(pg, k, v)
        t = math.radians(th); x = r * math.cos(t) + math.sqrt(Lb ** 2 - (r * math.sin(t)) ** 2); exp = [x, 2 * r, Lb + r, Lb - r]; got = kv(pg, 'mvKp')
        if not cmp(got, exp, [.06, .06, .06, .06]): bad.append(('biela', r, Lb, th, got, exp))
    ok(not bad and not BAD.search(pg.locator('#movimiento').inner_text()), f'simulación 4: tres mecanismos frente al modelo {bad[:1]}')
    ok(pg.locator('#mvFig svg').count() == 1, 'simulación 4: esquema de la biela-manivela dibujado')
    # ---- simulación 5: soportes y uniones, diseño, ensayo y proyecto
    tab(pg, 'diseno'); bad = []; out = lambda id: pg.locator('#' + id).inner_text()
    def jsround(x): return math.floor(x + 0.5)
    def disenoM(n1, n2, eta):
        i = n2 / n1; R = 1 / i if i < 1 else i
        if R <= 5:
            z1 = 20 if i < 1 else jsround(20 * i); z2 = jsround(20 / i) if i < 1 else 20; ir = z1 / z2; return ('una', i, R, z1, z2, ir, eta)
        if R <= 36:
            ie = math.sqrt(i); z1 = 20 if ie < 1 else jsround(20 * ie); z2 = jsround(20 / ie) if ie < 1 else 20; ir = (z1 / z2) ** 2; return ('dos', i, R, z1, z2, ir, eta * eta)
        if R <= 100 and i < 1:
            Z = jsround(R); return ('sinfin', i, R, 1, Z, 1 / Z, .4)
        return ('fuera', i, R, None, None, None, None)
    for _ in range(25):
        F, n, d, t = rng(.5, 20, .5), random.choice([1, 2]), rng(3, 30, 1), random.choice([40, 80, 160])
        setv(pg, 'unF', F); setv(pg, 'unD', d); pg.select_option('#unN', str(n)); pg.select_option('#unMat', str(t))
        A = math.pi * d * d / 4; tau = F * 1000 / (n * A); dmin = math.sqrt(4 * F * 1000 / (n * math.pi * t)); got = kv(pg, 'unKp')
        if not cmp(got, [A, tau, t / tau, dmin], [.06, .06, .006, .06]): bad.append(('union', F, n, d, t, got))
        verd = 'resiste' if tau <= t else 'no resiste'
        if (('no resiste' in out('unTxt')) != (tau > t)): bad.append(('veredicto', F, n, d, t))
    ok(not bad and pg.locator('#unFig svg').count() == 1, f'simulación 5A: unión a cortadura frente al modelo y esquema {bad[:1]}')
    bad = []; EXP = {('1', 'baja', 'metal'): 'Tornillo autorroscante o pasador con anillo', ('1', 'alta', 'metal'): 'Tornillo con tuerca (unión desmontable)', ('0', 'baja', 'metal'): 'Remache', ('0', 'alta', 'metal'): 'Soldadura',
           ('1', 'baja', 'plastico'): 'Encaje a presión (clip) o tornillo para madera o plástico', ('1', 'alta', 'plastico'): 'Tornillo con inserto roscado', ('0', 'baja', 'plastico'): 'Adhesivo o cola', ('0', 'alta', 'plastico'): 'Adhesivo estructural o soldadura de plástico'}
    for (a, b, c), e in EXP.items():
        pg.select_option('#ueDes', a); pg.select_option('#ueCar', b); pg.select_option('#ueMat', c)
        if e not in out('ueOut'): bad.append((a, b, c, out('ueOut')))
    ok(not bad, f'simulación 5A: elección de la unión (8 combinaciones) {bad[:1]}')
    bad = []
    for _ in range(30):
        n1, n2, P, eta = rng(500, 3000, 50), rng(5, 3000, 5), rng(100, 3000, 50), rng(80, 99, 1)
        for k, v in dict(dsN1=n1, dsN2=n2, dsP=P, dsEta=eta).items(): setv(pg, k, v)
        tp, i, R, z1, z2, ir, eT = disenoM(n1, n2, eta / 100); tx = kt(pg, 'dsKp'); got = kv(pg, 'dsKp')
        if tp == 'fuera':
            if len(tx) != 2 or 'no hay una solución sencilla' not in out('dsTxt'): bad.append(('fuera', n1, n2, tx))
            continue
        M1 = P / W(n1); M2 = eT * M1 / ir; solt = {'una': '1 pareja', 'dos': '2 etapas', 'sinfin': 'Sin fin'}[tp]; dt = f'z₁ = 1 · Z = {z2}' if tp == 'sinfin' else f'{z1} / {z2}'
        if len(tx) != 7 or tx[1].strip() != solt or tx[2].strip() != dt or not cmp([got[0], got[3], got[4], got[5], got[6]], [i, ir, n1 * ir, M2, eT * P], [.00006, .00006, .06, .006, .6]): bad.append((tp, n1, n2, P, eta, tx, [i, ir, n1 * ir, M2, eT * P]))
    ok(not bad and not BAD.search(pg.locator('#diseno').inner_text()), f'simulación 5B: selección de la transmisión frente al modelo (30 casos) {bad[:1]}')
    bad = []
    for cfg in range(4):
        z1, z2, n1, M1, eta = rng(10, 40, 1), rng(20, 80, 1), rng(300, 3000, 100), rng(.5, 5, .5), rng(80, 98, 1)
        for k, v in dict(exZ1=z1, exZ2=z2, exN=n1, exM=M1, exEta=eta).items(): setv(pg, k, v)
        if pg.locator('#exTab tbody tr').count() != 0: bad.append('la tabla no se borra al cambiar un dato')
        i = z1 / z2; N = random.choice([3, 4, 5, 6]); rowsM = []
        for k in range(1, N + 1):
            pg.click('#exMide'); rr = lambda sd: math.sin(k * 12.9898 + sd * 78.233); rowsM.append((n1 * i * (1 + .01 * rr(1)), eta / 100 * M1 / i * (1 + .02 * rr(2))))
        cells = pg.locator('#exTab tbody tr').all_inner_texts()
        if len(cells) != N: bad.append(('filas', len(cells), N)); continue
        for k, c in enumerate(cells):
            v = [num(x) for x in c.split('\t')]
            if not (close(v[3], rowsM[k][0], .0002, .006) and close(v[4], rowsM[k][1], .0002, .0006)): bad.append(('fila', k, v, rowsM[k]))
        im = sum(a / n1 for a, b in rowsM) / N; et = sum(b * a / (M1 * n1) for a, b in rowsM) / N; got = kv(pg, 'exKp')
        if not cmp(got, [N, im, (im - i) / i * 100, et * 100], [0, .00006, .006, .06]): bad.append(('resumen', got, [N, im, (im - i) / i * 100, et * 100]))
        if N >= 3 and 'Conclusión' not in out('exTxt'): bad.append('sin conclusión')
        pg.click('#exBorra')
        if pg.locator('#exTab tbody tr').count() != 0: bad.append('borrar tabla')
    pg.click('#exMide'); pg.click('#exMide'); ok('Toma al menos' in out('exTxt'), 'simulación 5C: con menos de tres medidas pide más datos'); pg.click('#exBorra')
    ok(not bad and not BAD.search(pg.locator('#diseno').inner_text()), f'simulación 5C: ensayo simulado con toma de datos frente al modelo {bad[:1]}')
    bad = []
    for _ in range(25):
        m, v, r, n1, eta = rng(20, 500, 10), rng(.05, 1, .05), rng(5, 20, 1), rng(700, 3000, 100), rng(85, 98, 1)
        for k, vv in dict(pjM=m, pjV=v, pjR=r, pjN=n1, pjEta=eta).items(): setv(pg, k, vv)
        nt = 60 * v / (2 * math.pi * r / 100); Mt = m * 9.81 * r / 100; Pu = m * 9.81 * v; tp, i, R, z1, z2, ir, eT = disenoM(n1, nt, eta / 100); tx = kt(pg, 'pjKp'); got = kv(pg, 'pjKp')
        if tp == 'fuera':
            if len(tx) != 3 or not cmp(got, [nt, Mt, Pu], [.06, .06, .6]): bad.append(('fuera', tx))
            continue
        solt = {'una': '1 pareja', 'dos': '2 etapas', 'sinfin': 'Sin fin'}[tp]; dt = f'z₁ = 1 · Z = {z2}' if tp == 'sinfin' else f'{z1} / {z2}'
        if len(tx) != 7 or tx[3].strip() != solt or tx[4].strip() != dt or not cmp([got[0], got[1], got[2], got[5], got[6]], [nt, Mt, Pu, Pu / eT, W(n1 * ir) * r / 100], [.06, .06, .6, .6, .0006]): bad.append((tp, m, v, r, n1, eta, tx))
    ok(not bad and not BAD.search(pg.locator('#diseno').inner_text()), f'simulación 5D: proyecto de elevador frente al modelo (25 casos) {bad[:1]}')
    # ---- animación de los esquemas y distancia entre ejes
    DEGR = 180 / math.pi
    angs = lambda id: [float(x) for x in pg.evaluate(f"[...document.querySelectorAll('#{id} [data-ang]')].map(e=>e.dataset.ang)")]
    tab(pg, 'poleas'); bad = []
    setv(pg, 'plD1', 60); setv(pg, 'plD2', 120)
    ok(pg.get_attribute('#plAn', 'aria-pressed') == 'false' and pg.evaluate('window.__pl.ph()') == 0, 'animación: los esquemas arrancan en pausa')
    ds = []
    for C in [300, 400, 600, 800]:
        setv(pg, 'plC', C); sc = min(.75, 216 / max(60, 120))
        cx = pg.evaluate("[...document.querySelectorAll('#plFig circle')].filter(c=>c.getAttribute('fill').startsWith('rgba(108')).map(c=>+c.getAttribute('cx'))")
        d = cx[1] - cx[0]; ds.append(d)
        if abs(d - C * sc) > 0.6 or f'C = {C} mm' not in pg.locator('#plFig').inner_text(): bad.append((C, d, C * sc))
    ok(not bad and ds == sorted(ds) and ds[-1] > ds[0] * 2, f'poleas: la distancia entre ejes C se dibuja a escala y crece con el deslizador {bad[:1]} {ds}')
    setv(pg, 'plC', 400)
    for d1, d2 in [(60, 120), (100, 40), (200, 300), (30, 30)]:
        setv(pg, 'plD1', d1); setv(pg, 'plD2', d2); pg.evaluate('window.__pl.an.set(false)'); pg.evaluate('window.__pl.an.step(1)'); a = angs('plFig'); ph = pg.evaluate('window.__pl.ph()')
        if not (len(a) == 2 and close(a[0], ph * DEGR, .002) and close(a[1], ph * DEGR * d1 / d2, .002)): bad.append((d1, d2, a, ph))
        pg.evaluate('window.__pl.an.step(1)')
    ok(not bad and 'stroke-dasharray' in pg.locator('#plFig').inner_html(), f'poleas: tras animar, los giros son proporcionales a D₁/D₂ y la correa se desplaza {bad[:1]}')
    ph0 = pg.evaluate('window.__pl.ph()'); pg.click('#plAn'); pg.wait_for_timeout(250); on = pg.get_attribute('#plAn', 'aria-pressed'); ph1 = pg.evaluate('window.__pl.ph()'); pg.click('#plAn'); pg.wait_for_timeout(60); ph2 = pg.evaluate('window.__pl.ph()'); pg.wait_for_timeout(250)
    ok(on == 'true' and ph1 > ph0 and pg.get_attribute('#plAn', 'aria-pressed') == 'false' and pg.evaluate('window.__pl.ph()') == ph2, 'animación: el botón arranca y detiene el movimiento')
    tab(pg, 'engranajes'); bad = []; pg.select_option('#enTipo', 'simple')
    for z1, z2, m in [(20, 60, 2), (15, 45, 3), (40, 25, 1.5)]:
        setv(pg, 'enZ1', z1); setv(pg, 'enZ2', z2); setv(pg, 'enM', m); pg.evaluate('window.__en.an.step(1)'); a = angs('enFig'); ph = pg.evaluate('window.__en.ph()')
        txt = pg.locator('#enFig').inner_text().replace('\xa0', ' ')
        if not (len(a) == 2 and close(a[0], ph * DEGR, .002) and close(a[1], -ph * DEGR * z1 / z2, .002) and f'a = {("%g" % round(m * (z1 + z2) / 2 + 1e-9, 1)).replace(".", ",")} mm' in txt): bad.append((z1, z2, m, a, ph, txt[-60:]))
    ok(not bad, f'engranajes: giros en sentidos opuestos con relación z₁/z₂ y distancia entre ejes a = m·(z₁+z₂)/2 rotulada {bad[:1]}')
    pg.select_option('#enTipo', 'compuesto'); [setv(pg, k, v) for k, v in [('enZ1', 20), ('enZ2', 60), ('enZ3', 15), ('enZ4', 45)]]; pg.evaluate('window.__en.an.step(1)'); a = sorted(angs('enFig')); ph = pg.evaluate('window.__en.ph()') * DEGR
    f1_ = -ph * 20 / 60; exp = sorted([ph, f1_, f1_, -f1_ * 15 / 45])
    ok(len(a) == 4 and all(close(x, y, .003, .02) for x, y in zip(a, exp)), f'tren compuesto: las ruedas 2 y 3 giran solidarias y las etapas se multiplican {a} {exp}')
    tab(pg, 'sinfin'); bad = []
    for e, Z in [(1, 40), (2, 30), (4, 80)]:
        setv(pg, 'sfE', e); setv(pg, 'sfZ', Z); pg.evaluate('window.__sf.an.step(1)'); a = angs('sfFig'); ph = pg.evaluate('window.__sf.ph()')
        if not (len(a) == 2 and close(sorted(a)[1] if ph > 0 else 0, ph * DEGR, .002) and any(close(x, -ph * DEGR * e / Z, .003, .01) for x in a)): bad.append((e, Z, a, ph))
    ok(not bad, f'sin fin: la corona gira z₁/Z veces lo que gira el tornillo {bad[:1]}')
    tab(pg, 'movimiento'); bad = []
    pg.select_option('#mvTipo', 'cremallera'); setv(pg, 'mvZ', 20); pg.evaluate('window.__mv.an.step(1)'); ph = pg.evaluate('window.__mv.ph()'); dx = float(pg.evaluate("document.querySelector('#mvFig [data-x]').dataset.x"))
    ok(close(dx, -ph * 52, .002, .06), f'cremallera: el desplazamiento de la cremallera es r·φ ({dx} / {-ph * 52})')
    pg.select_option('#mvTipo', 'tornillo'); setv(pg, 'mvP', 2); setv(pg, 'mvE', 1)
    for _ in range(40):
        pg.evaluate('window.__mv.an.step(1)'); ph = pg.evaluate('window.__mv.ph()'); nx = float(pg.evaluate("document.querySelector('#mvFig [data-nx]').dataset.nx"))
        ps = max(10, min(34, 2 * 7)); u = 185 + ph / (2 * math.pi) * ps * 1; m_ = u % 640; ex = 65 + (m_ if m_ < 320 else 640 - m_)
        if abs(nx - ex) > .15 or not 64.9 <= nx <= 385.1: bad.append((ph, nx, ex))
    ok(not bad, f'tornillo: la tuerca avanza paso × entradas por vuelta y rebota en los extremos sin salirse {bad[:1]}')
    pg.select_option('#mvTipo', 'biela'); setv(pg, 'mvR', 30); setv(pg, 'mvL', 100); setv(pg, 'mvT', 50); pg.evaluate('window.__mv.an.step(1)'); t = pg.evaluate('window.__mv.th()'); x = kv(pg, 'mvKp')[0]
    xm = 30 * math.cos(math.radians(t)) + math.sqrt(100 ** 2 - (30 * math.sin(math.radians(t))) ** 2)
    ok(abs(t - 130) < .01 and close(x, xm, .002, .06) and abs(float(pg.input_value('#mvT')) - 130) <= 5, f'biela: la animación avanza θ y la posición del émbolo sigue la fórmula (θ = {t}, x = {x})')
    setv(pg, 'mvT', 200); ok(abs(pg.evaluate('window.__mv.th()') - 200) < .01, 'biela: mover el deslizador durante la animación fija el ángulo')
    rm = br.new_page(viewport={'width': 800, 'height': 700}, reduced_motion='reduce'); rm.goto(URL); rm.wait_for_timeout(500)
    ok(rm.evaluate('ANIM.reduce') is True and all(rm.get_attribute('#' + i, 'aria-pressed') == 'false' for i in ['plAn', 'enAn', 'sfAn', 'mvAn']), 'animación: con «reducir movimiento» el movimiento empieza en pausa')
    rm.close()
    ok(not errs, f'animación: sin errores de consola {errs[:2]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(20)
    def out(id): return pg.locator('#' + id).inner_text()
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts() if re.search(r'\d', x)]
    for _ in range(10):
        a_, b_, n_ = random.choice([40, 50, 60, 80]), random.choice([100, 120, 150, 200]), random.choice([720, 1450, 3000])
        setc('c1a', str(a_)); setc('c1b', str(b_)); setc('c1n', str(n_)); b = bolds('c1o'); bad += [] if close(b[0], a_ / b_, .002) and close(b[1], n_ * a_ / b_, .006, .01) else [('c1', b)]
        P, n = random.choice([200, 750, 1500]), random.choice([750, 1450, 3000]); w = W(n)
        setc('c2p', str(P)); setc('c2n', str(n)); setc('c2m', ''); b = bolds('c2o'); bad += [] if close(b[0], w, .001) and close(b[1], P / w, .002) else [('c2M', b)]
        M = P / w; setc('c2p', ''); setc('c2n', str(n)); setc('c2m', f'{M:.4f}'.replace('.', ',')); b = bolds('c2o'); bad += [] if close(b[1], M * w, .003) else [('c2P', b)]
    setc('c2p', '750'); setc('c2n', '1450'); setc('c2m', '5'); bad += [] if 'Revisa' in out('c2o') else ['c2 tres datos']
    for m, z1, z2 in ((2, 20, 45), (1.5, 18, 54), (3, 12, 30)):
        setc('c3m', str(m).replace('.', ',')); setc('c3a', str(z1)); setc('c3b', str(z2)); b = bolds('c3o')
        bad += [] if close(b[0], m * z1, .002) and close(b[1], m * z2, .002) and close(b[2], m * (z1 + z2) / 2, .002) else [('c3', m, z1, z2, b)]
    setc('c3a', '3'); bad += [] if 'Revisa' in out('c3o') else ['c3 dientes insuficientes']
    setc('c4l', '20; 60; 15; 45'); setc('c4n', '1800'); b = bolds('c4o'); bad += [] if close(b[0], 1 / 9, .002) and close(b[1], 200, .002) and 'mismo' in out('c4o') else [('c4', b)]
    setc('c4l', '20; 60'); b = bolds('c4o'); bad += [] if close(b[0], 1 / 3, .002) and 'contrario' in out('c4o') else [('c4 una pareja', b)]
    setc('c4l', '20; 60; 15'); bad += [] if 'Revisa' in out('c4o') else ['c4 lista impar']
    pg.select_option('#c5t', 'cremallera'); setc('c5a', '2,5'); setc('c5b', '16'); setc('c5n', '90'); b = bolds('c5o'); bad += [] if close(b[0], math.pi * 2.5 * 16, .001) and close(b[1], math.pi * 2.5 * 16 * 1.5, .001) else [('c5c', b)]
    pg.select_option('#c5t', 'tornillo'); setc('c5a', '2'); setc('c5b', '2'); setc('c5n', '60'); b = bolds('c5o'); bad += [] if close(b[0], 4) and close(b[1], 4) else [('c5t', b)]
    for r, Lb, th in ((25, 90, 60), (30, 100, 0), (30, 100, 180), (40, 90, 90)):
        setc('c6r', str(r)); setc('c6l', str(Lb)); setc('c6t', str(th)); b = bolds('c6o'); t = math.radians(th); x = r * math.cos(t) + math.sqrt(Lb ** 2 - (r * math.sin(t)) ** 2)
        bad += [] if close(b[0], x, .001) and close(b[1], 2 * r, .001) else [('c6', r, Lb, th, b, x)]
    setc('c6r', '100'); setc('c6l', '90'); setc('c6t', '10'); bad += [] if 'Revisa' in out('c6o') else ['c6 biela menor que manivela']
    setc('c1a', '-3'); bad += [] if 'Revisa' in out('c1o') else ['c1 negativo']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 9, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 10, 'banco: 10 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text().replace(' ', '')
    r11 = polea(1440, 50, 150, 1.5, .9, 400); M1 = 550 / W(960); r12 = [2.5, 960 * 2.5, M1, .92 * 550, .92 * M1 / 2.5]
    r22 = tren([20, 50, 16, 64], 2000, 1.2, .95); r31 = sinfin(2, 50, 1500, .8, .45); n32 = 1200 / 30; v32 = W(n32) * .1; av41 = math.pi * 2.5 * 16
    x42 = 25 * math.cos(math.radians(60)) + math.sqrt(90 ** 2 - (25 * math.sin(math.radians(60))) ** 2)
    A51 = math.pi * 10 ** 2 / 4; t51 = 6000 / (2 * A51); nt52 = 60 * .3 / (2 * math.pi * .12); R52 = 1500 / nt52; Z52 = math.floor(R52 + .5); P52 = 150 * 9.81 * .3
    dc = lambda x, k: f'{x:.{k}f}'.replace('.', ',')
    banco5 = [f'{dc(A51, 2)} mm²', f'{dc(t51, 1)} MPa', dc(80 / t51, 2), f'{dc(math.sqrt(4 * 6000 / (2 * math.pi * 80)), 2)} mm', f'{dc(nt52, 2)} rpm', f'{dc(150 * 9.81 * .12, 2)} N·m', f'{dc(P52, 2)} W', dc(R52, 1), f'{Z52} dientes', f'{dc(1500 / Z52, 2)} rpm', f'{dc(P52 / .4, 1)} W']
    exp = [fmt(r11[0], 3), f'{fmt(r11[1], 0)} rpm', f'{fmt(r11[2], 2)} N·m', f'{fmt(r11[4], 2)} m/s',
           fmt(r12[0], 1), f'{fmt(r12[1], 0)} rpm', f'{fmt(r12[2], 2)} N·m', f'{fmt(r12[3], 0)} W', f'{fmt(r12[4], 2)} N·m',
           f'{fmt(2 * 18, 0)} mm', f'{fmt(2 * 54, 0)} mm', f'{fmt(2 * (18 + 54) / 2, 0)} mm', f'{fmt(900 * 18 / 54, 0)} rpm',
           fmt(r22[0], 1), f'{fmt(r22[1], 0)} rpm', f'{fmt(r22[2], 2)} N·m',
           fmt(r31[0], 2), f'{fmt(r31[2], 0)} rpm', f'{fmt(r31[3], 0)} N·m',
           f'{fmt(n32, 0)} rpm', f'{fmt(v32, 3)} m/s', f'{fmt(60 * (1 / 30) / .4, 0)} N·m',
           f'{fmt(av41, 2)} mm', f'{fmt(av41 * 1.5, 1)} mm/s', f'{fmt(600 / (av41 * 1.5), 2)} s',
           '50 mm', '115 mm', '65 mm', f'{fmt(x42, 2)} mm'] + banco5
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'banco: los resultados del solucionario coinciden con el modelo ({len(exp)} valores) {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['poleas', 'engranajes', 'sinfin', 'movimiento', 'diseno', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'poleas', 'engranajes', 'sinfin', 'movimiento', 'diseno', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de seis apartados y prueba general completados {bad}')
    ok(all(n >= 10 for n in pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)')), 'cada banco de preguntas tiene al menos 10')
    nn = 0; bad = []
    for q in ['poleas', 'engranajes', 'sinfin', 'movimiento', 'diseno', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 19, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- portal: dos tarjetas disponibles y una próxima
    pg.goto(f'http://localhost:{PORT}/tei1/'); pg.wait_for_timeout(500)
    tarj = pg.locator('.pt-card:not(.off)').all_inner_texts(); _labs = json.load(open(os.path.join(D, 'src/tei1/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/tei1', l['id'], 'lab.json')) for l in _labs)
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Mecanismos' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="mecanismos/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de mecanismos')
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(500)
    ok('Tecnología e Ingeniería I' in pg.inner_text('body') and 'Tecnología e Ingeniería II' in pg.inner_text('body'), 'portal raíz con TI I y TI II')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'poleas', 'engranajes', 'sinfin', 'movimiento', 'diseno', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_mecanismos_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"poleas\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#plKp .kv').count() == 6, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de mecanismos de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
