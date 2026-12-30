"""Pruebas del laboratorio A.1 de Tecnología y Digitalización (src/tecd/electricidad): motor frente a modelos independientes en Python
(circuito con pilas, consumo de una regleta, tres lámparas por leyes de Kirchhoff con fracciones exactas, seis montajes de control
recorriendo los contactos, LED con serie E12 y colores, luz nocturna con LDR y transistor), copia de EducAppMotor sin editar, calculadora,
teoría, banco, ayudas, tests, retos, portal, fuentes de consulta, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8894
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BANCO = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/electricidad/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8894)
fr = lambda x: F_(str(x))
# ---------------- modelos independientes (no usan eld.js ni EducAppMotor) ----------------
MAT = {'cobre': 0, 'clavo': 0, 'papel': 0, 'grafito': 15, 'madera': None, 'goma': None, 'vidrio': None, 'plastico': None}
CLMAT = list('ccccaaaa'); SIMB = ['pi', 'la', 'in', 'pu', 're', 'mo', 'zu', 'fu']
def circuito(n, rev, m, cerrado):                  # cada pila aporta +1,5 o −1,5 V
    v = abs(sum(F_(3, 2) * (-1 if rev and k == 0 else 1) for k in range(n))); r = MAT[m]
    i = v / (15 + r) if cerrado and r is not None else F_(0); return v, r, i, i * i * 15
def estado(n, rev, m, cerrado):
    v, r, i, p = circuito(n, rev, m, cerrado); x = p / F_(3, 5)
    if not cerrado: return 'Circuito abierto'
    if r is None: return 'Aislante'
    if v == 0: return 'Se anulan'
    return 'Luce poco' if x < F_(3, 5) else 'Luce bien' if x <= F_(3, 2) else 'Demasiada luz' if x <= F_(5, 2) else 'Se funde'
VATIOS = [15, 9, 65, 100, 200, 2000, 1500, 2200]
def kirchhoff(k, V, R, sano):                      # ramas como caminos: (lámparas, [ramas del nodo]); potencial del nudo por sumas de conductancias
    V = fr(V); R = [fr(r) for r in R]; g = [1 / r if s else F_(0) for r, s in zip(R, sano)]
    if k == 's': i = V / sum(R) if all(sano) else F_(0); I = [i] * 3; tot = i
    elif k == 'p': I = [V * x for x in g]; tot = sum(I)
    elif k == 'a':                                 # nudo central u: g1(V − u) = (g2 + g3)u
        den = sum(g); u = g[0] * V / den if den and g[0] else F_(0); I = [g[0] * (V - u) if g[1] + g[2] else F_(0), g[1] * u, g[2] * u]; tot = I[0]
        if not (g[1] + g[2]): I = [F_(0)] * 3; tot = F_(0)
    else: i = V / (R[0] + R[1]) if sano[0] and sano[1] else F_(0); I = [i, i, V * g[2]]; tot = i + I[2]
    return I, [x * r for x, r in zip(I, R)], [x * x * r for x, r in zip(I, R)], tot
def camino(k, e):                                  # sigue la corriente contacto a contacto
    if k == 0: return e[0]
    if k == 1: return int(all(e))
    if k == 2: return int(any(e))
    if k == 5: return 0 if not e[0] else 1 + e[1]
    hilo = e[0]                                    # hilo 0 (arriba) o 1 (abajo) al que apunta el primer conmutador
    if k == 4: hilo = hilo ^ e[1]                  # el cruzamiento lo cambia
    return int(hilo == e[-1])
SALIDA = [['no suena', 'suena'], ['apagado', 'en marcha'], ['no suena', 'suena'], ['apagada', 'encendida'], ['apagada', 'encendida'], ['parado', 'gira a la derecha', 'gira a la izquierda']]
NOM = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]; E12 = sorted(n * 10 ** k for n in NOM for k in range(5)) + [1000000]
sube = lambda r: next(x for x in E12 if x >= r - 1e-6)
VLED = {'r': F_(18, 10), 'am': F_(2), 've': F_(21, 10), 'az': F_(3), 'bl': F_(3)}
COLOR = ['negro', 'marrón', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco']
rldr = lambda E: 10000 * (E / 10) ** -.7
def noche(E, R):                                   # divisor; si pasa de 0,7 V, lo que sobra entra en la base y el colector satura en (6 − 0,2 − 1,8)/220
    rs = rldr(E); v = 6 * rs / (R + rs)
    if v <= .7: return rs, v, 0.0
    return rs, .7, min(100 * (5.3 / R - .7 / rs), 4 / 220)
def ohmios(t):                                   # «4,7 kΩ» → 4700
    m = re.search(r'([\d.,]+)\s*(k|M)?Ω', t); return float(m.group(1).replace('.', '').replace(',', '.')) * {'k': 1e3, 'M': 1e6, None: 1}[m.group(2)] if m else None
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
SIMS = ['circuito', 'ohm', 'montajes', 'control', 'electronica', 'calculos']
# ---- la copia del motor de circuitos no se ha editado
ok(open(os.path.join(D, 'src/tecd/electricidad/educapp-motor.js'), 'rb').read() == open(os.path.join(D, 'poc/tin1-electronics/paquete/educapp-motor.js'), 'rb').read() or __import__('hashlib').sha1(open(os.path.join(D, 'src/tecd/electricidad/educapp-motor.js'), 'rb').read()).hexdigest() == '85f47d25009a06da00e3c7ef5e110cf1696160d3', 'EducAppMotor: la copia es la del paquete publicado o la 1.0.0 original, sin editar')
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9 and pg.evaluate('EducAppMotor.VERSION') == '1.0.0', 'nueve pestañas y EducAppMotor 1.0.0')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('230 V', 'Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'demostración independiente', 'no se han comparado con un montaje real')), 'inicio: aviso de los 230 V, niveles como propuesta y límites del banco virtual')
    MONT = set(re.findall(r'id:"([a-z0-9-]+)"', open(os.path.join(D, 'poc/tin1-electronics/montajes/montajes.js'), encoding='utf-8').read()))
    en = {h.split('=')[1] for h in pg.evaluate("[...document.querySelectorAll('a[href*=\"?montaje=\"]')].map(a=>a.href)") if h.startswith(BANCO)}; ok(len(en) == 6 and en <= MONT, f'los {len(en)} montajes enlazados existen en el banco {sorted(en - MONT)}')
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
    tab(pg, 'circuito'); bad = []; est = set()
    for n, rev, m, c in product((1, 2, 3, 4), (0, 1), MAT, (1, 0)):
        setv(pg, 'ciN', n); sel(pg, 'ciM', m); marca(pg, 'ciR', rev); marca(pg, 'ciS', c); pg.evaluate("document.getElementById('ciS').dispatchEvent(new Event('input',{bubbles:true}))")
        v, r, i, pw = circuito(n, rev, m, c); t = kt(pg, 'ciKp'); e = estado(n, rev, m, c); est.add(e)
        if not close(num(t[0]), float(v), 0, .051) or (r is None) != (t[1] == 'enorme') or (r is not None and num(t[1]) != 15 + r) or not close(num(t[2]), float(i) * 1000, 0, .51) or not close(num(t[3]), float(pw), 0, .0051) or pill('ciTxt') != e: bad.append((n, rev, m, c, t, e, pill('ciTxt')))
    ok(not bad and len(est) == 7, f'simulación 1: los 128 circuitos posibles (tensión, intensidad, potencia y siete diagnósticos) {sorted(est)} {bad[:1]}')
    ok(clasif('ma', CLMAT), 'simulación 1B: los ocho materiales se corrigen bien'); ok(clasif('sy', SIMB), 'simulación 1C: los ocho símbolos se corrigen bien')
    ok(not pg.evaluate("[...document.querySelectorAll('#syBox svg')].some(s=>!/^Símbolo \\d$/.test(s.getAttribute('aria-label')))"), 'simulación 1C: el texto alternativo de los símbolos no da la respuesta')
    # ---- simulación 2
    tab(pg, 'ohm'); bad = []; est = set()
    for k in range(80):
        a = rangos(pg, ['ohV', 'ohR'])
        if k % 3 == 0: a['ohR'] = random.choice([5, 10, 15, 20]); setv(pg, 'ohR', a['ohR'])
        i = fr(a['ohV']) / fr(a['ohR']); pw = i * fr(a['ohV']); e = 'Corriente pequeña' if i <= F_(1, 20) else 'Corriente normal' if i <= F_(1, 2) else 'Corriente grande'; est.add(e)
        if not cmp(kv(pg, 'ohKp'), [float(i * 1000), float(i * 2000), float(i * 500), float(pw), float(pw)], [.0051, .0051, .0051, .00051, .00051]) or pill('ohTxt') != e: bad.append((a, kt(pg, 'ohKp')))
    ok(not bad and len(est) == 3, f'simulación 2A: 80 resistencias (intensidad, proporciones, potencia y energía) {bad[:1]}')
    bad = []; est = set()
    for k in range(80):
        on = [random.random() < .45 for _ in VATIOS]
        if k < 4: on = [[0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1, 1], [0] * 8, [1, 1, 1, 0, 0, 0, 0, 0]][k]   # justo 3500 W, sobrecarga, nada y poca carga
        [marca(pg, f're{i}', x) for i, x in enumerate(on)]; a = rangos(pg, ['reH', 'reP']); P = sum(w for w, x in zip(VATIOS, on) if x); E = fr(a['reH']) * P * 30 / 1000
        e = 'Sobrecarga' if P > 3500 else 'Cerca del límite' if P > 2800 else 'Dentro del límite' if P else None; est.add(e)
        if not cmp(kv(pg, 'reKp'), [P, P / 230, float(E), float(E * fr(a['reP']))], [0, .0051, .0051, .0051]) or (pill('reTxt') != e if e else 'nada conectado' not in pg.locator('#reTxt').inner_text()): bad.append((on, a, kt(pg, 'reKp'), P))
    ok(not bad and est == {'Sobrecarga', 'Cerca del límite', 'Dentro del límite', None}, f'simulación 2B: 80 regletas (potencia, intensidad, energía, coste y aviso) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'montajes'); bad = []; vistos = set()
    for k in 'spab':
        sel(pg, 'moK', k)
        for sano in product((1, 0), repeat=3):
            for _ in range(5):
                a = rangos(pg, ['moV', 'mo1', 'mo2', 'mo3']); V, *R = a.values()
                for i, s in enumerate(sano): marca(pg, f'mf{i + 1}', not s); pg.evaluate(f"document.getElementById('mf{i + 1}').dispatchEvent(new Event('input',{{bubbles:true}}))")
                I, U, W, tot = kirchhoff(k, V, R, sano); fil = [[num(x) for x in r.split('\t')[1:]] for r in pg.locator('#moTab tbody tr').all_inner_texts()]; t = kt(pg, 'moKp'); luz = [x > 0 for x in W]
                e = 'Todo apagado' if not any(luz) else 'Todas lucen' if all(sano) else 'Una fundida' if sum(sano) == 2 else '2 fundidas'; vistos.add((k, e)); m = pg.locator('#moTxt').inner_text()
                mal = any(not cmp(f, [float(u), float(i * 1000), float(w)], [.0051, .0051, .00051]) for f, u, i, w in zip(fil, U, I, W)) or not close(num(t[1]), float(tot * 1000), 0, .0051) or not close(num(t[2]), float(sum(W)), 0, .00051)
                mal |= (t[0] != 'circuito abierto') if not tot else not close(num(t[0]), float(fr(V) / tot), 0, .0051)
                if any(luz) and not all(sano): mal |= ('siguen luciendo' in m) != (sum(luz) == sum(sano))
                if any(luz) and len({w for w in W if w}) > 1: mal |= f"La que más luce: {' y '.join(f'L{i + 1}' for i, w in enumerate(W) if w == max(W))}." not in m
                if mal or pill('moTxt') != e: bad.append((k, V, R, sano, fil, t, m))
    ok(not bad and len(vistos) >= 10, f'simulación 3: 160 montajes con todas las combinaciones de lámparas fundidas frente a Kirchhoff con fracciones {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'control'); bad = []
    for k, n in enumerate([1, 2, 2, 2, 3, 2]):
        sel(pg, 'cnK', k); fil = list(product((0, 1), repeat=n)); vis = [pg.locator(f'#cnL{x}').is_visible() for x in 'ABC']
        if vis != [i < n for i in range(3)] or pg.locator('#cnEn .niv').inner_text() != ('Base · 1.º' if k < 3 else 'Ampliación · 3.º'): bad.append((k, vis))
        for f in fil:
            [marca(pg, 'cn' + 'ABC'[i], v) for i, v in enumerate(f)]; s = SALIDA[k][camino(k, f)]
            if pg.locator('#cnSal b').inner_text() != s or not pg.locator('#cnFig svg').get_attribute('aria-label').endswith(': ' + s): bad.append((k, f, pg.locator('#cnSal').inner_text()))
        cab = [[int(x) for x in re.findall(r'^\s*(\d(?:\s+\d)*)', r)[0].split()] for r in pg.locator('#cnTab tbody tr').all_inner_texts()]
        if cab != [list(f) for f in fil]: bad.append((k, 'filas', cab))
        S_ = pg.locator('.cnP'); [S_.nth(i).select_option(str(camino(k, f))) for i, f in enumerate(fil)]; pg.click('#cnChk'); b1 = pill('cnOut')
        S_.nth(0).select_option(str(1 - min(1, camino(k, fil[0])))); limpio = pg.locator('#cnOut').inner_text() == ''; S_.nth(1).select_option(''); pg.click('#cnChk'); b2 = pill('cnOut'); r = pg.locator('.cnR').all_inner_texts()
        if b1 != f'{len(fil)} de {len(fil)}' or not limpio or b2 != f'{len(fil) - 2} de {len(fil)}' or r[:2] != ['✘', '—']: bad.append((k, b1, b2, r))
        pg.click('#cnRes'); bad += [] if pg.locator('#cnOut').inner_text() == '' and S_.nth(0).input_value() == '' else [(k, 'reinicio')]
    ok(not bad, f'simulación 4: seis montajes, todas sus combinaciones y la corrección de la tabla {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'electronica'); bad = []; est = set()
    for k in range(90):
        V = rangos(pg, ['ldV'])['ldV']; c = azar('ldC'); R = int(azar('ldR')); inv = k % 6 == 5; marca(pg, 'ldI', inv)
        if k % 3 == 0: R = random.choice([47, 100, 150, 220, 330]); sel(pg, 'ldR', R)
        if k % 10 == 0: V = float(VLED[c]) if float(VLED[c]) * 2 % 1 == 0 else 1.5
        setv(pg, 'ldV', V); sob = float(fr(V) - VLED[c]); hay = sob > 0; rec = sube(sob * 100) if hay else None
        if k % 4 == 0 and hay: pg.click('#ldBest'); R = int(pg.evaluate("document.getElementById('ldR').value"))
        i = sob / R if hay and not inv else 0; mA = i * 1000; t = kt(pg, 'ldKp')
        e = 'Al revés' if inv else 'Falta tensión' if not hay else 'No se ve' if mA < .5 - 1e-3 else 'Luce poco' if mA < 5 - 1e-3 else 'Luce bien' if mA <= 20 + 1e-9 else 'Se calienta' if mA <= 30 + 1e-9 else 'LED quemado'; est.add(e)
        mal = (hay and (not close(num(t[0]), sob, 0, .0051) or not close(num(t[1]), sob * 100, 0, .51) or not close(ohmios(t[2]), rec, 0, .6 if rec < 1000 else 6))) or (not hay and t[:3] != ['—'] * 3)
        if mal or not close(num(t[3]), mA, 0, .011) or not close(num(t[4]), i * i * R * 1000, 0, .11) or pill('ldTxt') != e or (k % 4 == 0 and hay and R != max(47, rec)) or pg.locator('#ldBest').is_disabled() == hay: bad.append((V, c, R, inv, t, mA, e, pill('ldTxt')))
        s = str(R); tx = pg.locator('#ldFig2 text').all_text_contents()
        if tx[:4] != [COLOR[int(s[0])], COLOR[int(s[1])], COLOR[len(s) - 2], 'dorado'] or ohmios(tx[4]) != R: bad.append(('bandas', R, tx))
    ok(not bad and len(est) == 7, f'simulación 5A: 90 LED (resistencia, E12, intensidad, potencia, siete diagnósticos y bandas) {sorted(est)} {bad[:1]}')
    bad = []; est = set()
    for k in range(90):
        z = rangos(pg, ['noE'])['noE']; R = int(azar('noR')); E = float(dc(10 ** z, 1 if 10 ** z < 100 else 0).replace(',', '.')); rs, vb, i = noche(E, R); t = kt(pg, 'noKp'); E0 = 10 * (.7 * R / 5.3 / 10000) ** (-1 / .7)
        e = 'Apagada' if i <= .0005 else 'Luce poco' if i < .005 else 'Encendida'; est.add(e)
        if abs(i - .0005) < 2e-5 or abs(i - .005) < 2e-5: continue
        if not close(ohmios(t[0]), rs, 0, 6 if rs >= 1000 else .006) or not close(num(t[1]), vb, 0, .0061) or not close(num(t[2]), i * 1000, 0, .02) or not close(num(t[3]), E0, 0, .051) or pill('noTxt') != e or (E > E0 * 1.02 and i): bad.append((E, R, t, rs, vb, i, E0, e))
    ok(not bad and len(est) == 3, f'simulación 5B: 90 luces nocturnas (LDR, base, intensidad y luz de encendido) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        for q, lab in (('I', ['Tensión (V)', 'Resistencia (Ω)']), ('V', ['Resistencia (Ω)', 'Intensidad (mA)']), ('R', ['Tensión (V)', 'Intensidad (mA)'])):
            a, b = U(1, 90, 1), U(5, 500, 1); sel(pg, 'c1q', q); setc(c1a=cm(a), c1b=cm(b)); e = {'I': a / b * 1000, 'V': a * b / 1000, 'R': a / (b / 1000)}[q]
            if not cmp(bolds('c1o'), [e], [.00051]) or [out('c1La'), out('c1Lb')] != lab: bad.append(('c1', q, a, b, out('c1o')))
        v, i = U(1, 240, 1), U(.1, 12, 2); setc(c2v=cm(v), c2i=cm(i)); bad += [] if cmp(bolds('c2o'), [v * i, v / i], [.00051, .00051]) else [('c2', out('c2o'))]
        w, h_, d, e = R_(5, 2500), U(0, 24, 1), R_(1, 60), U(.05, .4, 2); setc(c3p=str(w), c3h=cm(h_), c3d=str(d), c3e=cm(e)); E = fr(w) * fr(h_) * d / 1000
        if not cmp(bolds('c3o'), [float(E), float(E * fr(e))], [.00051, .0051]): bad.append(('c3', out('c3o')))
        r = [R_(5, 900) for _ in range(3)]; setc(c4a=str(r[0]), c4b=str(r[1]), c4c=str(r[2])); bad += [] if cmp(bolds('c4o'), [sum(r), float(1 / sum(F_(1, x) for x in r))], [0, .00051]) else [('c4', out('c4o'))]
        V, f, i = U(1.5, 12, 1), U(1.6, 3.4, 1), U(2, 25, 1); setc(c5v=cm(V), c5f=cm(f), c5i=cm(i)); s_ = float(fr(V) - fr(f))
        if s_ > 0: bad += [] if cmp(bolds('c5o'), [s_ / i * 1000, sube(s_ / i * 1000), s_ / sube(s_ / i * 1000) * 1000], [.0051, 0, .0051]) else [('c5', out('c5o'))]
        else: bad += [] if 'no luce' in out('c5o') else [('c5', out('c5o'))]
        a, b, m = R_(1, 9), R_(0, 9), R_(0, 6); tol = random.choice([1, 5, 10]); sel(pg, 'c6a', a); sel(pg, 'c6b', b); sel(pg, 'c6m', m); sel(pg, 'c6t', tol); r = int(f'{a}{b}' + '0' * m)
        if not cmp(bolds('c6o'), [r, r * (100 - tol) / 100, r * (100 + tol) / 100], [0, .0051, .0051]): bad.append(('c6', out('c6o')))
    for k, i in [(dict(c1a='0'), 'c1o'), (dict(c2i='x'), 'c2o'), (dict(c3h='25'), 'c3o'), (dict(c4b='-3'), 'c4o'), (dict(c5i=''), 'c5o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = []
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; niv.append(pg.locator('#teoriaApp p.muted .niv').first.inner_text() if pg.locator('#teoriaApp p.muted .niv').count() else '')
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 12, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv[1:14] == [{'1': 'Base · 1.º', '3': 'Ampliación · 3.º'}[x] for x in '1111113313331'] and 'Saber A.06' in todo and 'PAU' not in todo and '112' in todo, f'teoría: cada apartado indica su nivel, no nombra la PAU y da el teléfono de emergencias {niv}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); par = lambda *r: 1 / sum(F_(1, x) for x in r)
    def kk(*a): return kirchhoff(*a, (1, 1, 1))
    txt = abre('mixtos'); I, U_, _, tot = kk('a', 8, [20, 30, 60]); exp = [f'={int(par(30, 60))}Ω', f'={int(20 + par(30, 60))}Ω', f'={D_(tot)}A', f'={int(U_[0])}V', f'{D_(I[1] * 1000, 1)}mA', f'{D_(I[2] * 1000, 1)}mA']; miss = [x for x in exp if x not in txt]; ok(not miss, f'teoría: el ejemplo del circuito mixto sale de Kirchhoff {miss}')
    txt = abre('potencia'); ok(D_(2000 * .1 / 1000) == D_(100 * 2 / 1000) == '0,2' and dc(9 * 22 / 1000, 1) == '0,2' and txt.count('0,2kWh') == 3 and 2000 + 2200 > 3500, 'teoría: los tres consumos de la tabla valen 0,2 kWh')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); c12 = circuito(4, 0, 'grafito', 1); s31, p31, m32 = kk('s', 6, [20] * 3), kk('p', 6, [20] * 3), kk('a', 9, [10, 30, 60]); luz4 = sum(camino(4, f) for f in product((0, 1), repeat=3))
    exp = [f'={D_(circuito(2, 0, "cobre", 1)[2] * 1000)}mA', f'={D_(c12[2] * 1000)}mA', f'={D_(circuito(4, 0, "cobre", 1)[2] * 1000)}mA', f'={D_(F_(4500, 24))}mA', f'={D_(F_(9000, 24))}mA', f'={D_(9 / F_(45, 240))}Ω', f'={D_(3500 / 230)}A', '3565W', f'={1500 * 90 // 1000}kWh', f'={D_(135 * .2)}€',
           f'={D_(s31[3] * 1000)}mA', f'={D_(s31[1][0])}V', f'={D_(p31[0][0] * 1000)}mA', f'total{D_(p31[3] * 1000)}mA', f'={D_(9 / m32[3])}Ω', f'={D_(m32[3] * 1000)}mA', f'={D_(m32[1][1])}V', f'={D_(m32[0][1] * 1000)}mA', f'={D_(m32[0][2] * 1000)}mA',
           f'En{sum(camino(2, f) for f in product((0, 1), repeat=2))}:', f'En{sum(camino(1, f) for f in product((0, 1), repeat=2))}:', f'En{luz4}', f'{D_(6.9 / .01)}Ω→{sube(690)}Ω', f'={D_(6900 / 820)}mA', 'gris,rojoymarrón', f'={D_(6 / 23)}V', f'={D_(6 * 50 / 72)}V']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and c12[3] / F_(3, 5) == 1 and estado(4, 0, 'cobre', 1) == 'Se funde' and (camino(4, (1, 0, 0)), camino(4, (1, 1, 0))) == (0, 1), f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); s3, p3 = kk('s', 6, [30] * 3), kk('p', 6, [30] * 3); exp = [f'={D_(F_(6000, 30))}mA', f'={D_(50 * .09)}V', f'={D_(s3[3] * 1000, 1)}mA', f'cadauna,{D_(s3[1][0])}V', f'total:{D_(p3[3] * 1000)}mA', '=90kWh', '=18€', f'=600Ω→secomprade{sube(600)}Ω', f'pasan{D_(6000 / 680, 1)}mA']
    miss = [x for x in exp if x not in txt]; ok(not miss and p3[3] / s3[3] == 9, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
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
    def mA(x): return float(x) * 1000
    CASOS = [('circuito', 2, lambda a: (a[0] + a[1], a[2] / (a[0] + a[1]) * 1000)), ('ohm', 1, lambda a: (a[0] * a[1] * a[2] / 1000, a[0] * a[1] * a[2] / 1000 * a[3])), ('montajes', 0, lambda a: (mA(kirchhoff('s', a[3], a[:3], (1, 1, 1))[3]), float(kirchhoff('s', a[3], a[:3], (1, 1, 1))[1][0]))),
             ('montajes', 2, lambda a: (a[3] / float(kirchhoff('a', a[3], a[:3], (1, 1, 1))[3]), mA(kirchhoff('a', a[3], a[:3], (1, 1, 1))[3]))), ('control', 2, lambda a: (int(a[0] == a[1]), int((a[0] == a[1]) != (a[2] % 2 == 1)))), ('electronica', 0, lambda a: ((a[1] - a[0]) / a[2] * 1000, sube((a[1] - a[0]) / a[2] * 1000)))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); tx = re.sub(r'<span class="niv.*?</span>', '', c['t']); a = n1(re.sub(r'E12|<[^>]+>', '', tx)); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 72, f'retos: 72 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_ele_{t}.png'), full_page=True)
    # ---- portal y fuentes de consulta
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts(); cuerpo = pg.locator('body').inner_text()
    ok(any('Electricidad y electrónica básica' in t and '3.1 y 3.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="electricidad/"]').count() == 1, 'portal de TECD: el laboratorio de electricidad está disponible')
    cons = json.load(open(os.path.join(D, 'src/tecd/consulta.json'), encoding='utf-8'))['referencias']; ok(len(cons) == 7 and all(pg.locator(f'a[href="{c["url"]}"]').count() == 1 for c in cons) and '1.º y 3.º' in cuerpo and 'propuesta de trabajo' in cuerpo, 'portal de TECD: cursos 1.º y 3.º, niveles como propuesta y siete fuentes de consulta')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_ele_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_electricidad_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'montajes')
    ok(not ferr and f.locator('#moTab tbody tr').count() == 3, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de electricidad y electrónica básica de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
