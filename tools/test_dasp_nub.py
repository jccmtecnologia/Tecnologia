"""Pruebas del laboratorio RA3 de Digitalización aplicada a los sectores productivos (src/dasp/nube):
motor frente a modelos independientes en Python (niveles de servicio y reparto de capas; servidor propio y nube elástica; tiempo
de respuesta en mist, edge, fog y nube; filtrado en el borde y cortes; conexiones e intermediario; disponibilidad), calculadora,
teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8884
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/nube/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(3665)
# ---------------- modelos independientes (no usan nub.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
CASOS = list('sipspispi'); HORAS = {'propio': (7, 16), 'iaas': (4, 12), 'paas': (2, 6), 'saas': (1, 2)}   # capas del cliente y horas por aplicación
def costes(b, p, hp, res, ci, cm, cu, M):
    p = max(p, b); n = math.ceil(round(p * (100 + res) / 100, 9)); uh = sum(p if h < hp else b for h in range(24)); e, f = 30 * uh * cu, 720 * p * cu
    return [n, uh / 24 / n * 100, uh, e, f, (1 - e / f) * 100, n * (ci + cm * M), e * M, n * ci / (e - n * cm) if e > n * cm + 1e-9 else None]
def niveles(Dk, op, T, vp, vi, lat):
    kb = Dk * 8000   # bits
    return [op / 50 * 1e3, 2 + kb / 50e6 * 1e3 + op / 2, 5 + kb / (vp * 1e3) + op / 20, lat + kb / (vi * 1e3) + op / 500]
NOM = ['Mist', 'Edge', 'Fog', 'Nube']
def borde(N, B, fq, Te, pe, V, eur, hc, mem):
    q = N * B * fq; e = N * B * 4 / 60 / Te + q * pe / 100; s = 125 * V; G = 30 * 86400 / 1e9; cola = e * 3600 * hc; queda = min(cola, mem * 1e6)
    return [q * G, e * G, (q - e) / q * 100, q * G * eur, e * G * eur, cola / 1e6, mem * 1e6 / e / 3600, (cola - queda) / 1e6, queda / (s - e) / 60 if s > e else None], q <= s, e <= s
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
SIMS = ['servicios', 'coste', 'capas', 'borde', 'conectados', 'calculos']
def mseg(t): return num(t) * (1 if t.endswith('ms') else 1000), (.051 if t.endswith('ms') else 5.1)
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
    tab(pg, 'servicios'); ok(clasif('sv', CASOS, 9), 'simulación 1: los nueve servicios se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []
    for k in range(20):
        m = list(HORAS)[k % 4]; sel(pg, 'rpM', m); a = rangos(pg, ['rpN', 'rpC']); c, hh = HORAS[m]; t = kt(pg, 'rpKp')
        if not cmp(kv(pg, 'rpKp'), [c, 7 - c, hh * a['rpN'], hh * a['rpN'] * a['rpC'], 100 - hh / .16], [0, 0, 0, .51, .0051]) or 'de 7' not in t[0]: bad.append((m, a, t))
    ok(not bad, f'simulación 1: 20 repartos (capas, horas, coste y reducción) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'coste'); bad = []; est = set()
    for k in range(40):
        a = rangos(pg, ['cnB', 'cnP', 'cnH', 'cnR', 'cnI', 'cnM', 'cnU', 'cnT']); e = costes(*a.values()); t = kt(pg, 'cnKp'); pl = 'Más barata la nube' if e[7] < e[6] - 1e-9 else 'Más barato el propio'; est.add((pl, e[8] is None))
        if not cmp(kv(pg, 'cnKp'), e, [0, .0051, .51, .0051, .0051, .0051, .0051, .0051, .0051]) or (t[8] == 'Nunca') != (e[8] is None) or pg.locator('#cnTxt .pill').inner_text() != pl or (a['cnP'] < a['cnB']) != (pg.evaluate("+document.getElementById('cnP').value") > a['cnP']): bad.append((a, t, e, pl))
    ok(not bad and len(est) >= 3, f'simulación 2: 40 demandas (servidores, uso, elástica, fija, totales e igualación; el pico nunca baja de la base) {bad[:1]}')
    pg.click('#cnRes'); ok(cmp(kv(pg, 'cnKp'), [12, 44.44, 128, 460.8, 864, 46.67, 26640, 22118.4, 64.1], [.0051] * 9), 'simulación 2: ejemplo (12 servidores al 44,44 %, se igualan en 64,1 meses)')
    # ---- simulación 3
    tab(pg, 'capas'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['zoD', 'zoO', 'zoT', 'zoP', 'zoV', 'zoL'])
        if k % 2: a['zoD'], a['zoO'], a['zoT'] = random.randint(1, 900), random.randint(1, 3000), random.randrange(5, 800, 5); [setv(pg, q, a[q]) for q in ('zoD', 'zoO', 'zoT')]
        if k % 4 == 0: a['zoD'], a['zoO'], a['zoT'] = random.randint(1, 8), random.randint(1, 10), random.choice([5, 10]); [setv(pg, q, a[q]) for q in ('zoD', 'zoO', 'zoT')]
        net = random.random() < .7; marca(pg, 'zoI', net); e = niveles(*a.values()); t = kt(pg, 'zoKp'); v = range(4 if net else 3); al = [i for i in v if e[i] <= a['zoT'] + 1e-9]; alto = NOM[al[-1]] if al else 'Ninguno'; est.add(alto)
        mal = [i for i in v if not close(mseg(t[i])[0], e[i], 0, mseg(t[i])[1])]
        if mal or (not net) != (t[3] == 'Sin conexión') or t[4] != NOM[min(v, key=lambda i: e[i])] or t[5] != alto: bad.append((a, net, t, e, alto))
    ok(not bad and len(est) >= 4, f'simulación 3: 60 tareas en cuatro niveles, con y sin internet (tiempos, más rápido y nivel recomendado: {sorted(est)}) {bad[:1]}')
    esp = []
    for q in ['vis', 'vib', 'mod', 'par']: pg.click('#zoRes'); sel(pg, 'zoE', 'vib') if q == 'vis' else None; sel(pg, 'zoE', q); esp.append(kt(pg, 'zoKp')[5])
    ok(esp == ['Fog', 'Fog', 'Nube', 'Edge'], f'simulación 3: los cuatro ejemplos llevan a su nivel {esp}')
    # ---- simulación 4
    tab(pg, 'borde'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['boN', 'boB', 'boF', 'boT', 'boE', 'boV', 'boP', 'boH', 'boM']); (e, c0, c1) = borde(*a.values()); t = kt(pg, 'boKp'); pl = 'No cabe' if not c1 else 'Se pierden datos' if e[7] > 1e-9 else 'Sin pérdidas'; est.add(pl); sm = pg.locator('#boKp .kcard small').all_inner_texts()
        if not cmp(kv(pg, 'boKp'), e, [.0051, .00051, .0051, .0051, .00051, .0051, .0051, .0051, .0051]) or (t[8] == 'Nunca') != (e[8] is None) or [x.startswith('cabe') for x in sm[:2]] != [c0, c1] or pg.locator('#boTxt .pill').inner_text() != pl: bad.append((a, t, e, pl))
    ok(not bad and len(est) == 3, f'simulación 4: 60 equipos de borde (volumen, reducción, coste, cola, aguante, pérdidas y recuperación) {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'conectados'); bad = []
    for k in range(30):
        a = rangos(pg, ['inM', 'inK', 'inH', 'inC', 'inQ']); m, c, hh, ch, q = a.values(); pl = 'Conviene el intermediario' if m * c > m + c else 'No hace falta'
        if k == 0: [setv(pg, i, 1) for i in ('inM', 'inK')]; m = c = 1; pl = 'No hace falta'
        if not cmp(kv(pg, 'inKp'), [m * c, m + c, m * c * hh, (m + c) * hh, (m * c - m - c) * hh * ch, m, m * c * q], [0] * 7) or pg.locator('#inTxt .pill').inner_text() != pl: bad.append((a, kt(pg, 'inKp')))
    ok(not bad, f'simulación 5: 30 redes (conexiones, trabajo, ahorro, consumidor nuevo y mensajes) {bad[:1]}')
    bad = []; est = set()
    for k in range(40):
        if k % 2: rangos(pg, ['diB'])
        else: setv(pg, 'diB', 0)
        a = rangos(pg, ['diA', 'diN', 'diL']); b = pg.evaluate("+document.getElementById('diB').value"); fa, fb = 1 - a['diA'] / 100, 1 - b / 100; c = 1 - fa * fb; s_ = c * a['diN'] / 100; h_, l_ = (1 - s_) * 8760, (100 - a['diL']) * 87.6; pl = 'La nube es más fiable' if h_ <= l_ else 'Depende de internet'; est.add(pl)
        if not cmp(kv(pg, 'diKp'), [100 * c, 100 * s_, h_, l_], [.000051, .000051, .0051, .0051]) or pg.locator('#diTxt .pill').inner_text() != pl: bad.append((a, b, kt(pg, 'diKp')))
    ok(not bad and len(est) == 2, f'simulación 5: 40 disponibilidades con una y con dos líneas {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(10):
        n, hh, c = R(1, 40), R(1, 24), U(.01, .9, 3); setc(c1n=str(n), c1h=str(hh), c1c=cm(c))
        if not cmp(bolds('c1o'), [30 * n * hh * c, 720 * n * c], [.0051] * 2): bad.append(('c1', bolds('c1o')))
        G, v = U(.1, 500, 1), R(1, 900); setc(c2g=cm(G), c2v=str(v))
        if not cmp(bolds('c2o'), [G * 8e9 / (v * 1e6)], [.0051]): bad.append(('c2', bolds('c2o')))
        d = R(10, 15000); setc(c3d=str(d))
        if not cmp(bolds('c3o'), [d / 100], [.00051]): bad.append(('c3', bolds('c3o')))
        L, Dk, v, c = R(0, 300), U(.1, 3000, 1), R(1, 500), U(0, 900, 1); setc(c4l=str(L), c4d=cm(Dk), c4v=str(v), c4c=cm(c)); x = Dk * 8 / v
        if not cmp(bolds('c4o'), [x, L + x + c], [.0051] * 2): bad.append(('c4', bolds('c4o')))
        q, r = R(1, 90000), U(0, 99.9, 1); setc(c5q=str(q), c5r=cm(r)); g = q * 30 * 86400 / 1e9
        if not cmp(bolds('c5o'), [g, g * (100 - r) / 100], [.00051, .000051]): bad.append(('c5', bolds('c5o')))
        a, b = U(50, 100, 2), U(0, 100, 2); setc(c6a=cm(a), c6b=cm(b)); u = (100 - a) * (100 - b) / 1e4
        if not cmp(bolds('c6o'), [100 - 100 * u, 8760 * u], [.0000051, .00051]): bad.append(('c6', bolds('c6o')))
    for k, i in [(dict(c1h='25'), 'c1o'), (dict(c2v='0'), 'c2o'), (dict(c3d='x'), 'c3o'), (dict(c4l='-1'), 'c4o'), (dict(c5r='100'), 'c5o'), (dict(c6a='101'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 14 and not bad and figs >= 6, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'3.{c}' in todo for c in 'abcde') and 'PAU' not in todo, 'teoría: trabaja los cinco criterios (3.a a 3.e) y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    c1 = costes(3, 20, 4, 10, 1200, 10, .1, 60); n3 = [2 + 8000 / 50 + 2000, 5 + 8000 / 200 + 200, 50 + 8000 / 40 + 8]; (b1, _, _) = borde(40, 4, 50, 1, 1, 1000, 0, 0, 1); rec = 50e6 / (20000 - 2000) / 60
    exp = ['48h', '18h', '30h', '750€/mes', f'{dc(30 / 48 * 100, 1)}%', '216€', '400€', '184€/mes', f'{math.ceil(400 / 18)}usuarios', f'{c1[2]}unidades·h', f'{dc(c1[3], 2)}€', f'{dc(c1[4], 2)}€', f'{dc(c1[5], 2)}%', f'{c1[0]}unidades', f'{dc(c1[1], 2)}%', f'{dc(c1[8], 1)}meses', f'{dc(c1[6], 0)}€', f'{dc(c1[7], 0)}€']
    exp += [f'{dc(x, 1)}ms' for x in n3] + ['25ms', '500km', '8000B/s', f'{dc(b1[0], 2)}GB', f'{dc(40 * 16 / 60 + 80, 2)}B/s', f'{dc(b1[1], 3)}GB', f'{dc(b1[2], 2)}%', '72MB', f'{dc(50e6 / 2000 / 3600, 2)}h', '22MB', f'{dc(rec, 1)}min', '30', '11', '6650€', f'{dc(8760 * (1 - .98 * .999), 2)}h', f'{dc(8760 * (1 - .999 * .999), 2)}h']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); n3 = niveles(200, 500, 0, 100, 20, 40)
    exp = [f'{dc(4 * 8 * 30 * .12, 1)}€', f'{dc(4 * 720 * .12, 1)}€', '4000s', f'{dc(4000 / 60, 2)}min', '15ms', f'{dc(n3[3], 1)}ms', f'{dc(n3[2], 1)}ms', f'{dc(4800 * 2.592 / 1000, 2)}GB', f'{dc(4800 * 2.592 / 1000 * .02, 2)}GB', '99,97%', f'{dc(8760 * .0003, 2)}h']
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
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_nub_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Sistemas en la nube' in t and 'RA 3 ·' in t and '3.a a 3.e' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="nube/"]').count() == 1, 'portal de DASP: el laboratorio del RA3 está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_nub_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_nube_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'capas')
    ok(not ferr and f.locator('#zoKp .kv').count() == 6, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de sistemas en la nube de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
