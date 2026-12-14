"""Pruebas del laboratorio de ciudadanía digital de Desarrollo Digital (src/dsdo/ciudadania): motor frente a modelos
independientes en Python (difusión de un bulo, tabla oficial de compatibilidad de licencias Creative Commons, métricas
y sesgo de un clasificador, factura con IVA con decimal exacto y huella de carbono), simulaciones, calculadora, teoría,
banco, ayudas, tests, retos, portal, archivo único y vista móvil. Requiere dist/ y out/ generados con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8876
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/ciudadania/'
random.seed(43)
# ---------------- modelos independientes ----------------
def difusion(k, p, n, v=0.0):
    R = k * p * (1 - v); ven = [k * R ** (i - 1) for i in range(1, n + 1)]
    return {'R': R, 'ven': ven, 'vistas': sum(ven), 'comparten': 1 + sum(R ** i for i in range(1, n + 1)), 'limite': k / (1 - R) if R < 1 else None}
CC = ['CC0', 'BY', 'BY-SA', 'BY-NC', 'BY-NC-SA', 'BY-ND', 'BY-NC-ND']
# tabla de compatibilidad para mezclar obras (wiki de Creative Commons): ✓ con la licencia mínima del resultado; None = no se puede
OFICIAL = {
 'CC0':      ['CC0', 'BY', 'BY-SA', 'BY-NC', 'BY-NC-SA', None, None],
 'BY':       ['BY', 'BY', 'BY-SA', 'BY-NC', 'BY-NC-SA', None, None],
 'BY-SA':    ['BY-SA', 'BY-SA', 'BY-SA', None, None, None, None],
 'BY-NC':    ['BY-NC', 'BY-NC', None, 'BY-NC', 'BY-NC-SA', None, None],
 'BY-NC-SA': ['BY-NC-SA', 'BY-NC-SA', None, 'BY-NC-SA', 'BY-NC-SA', None, None],
 'BY-ND':    [None] * 7, 'BY-NC-ND': [None] * 7}
def mezcla(a, b): return OFICIAL[a][CC.index(b)]
def licencia(comercial, derivadas):   # derivadas: '1', 'sa', '0'
    return {(True, '1'): 'BY', (True, 'sa'): 'BY-SA', (True, '0'): 'BY-ND', (False, '1'): 'BY-NC', (False, 'sa'): 'BY-NC-SA', (False, '0'): 'BY-NC-ND'}[(comercial, derivadas)]
ELEM = {'CC0': 0, 'BY': 1, 'BY-SA': 2, 'BY-NC': 2, 'BY-NC-SA': 3, 'BY-ND': 2, 'BY-NC-ND': 3}
POS_A = [.95, .9, .88, .83, .79, .74, .7, .66, .58, .45]; NEG_A = [.05, .1, .12, .18, .22, .27, .31, .36, .42, .55]
POS_B = [.96, .91, .85, .8, .77, .72, .68, .61, .52, .4]; NEG_B = {'sesgado': [.2, .28, .35, .41, .48, .53, .57, .62, .67, .74], 'equilibrado': [.06, .11, .15, .19, .24, .29, .33, .38, .44, .52]}
def datos(ds): return [('A', 1, s) for s in POS_A] + [('A', 0, s) for s in NEG_A] + [('B', 1, s) for s in POS_B] + [('B', 0, s) for s in NEG_B[ds]]
def cuenta(items, u):
    tp = sum(1 for g, r, s in items if r and s >= u); fp = sum(1 for g, r, s in items if not r and s >= u); fn = sum(1 for g, r, s in items if r and s < u); tn = sum(1 for g, r, s in items if not r and s < u)
    return tp, fp, fn, tn
def met(tp, fp, fn, tn):
    q = lambda a, b: a / b if b else None
    return {'exactitud': q(tp + tn, tp + fp + fn + tn), 'precision': q(tp, tp + fp), 'exhaustividad': q(tp, tp + fn), 'fpr': q(fp, fp + tn)}
C2 = Decimal('0.01')
def factura(lineas, d=0):
    por = {}
    for c, p, iva in lineas:
        imp = (Decimal(c) * Decimal(str(p)) * (1 - Decimal(d) / 100)).quantize(C2, ROUND_HALF_UP); por[iva] = por.get(iva, Decimal(0)) + imp
    tipos = [(t, por[t], (por[t] * Decimal(t) / 100).quantize(C2, ROUND_HALF_UP)) for t in sorted(por, reverse=True)]
    base = sum((b for _, b, _ in tipos), Decimal(0)); cuota = sum((c for _, _, c in tipos), Decimal(0))
    return tipos, base, cuota, base + cuota
def huella(h, kwh, f, correos, g, fab, vida):
    v, c, m = h * 365 * kwh * f / 1000, correos * 365 * g / 1000, fab / vida; return v, c, m, v + c + m
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    return float(re.search(r'-?\d[\d.]*(?:,\d+)?', s).group(0).replace('.', '').replace(',', '.'))
def cerca(a, b, ab=.006): return abs(a - b) <= max(ab, 1e-9 * abs(b))
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value={json.dumps(str(v))};e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
c1d = lambda x, d: f'{x:,.{d}f}'.replace(',', ' ').replace('.', ',').replace(' ', '.')
def norm(s): return re.sub(r'(?<=\d)[ . \xa0](?=\d{3}(?!\d))', '', s)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    # ---- motor
    bad = []
    for _ in range(400):
        k, pp, n, v = random.randint(1, 20), random.random(), random.randint(1, 12), random.choice([0, random.random()])
        js = pg.evaluate('a=>{const d=CIU.difusion(...a);return [d.R,d.pasos.map(x=>x.ven),d.vistas,d.comparten,isFinite(d.limite)?d.limite:null]}', [k, pp, n, v]); m = difusion(k, pp, n, v)
        if not (math.isclose(js[0], m['R'], abs_tol=1e-12) and all(math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9) for a, b in zip(js[1], m['ven'])) and math.isclose(js[2], m['vistas'], rel_tol=1e-9, abs_tol=1e-9) and math.isclose(js[3], m['comparten'], rel_tol=1e-9) and ((js[4] is None) == (m['limite'] is None)) and (js[4] is None or math.isclose(js[4], m['limite'], rel_tol=1e-9))): bad.append((k, pp, n, v))
    ok(not bad, f'motor: 400 difusiones (R, personas por ronda, total, compartidos y límite) frente al modelo {bad[:1]}')
    bad = []
    for a in CC:
        for b in CC:
            js = pg.evaluate('([a,b])=>{const r=CIU.combinar(a,b);return r.ok?r.res:null}', [a, b])
            if js != mezcla(a, b): bad.append((a, b, js, mezcla(a, b)))
    for com in (True, False):
        for dv in ('1', 'sa', '0'):
            js = pg.evaluate('([c,d])=>CIU.construir(c,d!=="0",d==="sa")', [com, dv])
            if js != licencia(com, dv): bad.append(('construir', com, dv, js))
    ok(not bad and pg.evaluate('CIU.CC') == CC, f'motor: las 49 combinaciones de licencias coinciden con la tabla oficial de Creative Commons y las 6 licencias construidas {bad[:2]}')
    bad = []
    for ds in ('sesgado', 'equilibrado'):
        js_items = pg.evaluate(f'CIU.DATOS["{ds}"].map(x=>[x.g,x.real,x.s])')
        if [tuple(x) for x in js_items] != datos(ds): bad.append(('datos', ds))
        for u in [i / 100 for i in range(0, 101)]:
            r = pg.evaluate('([d,u])=>CIU.evaluaIA(d,u)', [ds, u]); it = datos(ds)
            for gr, sub in (('total', it), ('A', [x for x in it if x[0] == 'A']), ('B', [x for x in it if x[0] == 'B'])):
                c = cuenta(sub, u); mm = met(*c)
                if [r[gr]['tp'], r[gr]['fp'], r[gr]['fn'], r[gr]['tn']] != list(c) or any((r[gr][k] is None) != (mm[k] is None) or (mm[k] is not None and not math.isclose(r[gr][k], mm[k])) for k in mm): bad.append((ds, u, gr))
            ma, mb = met(*cuenta([x for x in it if x[0] == 'A'], u)), met(*cuenta([x for x in it if x[0] == 'B'], u))
            if not math.isclose(r['brecha'], mb['fpr'] - ma['fpr'], abs_tol=1e-12): bad.append((ds, u, 'brecha'))
    ok(not bad, f'motor: métricas del detector (total, grupo A, grupo B y brecha) con 101 umbrales y los dos conjuntos de datos {bad[:2]}')
    bad = []
    for _ in range(400):
        L = [(random.randint(0, 9), round(random.uniform(0.01, 99.99), 2), random.choice([21, 10, 4, 0])) for _ in range(random.randint(1, 5))]; d = random.choice([0, 5, 10, 12.5, 15, 33, 50])
        js = pg.evaluate('([L,d])=>CIU.factura(L.map(l=>({c:l[0],p:l[1],iva:l[2]})),d)', [L, d]); tipos, base, cuota, total = factura(L, d)
        if [[t['iva'], t['base'], t['cuota']] for t in js['tipos']] != [[t, float(b), float(c)] for t, b, c in tipos] or js['base'] != float(base) or js['cuota'] != float(cuota) or js['total'] != float(total): bad.append((L, d, js, (tipos, base, cuota, total)))
    for _ in range(200):
        a = [random.uniform(0, 10), random.uniform(.01, .5), random.uniform(20, 900), random.randint(0, 200), random.uniform(.1, 50), random.uniform(10, 120), random.uniform(.5, 10)]
        js = pg.evaluate('a=>{const h=CIU.huella({horasVideo:a[0],kwhVideo:a[1],factor:a[2],correos:a[3],gCorreo:a[4],fabMovil:a[5],vida:a[6]});return [h.video,h.correos,h.fabricacion,h.total]}', a)
        if not all(math.isclose(x, y, rel_tol=1e-12, abs_tol=1e-12) for x, y in zip(js, huella(*a))): bad.append(a)
    ok(not bad, f'motor: 400 facturas (varios tipos de IVA, descuento y redondeo al céntimo con decimal exacto) y 200 huellas frente al modelo {bad[:1]}')
    # ---- simulación 1
    tab(pg, 'bulos'); bad = []
    tit = pg.evaluate('CIU.TITULARES')
    ok(len(tit) == 6 and sorted(t[1] for t in tit) == ['bulo', 'bulo', 'noticia', 'noticia', 'opinión', 'sátira'] and not re.search(r'https?://|\.(com|es|org)\b', json.dumps(tit, ensure_ascii=False)), 'titulares: 6 inventados (2 bulos, 2 noticias, 1 opinión, 1 sátira), sin enlaces reales')
    for i, t in enumerate(tit):
        pg.evaluate(f'window.__ti.st.i={i};window.__ti.muestra()')
        if pg.locator('#tiTxt').inner_text() != t[0]: bad.append(('texto', i))
        pg.click(f'#tiBt [data-ti="{t[1]}"]')
        if '✅' not in out('tiOut') or t[2] not in out('tiOut'): bad.append(('bien', i))
        otro = [x for x in ('bulo', 'noticia', 'opinión', 'sátira') if x != t[1]][i % 3]; pg.click(f'#tiBt [data-ti="{otro}"]')
        if '❌' not in out('tiOut'): bad.append(('mal', i))
    bad += [] if out('tiPts').strip() == '6 de 12' else [('puntos', out('tiPts'))]
    for _ in range(40):
        k, pp, v, n = random.randint(1, 20), random.randint(0, 100), random.choice(range(0, 101, 5)), random.randint(1, 12)
        setv(pg, 'dfK', k); setv(pg, 'dfP', pp); setv(pg, 'dfV', v); setv(pg, 'dfN', n); m = difusion(k, pp / 100, n, v / 100); kk = kt('dfKp')
        if not cerca(num(kk[0]), m['R']) or not cerca(num(kk[1]), m['ven'][-1], .051) or not cerca(num(kk[2]), m['vistas'], .051) or not cerca(num(kk[3]), m['comparten'], .051) or (('crece' in out('dfTxt')) != (m['R'] > 1)) or pg.locator('#dfFig rect').count() != n: bad.append((k, pp, v, n, kk))
        if m['R'] < 1 and not cerca(num(re.search(r'más de ([\d.,]+) personas', out('dfTxt')).group(1)), m['limite'], .051): bad.append(('límite', k, pp, v))
        if m['R'] > 1 and not cerca(num(re.search(r'más del ([\d.,]+) %', out('dfTxt')).group(1)), max(0, (1 - 1 / (k * pp / 100)) * 100), .051): bad.append(('umbral', k, pp, v))
    ok(not bad and not BAD.search(pg.locator('#bulos').inner_text()), f'simulación 1: 6 titulares clasificados y 40 difusiones (R, alcance, límite y porcentaje que debe verificar) frente al modelo {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'licencias'); bad = []
    for com in ('1', '0'):
        for dv in ('1', 'sa', '0'):
            setv(pg, 'lcCom', com); setv(pg, 'lcDer', dv); l = licencia(com == '1', dv); kk = kt('lcKp')
            if kk[0] != ('CC ' + l + ' 4.0') or kk[1] != ('sí' if com == '1' else 'no') or (kk[2] == 'no') != (dv == '0'): bad.append((com, dv, kk))
    for a in CC:
        for b in CC:
            setv(pg, 'cbA', a); setv(pg, 'cbB', b); kk = kt('cbKp'); r = mezcla(a, b)
            if kk[0] != ('sí' if r else 'no') or kk[1] != (('CC0 1.0 (dominio público)' if r == 'CC0' else 'CC ' + r + ' 4.0') if r else '—') or pg.locator('#cbTab td.selc').get_attribute('data-ab') != f'{a}|{b}': bad.append((a, b, kk))
    celdas = pg.evaluate("[...document.querySelectorAll('#cbTab td[data-ab]')].map(td=>[td.dataset.ab,td.textContent])")
    bad += [c for c in celdas if c[1] != (mezcla(*c[0].split('|')) or '✗')]
    pg.click('#cbTab td[data-ab="BY|BY-NC-SA"]'); bad += [] if pg.input_value('#cbA') == 'BY' and pg.input_value('#cbB') == 'BY-NC-SA' else ['clic en la tabla']
    ok(not bad and len(celdas) == 49, f'simulación 2: 6 licencias construidas, 49 mezclas desde los controles y la tabla de combinaciones coinciden con la tabla oficial {bad[:2]}')
    # ---- simulación 3
    tab(pg, 'ia'); bad = []
    for ds in ('sesgado', 'equilibrado'):
        for u in [x / 100 for x in range(5, 96, 5)]:
            setv(pg, 'iaD', ds); setv(pg, 'iaU', u); it = datos(ds); kk = kt('iaKp')
            mt, ma, mb = met(*cuenta(it, u)), met(*cuenta([x for x in it if x[0] == 'A'], u)), met(*cuenta([x for x in it if x[0] == 'B'], u))
            filas = [[c.strip() for c in r] for r in pg.evaluate("[...document.querySelectorAll('#iaMat tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent))")]
            pc = lambda x: None if x is None else x * 100
            vals = [mt['exactitud'], mt['precision'], mt['exhaustividad'], ma['fpr'], mb['fpr']]
            if any((v is None) != (kk[i] == '—') or (v is not None and not cerca(num(kk[i]), v * 100, .051)) for i, v in enumerate(vals)) or not cerca(num(kk[5]), (mb['fpr'] - ma['fpr']) * 100, .051): bad.append((ds, u, kk))
            for f, sub in zip(filas, [[x for x in it if x[0] == 'A'], [x for x in it if x[0] == 'B'], it]):
                if [int(x) for x in f[1:5]] != list(cuenta(sub, u)): bad.append((ds, u, f))
            if (('Sesgo' in out('iaTxt')) != (abs(mb['fpr'] - ma['fpr']) >= .2 - 1e-12)) or pg.locator('#iaFig rect').count() != 20 or pg.locator('#iaFig circle').count() != 20: bad.append((ds, u, 'texto o figura'))
    ok(not bad and not BAD.search(pg.locator('#ia').inner_text()), f'simulación 3: 38 combinaciones de umbral y datos (matriz por grupos, exactitud, precisión, exhaustividad, falsos positivos y brecha) frente al modelo {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'tramites'); bad = []
    PROD = pg.evaluate('window.__tr.PROD')
    ok([[p_[0], p_[1], p_[2]] for p_ in PROD] == [['Cuadernos', 2.5, 21], ['Libro de lectura', 12.5, 4], ['Mochila', 24.99, 21], ['Zumos de la cafetería', 1.2, 10]], 'factura: los 4 productos de la papelería inventada')
    for _ in range(30):
        q = [random.randint(0, 12) for _ in PROD]; ivas = [random.choice([21, 10, 4, 0]) for _ in PROD]; d = random.choice(range(0, 51, 5))
        for i in range(4): setv(pg, f'fcQ{i}', q[i]); setv(pg, f'fcI{i}', ivas[i])
        setv(pg, 'fcD', d); tipos, base, cuota, total = factura([(q[i], PROD[i][1], ivas[i]) for i in range(4)], d); kk = kt('fcKp')
        filas = pg.evaluate("[...document.querySelectorAll('#fcTab tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent))")
        if [num(x) for x in kk] != [float(base), float(cuota), float(total)] or len(filas) != len(tipos) + 1 or any(int(num(f[0])) != t or num(f[1]) != float(b) or num(f[2]) != float(c) for f, (t, b, c) in zip(filas, tipos)) or not all(re.search(r',\d\d €$', x) for x in kk): bad.append((q, ivas, d, kk))
    setv(pg, 'fcQ0', '2,5'); bad += [] if 'Revisa las cantidades' in out('fcTab') else ['cantidad no válida']; setv(pg, 'fcQ0', 4)
    for _ in range(30):
        a = [random.choice([0, .5, 1, 2, 3.5, 6]), random.choice([.05, .08, .1, .2]), random.choice([50, 150, 250, 400]), random.randint(0, 100), random.choice([.3, 4, 10]), random.choice([40, 60, 85]), random.choice([1, 2, 3, 4.5, 6])]
        for id_, v in zip(['hcH', 'hcK', 'hcF', 'hcC', 'hcG', 'hcM', 'hcV'], a): setv(pg, id_, str(v).replace('.', ','))
        m = huella(*a); kk = kt('hcKp')
        if any(not cerca(num(kk[i]), m[i], .006) for i in range(4)) or pg.locator('#hcFig rect').count() != 4: bad.append((a, kk))
    setv(pg, 'hcV', '0'); bad += [] if 'Revisa' in out('hcKp') else ['vida 0']
    ok(not bad and not BAD.search(pg.locator('#tramites').inner_text()), f'simulación 4: 30 facturas (cantidades, tipos de IVA y descuento) y 30 huellas frente al modelo con decimal exacto {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def fill(id, v): pg.fill('#' + id, str(v)); pg.wait_for_timeout(15)
    def bolds(id): return pg.locator(f'#{id} b').all_inner_texts()
    for k, pp, n in ((5, 30, 4), (4, 20, 6), (10, '12,5', 3)):
        fill('c1k', k); fill('c1p', pp); fill('c1n', n); x = bolds('c1o'); m = difusion(k, float(str(pp).replace(',', '.')) / 100, n)
        if not cerca(num(x[0]), m['R'], .0006) or not cerca(num(x[1]), m['ven'][-1]) or not cerca(num(x[2]), m['vistas']): bad.append(('c1', x))
    for a in CC:
        b = random.choice(CC); pg.select_option('#c2a', a); pg.select_option('#c2b', b); t = out('c2o'); r = mezcla(a, b)
        if ('Se pueden mezclar' in t) != bool(r) or (r and ('CC0 1.0' if r == 'CC0' else f'CC {r} 4.0') not in t): bad.append(('c2', a, b, t))
    for v in ((18, 6, 2, 14), (30, 10, 5, 55), (40, 10, 10, 140), (0, 0, 3, 7)):
        for id_, x in zip(['c3tp', 'c3fp', 'c3fn', 'c3tn'], v): fill(id_, x)
        x = bolds('c3o'); m = met(*v)
        if any((m[k] is None) != (x[i] == '—') or (m[k] is not None and not cerca(num(x[i]), m[k] * 100)) for i, k in enumerate(['exactitud', 'precision', 'exhaustividad', 'fpr'])): bad.append(('c3', v, x))
    for b, i, d in (('100', '21', '10'), ('15', '4', '0'), ('49,99', '10', '15')):
        fill('c4b', b); fill('c4i', i); fill('c4d', d); x = bolds('c4o'); tipos, base, cuota, total = factura([(1, float(b.replace(',', '.')), int(i))], int(d))
        if [num(y) for y in x] != [float(base), float(cuota), float(total)]: bad.append(('c4', x))
    for h, k, f in (('2', '0,08', '150'), ('3', '0,08', '150'), ('1,5', '0,2', '300')):
        fill('c5h', h); fill('c5k', k); fill('c5f', f); x = bolds('c5o'); H, K, F = (float(y.replace(',', '.')) for y in (h, k, f))
        if not cerca(num(x[0]), H * 365 * K) or not cerca(num(x[1]), H * 365 * K * F / 1000): bad.append(('c5', x))
    for pr, m_, v in (('300', '60', '3'), ('899', '70', '5')):
        fill('c6p', pr); fill('c6m', m_); fill('c6v', v); x = bolds('c6o')
        if not cerca(num(x[0]), float(pr) / float(v)) or not cerca(num(x[1]), float(m_) / float(v)): bad.append(('c6', x))
    fill('c1k', 'x'); bad += [] if 'Revisa' in out('c1o') else ['c1 no válido']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente a los modelos independientes {bad[:2]}')
    # ---- teoría, banco y cuestiones resueltas
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; txt = ''
    ok(len(secs) == 14 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        t = pg.locator('#teoriaApp').inner_text(); txt += t if s not in ('banco', 'resueltos') else ''
        if BAD.search(t): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    d5 = difusion(5, .3, 5); dv = difusion(5, .3, 1, .5); it = datos('sesgado'); mt = met(*cuenta(it, .5)); ma = met(*cuenta([x for x in it if x[0] == 'A'], .5)); mb = met(*cuenta([x for x in it if x[0] == 'B'], .5))
    mbe = met(*cuenta([x for x in datos('equilibrado') if x[0] == 'B'], .5))
    tipos, base, cuota, total = factura([(4, 2.5, 21), (1, 12.5, 4), (1, 24.99, 21), (2, 1.2, 10)])
    hu = huella(2, .08, 150, 20, 4, 60, 3)
    exp = [c1d(d5['vistas'], 1), f"{c1d(dv['limite'], 0)}</b>".replace('</b>', ''), c1d((1 - 1 / 1.5) * 100, 1) + ' %', 'CC BY-NC-SA', c1d(mt['exactitud'] * 100, 0) + ' %', c1d(mt['precision'] * 100, 0) + ' %', c1d(mt['exhaustividad'] * 100, 0) + ' %',
           c1d(ma['fpr'] * 100, 0) + ' %', c1d(mb['fpr'] * 100, 0) + ' %', f"{c1d((mb['fpr'] - ma['fpr']) * 100, 0)} puntos", f"{c1d(mbe['fpr'] * 100, 0)} %",
           *[c1d(float(b), 2) + ' €' for _, b, _ in tipos], *[c1d(float(c), 2) + ' €' for _, _, c in tipos], c1d(float(base), 2) + ' €', c1d(float(cuota), 2) + ' €', c1d(float(total), 2) + ' €',
           c1d(hu[0], 2) + ' kg', c1d(hu[1], 1) + ' kg', c1d(hu[2], 0) + ' kg', c1d(hu[3], 2) + ' kg CO₂', c1d(60 / 5, 0) + ' kg']
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss and mezcla('BY', 'BY-NC-SA') == 'BY-NC-SA' and mezcla('BY-SA', 'BY-NC') is None, f'teoría: los ejemplos (difusión, licencias, detector, factura y huella) coinciden con los modelos {miss}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    b1 = difusion(8, .25, 3); b2 = difusion(6, .25, 7); acum = [sum(b2['ven'][:i]) for i in range(1, 8)]; rondas = next(i for i, a in enumerate(acum, 1) if a > 100); b2v = difusion(6, .25, 1, .4)
    t1 = factura([(3, 12, 21), (2, 18, 4)], 10)
    exp = [f"R = 8 · 0,25 = {c1d(b1['R'], 0)}", f"{c1d(b1['ven'][2], 0)} personas", f"{c1d(b1['vistas'], 0)} personas", c1d((1 - 1 / b1['R']) * 100, 0) + ' %', *[str(Decimal(repr(a)).quantize(C2, ROUND_HALF_UP)).rstrip('0').rstrip('.').replace('.', ',') for a in acum[2:6]], f'{rondas} rondas', c1d(b2v['R'], 1), f"{c1d(b2v['limite'], 0)} personas",
           'CC ' + mezcla('BY', 'BY-NC-SA') + ' 4.0', 'CC ' + licencia(True, 'sa') + ' 4.0', 'CC ' + licencia(False, '0') + ' 4.0',
           c1d(met(40, 10, 10, 140)['exactitud'] * 100, 0) + ' %', c1d(met(40, 10, 10, 140)['precision'] * 100, 0) + ' %', c1d(met(40, 10, 10, 140)['fpr'] * 100, 2) + ' %', c1d(3 / 60 * 100, 0) + ' %', c1d(12 / 40 * 100, 0) + ' %', f'{c1d((12 / 40 - 3 / 60) * 100, 0)} puntos',
           *[c1d(float(b), 2) + ' €' for _, b, _ in t1[0]], *[c1d(float(c), 2) + ' €' for _, _, c in t1[0]], c1d(float(t1[3]), 2) + ' €', c1d(huella(4, .08, 150, 0, 0, 0, 1)[0], 2) + ' kg', c1d(70 / 2, 0) + ' kg', c1d(70 / 4, 1) + ' kg']
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss and mezcla('BY-SA', 'BY-NC-SA') is None and mezcla('BY', 'BY-ND') is None, f'banco: los resultados del solucionario coinciden con los modelos {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    r1 = difusion(4, .2, 1); m4 = met(30, 10, 5, 55); f5 = factura([(1, 15, 4)])
    exp = [c1d(r1['R'], 1), f"{c1d(r1['limite'], 0)}", 'CC ' + mezcla('BY', 'BY-NC'), c1d(m4['precision'] * 100, 0) + ' %', c1d(m4['exhaustividad'] * 100, 2) + ' %', c1d(float(f5[3]), 2) + ' €', c1d(huella(3, .08, 150, 0, 0, 0, 1)[0], 2) + ' kg']
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss and mezcla('BY-ND', 'BY') is None, f'cuestiones resueltas coinciden con los modelos {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in ['bulos', 'licencias', 'ia', 'tramites', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'bulos', 'licencias', 'ia', 'tramites', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['bulos', 'licencias', 'ia', 'tramites', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    bad = []
    N = lambda s: float(s.replace('.', '').replace(',', '.'))
    for _ in range(10):
        for q, i in [(q, i) for q in ('bulos', 'licencias', 'ia', 'tramites', 'calculos') for i in range(3)]:
            ch = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', ch['t']); a = [f['a'] for f in ch['f']]
            if (q, i) == ('bulos', 0):
                k, pp, n = map(int, re.search(r'llega a (\d+) contactos .*? el (\d+) %.*?ronda (\d+)\.', t).groups()); m = difusion(k, pp / 100, n); e = [m['R'], m['ven'][-1]]
            elif (q, i) == ('bulos', 1):
                k, pp, v = map(int, re.search(r'llega a (\d+) contactos .*?el (\d+) %, pero el (\d+) %', t).groups()); m = difusion(k, pp / 100, 1, v / 100); e = [m['R'], m['limite']]
            elif (q, i) == ('bulos', 2):
                k, pp, n = map(int, re.search(r'Con (\d+) contactos .*?un (\d+) % .*?tras (\d+) rondas', t).groups()); m = difusion(k, pp / 100, n); e = [m['vistas'], m['comparten']]
            elif (q, i) == ('licencias', 0):
                a_, b_ = ['CC0' if x.startswith('CC0') else x.replace('CC ', '').replace(' 4.0', '') for x in re.search(r'una obra (.*?) con otra (.*?)\. ¿', t).groups()]; r = mezcla(a_, b_); e = [1 if r else 0, ELEM[r] if r else 0]
            elif (q, i) == ('licencias', 1):
                com = 'no permite el uso' not in t; dv = '0' if 'no permite obras derivadas' in t else 'sa' if 'si se comparten igual' in t else '1'; l = licencia(com, dv); e = [ELEM[l], CC.index(l) + 1]
            elif (q, i) == ('licencias', 2):
                x, y, z = re.search(r'tres obras: (\S+), (\S+) y (\S+)\. ¿', t).groups(); r1_ = mezcla(x, y); r = mezcla(r1_, z) if r1_ else None; e = [1 if r else 0, ELEM[r] if r else 0]
            elif (q, i) in (('ia', 0), ('ia', 1)):
                tp, fp, fn, tn = map(int, re.search(r'VP = (\d+), FP = (\d+), FN = (\d+) y VN = (\d+)', t).groups()); m = met(tp, fp, fn, tn); e = [m['precision'] * 100, m['exhaustividad'] * 100] if i == 0 else [m['exactitud'] * 100, m['fpr'] * 100]
            elif (q, i) == ('ia', 2):
                fa, na, fb, nb = map(int, re.search(r'marca como bulo (\d+) de (\d+) mensajes legítimos del grupo A y (\d+) de (\d+) del grupo B', t).groups()); e = [fb / nb * 100, (fb / nb - fa / na) * 100]
            elif (q, i) == ('tramites', 0):
                c, pr, iva = re.search(r'compran (\d+) unidades a ([\d,]+) € sin IVA \(IVA del (\d+) %\)', t).groups(); f = factura([(int(c), N(pr), int(iva))]); e = [float(f[1]), float(f[3])]
            elif (q, i) == ('tramites', 1):
                c1_, p1, c2_, p2, d = re.search(r'tiene (\d+) artículos a ([\d,]+) € \(IVA 21 %\) y (\d+) libros a ([\d,]+) € \(IVA 4 %\), sin IVA y con un (\d+) %', t).groups(); f = factura([(int(c1_), N(p1), 21), (int(c2_), N(p2), 4)], int(d)); e = [float(f[1]), float(f[2])]
            elif (q, i) == ('tramites', 2):
                hh, k, g = re.search(r've ([\d,]+) h de vídeo .*?consumo de ([\d,]+) kWh/h y (\d+) g', t).groups(); kwh = N(hh) * 365 * N(k); e = [kwh, kwh * int(g) / 1000]
            elif (q, i) == ('calculos', 0):
                pr, m_, v = map(int, re.search(r'cuesta (\d+) € y su fabricación emitió (\d+) kg CO₂\. Si se usa (\d+) años', t).groups()); e = [pr / v, m_ / v]
            elif (q, i) == ('calculos', 1):
                pr, iva, d = re.search(r'cuesta ([\d.,]+) € sin IVA \(IVA del (\d+) %\) y tiene un (\d+) %', t).groups(); f = factura([(1, N(pr), int(iva))], int(d)); f0 = factura([(1, N(pr), int(iva))]); e = [float(f[3]), float(f0[3] - f[3])]
            else:
                k, pp = map(int, re.search(r'llega a (\d+) contactos .*?el (\d+) %', t).groups()); R = k * pp / 100; e = [R, (1 - 1 / R) * 100]
            if len(a) != len(e) or any(not math.isclose(x, y, rel_tol=1e-9, abs_tol=1e-9) for x, y in zip(a, e)): bad.append((q, i, t[:140], a, e))
    ok(not bad, f'retos: 150 enunciados generados frente a modelos independientes {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* {claves[:6]}')
    # ---- portal
    _labs = json.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500); cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque F' in c_ and 'Ciudadanía digital' in c_ for c_ in cards),
       f'portal de Desarrollo Digital: Ciudadanía digital disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'bulos', 'licencias', 'ia', 'tramites', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_ciudadania_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"tramites\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#fcKp .kv').nth(2).inner_text().strip() == '57,98 €', f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de ciudadanía digital de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
