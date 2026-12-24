"""Pruebas del laboratorio A.3 de Tecnología y Digitalización (src/tecd/materiales-taller): motor frente a modelos independientes en Python
(identificación de muestras por ensayos, encargos, tabla de pesos con fracciones, huella, despiece por colocación, calibre por alineación de
rayas, taladro, láser e impresora), calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil.
Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8896
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/materiales-taller/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8896)
fr = lambda x: F_(str(x))
# ---------------- modelos independientes (no usan mtt.js) ----------------
#         densidad, €/kg, huella nueva, huella reciclada
DAT = {'carton': ('0.15', '1.5', '1', '0.8'), 'pino': ('0.5', '2.5', '0.4', '0.4'), 'contra': ('0.6', '3', '0.7', '0.4'), 'dm': ('0.75', '1.5', '0.8', '0.5'), 'pp': ('0.9', '4', '2.5', '1.3'), 'pmma': ('1.18', '8', '5.5', '2.5'),
       'pla': ('1.24', '20', '3', '2'), 'vidrio': ('2.5', '3', '1.4', '0.8'), 'aluminio': ('2.7', '8', '8', '0.8'), 'acero': ('7.85', '3', '2.2', '0.6'), 'cobre': ('8.96', '12', '4', '1.2')}
RHO, EUR, NUE, REC = ({k: F_(v[i]) for k, v in DAT.items()} for i in range(4))
METAL = {'aluminio', 'acero', 'cobre'}; MADERA = {'carton', 'pino', 'contra', 'dm'}
FAM = ['ma', 'me', 'pl', 'pe', 'te', 'ma', 'me', 'pe']; RES = ['az', 'am', 'am', 've', 'pu', 'mr', 'gr', 'pu']; HER = ['mq', 'se', 'ar', 'li', 'es', 'ta', 'sa', 'ec']
MUE = [('pp', 40), ('acero', 20), ('pino', 60), ('aluminio', 30), ('pmma', 25), ('cobre', 10), ('dm', 50), ('vidrio', 35)]
CAN = ['carton', 'pino', 'contra', 'dm', 'pp', 'pmma', 'vidrio', 'aluminio', 'acero', 'cobre']
# conjuntos de materiales que cumplen cada condición, escritos aparte, y condiciones de cada encargo en el orden de la pantalla
LIG = {k for k in CAN if RHO[k] < F_(3, 2)}; MARQ = {'pino', 'contra', 'dm', 'pmma'}; RIG = set(CAN) - {'carton', 'pp'}
ENC = [[{'pmma', 'vidrio'}, {'pmma'}, MARQ], [RIG, MADERA, MARQ], [{'aluminio', 'cobre'}, {'acero', 'cobre'}, {'carton', 'pp'} | METAL], [{'pp', 'pmma', 'vidrio', 'aluminio', 'cobre'}, LIG, {'carton', 'pp'} | METAL], [{'acero'}, RIG], [{'carton', 'pp'}, MADERA, LIG]]
SOL = [{'pmma'}, {'pino', 'contra', 'dm'}, {'cobre'}, {'pp'}, {'acero'}, {'carton'}]
def firma(k, on): return tuple(x for x, y in zip((RHO[k], RHO[k] < 1, k == 'acero', k in METAL), on) if y)
PAN = ['contra', 'dm', 'pp', 'pmma', 'aluminio', 'acero']
def matriz(w):                                     # el grosor se cancela: se trabaja con 1 cm³ de cada material
    m = {k: RHO[k] for k in PAN}; p = {k: RHO[k] * EUR[k] for k in PAN}; h = {k: RHO[k] * NUE[k] for k in PAN}
    n = {k: [10 * min(q.values()) / q[k] for q in (m, p, h)] + [F_(10 if k in ('pp', 'pmma', 'aluminio') else 0)] for k in PAN}; s = sum(w)
    return n, {k: sum(a * b for a, b in zip(n[k], w)) / s for k in PAN} if s else None
def coloca(L, a, s):                               # cuenta piezas poniéndolas una a una
    n = x = 0
    while x + a <= L: n += 1; x += a + s
    return n
def nonio(x10):                                    # raya del nonio alineada con una de la regla: posición en décimas múltiplo de 10
    return x10 // 10, next(k for k in range(10) if (x10 + 9 * k) % 10 == 0)
VC = {'pino': 60, 'pmma': 20, 'aluminio': 60, 'acero': 25}
def giro(v, d): return v / (math.pi * d / 1000)    # vueltas por minuto: metros por minuto entre metros por vuelta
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
def seg(t):                                       # '1 h 5 min', '3,4 min' o '32 s' a segundos, con el margen del redondeo mostrado
    if 'h' in t: a, b = re.findall(r'\d+', t); return int(a) * 3600 + int(b) * 60, 30.1
    return (num(t) * 60, 3.1) if 'min' in t else (num(t), .51)
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
def nf_(x, k): return dc(float(x), k)
SIMS = ['familias', 'elegir', 'impacto', 'medir', 'taller', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('pelo recogido', 'Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'no sustituye', 'sin guantes')), 'inicio: seguridad en el taller y niveles como propuesta')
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
    tab(pg, 'familias'); ok(clasif('fa', FAM), 'simulación 1A: las ocho familias se corrigen bien'); bad = []; est = set(); vol = dict(MUE)
    for i, (k, V) in enumerate(MUE):
        for on in product((0, 1), repeat=4):
            sel(pg, 'muK', i); limpio = not any(pg.evaluate(f"document.getElementById('mu{j}').checked") for j in range(1, 5))
            for j, x in enumerate(on): marca(pg, f'mu{j + 1}', x)
            q = {m for m, _ in MUE if firma(m, on) == firma(k, on)}; t = kt(pg, 'muKp'); e = [nf_(RHO[k] * V, 1) + ' g' if on[0] else '?', f'{V} cm³' if on[0] else '?', ('flota' if RHO[k] < 1 else 'se hunde') if on[1] else '?', ('lo atrae' if k == 'acero' else 'no lo atrae') if on[2] else '?', ('se enciende' if k in METAL else 'apagada') if on[3] else '?', f'{len(q)} de 8']
            g = random.choice([k, k, random.choice(MUE)[0]]); sel(pg, 'muG', g); pg.click('#muChk'); d = 'No encaja' if g not in q else 'Falta información' if len(q) > 1 else 'Seguro'; est.add(d)
            if t != e or pill('muTxt') != d or not limpio: bad.append((k, on, t, e, d, pill('muTxt')))
    ok(not bad and len(est) == 3, f'simulación 1B: las 128 combinaciones de muestra y ensayos (resultados, materiales que encajan y diagnóstico) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'elegir'); bad = []
    for i, c in enumerate(ENC):
        s = set.intersection(*c)
        if s != SOL[i]: bad.append((i, 'solución', s))
        for k in CAN:
            sel(pg, 'enK', i); sel(pg, 'enM', k); e = [k in x for x in c]; got = [x.startswith('✔') for x in pg.locator('#enLs li').all_inner_texts()]
            if got != e or pill('enTxt') != ('Sirve' if all(e) else 'No sirve') or kt(pg, 'enKp') != [f'{sum(e)} de {len(e)}', nf_(RHO[k], 2) + ' g/cm³', f'{len(s)} de 10'] or ('✔ sirve' in pg.locator('#enFig').text_content()) != all(e): bad.append((i, k, got, e, kt(pg, 'enKp')))
    ok(not bad, f'simulación 2A: los seis encargos con los diez materiales; todos tienen solución {bad[:1]}')
    bad = []; gan = set()
    for r in range(80):
        a = rangos(pg, ['pdT', 'pdL', 'pdP', 'pdH', 'pdA'])
        if r == 0: [setv(pg, i, 0) for i in ('pdL', 'pdP', 'pdH', 'pdA')]; a.update(pdL=0, pdP=0, pdH=0, pdA=0)
        t, *w = [int(x) for x in a.values()]; n, T = matriz(w); filas = [[num(x) for x in f.split('\t')[1:]] for f in pg.locator('#pdTb tbody tr').all_inner_texts()]
        if T is None:
            if pill('pdTxt') != 'Sin criterio' or filas[0][4] is not None: bad.append((a, 'sin pesos'))
            continue
        if not all(cmp(f, [float(x) for x in n[k]] + [float(T[k])], [.051] * 4 + [.0051]) for f, k in zip(filas, PAN)): bad.append((a, filas))
        g = max(T.values()); gs = [k for k in PAN if T[k] == g]; best = pg.evaluate("[...document.querySelectorAll('#pdTb tbody tr')].findIndex(x=>x.classList.contains('best'))"); m = RHO[PAN[best]] * 60 * t; gan.add(PAN[best])
        if PAN[best] not in gs or not cmp(kv(pg, 'pdKp')[1:], [float(m), float(m / 1000 * EUR[PAN[best]]), float(m / 1000 * NUE[PAN[best]])], [.51, .0051, .0051]): bad.append((a, best, kt(pg, 'pdKp')))
    ok(not bad and len(gan) >= 3, f'simulación 2B: 80 tablas de pesos con fracciones (notas, ganador, masa, precio y huella) {sorted(gan)} {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'impacto'); ok(clasif('re', RES), 'simulación 3A: los ocho residuos se corrigen bien'); bad = []
    for r in range(100):
        k = azar('huK'); m, rr, u, km = (int(x) for x in rangos(pg, ['huM', 'huR', 'huU', 'huD']).values())
        if r % 10 == 0: rr, u = 0, 1; setv(pg, 'huR', 0); setv(pg, 'huU', 1)
        mr = F_(m * rr, 100); mat = (m - mr) * NUE[k] + mr * REC[k]; tr = F_(m * km, 10 ** 7) * 1000; tot = mat + tr; uso = tot / u; base = m * NUE[k] + tr   # gramos: masa nueva y reciclada por separado
        if not cmp([num(x) for x in kt(pg, 'huKp')], [float(x) for x in (mat, tr, tot, uso, uso / 120 * 1000)], [.051] * 4 + [.51]): bad.append((k, m, rr, u, km, kt(pg, 'huKp')))
        aho = float(100 * (1 - uso / base)); tx = pg.locator('#huTxt').inner_text()
        if (aho > .5) != ('menos' in tx) or (aho > .5 and not close(num(tx), aho, 0, .51)): bad.append((k, m, rr, u, km, aho, tx))
    ok(not bad, f'simulación 3B: 100 huellas (material nuevo y reciclado, camión, uso, coche y ahorro) {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'medir'); bad = []; est = set()
    for r in range(120):
        a = rangos(pg, ['deW', 'deH', 'deA', 'deB', 'deS']); W, H, x, y, s = (int(v) for v in a.values())
        if r % 12 == 0: H, x, y = 200, 250, 260; [setv(pg, i, v) for i, v in (('deH', H), ('deA', x), ('deB', y))]
        p1, p2 = coloca(W, x, s) * coloca(H, y, s), coloca(W, y, s) * coloca(H, x, s); n = max(p1, p2); ap = 100 * n * x * y / (W * H); t = kv(pg, 'deKp'); e = 'No cabe' if not n else 'Buen despiece' if ap >= 80 else 'Sobra mucho'; est.add(e); rec = pg.locator('#deFig rect').count() - 1
        if not cmp(t, [n, p1, p2, ap, 100 - ap], [0, 0, 0, .051, .051]) or pill('deTxt') != e or rec != n: bad.append((a, t, n, p1, p2, ap, e, rec))
    ok(not bad and len(est) == 3, f'simulación 4A: 120 despieces por colocación pieza a pieza, también en el dibujo {bad[:1]}')
    bad = []
    for r in range(60):
        x = random.randint(0, 600) if r > 2 else [0, 600, 109][r]; setv(pg, 'caX', x / 10); marca(pg, 'caS', False); oculto = kt(pg, 'caKp') == ['?'] * 3 and 'coincide' not in pg.locator('#caFig').text_content() and dc(x / 10, 1) not in pg.locator('#medir').inner_text().split('Abre el calibre')[1].split('Ver la solución')[0]
        mm, d = nonio(x); marca(pg, 'caS', True); t = kv(pg, 'caKp'); res = []
        for v in (dc(x / 10, 1), dc(mm + ((d + 3) % 10) / 10, 1), str(mm + 2), ''): pg.fill('#caR', v); pg.click('#caChk'); res.append(pg.locator('#caTxt').inner_text()[:6])
        if not oculto or t != [mm, d, x / 10] or res != ['Correc', 'Casi L', 'Revisa', 'Escrib']: bad.append((x, oculto, t, res))
    v0 = pg.input_value('#caX'); pg.click('#caNew'); ok(not bad and pg.input_value('#caX') != v0 and not pg.is_checked('#caS'), f'simulación 4B: 60 lecturas del calibre, con la solución oculta hasta pedirla y cuatro respuestas por medida {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'taller'); ok(clasif('he', HER), 'simulación 5A: las ocho herramientas se corrigen bien'); bad = []; est = set()
    for r in range(120):
        k = azar('taK'); a = rangos(pg, ['taD', 'taN']); d, n = a.values(); on = [1, 1, 1, 0] if r % 2 else [random.randint(0, 1) for _ in range(4)]
        if r % 4 == 1: d = random.choice([8, 10, 12]); setv(pg, 'taD', d)
        for i, x in enumerate(on): marca(pg, f'ta{i + 1}', x); pg.evaluate(f"document.getElementById('ta{i + 1}').dispatchEvent(new Event('input',{{bubbles:true}}))")
        f = (not on[0]) + (not on[1]) + (not on[2]) + on[3]; i_ = giro(VC[k], d); rec = min(3000, i_); e = 'No enciendas' if f else 'Demasiado rápido' if n > 1.5 * rec else 'Demasiado lento' if n < rec / 2 else 'Adelante'; est.add(e); t = kt(pg, 'taKp'); tx = pg.locator('#taTxt').inner_text()
        if t[0] != ('correcta' if not f else '1 fallo' if f == 1 else f'{f} fallos') or not cmp([num(x) for x in t[1:]], [rec, n, n * math.pi * d / 1000], [.51, 0, .051]) or pill('taTxt') != e or ('guantes' in tx) != bool(on[3]) or ('gafas' in tx) != (not on[0]): bad.append((k, a, on, t, e, tx))
    ok(not bad and len(est) == 4, f'simulación 5B: 120 preparaciones del taladro (la seguridad manda sobre la velocidad) {sorted(est)} {bad[:1]}')
    bad = []; est = set()
    for r in range(100):
        A, B, e, n, q = rangos(pg, ['diA', 'diB', 'diE', 'diN', 'diR']).values(); z = r % 5 == 0; marca(pg, 'diZ', z); pg.evaluate("document.getElementById('diZ').dispatchEvent(new Event('input',{bubbles:true}))")
        P = n * (A + A + B + B); vol = n * A * B * e; dep = vol * .3 + vol * .7 * q / 100; tl, ti = P / (30 / e), dep / 8; las = not z and e <= 6; est.add((las, z)); t = kt(pg, 'diKp'); s1 = seg(t[1]) if las else None; s2 = seg(t[3])
        if not close(num(t[0]), P) or not close(num(t[2]), dep / 1000, 0, .0051) or (t[1] == '—') == las or (las and not close(s1[0], tl, 0, s1[1])) or not close(s2[0], ti, 0, s2[1]) or not close(num(pg.locator('#diKp small').nth(2).inner_text()), dep / 1000 * 1.24, 0, .051) or pill('diTxt') != ('Láser' if las else 'Impresora 3D') or (las and not close(num(pg.locator('#diTxt').inner_text().split('plana es')[1]), ti / tl, 0, .051)): bad.append((A, B, e, n, q, z, t, P, dep, tl, ti))
    ok(not bad and len(est) == 3, f'simulación 5C: 100 comparaciones de láser e impresora (contorno, tiempos, volumen y masa) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        m, v = U(5, 900, 1), U(2, 300, 1); setc(c1m=cm(m), c1v=cm(v)); bad += [] if cmp(bolds('c1o'), [m / v], [.00051]) and ('flota' in out('c1o')) == (m < v) else [('c1', out('c1o'))]
        l, a, e, d, q = U(10, 200, 1), U(10, 100, 1), U(1, 20, 1), U(.2, 9, 2), U(1, 20, 1); V = l * a * e / 10; setc(c2l=cm(l), c2a=cm(a), c2e=cm(e), c2d=cm(d), c2p=cm(q)); bad += [] if cmp(bolds('c2o'), [V, V * d, V * d * q / 1000], [.0051] * 3) else [('c2', out('c2o'))]
        w, h, a, b = R_(500, 1000), R_(400, 600), R_(40, 150), R_(40, 150); n = R_(1, 8); setc(c3w=str(w), c3h=str(h), c3a=str(a), c3b=str(b), c3n=str(n)); x = 100 * n * a * b / w / h; bad += [] if cmp(bolds('c3o'), [x, 100 - x], [.0051] * 2) else [('c3', out('c3o'))]
        m, f_, u = U(10, 900, 1), U(.3, 9, 1), R_(1, 12); setc(c4m=cm(m), c4f=cm(f_), c4u=str(u)); bad += [] if cmp(bolds('c4o'), [m * f_, m * f_ / u], [.051] * 2) else [('c4', out('c4o'))]
        v, d = U(5, 90, 1), U(1, 20, 1); setc(c5v=cm(v), c5d=cm(d)); bad += [] if cmp(bolds('c5o'), [giro(v, d)], [.51]) else [('c5', out('c5o'))]
        v, d, q = U(1, 90, 1), U(.9, 1.4, 2), U(2, 20, 1); setc(c6v=cm(v), c6d=cm(d), c6q=cm(q)); bad += [] if cmp(bolds('c6o'), [v * d, v * 1000 / q / 60], [.0051] * 2) else [('c6', out('c6o'))]
    for k, i, t in [(dict(c1v='0'), 'c1o', 'Revisa'), (dict(c2e='x'), 'c2o', 'Revisa'), (dict(c3n='1,5'), 'c3o', 'Revisa'), (dict(c3n='9999'), 'c3o', 'ocupan más'), (dict(c4u=''), 'c4o', 'Revisa'), (dict(c5d='-1'), 'c5o', 'Revisa'), (dict(c6q='0'), 'c6o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 19, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-1111133131113---' and 'Saber A.07' in todo and 'Saber A.08' in todo and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes A.07 y A.08 y no nombra la PAU {niv}')
    ok(all(x in todo for x in ('112', 'nunca se corta PVC', 'No con el taladro', 'Punto limpio')), 'teoría: guantes, PVC en el láser, 112 y residuos peligrosos, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    pide('ensayos', f'={D_(F_(81, 30))}g/cm³', '81gy30cm³'); ok(RHO['aluminio'] * 30 == 81, 'teoría: la muestra de ejemplo es de aluminio')
    pide('seleccion', f'={D_(F_(3 * 8 + 5, 4))}'); pide('huella', f'={D_(F_(200, 1000) * NUE["pmma"])}kg', f'={D_(200 * NUE["pmma"])}g', f'={D_(200 * NUE["pmma"] / 4)}gporcurso'); pide('digital', f'={D_(giro(25, 6), 0)}rpm', '→32s', '7,92cm³', f'={D_(F_(100 * 60 * 3 * 44, 100 * 8 * 60))}min')
    pide('medida', '12piezas'); ok(coloca(600, 150, 2) * coloca(400, 90, 2) == 12 and coloca(600, 148, 2) == 4 and nonio(234) == (23, 4), 'teoría: el despiece y la lectura del calibre de ejemplo salen del modelo')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ord_ = sorted(PAN, key=lambda k: -matriz([5, 5, 5, 5])[1][k]); ok(ord_[0] == 'contra', 'teoría: con pesos iguales gana el contrachapado')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    exp = [f'={D_(F_(314, 40))}g/cm³', f'={D_(RHO["aluminio"] * 40)}g', f'={D_(F_(2 * 9 + 3 * 8 + 5 * 2, 10))}', f'={D_(F_(2 * 7 + 3 * 5 + 50, 10))}', f'={D_(F_(2 * 9 + 3 * 8, 5))}', f'={D_(F_(2 * 7 + 3 * 5, 5))}', f'={D_(F_(300, 1000) * NUE["pmma"])}kg', f'={D_(F_(150, 1000) * (NUE["pmma"] + REC["pmma"]))}kg', f'={D_(300 * NUE["pmma"] / 6)}g',
           f'→{coloca(500, 160, 2)}porfila', f'→{coloca(400, 95, 2)}filas', '=12piezas', f'={D_(F_(100 * 12 * 160 * 95, 500 * 400))}%', '=7,6mm', '=8mm', '=5,4mm', f'={D_(4 * 300 / 7.5)}s', f'={D_(4 * 12000 / 8 / 3600)}h', f'={D_(giro(60, 8), 0)}rpm']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and RHO['acero'] * 40 == 314 and nonio(76) == (7, 6), f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); exp = [f'={D_(F_(100 * 10 * 120 * 100, 500 * 300))}%', f'={D_(F_(59, 50))}g/cm³', f'={D_(F_(5 * 9 + 3 * 6 + 2 * 4, 10))}', f'={D_(F_(75, 1000) * (NUE["aluminio"] + REC["aluminio"]))}kg', f'={D_(giro(20, 4), 0)}rpm']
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
    CASOS = [('familias', 1, lambda a: (a[1] / a[0], 10 * a[1] / a[0])), ('familias', 2, lambda a: (a[1] - a[0], (a[1] - a[0]) * a[2])), ('elegir', 0, lambda a: (a[0] / a[1], a[0] / a[1] + a[2])), ('impacto', 0, lambda a: (a[0] * a[1], a[0] * a[1] * (100 - a[2]) / 100)), ('impacto', 1, lambda a: (a[0] * a[1], a[0] * a[1] / a[2])),
             ('medir', 0, lambda a: (coloca(a[0], a[2], a[6]), coloca(a[0], a[2], a[6]) * coloca(a[1], a[3], a[6]))), ('medir', 2, lambda a: ((a[1] * 10 + a[3]) / 10, (a[1] * 10 + a[3]) / 10 + a[4])), ('taller', 1, lambda a: (giro(a[0], a[1]), giro(a[0], 2 * a[1]))), ('taller', 2, lambda a: (2 * a[0] + 2 * a[1], a[3] * (2 * a[0] + 2 * a[1]) / a[2])), ('calculos', 0, lambda a: (a[0] * a[1], a[0] * a[1] * a[2] / 10)), ('calculos', 1, lambda a: (a[0] * a[1], a[0] / a[2] * 1000 / 60))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 132, f'retos: 132 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_mat_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Materiales y taller' in t and '2.2 y 3.1' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="materiales-taller/"]').count() == 1 and pg.locator('a[href="estructuras-mecanismos/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de estructuras')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_mat_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_materiales-taller_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'medir')
    ok(not ferr and f.locator('#deKp .kv').count() == 5, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de materiales y taller de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
