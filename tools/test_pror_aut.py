"""Pruebas del laboratorio E de Proyectos de Robótica (src/pror/automatizacion): motor frente a modelos independientes en Python
(eco con temperatura e inclinación, codificador, tres automatismos con su circuito, su programa y sus averías, robot de dos ruedas por
integración numérica, brazo de dos articulaciones, vecinos más cercanos, elección de tecnología y datos de una flota), la copia de
EducAppMotor, calculadora, teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil.
Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8890
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/automatizacion/'
BANCO = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8224)
# ---------------- modelos independientes (no usan aur.js; escritos a partir del enunciado del laboratorio) ----------------
def sonido(T): return 331.3 + 606 * T / 1000
def eco(d, T, a, comp): v = sonido(T); t = d / 100 / v * 2e6; return v, t, d if comp else d * 343 / v, 2 <= d <= 400 and a <= 15
def ldr(E): return 10000 * (E / 10) ** -.7
def ntc(T): return 10000 * math.exp(3950 / (T + 273.15) - 3950 / 298.15)
def divisor(rs): return 5 * 10000 / (10000 + rs)
lec = lambda v: min(1023, int(v * 1024 / 5 + 1e-9))
def conduce(vi, vd, L, t, n=4000):               # integración numérica paso a paso (punto medio), sin usar la fórmula del arco
    x = y = 0.0; a = math.pi / 2; h = t / n; w = (vd - vi) / L; v = (vi + vd) / 2
    for _ in range(n): m = a + w * h / 2; x += v * math.cos(m) * h; y += v * math.sin(m) * h; a += w * h
    return x, y, a - math.pi / 2
META = [(0, 90), (60, 60), (-40, 40), (50, 0)]
def pinza(a, b, p, q): z = p * complex(math.cos(math.radians(a)), math.sin(math.radians(a))) + q * complex(math.cos(math.radians(a + b)), math.sin(math.radians(a + b))); return z.real, z.imag
def vota(E, x, k):                               # k vecinos: orden por distancia al cuadrado, con fracciones de cada margen
    o = sorted(range(len(E)), key=lambda i: (((E[i][0] - x[0]) / 10) ** 2 + ((E[i][1] - x[1]) / 40) ** 2, i))[:k]; l = sum(E[i][2] for i in o); return l, int(2 * l > k)
TEC = {'Cable USB': (5, 1e4, True, True), 'Infrarrojos (mando)': (8, 2, False, True), 'Bluetooth de bajo consumo': (30, 200, False, True), 'Wi-Fi': (50, 2e4, False, False), 'LoRa': (5000, 1, False, True), 'Red móvil (4G o 5G)': (math.inf, 1e4, False, False)}
def corta(a, b): q = abs(a) // abs(b); return q if (a >= 0) == (b >= 0) else -q
def escala(x, a, b, c, d): return c + corta((x - a) * (d - c), b - a)
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kv(pg, id): return [num(x) for x in kt(pg, id)]
def pon(pg, **k): pg.evaluate("o=>{for(const [i,v] of Object.entries(o)){const e=document.getElementById(i);if(e.type==='checkbox'){e.checked=!!v}else e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));if(e.type!=='text'&&e.type!=='range'&&e.tagName!=='TEXTAREA')e.dispatchEvent(new Event('change',{bubbles:true}))}}", k)
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_): return len(got) >= len(exp) and all(e is None or close(g, e, 1e-9, a) for g, e, a in zip(got, exp, abs_))
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
R_ = random.randint; CH = random.choice
SIMS = ['sentidos', 'control', 'movimiento', 'brazo', 'red', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    leer = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
    ok(leer('src/pror/automatizacion/educapp-motor.js') == leer('poc/tin1-electronics/paquete/educapp-motor.js') or pg.evaluate('EducAppMotor.VERSION') != re.search(r'VERSION\s*=\s*"([\d.]+)"', leer('poc/tin1-electronics/paquete/educapp-motor.js')).group(1), f"EducAppMotor {pg.evaluate('EducAppMotor.VERSION')}: la copia del laboratorio no está editada")
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    def clasif(pre, clave):
        n = len(clave); pon(pg, **{f'{pre}{i}': c for i, c in enumerate(clave)}); pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]
        pon(pg, **{f'{pre}0': otra, f'{pre}1': ''}); limpio = pg.locator(f'#{pre}Out').inner_text() == ''; pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1
    tab(pg, 'sentidos'); ok(clasif('pi', ['us', 'ir', 'fc', 'en', 'se', 'dc', 'pp', 'zu']), 'simulación 1A: las ocho piezas se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []; vis = set()
    for k in range(80):
        a = dict(ecD=CH([1, 2, 400, 401, R_(3, 399), R_(3, 399)]), ecT=R_(-10, 45), ecA=CH([0, 0, 15, 16, R_(0, 45)]), ecC=R_(0, 1)); pon(pg, **a); v, t, m, ve = eco(*a.values()); e = m - a['ecD']; pl = 'Sin lectura' if not ve else 'Error apreciable' if abs(e) > 2 else 'Buena medida'; vis.add(pl); g = kt(pg, 'ecKp')
        if not close(num(g[0]), v, 0, .051) or (ve and not cmp([num(x) for x in g[1:]], [t, m, e], [.51, .051, .051])) or (not ve and g[1:] != ['—'] * 3) or pill('ecTxt') != pl: bad.append((a, g, (v, t, m, e), pl))
    ok(not bad and len(vis) == 3, f'simulación 1B: 80 ecos (velocidad del sonido, tiempo, distancia calculada, error y pérdidas) {bad[:1]}')
    bad = []
    for k in range(50):
        a = dict(enD=R_(30, 120), enN=R_(4, 40), enP=R_(0, 400), enS=R_(1, 20) / 2); pon(pg, **a); D_, N, n, s = a.values(); c = math.pi * D_ / 10
        if not cmp(kv(pg, 'enKp'), [c, n / N, n * c / N, 10 * c / N, n * c / N / s, 60 * n / N / s], [.0051, .0051, .051, .0051, .051, .051]) or pill('enTxt') != ('Poco detalle' if 10 * c / N > 15 else 'Buen detalle'): bad.append((a, kt(pg, 'enKp')))
    ok(not bad, f'simulación 1C: 50 ruedas con codificador {bad[:1]}')
    # ---- simulación 2: cada automatismo, con y sin averías, frente a la ley de Ohm y al programa rehecho en Python
    tab(pg, 'control'); serie = lambda: [int(x) for x in pg.locator('#coSer').inner_text().split() if x.isdigit()]; med = lambda n=1: [pg.click('#coAdv') for _ in range(n)]
    ok(pg.evaluate("Object.keys(AUR.SIS).flatMap(s=>AUR.SIS[s].ave.map(a=>AUR.circuito(s,1,a[0]).ok)).every(Boolean)"), 'simulación 2: los once circuitos, con y sin avería, son válidos para EducAppMotor')
    bad = []
    for av in ('no', 'led', 'sensor', 'res'):
        pon(pg, coS='faros'); pon(pg, coA=av); on = False
        for z in [2, 2.6, .5, 1, .2, 1.3, .86, .94, .7, 2] + [R_(0, 150) / 50 for _ in range(5)]:
            E = 10 ** z; E = round(E, 1) if E < 100 else round(E); pon(pg, coL=z); med(); vd = divisor(ldr(E)); L = 0 if av == 'sensor' else lec(vd); on = True if L < 400 else False if L > 480 else on; i = 0 if av == 'led' or not on else 3.2 / (22000 if av == 'res' else 220) * 1000; g = kv(pg, 'coKp')
            if not cmp(g, [vd, None if av == 'sensor' else L, 5 * on, i], [.0051, 0, .051, .0051]) or serie()[-1] != L or (pg.locator('#coTxt .pill').inner_text() == 'Con avería') != (av != 'no'): bad.append((av, E, L, on, i, g, serie()[-1:]))
    ok(not bad, f'simulación 2: faros automáticos en 60 situaciones, con histéresis y tres averías {bad[:1]}')
    bad = []
    for av in ('no', 'masa', 'sensor', 'res'):
        pon(pg, coS='vent'); pon(pg, coA=av)
        for T in [10, 20, 30, 35, 40, 50, 60] + [R_(10, 60) for _ in range(5)]:
            pon(pg, coT=T); med(); vd = divisor(ntc(T)); L = 0 if av == 'sensor' else lec(vd); pwm = corta((max(560, min(760, L)) - 560) * 255, 200); ic = 0 if av == 'masa' else min(5.8 / 20, 100 * 4.3 / (47000 if av == 'res' else 470)); du = pwm / 255; g = kv(pg, 'coKp')
            if not cmp(g, [vd, None if av == 'sensor' else L, 100 * du, ic * 20 * du, ic * 1000 * du], [.0051, 0, .051, .0061, .51]) or serie()[-1] != L: bad.append((av, T, L, pwm, ic * 20 * du, g))
    ok(not bad, f'simulación 2: ventilador proporcional en 48 situaciones, con transistor y tres averías {bad[:1]}')
    bad = []
    for av in ('no', 'sensor', 'pila'):
        pon(pg, coS='barrera'); pon(pg, coA=av, coB=0); med(); t = .5; abre = -9; seq = [0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
        for b in seq:
            pon(pg, coB=b); med(); t += .5; abre = t if b and av != 'sensor' else abre; ang = 90 if t - abre < 3 - .03 else 0; g = kt(pg, 'coKp')
            if abs(t - abre - 3) < .05: continue
            if g[0] != ('LOW' if b and av != 'sensor' else 'HIGH') or num(g[1]) != ang or g[3] != ('sin mover' if av == 'pila' else 'abierta' if ang else 'cerrada'): bad.append((av, t, b, ang, g))
    ok(not bad, f'simulación 2: la barrera se abre al pulsar, se cierra a los 3 s y distingue dos averías {bad[:2]}')
    pon(pg, coS='faros'); pon(pg, coC='void setup() {\n  pinMode(9, OUTPUT)\n}\nvoid loop() {}'); pg.click('#coRun'); e1 = 'Línea 2' in pg.locator('#coTxt').inner_text(); pg.click('#coRes'); pg.click('#coRun'); pg.wait_for_timeout(700); e2 = pill('coTxt') == 'En marcha' and kv(pg, 'coKp')[-1] > .2; pg.click('#coStop'); e3 = pill('coTxt') == 'En pausa'; tab(pg, 'inicio'); tab(pg, 'control')
    ok(e1 and e2 and e3, f'simulación 2: error de programa con su línea, marcha continua y pausa {(e1, e2, e3)}')
    # ---- simulación 3
    tab(pg, 'movimiento'); bad = []; vis = set()
    for k in range(70):
        a = dict(moI=R_(-40, 40), moD=R_(-40, 40), moL=R_(8, 30), moT=R_(0, 100) / 10); m = k % 4
        if k % 5 == 0: a['moD'] = a['moI']
        if k % 7 == 0: a['moD'] = -a['moI']
        if k in (1, 2, 3, 4): m, a = [(0, dict(moI=30, moD=30, moL=12, moT=3)), (1, dict(moI=22, moD=18, moL=12, moT=4.7)), (2, dict(moI=17, moD=23, moL=12, moT=3.1)), (3, dict(moI=31, moD=19, moL=12, moT=3.1))][k - 1]
        pon(pg, moM=m, **a); vi, vd, L, t = a.values(); x, y, g_ = conduce(vi, vd, L, t); d = math.hypot(x - META[m][0], y - META[m][1]); g = kt(pg, 'moKp'); pl = 'Ha llegado' if d <= 4 else 'Parado' if t == 0 or (vi == 0 and vd == 0) else 'Gira en el sitio' if vi + vd == 0 else 'Aún no'; vis.add(pl)
        R = None if vi == vd else abs(L / 2 * (vi + vd) / (vd - vi)); pf = [num(z) for z in g[4].split(';')]
        if abs(d - 4) > .01 and (not cmp([num(g[0]), num(g[1]), num(g[3]), *pf, num(g[5])], [(vi + vd) / 2, math.degrees(abs(vd - vi) / L), math.degrees(abs(g_)), x, y, d], [.051, .051, .051, .06, .06, .06]) or (g[2] != 'recta' if R is None else not close(num(g[2]), R, 0, .051)) or pill('moTxt') != pl): bad.append((a, m, g, (x, y, d, R), pl))
    ok(not bad and len(vis) == 4, f'simulación 3: 70 recorridos frente a una integración numérica; las cuatro metas se alcanzan {sorted(vis)} {bad[:1]}')
    bad = []
    for L in range(8, 31): pon(pg, moL=L); pg.click('#moSpin'); g = kv(pg, 'moKp'); bad += [] if close(g[3], 90, 0, 1) and g[0] == 0 else [(L, g)]
    ok(not bad, f'simulación 3: el botón de girar en el sitio gira 90° (±1°) sin avanzar, con cualquier separación {bad[:2]}')
    # ---- simulación 4
    tab(pg, 'brazo'); bad = []
    for k in range(50):
        a = dict(brA=R_(0, 180), brB=R_(-160, 160), brP=R_(5, 20), brQ=R_(5, 20)); pon(pg, **a); g = kt(pg, 'brKp'); x, y = pinza(*a.values()); X, Y = (num(z) for z in g[1].split(';')); P, Q = a['brP'], a['brQ']
        if not cmp([num(z) for z in g[0].split(';')] + [num(g[2])], [x, y, math.hypot(x - X, y - Y)], [.051] * 3) or g[3] != f'{abs(P - Q)} a {P + Q} cm': bad.append((a, g, x, y))
    ok(not bad, f'simulación 4A: 50 posturas del brazo (pinza, distancia y alcance) {bad[:1]}')
    bad = []; vis = {}
    for k in range(60):
        if k: pg.click('#brNew')
        pon(pg, brP=R_(6, 18), brQ=R_(6, 18)); P, Q = (pg.evaluate(f"+document.getElementById('{i}').value") for i in ('brP', 'brQ')); X, Y = (num(z) for z in kt(pg, 'brKp')[1].split(';')); d = math.hypot(X, Y); alt = {}
        for b in ('brUp', 'brDn'):
            pg.click('#' + b); pl = pill('brTxt'); vis[pl] = vis.get(pl, 0) + 1
            if not abs(P - Q) <= d <= P + Q: bad += [] if pl == 'Fuera de alcance' else [(P, Q, X, Y, pl)]
            elif pl == 'Calculado':
                A_, B_ = (pg.evaluate(f"+document.getElementById('{i}').value") for i in ('brA', 'brB')); x, y = pinza(A_, B_, P, Q); alt[b] = P * math.sin(math.radians(A_))
                if math.hypot(x - X, y - Y) > .6: bad.append((P, Q, X, Y, A_, B_, x, y))
            elif pl != 'Postura imposible': bad.append((P, Q, X, Y, pl))
        if len(alt) == 2 and alt['brUp'] < alt['brDn'] - .2: bad.append(('codo', P, Q, X, Y, alt))
    ok(not bad and {'Calculado', 'Fuera de alcance'} <= set(vis), f'simulación 4A: 60 cajas; los ángulos calculados llevan la pinza a la caja con el codo arriba o abajo {vis} {bad[:1]}')
    ok(clasif('gd', ['1', '1', '3', '3', '3', '6', '6']) and clasif('po', ['od', 'gp', 'li', 'gi', 'ma']), 'simulación 4B y 4C: los siete mecanismos y las cinco situaciones se corrigen bien')
    # ---- simulación 5
    tab(pg, 'red'); ENT, PRU, MALA = pg.evaluate('[AUR.ENT,AUR.PRU,AUR.MALA]'); bad = []; ac = {}
    for k in range(60):
        a = dict(iaW=R_(5, 100) / 10, iaH=R_(10, 50), iaK=CH([1, 3, 5, 7, 9, 11]), iaE=k % 2); pon(pg, **a); E = [[w, h, 1 - c if a['iaE'] and i in MALA else c] for i, (w, h, c) in enumerate(ENT)]; K = a['iaK']; l, c = vota(E, (a['iaW'], a['iaH']), K); n = sum(vota(E, p_, K)[1] == p_[2] for p_ in PRU); m = sum(vota(E, p_, K)[1] == p_[2] for p_ in E); ac[(K, a['iaE'])] = n
        if kt(pg, 'iaKp') != [str(l), str(K - l), f'{n} de 60', f'{m} de 24'] or pill('iaTxt') != ('Libros' if c else 'Ropa'): bad.append((a, kt(pg, 'iaKp'), l, n, m, c))
    ok(not bad and len(ENT) == 24 and len(PRU) == 60 and len(MALA) == 4, f'simulación 5A: 60 decisiones por vecinos, con y sin etiquetas equivocadas, y su acierto con cajas nuevas {bad[:1]}')
    ok(ac[(1, 1)] < ac[(1, 0)] and ac[(5, 1)] > ac[(1, 1)], f'simulación 5A: las etiquetas equivocadas empeoran k = 1 y más vecinas lo compensan, como dice el texto ({ac[(1, 0)]}, {ac[(1, 1)]} y {ac[(5, 1)]} de 60)')
    ok(clasif('ni', ['ia', 're', 'ia', 're', 'bd', 're']), 'simulación 5B: las seis tareas se corrigen bien')
    bad = []; vis = set()
    for k in range(60):
        a = dict(teD=R_(0, 80) / 20, teV=CH(['0.5', '50', '3000']), teC=R_(0, 1), teP=R_(0, 1), flN=R_(1, 500), flB=10 * R_(1, 50), flS=R_(1, 600)); pon(pg, **a); d = num(pg.locator('#teDV').inner_text()); e = 10 ** a['teD']; f = [r.split('\t') for r in pg.locator('#teTab tbody tr').all_inner_texts()]; si = set()
        for r in f:
            al, ve, ca, po = TEC[r[0].strip()]; s = d <= al and float(a['teV']) <= ve and not (a['teC'] and ca) and (po or not a['teP']); si |= {r[0].strip()} if s else set()
            if ('✔' in r[3]) != s: bad.append((a, d, r))
        n = a['flN'] * 86400 / a['flS']; vis.add(min(len(si), 2))
        if abs(d - e) > max(.051, .05 * e) or len(f) != 6 or pill('teTxt') != ('Ninguna cumple todo' if not si else 'Una opción' if len(si) == 1 else f'{len(si)} opciones') or not cmp(kv(pg, 'flKp'), [n, n * a['flB'] / 1e6, n * a['flB'] * 365 / 1e9, n * a['flB'] * 8 / 86400 / 1000], [.51, .0051, .0051, .0051]): bad.append((a, si, kt(pg, 'flKp')))
    ok(not bad and len(vis) == 3, f'simulación 5C: 60 elecciones de tecnología y datos de la flota {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []; bolds = lambda i: [num(x) for x in pg.locator(f'#{i} b').all_inner_texts()]; out = lambda i: pg.locator('#' + i).inner_text(); cm = lambda x: str(x).replace('.', ','); U = lambda a, b, k: round(random.uniform(a, b), k)
    for k in range(20):
        t, T = U(100, 25000, 1), U(-10, 45, 1); pon(pg, c1t=cm(t), c1c=cm(T)); D1, n1_ = U(20, 120, 1), U(5, 400, 1); pon(pg, c2d=cm(D1), c2n=cm(n1_)); x, D2, N = U(10, 500, 1), U(30, 120, 1), R_(4, 40); pon(pg, c3x=cm(x), c3d=cm(D2), c3n=N); A_, L, v = U(5, 720, 1), U(8, 30, 1), U(2, 40, 1); pon(pg, c4a=cm(A_), c4l=cm(L), c4v=cm(v)); c, i, s, d = R_(500, 5000), R_(50, 800), U(0, 40, 1), R_(0, 100); pon(pg, c5c=c, c5i=i, c5s=cm(s), c5d=d); n, b, sg = R_(1, 500), R_(1, 900), U(.5, 600, 1); pon(pg, c6n=n, c6b=b, c6s=cm(sg))
        P = x * 10 / math.pi / D2; rec = math.radians(A_) * L / 2; cons = (i * d + s * (100 - d)) / 100; M = n * 86400 / sg
        for q, e, ab in [('c1o', [sonido(T), sonido(T) * t / 2e4], [.0051, .0051]), ('c2o', [math.pi * D1 / 10, math.pi * D1 * n1_ / 600], [.0051, .0051]), ('c3o', [P, None], [.00051, 0]), ('c4o', [rec, rec / v], [.0051, .00051]), ('c5o', [cons, c / cons if cons else 0], [.0051, .0051]), ('c6o', [M, M * b / 1e6, M * b * 365 / 1e9], [.51, .0051, .0051])]:
            if q == 'c5o' and not cons: continue
            if not cmp(bolds(q), e, ab) or (q == 'c3o' and abs(bolds(q)[1] - P * N) > .5001): bad.append((q, out(q), e))
    for a, i in [(dict(c1t='0'), 'c1o'), (dict(c2d='x'), 'c2o'), (dict(c3n='2,5'), 'c3o'), (dict(c4v='0'), 'c4o'), (dict(c5d='101'), 'c5o'), (dict(c6s='0'), 'c6o')]:
        pon(pg, **a); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 20 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; enl = set()
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; enl |= set(pg.evaluate("[...document.querySelectorAll('#teoriaApp a[href*=\"?montaje=\"]')].map(a=>a.href)"))
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 8, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber E.0{c}' in todo for c in '12345') and 'PAU' not in todo, 'teoría: trabaja los cinco saberes del bloque E y no nombra la PAU')
    MONT = re.findall(r'id:"([a-z0-9-]+)",subject', leer('poc/tin1-electronics/montajes/montajes.js')); ok(len(enl) == 4 and all(h.startswith(BANCO) and h.split('=')[1] in MONT for h in enl), f'teoría: los {len(enl)} enlaces al banco virtual llevan a montajes que existen')
    progs = pg.evaluate("window.__theory.SEC.flatMap(s=>{const d=document.createElement('div');d.innerHTML=s.html();return [...d.querySelectorAll('pre.code')].map(x=>x.textContent)})"); comp = [c for c in progs if 'void setup' in c]
    pr = 'int deseado=0,medido=0;const int MOTOR=5;\n'; malos = []
    for c in progs:
        if c.startswith('mientras'): continue
        txt = c if c in comp else pr + c + '\nvoid setup(){}\nvoid loop(){}' if re.match(r'(void|float) ', c) else pr + 'void setup(){}\nvoid loop(){\n' + c + '\n}'; r = pg.evaluate('t=>AUR.carga(t).avisos.filter(a=>a.grave).map(a=>a.texto)', txt)
        if r: malos.append((c[:40], r))
    ok(len(progs) >= 1 and not malos, f'teoría: los {len(progs)} fragmentos de código de Arduino compilan en la placa virtual {malos[:2]}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); e11 = eco(150, -5, 0, False); w = math.pi * 7; m21 = escala(650, 560, 760, 0, 255); r31 = (25 + 18) / 2 / ((25 - 18) / 14); p42 = pinza(90, -90, 10, 10); c52 = 60 * .01 + .05 * .99
    exp = [f'={dc(e11[0], 2)}m/s', f'={dc(e11[1], 1)}µs', f'={dc(e11[2], 1)}cm', f'→{dc(88 / 16 * w, 2)}cm', f'={dc(88 / 16 * w / 4, 2)}cm/s', f'={dc(w * 10 / 16, 2)}mm', f'→{m21}', '→255', f'={dc(m21 / 255 * 5.8, 2)}V', f'={dc(3200 / 220, 2)}mA', '=21,5cm/s', f'={dc(r31, 0)}cm', f'={dc(2 * math.pi / .5, 2)}s', f'={dc(math.pi * 7.5, 2)}cm', f'={dc(math.pi * 7.5 / 10, 2)}s', f'={dc(math.degrees(25 / 7.5), 2)}°', '15−9=6', '15+9=24cm', f'={dc(math.hypot(18, 12), 2)}cm', f'={dc(math.hypot(24, 7) - 15, 0)}cm', f'→({dc(p42[0], 0)};{dc(p42[1], 0)})', f'={dc(math.hypot(*p42), 2)}cm', '=85%', f'={12 * 86400 // 300}mensajes', f'={dc(12 * 288 * 40 / 1000, 2)}kB', f'={dc(c52, 2)}mA', f'={dc(2400 / c52 / 24, 2)}días']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok([int(2 * sum([1, 0, 0, 1, 0][:k]) > k) for k in (1, 3, 5)] == [1, 0, 0], 'banco: la votación del problema 5.1 (libros, ropa, ropa) sale del modelo')
    txt = abre('resueltos'); c8 = .8 + .1 * .99; exp = [f'={dc(sonido(20) * .0058 / 2, 3)}m→{dc(sonido(20) * .58 / 2, 1)}cm', '12074µs', f'={dc(eco(200, 0, 0, False)[2], 1)}cm', f'={dc(1000 / math.pi / 65, 3)}vueltas', f'={round(1000 / math.pi / 65 * 20)}pulsos', '=18cm', f'={dc(3 * math.pi, 2)}cm', 'de2a22cm', '=75%', f'={dc(c8, 3)}mA', f'={dc(2000 / c8, 0)}h', f'unos{dc(2000 / c8 / 24, 0)}días']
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
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(100); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) >= 75 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in SIMS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('−', '-').replace('.', '').replace(',', '.')) for x in re.findall(r'[-−]?\d[\d.]*(?:,\d+)?', t)]
    MOD = [('sentidos', 0, lambda a: (eco(a[0], a[1], 0, False)[1], eco(a[0], a[1], 0, False)[2])), ('sentidos', 1, lambda a: (math.pi * a[0] / 10, a[2] / a[1] * math.pi * a[0] / 10)), ('control', 2, lambda a: ((5 - a[1]) / a[2] * 1000, (5 - a[1]) / a[2] * 10 * a[3])), ('movimiento', 0, lambda a: ((a[0] + a[1]) / 2, a[2] / 2 * (a[0] + a[1]) / (a[0] - a[1]))), ('movimiento', 1, lambda a: (math.radians(a[0]) * a[2] / 2, math.radians(a[0]) * a[2] / 2 / a[1])), ('brazo', 1, lambda a: pinza(a[2], a[3], a[0], a[1])), ('brazo', 2, lambda a: (math.hypot(a[0], a[1]), abs(math.hypot(a[0], a[1]) - a[2]))), ('red', 1, lambda a: (a[0] * 86400 / a[2], a[0] * 86400 / a[2] * a[1] / 1e6)), ('calculos', 0, lambda a: ((a[0] * a[2] + a[1] * (100 - a[2])) / 100, a[3] * 100 / (a[0] * a[2] + a[1] * (100 - a[2])))), ('calculos', 1, lambda a: (a[0] * 10 / math.pi / a[1], round(a[0] * 10 / math.pi / a[1] * a[2]))), ('calculos', 2, lambda a: (a[0] * a[1] / 1000, a[0] * a[1] / 1000 + a[2]))]
    for q, i, f in MOD:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(80)
        for _ in range(10):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(' '.join(re.findall(r'<b>(.*?)</b>', c['t']))); e = f(a if (q, i) != ('control', 2) else [5] + a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    for _ in range(15):                          # faro con margen: se rehace la secuencia del enunciado
        pg.evaluate("window.__goQuiz('control')"); c = pg.evaluate("(c=>({t:c.t,a:c.f.map(x=>x.a)}))(window.__quiz.solved['control1'].c)"); a = n1(' '.join(re.findall(r'<b>(.*?)</b>', c['t']))); U_, V_, l = a[0], a[1], a[2:]; e = [False]
        for x in l: e.append(True if x < U_ else False if x > V_ else e[-1])
        vistos += 1
        if c['a'] != [sum(p_ != q_ for p_, q_ in zip(e, e[1:])), sum(e)]: bad.append(('faro', a, c['a']))
        pg.click('#retosApp [data-new="1"]')
    ok(not bad and vistos == 125, f'retos: {vistos} soluciones recalculadas a partir del enunciado {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_aut_{t}.png'), full_page=True)
    # ---- portal, móvil y un solo archivo
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Automatización y robótica' in t and 'Bloque E' in t and '2.1, 2.3 y 2.4' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="automatizacion/"]').count() == 1, 'portal de PROR: el laboratorio del bloque E está disponible')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_aut_m_{t}.png'), full_page=True)
    anch = []
    for s in secs: m.evaluate(f"window.__goTheory('{s}')"); anch += [s] if m.evaluate('document.documentElement.scrollWidth') > 362 else []
    ok(not anch, f'móvil 360 px: ningún apartado de teoría se desborda {anch}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_automatizacion_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'control'); f.click('#coAdv')
    ok(not ferr and close(kv(f, 'coKp')[-1], .5, 0, .011), f'archivo único: el automatismo funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de automatización y robótica de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
