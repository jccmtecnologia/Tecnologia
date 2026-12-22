"""Pruebas del laboratorio RA2 de Digitalización aplicada a los sectores productivos (src/dasp/habilitadoras):
motor frente a modelos independientes en Python (mapa de tecnologías e informe; nodo IIoT con cinco comunicaciones; fabricación
aditiva, lote de equilibrio y repuestos; célula con cobot y distancia de separación; variador y pago por uso), calculadora,
teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8883
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/habilitadoras/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(2665)
# ---------------- modelos independientes (no usan thd.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
CASOS = 'iiot bda ia nub g5 cob adi gem rax blo'.split()
OBJ = {'ave': 'iiot bda ia gem rax', 'lan': 'adi gem nub rax', 'ene': 'iiot bda ia gem adi', 'erg': 'cob rax gem', 'ser': 'iiot nub bda g5 rax', 'tra': 'iiot blo nub bda'}
COM = {'cab': ('Cable Ethernet', 100, 1e8, 0, 0), 'wifi': ('Wifi', 50, 2e7, 200, 2), 'ble': ('Bluetooth de baja energía', 50, 2.5e5, 10, .1), 'lora': ('LoRaWAN', 3000, 5000, 40, .05), 'movil': ('Red móvil para IoT', 10000, 5e4, 150, 5)}
def nodo(c, R, DD, T, Q, u, Is, cable):
    n, al, v, i, t0 = COM[c]; seg = 60 * T; aire = DD / (v / 8); on = t0 + aire
    sirve = R <= al and on <= seg and (c != 'cab' or cable) and (c != 'lora' or (DD <= 200 and aire / seg <= .01))
    if c == 'cab': return dict(aire=aire, on=on, uA=None, h=None, ok=sirve)
    x = min(on, seg); uA = (1000 * i * x + Is * max(0, seg - on)) / seg
    return dict(aire=aire, on=on, uA=uA, h=1000 * Q * u / 100 / uA, ok=sirve)
DEN = {'pla': 1.24, 'pa': 1.01, 'al': 2.7, 'ac': 7.9}
def aditiva(V, mat, p, q, ch, U, cu, n, w):
    g = V * DEN[mat]; ca = 1.05 * g * p / 1000 + V * ch / q
    return dict(g=g, t=V / q, ca=ca, cc=(U + cu * n) / n, eq=U / (ca - cu) if ca > cu else None, lote=min(ca * n, U + cu * n), ra=.05 * g * n / 1000, rc=w / 100 * g * n / 1000, adi=ca * n <= U + cu * n)
def celula(A, B, k, c, H, e, Dd):
    s = 36 * H * e; solo = A + B; cob = max(A, B * k) + c
    return [solo, cob, math.floor(s / solo + 1e-9), math.floor(s / cob + 1e-9), s / Dd, (solo / cob - 1) * 100]
def separa(vh, vr, Tr, Ts, C, d):
    S = vh * (Tr + Ts) + vr * (Tr + Ts / 2) + C; return [vh * (Tr + Ts), vr * Tr, vr * Ts / 2, S, max(0, (d - C - vh * (Tr + Ts)) / (Tr + Ts / 2))]
def ventila(P, h1, h2, f, dias, eur, fe):
    f /= 100; a, b = P * (.6 + .4 * f), P * f ** 3 / .96; E0 = dias * (h1 * P + h2 * a); E1 = dias * (h1 * P / .96 + h2 * b)
    return [a, b, E0, E1, E0 - E1, (E0 - E1) * eur, (E0 - E1) * fe / 1000]
def servicio(CE, PV, q, f, cm, M):
    m = q * f - cm; return [PV - CE, q * f, m, CE / m if m > 0 else None, PV / m if m > 0 else None, m * M - CE, PV + cm * M, q * f * M]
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
SIMS = ['mapa', 'iiot', 'aditiva', 'cobots', 'mercados', 'calculos']
DUR = {'h': 1, 'días': 24, 'años': 8760}
def horas(t):   # «12,3 h», «45,6 días» o «7,86 años» → horas y tolerancia del redondeo
    u = t.split()[-1]; return num(t) * DUR[u], DUR[u] * (.0051 if u == 'años' else .051)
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
    tab(pg, 'mapa'); ok(clasif('ma', CASOS, 10), 'simulación 1: las diez necesidades se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    TX = pg.evaluate("Object.fromEntries(Object.entries(THD.TEC).map(([k,t])=>[k,t.n]))"); bad = []; comp = 0
    ok(list(TX) == CASOS and pg.evaluate("Object.values(THD.TEC).every(t=>['n','c','p','g','l'].every(k=>t[k]&&t[k].length>3))"), 'simulación 1: diez tecnologías con características, planta, negocio y límites')
    for k in range(40):
        o = random.choice(list(OBJ)); sel(pg, 'inObj', o); s = random.sample(OBJ[o].split(), random.randint(2, 3)) if k % 3 == 0 else [t for t in CASOS if random.random() < .35]
        [marca(pg, 'in_' + t, t in s) for t in CASOS]; emp = random.choice(['', 'ab', 'Talleres <b>X</b> & Cía']); con = random.choice(['', 'Bien.', 'En la planta habrá menos paradas y en el negocio se cumplirán mejor los plazos de entrega a los clientes.', 'x' * 100, 'La planta mejora su ritmo de trabajo, reduce los rechazos y evita las paradas largas de los lunes.'])
        pg.fill('#inEmp', emp); pg.fill('#inCon', con); rel = len(set(s) & set(OBJ[o].split())); lw = con.lower()
        e = [len(emp) >= 3, 2 <= len(s) <= 4, bool(s) and rel == len(s), len(con) >= 80, 'planta' in lw and any(w in lw for w in ('negocio', 'cliente', 'oficina', 'venta'))]; g = kt(pg, 'inKp'); comp += all(e)
        if g != [str(len(s)), f'{rel} de {len(s)}', f'{sum(e)} de 5'] or pg.locator('#inLis .edok').count() != sum(e) or pg.locator('#inDoc tbody tr').count() != len(s) or (emp.startswith('T') and ('<b>X</b>' not in pg.locator('#inDoc h3').inner_text() or pg.locator('#inDoc h3 b').count())): bad.append((o, s, emp, con[:20], g, e))
    ok(not bad and comp, f'simulación 1: 40 informes (tecnologías, relación con el objetivo, cinco condiciones, tabla y texto escapado; {comp} completos) {bad[:1]}')
    pg.click('#inCop'); pg.wait_for_timeout(150); ok('opia' in pg.locator('#inMsg').inner_text(), 'simulación 1: el botón de copiar informa del resultado')
    pg.click('#inRes'); ok(kt(pg, 'inKp')[0] == '0' and pg.evaluate("document.getElementById('inCon').value") == '' and not [k for k in pg.evaluate('Object.values(localStorage)') if 'Talleres' in k], 'simulación 1: vaciar borra el informe y no queda nada guardado en el navegador')
    # ---- simulación 2
    tab(pg, 'iiot'); bad = []; mej = set()
    for k in range(60):
        a = rangos(pg, ['ioR', 'ioD', 'ioT', 'ioQ', 'ioU', 'ioI']); cable = random.random() < .3
        if k % 2: a['ioR'] = random.randrange(5, 111, 5); setv(pg, 'ioR', a['ioR'])
        marca(pg, 'ioC', cable); c = random.choice(list(COM)); sel(pg, 'ioS', c); N = {x: nodo(x, *a.values(), cable) for x in COM}; e = N[c]; g = kv(pg, 'ioKp'); t = kt(pg, 'ioKp')
        val = [x for x in COM if N[x]['ok']]; m = 'cab' if 'cab' in val else max(val, key=lambda x: N[x]['h']) if val else None; mej.add(m); tb = pg.locator('#ioTab tbody tr').all_inner_texts()
        h, th = horas(t[4]) if e['h'] else (None, 0)
        if not cmp(g, [e['aire'] * 1000, e['on'], 1440 / a['ioT'], e['uA']], [.00051, .00051, .051, .0051]) or (e['h'] is None) != (t[4] == 'Sin batería') or (e['h'] and not close(h, e['h'], 0, th)) or t[5] != ('Sí' if e['ok'] else 'No') \
           or [('recomendada' in x) for x in tb] != [x == m for x in COM] or [(' sirve' in x.replace('\t', ' ') or 'recomendada' in x) for x in tb] != [N[x]['ok'] for x in COM]: bad.append((a, cable, c, t, e, m, tb))
    ok(not bad and len(mej) >= 4, f'simulación 2: 60 nodos en cinco comunicaciones (aire, encendido, corriente, autonomía, viabilidad y recomendada: {sorted(map(str, mej))}) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'aditiva'); bad = []; gan = set()
    for k in range(40):
        mt = random.choice(list(DEN)); sel(pg, 'adM', mt); a = rangos(pg, ['adV', 'adP', 'adQ', 'adH', 'adU', 'adC', 'adN', 'adW', 'reR', 'reV', 'reH', 'reD'])
        e = aditiva(a['adV'], mt, a['adP'], a['adQ'], a['adH'], a['adU'], a['adC'], a['adN'], a['adW']); g = kv(pg, 'adKp'); t = kt(pg, 'adKp'); gan.add(e['adi'])
        if not cmp(g[:4] + [None] + g[5:], [e['g'], e['t'], e['ca'], e['cc'], None, e['lote'], e['ra'], e['rc']], [.0051] * 6 + [.00051] * 2) or (t[4] == 'Siempre aditiva') != (e['eq'] is None) or (e['eq'] and not close(g[4], e['eq'], 0, .051)) or ('Aditiva' == pg.locator('#adTxt .pill').inner_text()) != e['adi']: bad.append((a, mt, g, e))
        i = a['reR'] * a['reV']; al = i * a['reH'] / 100; dg = a['reD'] * e['ca']
        if not cmp(kv(pg, 'reKp'), [i, al, dg, al - dg], [.0051] * 4): bad.append((a, kv(pg, 'reKp'), i, al, dg))
    ok(not bad and len(gan) == 2, f'simulación 3: 40 piezas (masa, tiempo, costes, equilibrio, residuos y repuestos digitales) {bad[:1]}')
    pg.click('#adRes'); ok(close(kv(pg, 'adKp')[4], 306.6), 'simulación 3: ejemplo con equilibrio en 306,6 piezas')
    # ---- simulación 4
    tab(pg, 'cobots'); bad = []; est = set()
    for k in range(40):
        a = rangos(pg, ['coA', 'coB', 'coK', 'coC', 'coH', 'coE', 'coD']); e = celula(*a.values()); t = kt(pg, 'coKp'); x = a['coB'] * a['coK']; w = 'Equilibrado' if abs(a['coA'] - x) < 1e-9 else 'La persona' if a['coA'] > x else 'El cobot'
        pl = 'No mejora' if e[1] >= e[0] else 'Cumple la demanda' if e[1] <= e[4] else 'No llega a la demanda'; est.add(pl)
        if not cmp(kv(pg, 'coKp'), e, [.051, .051, 0, 0, .0051, .0051]) or t[6] != w or pg.locator('#coTxt .pill').inner_text() != pl: bad.append((a, t, e, w, pl))
    ok(not bad and len(est) == 3, f'simulación 4: 40 células (ciclos, producción, takt, mejora, cuello de botella y aviso) {bad[:1]}')
    bad = []; est = set()
    for k in range(40):
        a = rangos(pg, ['seH', 'seR', 'seT', 'seS', 'seC', 'seD'])
        if a['seT'] + a['seS'] == 0: continue
        e = separa(*a.values()); pl = 'Distancia suficiente' if a['seD'] >= e[3] - 1e-9 else 'Reducir velocidad' if e[4] > 0 else 'Parar'; est.add(pl)
        if not cmp(kv(pg, 'seKp'), e, [.051] * 5) or pg.locator('#seTxt .pill').inner_text() != pl: bad.append((a, kv(pg, 'seKp'), e, pl))
    ok(not bad and len(est) == 3, f'simulación 4: 40 distancias de separación y velocidad máxima {bad[:1]}')
    setv(pg, 'seT', 0); setv(pg, 'seS', 0); ok(not BAD.search(pg.locator('#cobots').text_content()), 'simulación 4: con reacción y frenado nulos no aparecen valores no válidos')
    # ---- simulación 5
    tab(pg, 'mercados'); bad = []
    for k in range(40):
        a = rangos(pg, ['veP', 've1', 've2', 'veF', 'veN', 'veE', 'veC']); a['ve2'] = min(a['ve2'], 24 - a['ve1']); e = ventila(*a.values())
        if not cmp(kv(pg, 'veKp'), e, [.00051, .00051, .51, .51, .51, .0051, .00051]) or ('No ahorra' in pg.locator('#veTxt').inner_text()) != (e[4] <= 0): bad.append((a, kv(pg, 'veKp'), e))
    ok(not bad, f'simulación 5: 40 ventiladores (potencias, energía, ahorro, euros y emisiones; nunca más de 24 h) {bad[:1]}')
    bad = []; est = set()
    for k in range(40):
        a = rangos(pg, ['svC', 'svP', 'svQ', 'svF', 'svM', 'svT']); e = servicio(*a.values()); t = kt(pg, 'svKp'); pl = 'No interesa' if e[4] is None else 'Interesa el servicio' if e[5] > e[0] + 1e-9 else 'Interesa vender'; est.add(pl)
        if not cmp(kv(pg, 'svKp'), e, [.0051] * 8) or (t[3] == 'Nunca') != (e[3] is None) or pg.locator('#svTxt .pill').inner_text() != pl: bad.append((a, t, e, pl))
    ok(not bad and len(est) >= 2, f'simulación 5: 40 contratos (venta, margen, recuperación, resultado y coste para el cliente) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(10):
        Q, i0, i1, t, T_ = R(100, 9000), R(0, 200), R(5, 250), U(.05, 10, 2), R(20, 3600); setc(c1q=str(Q), c1r=str(i0), c1i=str(i1), c1t=cm(t), c1p=str(T_)); im = (1000 * i1 * t + i0 * (T_ - t)) / T_ / 1000
        if not cmp(bolds('c1o'), [im, Q / im, Q / im / 24], [.0000051, .051, .0051]): bad.append(('c1', bolds('c1o')))
        d, v, n = R(1, 2000), R(300, 250000), R(1, 3000); setc(c2d=str(d), c2v=str(v), c2n=str(n)); x = 8 * d / v
        if not cmp(bolds('c2o'), [1000 * x, n * x, n * x / 864], [.00051, .00051, .000051]): bad.append(('c2', bolds('c2o')))
        u, c = R(100, 30000), U(0, 20, 2); a_ = round(c + U(.5, 60, 2), 2); setc(c3u=str(u), c3a=cm(a_), c3c=cm(c)); n = u / (a_ - c)
        if not cmp(bolds('c3o'), [n, n * a_], [.0051] * 2): bad.append(('c3', bolds('c3o')))
        V, de, q, pr = U(1, 300, 1), U(.9, 8, 2), U(2, 100, 1), R(10, 400); setc(c4v=cm(V), c4d=cm(de), c4q=cm(q), c4p=str(pr))
        if not cmp(bolds('c4o'), [V * de, V * de * pr / 1000, V / q], [.0051, .00051, .00051]): bad.append(('c4', bolds('c4o')))
        P_, f_, h_ = U(.5, 90, 1), R(10, 100), R(10, 8000); setc(c5p=cm(P_), c5f=str(f_), c5h=str(h_)); x = P_ * (f_ / 100) ** 3
        if not cmp(bolds('c5o'), [x, x * h_, 100 - f_ ** 3 / 1e4], [.000051, .0051, .0051]): bad.append(('c5', bolds('c5o')))
        vh, vr, tr, ts, C = R(500, 2000), R(0, 3000), U(0, .5, 2), U(0, 1, 2), R(0, 900); setc(c6h=str(vh), c6v=str(vr), c6r=cm(tr), c6s=cm(ts), c6c=str(C))
        if not cmp(bolds('c6o'), [separa(vh, vr, tr, ts, C, 0)[3]] if tr + ts else [C], [.0051]): bad.append(('c6', bolds('c6o')))
    for k, i in [(dict(c1t='99999'), 'c1o'), (dict(c2v='0'), 'c2o'), (dict(c3u='x'), 'c3o'), (dict(c4q='0'), 'c4o'), (dict(c5f='120'), 'c5o'), (dict(c6h='-1'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    setc(c3u='1000', c3a='2', c3c='3'); bad += [] if 'cualquier lote' in out('c3o') else ['c3 siempre aditiva']
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 15 and not bad and figs >= 7, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'2.{c}' in todo for c in 'abcdefg') and 'PAU' not in todo, 'teoría: trabaja los siete criterios (2.a a 2.g) y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    def ent(x): return f'{int(x)}'
    i1, i2 = (40 * .5 + .008 * 899.5) / 900, (40 * .5 + .008 * 59.5) / 60; A = aditiva(30, 'al', 90, 15, 12, 6000, 4, 100, 0); ce = celula(40, 35, 1.4, 5, 8, 90, 450); se = separa(1600, 800, .1, .2, 150, 700); ve = ventila(22, 8, 16, 50, 250, .16, 0); sv = servicio(12000, 17000, 10000, .06, 150, 60)
    exp = ['2de5', f'{dc(2080 / i1 / 8760, 2)}años', f'{dc(2080 / i2 / 24, 2)}días', f'{dc(8 * 100 / 5000 * 1000, 0)}ms', f'{dc(.16 / .01, 0)}s', f'{dc(A["g"], 1)}g', f'{dc(A["t"], 1)}h', f'{dc(A["ca"], 2)}€', f'{dc(A["eq"], 2)}piezas', f'{dc(6400 - A["lote"], 2)}€',
           '18000€', '3600€/año', '1400€/año', '2200€/año', f'{ent(ce[0])}s', f'{ent(ce[1])}s', f'{ce[2]}', f'{ce[3]}piezas', f'{dc(ce[4], 2)}s', f'{dc(se[3], 1)}mm', f'{dc(se[4], 1)}mm/s', f'{dc(ve[0], 2)}kW', f'{dc(ve[1], 3)}kW', f'{dc(ve[2], 0)}kWh', f'{dc(ve[3], 0)}kWh', f'{dc(ve[4], 0)}kWh', f'{dc(ve[4] / ve[2] * 100, 2)}%', f'{dc(ve[5], 2)}€/año',
           f'{ent(sv[2])}€/mes', f'{dc(sv[3], 2)}meses', f'{dc(sv[4], 2)}meses', f'{ent(sv[5])}€', f'{ent(sv[0])}€']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); i1 = (40 * .5 + .01 * 599.5) / 600; ce = celula(25, 30, 1.2, 4, 8, 90, 100)
    exp = [f'{dc(1920 / i1 / 8760, 2)}años', '80ms', f'{math.floor(4000 / 13.05)}piezas', f'{ent(ce[1])}s', f'{dc(ce[5], 1)}%', f'{ent(separa(1600, 1000, .1, .3, 200, 0)[3])}mm', f'{dc(.6 ** 3 * 100, 1)}%', '24meses', f'{dc(26000 / 750, 2)}meses']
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
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_thd_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Tecnologías habilitadoras' in t and 'RA 2 ·' in t and '2.a a 2.g' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="habilitadoras/"]').count() == 1, 'portal de DASP: el laboratorio del RA2 está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_thd_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_habilitadoras_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'iiot')
    ok(not ferr and f.locator('#ioKp .kv').count() == 6, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de tecnologías habilitadoras de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
