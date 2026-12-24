"""Pruebas del laboratorio E de Tecnología y Digitalización (src/tecd/tecnologia-sostenible): motor frente a modelos independientes en Python
(horno solar por balance de energía, difusión contando a quienes faltan, reparación, circuito de materiales por reposición, transporte, efecto
rebote, consejo de ética, brecha digital persona a persona, plan con las 256 combinaciones y ritmo hacia 2030), calculadora, teoría, banco,
ayudas, tests, retos, portal, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math
from decimal import Decimal, ROUND_HALF_UP
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8900
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/tecnologia-sostenible/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8900)
# ---------------- modelos independientes (no usan tso.js) ----------------
INV = ['pre', 'ant', 'med', 'mod', 's19', 's20', 's20', 's21']; OBS = ['sof', 'per', 'dis', 'rep', 'tec', 'des', 'dis', 'per']
IMP = ['sp', 'sn', 'ap', 'an', 'ep', 'en', 'an', 'sp']; EME = ['ia', 'iot', 'imp', 'ra', 'dro', 'bio', 'hid', 'mat']; POD = ['o6', 'o7', 'o4', 'o12', 'o11', 'o14', 'o3', 'o10']
def horno(c, t, r, a):                             # busca por bisección la temperatura en la que entra tanto calor como sale
    entra = 800 * (.2, .5, .9)[c] * (1, .9, .8)[t] * (1 + .15 * r); x, y = 25.0, 400.0
    for _ in range(80):
        m = (x + y) / 2; sale = (m - 25) * (16, 8, 5)[t] + (m - 25) * (8, 4, 3)[a]; x, y = (m, y) if sale < entra else (x, m)
    return x
red = lambda x: math.floor(round(x, 6) + .5)          # redondeo escolar, sin el ruido de la bisección
def difusion(p, q):                                # lleva la cuenta de los hogares que faltan
    falta = [1000.0]
    for _ in range(30): f = falta[-1]; falta.append(f - f * (p + q * (1 - f / 1000)) / 100)
    return [1000 - f for f in falta]
FAB = [60, 250, 300]
def circuito(L, r, c):                             # se simulan 1000 móviles que se reponen durante su vida media
    vida = sum(L + 2 if i < r * 10 else L for i in range(1000)) / 1000; n = 1000 / vida; kg = n * 200 / 1000; rec = kg * c / 100; return vida, n, kg, rec, rec * 7 / 10, kg - rec * 7 / 10
VEH = [('A pie', 4.5, 0, 0, .5, 0), ('Bicicleta', 15, 2, 0, 2, 0), ('Autobús', 22, 6, 1000, 36, 2), ('Coche eléctrico', 25, 4, 20, 12, 1), ('Coche de gasolina', 25, 4, 170, 12, 1)]
def viaje(i, d, o, v): _, ve, f, g, m2, c = VEH[i]; k = (1, o, v)[c]; return 60 * d / ve + f, g * 2 * d / k, g * 2 * d / k * 175 / 1000, m2 / k
kwh = lambda w, n, h: w * n * h * 365 / 1000
ETI = [('n', ''), ('s', ''), ('c', '023'), ('c', '01'), ('c', '14'), ('n', '')]
GENTE = [set(b) for b, n in {'': 46, 'c': 9, 'd': 8, 's': 11, 'a': 6, 'cd': 3, 'cs': 4, 'ds': 6, 'sa': 3, 'cds': 3, 'dsa': 1}.items() for _ in range(n)]
MED = [(6000, 'c'), (3000, 'd'), (2000, 's'), (2500, 'a'), (4000, '')]
def brecha(on):
    q = {b for (_, b), x in zip(MED, on) if x and b}; app = sum(not (g - q) for g in GENTE); ven = 100 - app if on[4] else 0; return app, ven, 100 - app - ven, sum(e for (e, _), x in zip(MED, on) if x)
PLA = [(4000, 9000, 0, 0, '7 13'), (9000, 14000, 0, 0, '7 13'), (300, 3000, 0, 0, '7 12'), (1200, 0, 250, 0, '6'), (2500, 0, 200, 0, '6 15'), (400, 0, 0, 700, '12 15'), (1500, 0, 0, 500, '6 12'), (800, 0, 0, 300, '4 12')]
def plan(on): f = [m for m, x in zip(PLA, on) if x]; return [sum(m[j] for m in f) for j in range(4)] + [{int(y) for m in f for y in m[4].split()}]
def ritmo(t0, v0, t1, v1, m):                      # avanza año a año
    a = (v1 - v0) / (t1 - t0); x = v1
    for _ in range(t1, 2030): x += a
    x = min(100, max(0, x)); sube = m > v0; ya = m == v0 or (v1 >= m if sube else v1 <= m); mejora = a > 0 if sube else a < 0
    e = 'Meta cumplida' if ya else 'Estancado' if a == 0 else 'Va hacia atrás' if not mejora else 'En camino' if (x >= m - 1e-9 if sube else x <= m + 1e-9) else 'Demasiado lento'
    return a, 0 if ya else (m - v1) / (2030 - t1), x, e
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(5)
def marca(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{{bubbles:true}})))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_): return len(got) >= len(exp) and all(e is None or close(g, e, 1e-9, a) for g, e, a in zip(got, exp, abs_))
def rangos(pg, ids):   # valor al azar dentro de los límites y el paso reales de cada deslizador
    out = {}
    for i in ids:
        a, b, s = pg.evaluate(f"(e=>[+e.min,+e.max,+e.step])(document.getElementById('{i}'))"); out[i] = round(a + random.randint(0, int(round((b - a) / s))) * s, 4); setv(pg, i, out[i])
    return out
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
def nf_(x, k): return dc(float(x), k)
SIMS = ['innovar', 'durar', 'impacto', 'emergentes', 'ods', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'orientativos', 'di de dónde salen')), 'inicio: niveles como propuesta y números orientativos')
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
    tab(pg, 'innovar'); ok(clasif('iv', INV), 'simulación 1A: los ocho inventos se corrigen bien'); bad = []; est = set(); tip = set(); ant = None; NV = ['el color', 'la tapa', 'los reflectores', 'el aislante']
    casos = list(product(range(3), range(3), range(5), range(3))); random.shuffle(casos); casos = [c for c in casos for _ in (0,)] + [(0, 0, 0, 0), (0, 0, 0, 0), (2, 0, 0, 0), (2, 1, 0, 0), (2, 1, 0, 1)]
    ok('Todavía no hay' in pg.locator('#hoFig').inner_text() and pg.locator('#hoTab tr').count() == 0, 'simulación 1B: sin ensayos no hay temperatura')
    for n, c in enumerate(casos, 1):
        [sel(pg, i, v) for i, v in zip(('hoC', 'hoT', 'hoR', 'hoA'), c)]; pg.click('#hoGo'); T = horno(*c); t = kt(pg, 'hoKp'); tx = pg.locator('#hoTxt').inner_text(); e = 'cocina despacio' if T >= 80 else 'cerca de los 80' if T >= 60 else 'Solo templa'; est.add(e); d = [i for i in range(4) if ant and ant[i] != c[i]]
        P = 'Primer ensayo' if ant is None else 'Repetición' if not d else 'Prueba justa' if len(d) == 1 else 'No se puede saber'; tip.add(P); dT = red(T) - red(horno(*ant)) if ant else None
        if num(t[0]) != red(T) or e not in tx or pill('hoTxt') != P or (ant and (num(t[1].replace('+', '')) != dT or num(t[2]) != len(d))) or num(t[3]) != min(n, 8) or pg.locator('#hoTab tbody tr').count() != min(n, 8) or (len(d) == 1 and NV[d[0]] not in tx) or f'{red(T)} °C' not in pg.locator('#hoFig').inner_html(): bad.append((c, T, t, tx))
        ant = c
    ok(not bad and len(est) == 3 and len(tip) == 4, f'simulación 1B: {len(casos)} ensayos (las 135 combinaciones) y qué se puede concluir de cada par {bad[:1]} {tip}')
    pg.click('#hoRes'); ok(kt(pg, 'hoKp')[0] == '—' and pg.locator('#hoTab tr').count() == 0, 'simulación 1B: borrar los ensayos')
    bad = []; est = set()
    for r in range(110):
        q = rangos(pg, ['diP', 'diQ', 'diA'])
        if r % 12 == 0: q['diP'] = 0; setv(pg, 'diP', 0)
        A = int(q['diA']); s = difusion(q['diP'], q['diQ']); nu = [b - a for a, b in zip(s, s[1:])]; mit = next((i for i, x in enumerate(s) if x >= 500), None); mx = nu.index(max(nu)) + 1; pc = s[A] / 10
        e = 'No arranca' if not q['diP'] else 'Solo pioneros' if pc < 16 else 'Se extiende' if pc < 50 else 'Ya es lo normal' if pc < 84 else 'Casi todo el mundo'; est.add(e); t = kt(pg, 'diKp')
        if not close(num(t[0]), s[A], 0, .51) or not close(num(t[1]), nu[A - 1], 0, .51) or t[2] != (f'año {mit}' if mit else 'no llega') or (q['diP'] and abs(num(t[3]) - mx) > (0 if sorted(nu)[-1] - sorted(nu)[-2] > 1e-6 else 1)) or (not q['diP'] and t[3] != '—') or pill('diTxt') != e: bad.append((q, t, s[A], mit, mx, e))
    ok(not bad and len(est) == 5, f'simulación 1C: 110 curvas de difusión {bad[:1]} {est}')
    # ---- simulación 2
    tab(pg, 'durar'); ok(clasif('ob', OBS), 'simulación 2A: los ocho casos de obsolescencia se corrigen bien'); bad = []; est = {}
    for r in range(260):
        a, m_ = random.randrange(3), random.choice('ggf'); sel(pg, 'rpA', a); sel(pg, 'rpM', m_); g, pr, yr, pn, yn = rangos(pg, ['rpG', 'rpP', 'rpY', 'rpN', 'rpZ']).values()
        if r % 5 == 0: yr = 1; setv(pg, 'rpY', 1); yn = 12; setv(pg, 'rpZ', 12)
        if r % 15 == 0: pr = 20; setv(pg, 'rpP', 20); pn = 800; setv(pg, 'rpN', 800)
        gr = m_ == 'f' and g <= 2; er, en, cr, cn = (0 if gr else pr) / yr, pn / yn, FAB[a] / 10 / yr, FAB[a] / yn; g1, g2 = er <= en + 1e-9, cr <= cn + 1e-9
        e = 'Está en garantía' if gr else 'Repáralo' if g1 and g2 else 'Hay que elegir' if g1 or g2 else 'Esta vez no compensa'; k = (e, g1) if e == 'Hay que elegir' else (e, 0); est[k] = est.get(k, 0) + 1; tx = pg.locator('#rpTxt').inner_text()
        if not cmp(kv(pg, 'rpKp'), [er, en, cr, cn], [.051] * 4) or pill('rpTxt') != e or (e == 'Hay que elegir' and ('Reparar sale más barato' in tx) != g1): bad.append((a, m_, g, pr, yr, pn, yn, kt(pg, 'rpKp'), e, tx))
    ok(not bad and len(est) == 5, f'simulación 2B: 260 averías por año de uso, con garantía de 3 años {bad[:1]} {est}')
    bad = []; est = set(); hoy = circuito(3, 0, 20)[5]
    for L, r, c in random.sample(list(product(range(2, 8), range(0, 101, 10), range(0, 101, 10))), 150) + [(3, 0, 20), (2, 0, 0)]:
        [setv(pg, i, x) for i, x in zip(('ciL', 'ciR', 'ciC'), (L, r, c))]; vi, n, kg, rec, vu, mi = circuito(L, r, c); x = mi / hoy; e = 'Circuito casi cerrado' if x <= .5 else 'Vas mejorando' if x < .999 else 'Como al principio' if x <= 1.001 else 'Más mina que antes'; est.add(e)
        fg = pg.locator('#ciFig').inner_html()
        if not cmp(kv(pg, 'ciKp'), [n, kg, vu, mi], [.51, .051, .051, .051]) or pill('ciTxt') != e or not close(num(small('ciKp')[3]), x * 100, 0, .51) or ('no vuelve nada' in fg) != (c == 0): bad.append((L, r, c, kt(pg, 'ciKp'), n, kg, vu, mi, e))
    ok(not bad and len(est) == 4, f'simulación 2C: 152 circuitos de materiales {bad[:1]} {est}')
    # ---- simulación 3
    tab(pg, 'impacto'); ok(clasif('im', IMP), 'simulación 3A: los ocho efectos se corrigen bien'); bad = []; est = set()
    for r in range(200):
        i = r % 5; sel(pg, 'moM', i); d, o, v = rangos(pg, ['moD', 'moO', 'moB']).values()
        if r % 4 == 0: d = random.choice([.5, 1, 1.5, 2]); setv(pg, 'moD', d)
        mi, g, kg, m2 = viaje(i, d, o, v); e = 'Demasiado tiempo' if mi > 45 else 'Sin humos' if i < 2 else 'Está muy cerca' if d <= 2 else 'Un coche para una persona' if i > 2 and o == 1 else 'Viaje compartido'; est.add(e)
        dib = [num(x) for x in pg.evaluate("[...document.querySelectorAll('#moFig text')].map(x=>x.textContent).filter(x=>x.endsWith(' g'))")]
        if not cmp(kv(pg, 'moKp'), [mi, g, kg, m2], [.51, .51, .051, .051]) or pill('moTxt') != e or not cmp(dib, [viaje(j, d, o, v)[1] for j in range(5)], [.51] * 5): bad.append((i, d, o, v, kt(pg, 'moKp'), mi, g, kg, m2, e, dib))
    ok(not bad and len(est) == 5, f'simulación 3B: 200 viajes al instituto {bad[:1]} {est}')
    bad = []; est = set()
    for r in range(160):
        P1, n1_, h1, P2, n2, h2 = rangos(pg, ['rbP', 'rbN', 'rbH', 'rbQ', 'rbM', 'rbK']).values()
        if r % 4 == 0: n2, h2 = n1_, h1; setv(pg, 'rbM', n2); setv(pg, 'rbK', h2)
        A, E, R = kwh(P1, n1_, h1), kwh(P2, n1_, h1), kwh(P2, n2, h2); x = 100 * (1 - (A - R) / (A - E)); e = 'Ahorro completo' if x <= 1e-9 else 'Hay efecto rebote' if R < A - 1e-9 else 'Gastas igual o más'; est.add(e); lb = pg.locator('#rbKp .kh').all_inner_texts()[2]
        if not cmp(kv(pg, 'rbKp'), [A, A - E, abs(A - R), max(0, x)], [.51] * 4) or pill('rbTxt') != e or (lb.strip() == 'Gasto de más') != (R > A + 1e-9): bad.append((P1, n1_, h1, P2, n2, h2, kt(pg, 'rbKp'), A, E, R, x, lb))
    ok(not bad and len(est) == 3, f'simulación 3C: 160 cambios de luces y su efecto rebote {bad[:1]} {est}')
    # ---- simulación 4
    tab(pg, 'emergentes'); ok(clasif('em', EME), 'simulación 4A: las ocho tecnologías se corrigen bien'); bad = []; est = set()
    for k, (dec, nec) in enumerate(ETI):
        sel(pg, 'etK', k); limpio = pg.evaluate("[...Array(6)].every((_,i)=>!document.getElementById('et'+i).checked)&&document.getElementById('etD').value===''"); pg.click('#etChk'); sind = 'Elige primero' in pg.locator('#etTxt').inner_text()
        for d in 'scn':
            for r in range(9):
                on = {0: set(nec), 1: set(), 2: set('012345')}.get(r, {str(i) for i in range(6) if random.random() < .5}); sel(pg, 'etD', d); [marca(pg, f'et{i}', str(i) in on) for i in range(6)]; oculto = kt(pg, 'etKp')[2] == '?' and pg.locator('#etTxt').inner_text() == ''; pg.click('#etChk'); f = set(nec) - on
                e = 'Piénsalo otra vez' if d != dec else 'Faltan condiciones' if f else 'Decisión razonada'; est.add(e); t = kt(pg, 'etKp'); tx = pg.locator('#etTxt').inner_text()
                if not limpio or not sind or not oculto or t[1] != str(len(on)) or t[2] != (str(len(f)) if dec == 'c' else '?') or pill('etTxt') != e or ('también es buena idea' in tx) != (d == dec == 'c' and bool(on - set(nec))): bad.append((k, d, on, t, tx))
    sel(pg, 'etK', 0); sel(pg, 'etD', 'n'); pg.click('#etChk'); tx = pg.locator('#etTxt').inner_text() + pg.locator('#emergentes').inner_text()
    ok(not bad and len(est) == 3 and 'prohibido en los centros educativos' in tx and 'En ética hay debate' in tx, f'simulación 4B: 162 decisiones del consejo de ética, presentadas como propuesta {bad[:1]} {est}')
    bad = []; est = set()
    for on in product((0, 1), repeat=5):
        for B in (random.randrange(0, 18001, 500), 18000):
            [marca(pg, f'br{i}', x) for i, x in enumerate(on)]; setv(pg, 'brB', B); app, ven, fu, eur = brecha(on); e = 'Te pasas del presupuesto' if eur > B else 'Hay gente fuera' if fu else 'Nadie se queda fuera'; est.add(e); sm = small('brKp')[3]; ex = app - 46 + ven
            if kv(pg, 'brKp') != [app, ven, fu, eur] or pill('brTxt') != e or ('sin medidas' in sm) != (ex == 0) or (ex and not close(num(sm), eur / ex, 0, .51)): bad.append((on, B, kt(pg, 'brKp'), sm, (app, ven, fu, eur), e))
    ok(not bad and len(est) == 3 and len(GENTE) == 100, f'simulación 4C: las 32 combinaciones de medidas, persona a persona {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'ods'); ok(clasif('od', POD), 'simulación 5A: los ocho proyectos se corrigen bien'); bad = []; est = {}
    for on in product((0, 1), repeat=8):
        [marca(pg, f'pl{i}', x) for i, x in enumerate(on)]; c, el, ag, re_, od = plan(on); f = [n for n, x, m_ in (('electricidad', el / 60000, .2), ('agua', ag / 1500, .2), ('residuos', re_ / 4000, .25)) if x < m_ - 1e-9]; e = 'No hay dinero para todo' if c > 12000 else 'Falta llegar a una meta' if f else 'Plan aprobado'; est[e] = est.get(e, 0) + 1
        t = [abs(x) for x in kv(pg, 'plKp')]; tx = pg.locator('#plTxt').inner_text(); des = {int(x) for x in re.findall(r'\d+', pg.locator('#plOds svg').get_attribute('aria-label').split('destacados:')[1])}
        if not cmp(t, [c, el / 600, ag / 15, re_ / 40], [0, .051, .051, .051]) or pill('plTxt') != e or des != od or (e.startswith('Falta') and not tx.endswith(': ' + ', '.join(f) + '.')): bad.append((on, kt(pg, 'plKp'), tx, des, od, e))
    ok(not bad and est == {'No hay dinero para todo': est.get('No hay dinero para todo'), 'Falta llegar a una meta': est.get('Falta llegar a una meta'), 'Plan aprobado': 3}, f'simulación 5B: los 256 planes; solo 3 cumplen las tres metas sin pasarse {bad[:1]} {est}')
    bad = []; est = set(); K = ['riT', 'riV', 'riU', 'riW', 'riM']; pre = []
    for r in range(170):
        if r < 4: sel(pg, 'riK', r); q = [int(pg.input_value('#' + i)) for i in K]; pre.append(q)
        else:
            q = [int(x) for x in rangos(pg, K).values()]
            if r % 9 == 0: q[3] = q[1]; setv(pg, 'riW', q[3])
        a, nec, x, e = ritmo(*q); est.add(e); t = kt(pg, 'riKp'); lle = 'ya está' if e == 'Meta cumplida' else 'nunca' if e in ('Estancado', 'Va hacia atrás') else None
        if lle is None: y = q[2] + (q[4] - q[3]) / a; lle = f'en {math.floor(y + 1e-9)}'
        if not cmp([num(z.replace('+', '')) for z in t[:3]], [a, nec, x], [.0051, .0051, .051]) or t[3] != lle or pill('riTxt') != e: bad.append((q, t, a, nec, x, lle, e, pill('riTxt')))
    ok(not bad and len(est) == 5 and pre == [[2018, 20, 2026, 44, 60], [2018, 40, 2026, 28, 22], [2010, 24, 2022, 22, 38], [2018, 12, 2026, 12, 0]] and red(8 / 34 * 100) == 24, f'simulación 5C: 170 previsiones para 2030 {bad[:1]} {est}')
    tx = pg.locator('#ods').inner_text(); ok('Global E-waste Monitor 2024' in tx and 'no es una meta oficial' in tx, 'simulación 5C: el dato real lleva su fuente y sus límites')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(14):
        a, b, n = U(5, 900, 2), U(0, 200, 2), U(1, 15, 1); setc(c1p=cm(a), c1r=cm(b), c1a=cm(n)); bad += [] if cmp(bolds('c1o'), [a + b, (a + b) / n, (a + b) / n / 12], [.0051] * 3) else [('c1', out('c1o'))]
        g, d, n, k = R_(0, 1200), U(.5, 40, 1), R_(1, 50), R_(1, 300); setc(c2g=str(g), c2d=cm(d), c2n=str(n), c2k=str(k)); bad += [] if cmp(bolds('c2o'), [2 * g * d / n, 2 * g * d / n * k / 1000], [.051, .0051]) else [('c2', out('c2o'))]
        a = U(50, 900, 1); e = U(0, a * .8, 1); r = U(0, a * 1.3, 1); setc(c3a=cm(a), c3e=cm(e), c3r=cm(r)); bad += [] if cmp(bolds('c3o'), [a - e, abs(a - r), max(0, 100 * (r - e) / (a - e))], [.051] * 3) and ('Gasto de más' in out('c3o')) == (r > a) else [('c3', out('c3o'))]
        p_, k, r = R_(10, 90000), U(1, 30, 1), R_(0, 100); setc(c4p=str(p_), c4k=cm(k), c4r=str(r)); t = p_ * k / 1000; bad += [] if cmp(bolds('c4o'), [t, t * r / 100, t - t * r / 100], [.0051] * 3) else [('c4', out('c4o'))]
        a, b, n, m_, q = U(0, 90, 1), U(0, 90, 1), R_(1, 12), U(0, 100, 1), R_(1, 12); setc(c5a=cm(a), c5b=cm(b), c5n=str(n), c5m=cm(m_), c5q=str(q)); bad += [] if cmp(bolds('c5o'), [(b - a) / n, (m_ - b) / q, b + (b - a) / n * q], [.0051] * 3) else [('c5', out('c5o'))]
        c, k, p_ = R_(100, 20000), R_(100, 20000), U(.05, .4, 2); setc(c6c=str(c), c6k=str(k), c6p=cm(p_)); bad += [] if cmp(bolds('c6o'), [k * p_, c / (k * p_)], [.0051, .051]) else [('c6', out('c6o'))]
    for k, i, t in [(dict(c1a='0'), 'c1o', 'Revisa'), (dict(c1a='3', c1r='-1'), 'c1o', 'Revisa'), (dict(c2n='1,5'), 'c2o', 'enteras'), (dict(c3a='10', c3e='20'), 'c3o', 'menor'), (dict(c4r='101'), 'c4o', '100'), (dict(c5n='x'), 'c5o', 'Revisa'), (dict(c5n='2', c5q=''), 'c5o', 'Revisa'), (dict(c6k='0'), 'c6o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 18 and not bad and figs >= 18, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-11131131311313---' and all(f'Saber E.0{i}' in todo for i in (1, 2)) and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes E.01 y E.02 y no nombra la PAU {niv}')
    ok(all(x in todo for x in ('Ángela Ruiz Robles', 'Ada Lovelace', '3 años de garantía legal', 'Global E-waste Monitor 2024', 'Reglamento de Inteligencia Artificial', 'Pueden cambiar', 'No abras un aparato enchufado')), 'teoría: inventoras, garantía, fuentes, normas con fecha y seguridad, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    df = difusion(1, 40); ci = circuito(3, 0, 20); A, E, R = kwh(50, 5, 3), kwh(8, 5, 3), kwh(8, 15, 5)
    pide('investigar', f'{red(horno(0, 0, 0, 0))}°C', f'{red(horno(2, 0, 0, 0))}°C', f'={red(horno(2, 0, 0, 0)) - red(horno(0, 0, 0, 0))}°C'); pide('difusionT', f'={D_(df[1])}hogares', f'={D_(df[2] - df[1], 1)}', f'unos{D_(df[2], 0)}', f'año{next(i for i, x in enumerate(df) if x >= 500)}')
    pide('obsolescencia', f'={D_(62 * .223, 1)}millones'); pide('reparar', f'={D_(90 / 2)}€', f'={D_(300 / 4)}€'); pide('circularT', f'={D_(ci[1], 0)}móviles', f'{D_(ci[2], 1)}kg', f'={D_(ci[4], 1)}kg', f'{D_(ci[5], 1)}kg', f'{D_(circuito(5, 0, 20)[5], 1)}kg', f'{D_(circuito(3, 0, 40)[5], 1)}kg')
    pide('impactos', f'={D_(viaje(4, 5, 1, 25)[1])}g', f'={D_(viaje(2, 5, 1, 25)[1])}g'); pide('reboteT', f'={D_(A)}kWh', f'={D_(E)}kWh', f'={D_(R)}kWh', f'={D_((R - E) / (A - E) * 100, 1)}%'); pide('brechaT', f'{100 - brecha((0,) * 5)[0]}decada100', f'{brecha((0, 0, 1, 0, 1))[3]}€')
    pl = plan((1, 0, 1, 1, 1, 1, 0, 1)); pide('odsT', f'={D_(pl[1] / 600)}%', f'{pl[0]}€'); ri = ritmo(2018, 20, 2026, 44, 60); pide('metas', f'={D_(ri[0])}puntos', f'={D_(ri[1])}puntos', f'{D_(ri[2])}%'); pide('resueltos', f'={D_(viaje(4, 6, 4, 1)[1])}g', '=25%', '=150', '=100', '=60%', '=20€', '=15€')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(pl[0] <= 12000 and pl[1] >= 12000 and pl[2] >= 300 and pl[3] >= 1000 and brecha((0, 0, 1, 0, 1))[2] == 0 and ritmo(2010, 24, 2022, 22, 38)[3] == 'Va hacia atrás', 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); h_ = [red(horno(1, 0, 0, 0)), red(horno(2, 0, 0, 0)), red(horno(1, 2, 0, 0))]; d5 = difusion(5, 20); c4, c5_ = circuito(4, 0, 40), circuito(5, 0, 40); co, bu = viaje(4, 4, 2, 20), viaje(2, 4, 2, 20); A, E, R = kwh(60, 10, 4), kwh(10, 10, 4), kwh(10, 20, 6); r5 = ritmo(2020, 30, 2026, 42, 60)
    exp = [f'{h_[0]}°C', f'{h_[1]}°C', f'{h_[2]}°C', f'={h_[1] - h_[0]}°C', f'={h_[2] - h_[0]}°C', f'={D_(d5[1])}hogares', f'={D_(d5[2] - d5[1])}hogares', f'={D_(d5[2] / 10)}%', '=60€/año', '=140€/año', '=12,5kg/año', '=50kg/año', f'={D_(c4[1])}móviles', f'={D_(c4[2])}kg', f'={D_(c4[4])}kg', f'={D_(c4[5])}kg', f'={D_(c5_[5])}kg', f'={D_(co[1])}g', f'={D_(bu[1])}g', f'={D_(co[2] - bu[2])}kg', f'={D_(A)}kWh', f'={D_(E)}kWh', f'={D_(R)}kWh', f'={D_((R - E) / (A - E) * 100)}%', '=48personas', f'={D_(152 / 2)}%', '=24personas', f'={D_(8000 / 500)}%', '=1200€', f'={D_(2900 / 1200, 1)}años', f'={D_(r5[0])}puntos', f'={D_(r5[2])}%', f'={D_(r5[1])}puntos']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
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
    def dos(a): s = difusion(a[1], a[2]); return s[1], s[2] - s[1]
    CASOS = [('innovar', 0, lambda a: (a[1] - a[0], a[2] - a[1])), ('innovar', 1, lambda a: (a[1] - a[0], (a[1] - 1) // 100 + 1)), ('innovar', 2, dos),
             ('durar', 0, lambda a: (a[0] / a[1], a[2] / a[3])), ('durar', 1, lambda a: (a[0] * a[1] / a[2], a[0] * a[1] / a[3])), ('durar', 2, lambda a: (a[0] * a[1] * a[2] / 1e4, a[0] - a[0] * a[1] * a[2] / 1e4)),
             ('impacto', 0, lambda a: (a[0] * a[2] * 2, a[0] * a[2] * 2 / a[1])), ('impacto', 1, lambda a: (a[0] * a[1] * a[2] / 1000, a[0] * a[1] * a[2] / 1000 / a[3])), ('impacto', 2, lambda a: (a[0] - a[2], 100 - 100 * (a[0] - a[2]) / (a[0] - a[1]))),
             ('emergentes', 0, lambda a: (a[0] * 60 / a[1], a[0] * 60 / a[1] * a[2])), ('emergentes', 1, lambda a: (a[0] * a[1] / 100, a[0] * a[1] / 100 - a[2])), ('emergentes', 2, lambda a: (a[1] + a[2] - a[3], 100 * (a[1] + a[2] - a[3]) / a[0])),
             ('ods', 0, lambda a: (a[1] / a[0] * 100, a[0] * a[2] / 100)), ('ods', 1, lambda a: (a[0] - a[1] - a[2], (a[0] - a[1] - a[2]) // a[3])), ('ods', 2, lambda a: ((a[1] - a[0]) / a[2], (a[3] - a[1]) / a[4])),
             ('calculos', 0, lambda a: (a[0] * a[1] / 1000, a[0] * a[1] / 1000 * a[2] / 100)), ('calculos', 1, lambda a: (a[0] / a[1], a[1] * a[2] - a[0])), ('calculos', 2, lambda a: (kwh(a[1], a[0], a[2]), kwh(a[1], a[0], a[2]) * a[4]))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 216, f'retos: 216 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_sos_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Tecnología sostenible' in t and '7.1 y 7.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="tecnologia-sostenible/"]').count() == 1 and pg.locator('a[href="entorno-digital/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de entorno digital')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_sos_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_tecnologia-sostenible_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'impacto')
    ok(not ferr and f.locator('#moKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de tecnología sostenible de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
