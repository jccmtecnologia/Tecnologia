"""Pruebas del laboratorio C de Proyectos de Robótica (src/pror/electronica): motor frente a modelos independientes en Python
(conversión analógico-digital y frecuencia aparente, LED con serie E12 y colores, divisor con LDR y NTC, umbral con histéresis
a partir de las lecturas en pantalla, transistor como interruptor, tablas de verdad), calculadora, teoría, banco, ayudas, tests,
retos, portal, fuentes de consulta, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8888
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BANCO = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/electronica/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8222)
# ---------------- modelos independientes (no usan elr.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
SENAL = 'adadadad'; SIMB = ['re', 'le', 'tr', 'ld', 'pu', 'di', 'mo', 'co']; AVERIA = ['inv', 'flo', 'gnd', 'sin', 'dio', 'cor']
NOM = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]; E12 = sorted(n * 10 ** k for n in NOM for k in range(5)) + [1000000]
sube = lambda r: next(x for x in E12 if x >= r - 1e-6)
baja = lambda r: ([x for x in E12 if x <= r + 1e-6] or [10])[-1]
VLED = {'r': F_(18, 10), 'am': F_(2), 've': F_(21, 10), 'az': F_(3), 'bl': F_(3)}
COLOR = ['negro', 'marrón', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco']
fr = lambda x: F_(str(x))                        # fracciones exactas: el código no depende de la coma flotante
def codigo(v, vr, n): return min(2 ** n - 1, max(0, math.floor(fr(v) * 2 ** n / fr(vr))))
def rsens(s, x): return 10000 * (x / 10) ** -.7 if s == 'ldr' else 10000 * math.exp(3950 / (x + 273.15) - 3950 / 298.15)
def medio(rs, r, p): return 5 * (r if p == 'ab' else rs) / (r + rs)
def lec(v): return min(1023, int(v * 1024 / 5 + 1e-9))
EXT = {'ldr': (500, 5), 'ntc': (40, 10)}
def mejor(s):                                    # máximo analítico: la media geométrica de los extremos; se comprueba contra sus dos vecinos de la serie
    a, b = (rsens(s, x) for x in EXT[s]); g = math.sqrt(a * b); d = lambda r: abs(medio(a, r, 'ab') - medio(b, r, 'ab')); return max((baja(g), sube(g)), key=d)
def histeresis(L, U, H, modo):
    est, out = False, []
    for v in L:
        if modo == 'm': est = (v < U + H) if est else (v < U)
        else: est = (v > U - H) if est else (v > U)
        out.append(est)
    return out
cambios = lambda e: sum(a != b for a, b in zip(e, e[1:]))
def npn(V, I, Rb, g, vp):
    Rm = V / I; ib = (vp - .7) / Rb; isat = (V - .2) / Rm; ic = min(isat, g * ib); vm = ic * Rm; return dict(ib=ib, isat=isat, ic=ic, vm=vm, vce=V - vm, P=(V - vm) * ic, rec=baja((vp - .7) * g / (3 * isat)), sat=g * ib >= isat - 1e-12)
PUERTA = {'and': lambda x, y: x and y, 'or': lambda x, y: x or y, 'nand': lambda x, y: not (x and y), 'nor': lambda x, y: not (x or y), 'xor': lambda x, y: x != y}
FILAS = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
def circuito(o1, o2, na, nb, nc, f): return int(bool(PUERTA[o2](PUERTA[o1](bool(f[0]) != na, bool(f[1]) != nb), bool(f[2]) != nc)))
MISION = [lambda a, b, c: a == 1 and b == 0 and c == 0, lambda a, b, c: c == 1 and a + b > 0, lambda a, b, c: c == 1 or a != b, lambda a, b, c: c == 1 or a == 0 or b == 0]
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
SIMS = ['senales', 'led', 'sensor', 'motor', 'logica', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    poc = pg.locator('#inicio .poc').inner_text(); ok(all(x in poc for x in ('demostración independiente', 'LED, sensores, transistores y motores', 'opcional', 'no se ha probado con una placa real', 'Chrome o Edge', 'solo lee')) and 'no calcula LED' not in poc and pg.locator(f'#inicio .poc a[href="{BANCO}"]').count() == 1, 'inicio: enlace al banco virtual con lo que calcula y sus avisos (piezas ideales, sin probar con placa real, navegador y solo lectura)')
    def montajes(s): return {h.split('=')[1] for h in pg.evaluate(f"[...document.querySelectorAll('{s} a[href*=\"?montaje=\"]')].map(a=>a.href)") if h.startswith(BANCO + '?montaje=')}
    MONT = re.findall(r'id:"((?:pror|arduino)-[a-z-]+)"', open(os.path.join(D, 'poc/tin1-electronics/montajes/montajes.js'), encoding='utf-8').read())
    en = {k: montajes('#' + k) for k in ('led', 'sensor', 'motor')}
    ok(en == {'led': {'pror-led', 'pror-led-inverso', 'pror-led-paralelo'}, 'sensor': {'pror-ldr', 'pror-ntc', 'pror-potenciometro', 'pror-pulsador'}, 'motor': {'pror-transistor', 'pror-sin-masa'}}, f'simulaciones 2, 3 y 4: enlazan sus montajes del banco {en}')
    pg.evaluate("window.__goTheory('simulacion')"); pg.wait_for_timeout(50); en = montajes('#teoriaApp'); ok(len(MONT) == 17 and en == set(MONT), f'teoría: enlaza los nueve montajes pror-* y los ocho arduino-* que existen en el banco {sorted(set(MONT) ^ en)}')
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
    tab(pg, 'senales'); ok(clasif('sn', list(SENAL)), 'simulación 1: las ocho señales se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []; est = set()
    for k in range(70):
        a = rangos(pg, ['adV', 'adN']); vr = float(azar('adR')); v, n = a['adV'], a['adN']
        if k % 10 == 0: v = vr; setv(pg, 'adV', v)
        t = kt(pg, 'adKp'); c = codigo(v, vr, n); q = vr / 2 ** n; pl = 'Fuera de rango' if v > vr else 'Escalones enormes' if q > .1 else 'Lectura válida'; est.add(pl)
        if not cmp(kv(pg, 'adKp')[:3], [2 ** n, q * 1000, c], [0, .00051, 0]) or t[3] != format(c, f'0{n}b') or not close(num(t[4]), c * q, 0, .000051) or not close(num(t[5]), (v - c * q) * 1000, 0, .0051) or pill('adTxt') != pl: bad.append((v, vr, n, t, c))
    ok(not bad and len(est) == 3, f'simulación 1B: 70 lecturas (escalón, código exacto con fracciones, binario, tensión y error) {bad[:1]}')
    bad = []; est = set()
    def falsa(f, m): return min(abs(f - j * m) for j in range(0, 25))
    for k in range(70):
        a = rangos(pg, ['muF', 'muM', 'muN']); f, m, n = a.values()
        if k % 2: m = random.randint(2, 40); setv(pg, 'muM', m)
        q = m / f; pl = 'Muestreo insuficiente' if m <= 2 * f else 'Muy justo' if m < 10 * f else 'Buen muestreo'; est.add(pl)
        if not cmp(kv(pg, 'muKp'), [q, 2 * f, 1000 / m, f if m > 2 * f else falsa(f, m), m * n], [.0051, 0, .0051, .0051, 0]) or pill('muTxt') != pl: bad.append((a, m, kt(pg, 'muKp'), falsa(f, m)))
    ok(not bad and len(est) == 3, f'simulación 1C: 70 muestreos (muestras por vibración, mínimo, frecuencia aparente y datos) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'led'); bad = []; est = set()
    for k in range(90):
        a = rangos(pg, ['ldV', 'ldN', 'ldI', 'ldD']); c = azar('ldC'); R = int(azar('ldR')); V, n, I, dd = a.values()
        if k % 3 == 0: R = random.choice([47, 100, 150, 220, 330]); sel(pg, 'ldR', R)
        vr = float(fr(V) - n * VLED[c]); hay = vr > 0
        if k % 4 == 0 and hay: pg.click('#ldBest'); R = int(pg.evaluate("document.getElementById('ldR').value"))
        i = vr / R if hay else 0; mA = i * 1000; rec = sube(vr / I * 1000) if hay else None; t = kt(pg, 'ldKp')
        pl = 'No se ve' if mA < .5 - 1e-9 else 'Luce poco' if mA < 5 - 1e-9 else 'Luce bien' if mA <= 20 + 1e-9 else 'Se calienta' if mA <= 30 + 1e-9 else 'LED quemado'; est.add(pl)
        mal = not close(num(t[0]), max(0, vr), 0, .0051) or (hay and (not close(num(t[1]), vr / I * 1000, 0, .051) or not close(ohmios(t[2]), rec, 0, .6 if rec < 1000 else 6))) or (not hay and (t[1], t[2]) != ('—', '—'))
        if mal or not close(num(t[3]), mA, 0, .0051) or not close(num(t[4]), vr * mA if hay else 0, 0, .051) or not close(num(t[5]), mA * dd / 100, 0, .0051) or pill('ldTxt') != pl or (k % 4 == 0 and hay and R != max(47, rec)): bad.append((a, c, R, t, mA, rec, pl))
        s = str(R); esp = [COLOR[int(s[0])], COLOR[int(s[1])], COLOR[len(s) - 2], 'dorado']; tx = pg.locator('#ldFig2 text').all_text_contents()
        if tx[:4] != esp or ohmios(tx[4]) != R or pg.locator('#ldBest').is_disabled() == hay: bad.append(('bandas', R, tx, esp))
    ok(not bad and len(est) == 5, f'simulación 2: 90 circuitos (resistencia ideal y E12, corriente, potencia, PWM, estado y bandas de color) {bad[:1]}')
    ok(clasif('sy', SIMB), 'simulación 2B: los ocho símbolos se corrigen bien')
    ok(not pg.evaluate("[...document.querySelectorAll('#syBox svg')].some(s=>!/^Símbolo \\d$/.test(s.getAttribute('aria-label')))"), 'simulación 2B: el texto alternativo de los símbolos no da la respuesta')
    # ---- simulación 3
    tab(pg, 'sensor'); bad = []; est = set(); est2 = set()
    for k in range(90):
        s = ['ldr', 'ntc'][k % 2]; sel(pg, 'dvS', s); R = int(azar('dvR')); pos = azar('dvP'); z = rangos(pg, ['dvL' if s == 'ldr' else 'dvT']).popitem()[1]
        if k % 5 == 0: pg.click('#dvBest'); R = int(pg.evaluate("document.getElementById('dvR').value"))
        x = z if s == 'ntc' else float(dc(10 ** z, 1 if 10 ** z < 100 else 0).replace(',', '.')); rs = rsens(s, x); v = medio(rs, R, pos); ea, eb = (medio(rsens(s, y), R, pos) for y in EXT[s]); m = mejor(s); t = kt(pg, 'dvKp')
        tope = abs(medio(rsens(s, EXT[s][0]), m, 'ab') - medio(rsens(s, EXT[s][1]), m, 'ab')); pl = 'Buen divisor' if abs(ea - eb) >= .9 * tope else 'Recorrido escaso'; est.add(pl)
        if not close(ohmios(t[0]), rs, 0, .0051 * (1e6 if rs >= 1e6 else 1e3 if rs >= 1e3 else 1)) or not cmp([num(y) for y in t[1:7]], [v, lec(v), 5000 / (R + rs), lec(ea), lec(eb), abs(ea - eb)], [.00051, 0, .00051, 0, 0, .00051]) or ohmios(t[7]) != m or pill('dvTxt') != pl or (('sube' if pos == 'ab' else 'baja') != pg.locator('#dvTxt b').last.inner_text()) or (k % 5 == 0 and R != m): bad.append((s, R, pos, x, t, m, pl))
        if pg.locator('#dvLw').is_visible() != (s == 'ldr') or pg.locator('#dvTw').is_visible() != (s == 'ntc'): bad.append(('controles', s))
        # umbral con margen sobre las lecturas que enseña la página
        modo = azar('paA'); b = rangos(pg, ['paU', 'paH', 'paN'])
        if k % 3 == 0: pg.click('#paNew')
        if k % 3: b['paU'] = random.randint(min(lec(ea), lec(eb)), max(lec(ea), lec(eb))); setv(pg, 'paU', b['paU'])
        if k % 4 == 0: b['paH'] = 0; setv(pg, 'paH', 0)
        L = [int(y) for y in pg.locator('#paLis').text_content().split('·')]; e = histeresis(L, b['paU'], b['paH'], modo); n = cambios(e); pl = 'No cambia nunca' if n == 0 else 'Un solo cambio' if n == 1 else 'Parpadea'; est2.add(pl)
        nx = [medio(rsens(s, EXT[s][0] * (EXT[s][1] / EXT[s][0]) ** (j / 79) if s == 'ldr' else EXT[s][0] + (EXT[s][1] - EXT[s][0]) * j / 79), R, pos) for j in range(80)]
        g = [num(pg.locator('#' + i).inner_text()) for i in ('paC', 'paC0', 'paOn')]
        if len(L) != 80 or any(abs(y - lec(w)) > b['paN'] + .5 and 0 < y < 1023 for y, w in zip(L, nx)) or g != [n, cambios(histeresis(L, b['paU'], 0, modo)), sum(e)] or pill('paTxt') != pl: bad.append(('umbral', s, modo, b, g, n, pl))
    ok(not bad and len(est) == 2 and len(est2) == 3, f'simulación 3: 90 divisores con LDR y NTC (tensión, lectura, recorrido, mejor resistencia) y 90 umbrales con margen sobre las lecturas visibles {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'motor'); bad = []; est = set()
    for k in range(90):
        a = rangos(pg, ['trV', 'trI', 'trG', 'trW']); Rb = int(azar('trB')); vp = float(azar('trP')); V, I, g_, w = a.values(); di = k % 3 != 0; marca(pg, 'trD', di)
        if k % 4 == 0: V, I, g_ = 6, random.choice([150, 250, 300]), random.choice([150, 200]); setv(pg, 'trV', V); setv(pg, 'trI', I); setv(pg, 'trG', g_)
        if k % 4 < 2: pg.click('#trBest'); Rb = int(pg.evaluate("document.getElementById('trB').value"))
        r = npn(V, I / 1000, Rb, g_, vp); t = kt(pg, 'trKp'); pl = 'Pin sobrecargado' if r['ib'] > .02 + 1e-9 else 'A medio cerrar' if not r['sat'] else 'Falta el diodo' if not di else 'Funciona' if r['ib'] < 3 * r['isat'] / g_ - 1e-9 else 'Buen diseño'; est.add(pl)
        if not cmp([num(x) for x in t[:6]], [r['ib'] * 1000, r['ic'] * 1000, r['vce'], r['vm'], r['vm'] * w / 100, r['P'] * 1000], [.0051, .051, .0051, .0051, .0051, .051]) or ohmios(t[6]) != r['rec'] or pill('trTxt') != pl or (k % 4 < 2 and Rb != max(47, r['rec'])) or not close(num(small('trKp')[1]), r['isat'] * 1000, 0, .051): bad.append((a, Rb, vp, t, r, pl))
    ok(not bad and len(est) == 5, f'simulación 4: 90 motores (corrientes, tensiones, calor, media con PWM, resistencia recomendada y cinco diagnósticos) {sorted(est)} {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'logica'); bad = []; hechas = {}
    def filas(): return [[x.strip() for x in r.split('\t')] for r in pg.locator('#loTab tbody tr').all_inner_texts()]
    for m in range(4):
        sel(pg, 'loM', m); obj = [int(bool(MISION[m](*f))) for f in FILAS]
        for o1 in PUERTA:
            for o2 in PUERTA:
                for inv in random.sample([(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)], 3) + ([(0, 1, 1)] if m == 0 else [(0, 0, 0)]):
                    pg.evaluate(f"(()=>{{const s=(i,v)=>{{const e=document.getElementById(i);if(e.type==='checkbox')e.checked=!!v;else e.value=v;e.dispatchEvent(new Event('change',{{bubbles:true}}))}};s('lo1','{o1}');s('lo2','{o2}');s('loNA',{inv[0]});s('loNB',{inv[1]});s('loNC',{inv[2]})}})()")
                    ent = random.choice(FILAS); [marca(pg, i, v) for i, v in zip(('loA', 'loB', 'loC'), ent)]; antes = len(filas()[0]); pg.click('#loChk')
                    esp = [circuito(o1, o2, *map(bool, inv), f) for f in FILAS]; F = filas(); n = sum(x == y for x, y in zip(esp, obj)); t = kt(pg, 'loKp')
                    if antes != 4 or [[int(x) for x in r[:4]] for r in F] != [[*f, e] for f, e in zip(FILAS, esp)] or [r[4] for r in F] != ['✔' if x == y else '✘' for x, y in zip(esp, obj)] or pill('loTxt') != f'{n} de 8' or int(t[1]) != circuito(o1, o2, *map(bool, inv), ent) or num(t[2]) != sum(esp) or num(t[3]) != 2 + sum(inv): bad.append((m, o1, o2, inv, n, t, F))
                    if n == 8: hechas.setdefault(m, (o1, o2, inv))
    ok(not bad and len(hechas) == 4, f'simulación 5: 400 circuitos frente a tablas de verdad independientes; las cuatro misiones tienen solución {hechas} {bad[:1]}')
    pg.click('#loRes'); ok(len(filas()[0]) == 4 and pg.locator('#loTxt .pill').count() == 0, 'simulación 5: al empezar de nuevo se oculta la corrección')
    ok(clasif('av', AVERIA), 'simulación 5B: las seis averías se corrigen bien')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        V, f, n, i = U(5, 24, 1), U(1.6, 3.4, 1), R_(1, 4), U(2, 30, 1); setc(c1v=cm(V), c1f=cm(f), c1n=str(n), c1i=cm(i)); r = float(fr(V) - n * fr(f)) / i * 1000
        if r > 0: bad += [] if cmp(bolds('c1o'), [r, sube(r), float(fr(V) - n * fr(f)) / sube(r) * 1000], [.0051, 0, .0051]) else [('c1', out('c1o'), r)]
        else: bad += [] if 'no lucen' in out('c1o') else [('c1', out('c1o'))]
        a, b, m = R_(1, 9), R_(0, 9), R_(0, 6); tol = random.choice([1, 5, 10]); sel(pg, 'c2a', a); sel(pg, 'c2b', b); sel(pg, 'c2m', m); sel(pg, 'c2t', tol); r = int(f'{a}{b}' + '0' * m)
        if not cmp(bolds('c2o'), [r, r * (100 - tol) / 100, r * (100 + tol) / 100], [0, .0051, .0051]): bad.append(('c2', out('c2o')))
        v, vr, n = U(0, 6, 2), random.choice([3.3, 5, 2.5]), R_(1, 16); setc(c3v=cm(v), c3r=cm(vr), c3n=str(n))
        if not cmp(bolds('c3o'), [vr / 2 ** n * 1000, codigo(v, vr, n)], [.000051, 0]): bad.append(('c3', out('c3o')))
        V, a, b = U(3, 12, 1), R_(0, 50000), R_(1, 50000); setc(c4v=cm(V), c4a=str(a), c4b=str(b))
        if not cmp(bolds('c4o'), [V * b / (a + b), V * 1000 / (a + b)], [.000051, .000051]): bad.append(('c4', out('c4o')))
        i, g, vp, k = R_(20, 900), R_(40, 300), random.choice([3.3, 5]), R_(1, 5); setc(c5i=str(i), c5g=str(g), c5p=cm(vp), c5k=str(k)); ib = i * k / g
        if not cmp(bolds('c5o'), [ib, (vp - .7) / ib * 1000], [.00051, .0051]) or ('20 mA' in out('c5o')) != (ib > 20): bad.append(('c5', out('c5o')))
        n, V = R_(0, 255), U(3, 12, 1); setc(c6n=str(n), c6v=cm(V))
        if not cmp(bolds('c6o'), [n / 2.55, n * V / 255], [.0051, .00051]): bad.append(('c6', out('c6o')))
    for k, i in [(dict(c1n='1,5'), 'c1o'), (dict(c3n='0'), 'c3o'), (dict(c4v='x'), 'c4o'), (dict(c5p='0,7'), 'c5o'), (dict(c6n='256'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 12, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber C.0{c}' in todo for c in '123') and 'PAU' not in todo, 'teoría: trabaja los tres saberes del bloque C y no nombra la PAU')
    sinc = []
    for s in ('conversion', 'umbral'):
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30)
        if pg.evaluate("[...document.querySelectorAll('#teoriaApp figure svg')].some(x=>![...x.querySelectorAll('polyline')].some(p=>p.getAttribute('points').split(' ').length>50))"): sinc.append(s)
    ok(not sinc, f'teoría: las gráficas de curvas se dibujan enteras {sinc}')
    pg.evaluate("window.__goTheory('puertas')"); tv = [r.split('\t') for r in pg.locator('#teoriaApp table').first.locator('tbody tr').all_inner_texts()]
    ok([[int(x) for x in r] for r in tv] == [[a, b] + [int(bool(PUERTA[o](a, b))) for o in ('and', 'or', 'nand', 'nor', 'xor')] for a in (0, 1) for b in (0, 1)], 'teoría: la tabla de las cinco puertas coincide con el modelo')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(x, k).replace('-', '−')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); l1, l0 = (medio(x, 4700, 'ab') for x in (1000, 20000)); P42 = npn(6, .3, 4700, 100, 5); L32 = [512, 498, 505, 497, 503, 490, 480]; n51, n52 = (sum(int(bool(MISION[k](*f))) for f in FILAS) for k in (0, 1)); xo = sum(circuito('xor', 'and', False, False, False, f) for f in FILAS)
    exp = [f'={D_(5000 / 1024)}mV', f'→{codigo(3.2, 5, 10)}', f'{D_(655 * 5 / 1024, 3)}V', f'{D_(3300 / 4096)}mV', f'={2 * 8}', f'={falsa(8, 10)}Hz', '48000bits', f'{D_(3.2 / .01)}Ω→{sube(320)}Ω', f'{D_(3200 / 330, 1)}mA', f'{D_(3.2 ** 2 / 330 * 1000)}mW', f'200Ω→{sube(200)}Ω→{D_(2000 / 220)}mA', f'{D_(6000 / 220)}mA',
           f'{D_(l1)}V', f'{D_(l0)}V', f'{lec(l1)}y{lec(l0)}', f'={(lec(l1) + lec(l0)) // 2}', f'{cambios(histeresis(L32, 500, 0, "m"))}cambios', f'{cambios(histeresis(L32, 500, 20, "m"))}cambio', '=3mA', f'{D_(4.3 / .009)}Ω→{baja(4.3 / .009)}Ω', f'{D_(4300 / 470)}mA',
           f'{D_(P42["ib"] * 1000, 3)}mA', f'{D_(P42["ic"] * 1000)}mA', f'{D_(P42["vm"])}V', f'{D_(P42["vce"])}V', f'{D_(P42["P"] * 1000)}mW', f'{n51}fila', f'{n52}filas', f'{xo}filas']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(round(npn(6, .3, 470, 100, 5)['P'] * 1000, 6) == 58, 'banco: los 58 mW del transistor saturado del problema 4.2 salen del modelo')
    txt = abre('resueltos'); hum = sum(1 for a, b, c in FILAS if (a or b) and not c)
    exp = [f'→{codigo(3.2, 5, 10)}', f'{sube(320)}Ω', f'{D_(3200 / 330, 1)}mA', '4700Ω', f'{D_(4700 * .95)}Ω', f'{D_(4700 * 1.05)}Ω', f'→{lec(l1)}', f'→{lec(l0)}', f'{(lec(l1) + lec(l0)) // 2}', f'{D_(4.3 / .009, 1)}Ω→{baja(4.3 / .009)}Ω', f'={D_(P42["ic"] * 1000, 1)}mA', f'en{hum}.', f'{falsa(8, 10)}Hz']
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
    for q, i, f in [('senales', 0, lambda a: (a[1] / 2 ** a[0] * 1000, codigo(a[2], a[1], int(a[0])))), ('led', 1, lambda a: ((a[3] - a[0] * a[1]) / a[2] * 1000, (a[3] - a[0] * a[1]) ** 2 / a[2] * 1000)), ('sensor', 0, lambda a: (5 * a[2] / (a[0] + a[2]), lec(5 * a[2] / (a[0] + a[2])))), ('motor', 0, lambda a: (a[0] / a[1] * 3, 4300 / (a[0] / a[1] * 3)))]:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 48, f'retos: 48 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_ele_{t}.png'), full_page=True)
    # ---- portal y fuentes de consulta
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts(); cuerpo = pg.locator('body').inner_text()
    ok(any('Electrónica para robots' in t and 'Bloque C' in t and '2.1, 4.1 y 4.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="electronica/"]').count() == 1, 'portal de PROR: el laboratorio del bloque C está disponible')
    cons = json.load(open(os.path.join(D, 'src/pror/consulta.json'), encoding='utf-8'))['referencias']; ok(len(cons) == 7 and all(pg.locator(f'a[href="{c["url"]}"]').count() == 1 for c in cons) and 'optativa de 4.º de ESO' in cuerpo, 'portal de PROR: indica que es optativa de 4.º de ESO y enlaza las siete fuentes de consulta')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_ele_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_electronica_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'motor')
    ok(not ferr and f.locator('#trKp .kv').count() == 7, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de electrónica para robots de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
