"""Pruebas del laboratorio de sistemas automáticos de Tecnología e Ingeniería I (src/tei1/automaticos):
motor frente a modelos independientes en Python (control de primer orden en lazo abierto, todo o nada, P y PI; lógica
combinacional; depósito con dos sondas; alarmas con banda muerta; OEE; recta de mínimos cuadrados y predicción;
clasificador por umbrales y su entrenamiento; cinemática directa e inversa de un brazo 2R; motor paso a paso; robot
diferencial), calculadora, teoría, banco de problemas, ayudas, tests, retos, portal, versión de un solo archivo y vista
móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8879
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/automaticos/'
random.seed(31)
# ---------------- modelos independientes (no usan auto.js; las ecuaciones se escriben a partir del enunciado del laboratorio) ----------------
def clamp(v): return 0 if v < 0 else 1 if v > 1 else v
def control(modo, Ta, G, tau, ref, u0, h, Kp, Ti, pert, dur):
    dt = 0.1; N = round(dur / dt); kp = round(N / 2); kq = round(N * 3 / 4); k8 = round(N * 3 / 8)
    x = Ta; on = None; sw = 0; I = 0.0; E = 0.0; T = []
    for k in range(N + 1):
        e = ref - x
        if modo == 'abierto': u = u0
        elif modo == 'onoff':
            nu = 1 if x < ref - h / 2 else 0 if x > ref + h / 2 else ((1 if x < ref else 0) if on is None else on)
            if on is not None and nu != on: sw += 1
            on = nu; u = nu
        elif modo == 'p': u = clamp(Kp * e / 100)
        else:
            v = Kp / 100 * (e + I / Ti); u = clamp(v)
            if v == u or (v > 1 and e < 0) or (v < 0 and e > 0): I += e * dt
        T.append(x)
        if k < N:
            Te = Ta - (pert if k >= kp else 0); E += u * 2 * dt / 60; x += dt * (Te + G * u - x) / tau
    tmax = max(T[:kp]); tal = next((k * dt for k in range(kp) if T[k] >= ref - 0.5), None)
    return dict(Tfin=T[N], Tmax=tmax, sobre=max(0, tmax - ref), tAlc=tal, e1=ref - sum(T[k8:kp]) / (kp - k8), e2=ref - sum(T[kq:]) / (N + 1 - kq), E=E, sw=sw)
SIS = {'alarma': lambda a, b, c: (a or b) and c, 'prensa': lambda a, b, c: a and b and not c, 'escalera': lambda a, b, c: (a != b) and c}
def unos(s): return [i for i in range(8) if SIS[s](i >> 2 & 1, i >> 1 & 1, i & 1)]
def deposito(A, hmin, hmax, Qb, Qc, P):
    dV = A * (hmax - hmin) * 1000; n = Qb - Qc
    if n <= 0: return dict(ok=False, dV=dV, tva=dV / Qc, cph=0, arr=0, duty=1, E=P * 24)
    tll, tva = dV / n, dV / Qc; T = tll + tva
    return dict(ok=True, dV=dV, tll=tll, tva=tva, T=T, cph=60 / T, arr=1440 / T, duty=tll / T, E=P * 24 * tll / T)
def alarmas(xs, AH, AL, hb, Ts):
    ah = al = False; nA = nB = on = 0
    for x in xs:
        if not ah and x > AH: ah = True; nA += 1
        elif ah and x < AH - hb: ah = False
        if not al and x < AL: al = True; nB += 1
        elif al and x > AL + hb: al = False
        on += ah or al
    return [len(xs), sum(xs) / len(xs), min(xs), max(xs), nA, nB, on * Ts, on / len(xs) * 100]
def oee(Tp, par, ci, pz, df):
    Top = Tp - par; Dd = Top / Tp; R = pz * ci / 60 / Top; C = (pz - df) / pz
    return [Top, Dd * 100, R * 100, C * 100, pz - df, Dd * R * C * 100]
def reg(ys):
    n = len(ys); xs = range(1, n + 1); mx = sum(xs) / n; my = sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys)); sxx = sum((x - mx) ** 2 for x in xs); syy = sum((y - my) ** 2 for y in ys)
    b = sxy / sxx; a = my - b * mx; return a, b, (sxy * sxy / (sxx * syy) if syy > 0 else 1)
def matriz(l, Tu, Vu, op):
    VP = FP = FN = VN = 0
    for T, V, f in l:
        p = (T > Tu and V > Vu) if op == 'y' else (T > Tu or V > Vu)
        if p and f: VP += 1
        elif p: FP += 1
        elif f: FN += 1
        else: VN += 1
    return VP, FP, FN, VN
def entrena(l, op):
    best = None
    for Tu in sorted({m[0] for m in l}):
        for Vu in sorted({m[1] for m in l}):
            VP, FP, FN, VN = matriz(l, Tu, Vu, op); acc = (VP + VN) / len(l); s = VP / (VP + FN) if VP + FN else 0
            if best is None or acc > best[2] + 1e-12 or (abs(acc - best[2]) <= 1e-12 and s > best[3] + 1e-12): best = (Tu, Vu, acc, s)
    return best
def directa(L1, L2, t1, t2):
    a, b = math.radians(t1), math.radians(t1 + t2); x = L1 * math.cos(a) + L2 * math.cos(b); y = L1 * math.sin(a) + L2 * math.sin(b)
    return [x, y, L1 * math.cos(a), math.hypot(x, y), L1 + L2, abs(L1 - L2)]
def diferencial(r, b, nI, nD, t):
    vI, vD = r * nI * 2 * math.pi / 60, r * nD * 2 * math.pi / 60; v = (vD + vI) / 2; w = (vD - vI) / b; th = w * t
    if abs(w) < 1e-12: return [vI, vD, v, 0, None, 0, v * t, 0, abs(v) * t]
    R = v / w; return [vI, vD, v, math.degrees(w), R, math.degrees(th), R * math.sin(th), R * (1 - math.cos(th)), abs(v) * t]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.006, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(10)
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_):
    return len(got) >= len(exp) and all(e is None or close(g, e, .006, a) for g, e, a in zip(got, exp, abs_))
rng = lambda a, b, s: random.choice([round(a + k * s, 4) for k in range(int(round((b - a) / s)) + 1)])
dc = lambda x, k: format(Decimal(repr(x)).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f').replace('.', ',')  # redondeo como toLocaleString
def lista(pg, id): return [num(x) for x in pg.locator('#' + id).text_content().split(';')]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos en la página {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    # ---- simulación 1: control
    tab(pg, 'control'); bad = []
    for k in range(24):
        modo = ['abierto', 'onoff', 'p', 'pi'][k % 4]; sel(pg, 'ctModo', modo)
        a = dict(ctRef=rng(15, 25, .5), ctTa=rng(-5, 15, 1), ctG=rng(10, 40, 1), ctTau=rng(5, 60, 1), ctU0=rng(0, 100, 1), ctH=rng(.2, 4, .1), ctKc=rng(5, 200, 5), ctTi=rng(2, 60, 1), ctPe=rng(0, 10, .5), ctDur=rng(60, 300, 10))
        for q, v in a.items(): setv(pg, q, v)
        e = control(modo, a['ctTa'], a['ctG'], a['ctTau'], a['ctRef'], a['ctU0'] / 100, a['ctH'], a['ctKc'], a['ctTi'], a['ctPe'], a['ctDur']); g = kv(pg, 'ctKp')
        exp = [None, e['Tfin'], e['Tmax'], e['sobre'], e['tAlc'], e['e1'], e['e2'], e['E'], e['sw']]
        if not cmp(g, exp, [0, .006, .006, .006, .06, .006, .006, .0006, 0]) or (e['tAlc'] is None) != (kt(pg, 'ctKp')[4] == 'No llega'): bad.append((modo, a, g, exp))
    ok(not bad and not BAD.search(pg.locator('#control').inner_text()), f'simulación 1: 24 ensayos (lazo abierto, todo o nada, P y PI) frente al modelo de Euler: T final, máxima, sobreoscilación, llegada, errores, energía y conmutaciones {bad[:1]}')
    pg.click('#ctRes'); sel(pg, 'ctModo', 'p'); g = kv(pg, 'ctKp')
    ok(close(g[5], 1, 0, .03), f'simulación 1: el control P con Kp = 50 %/°C deja 1 °C de error, como (ref − Tₑ)/(1 + G·k) ({g[5]})')
    sel(pg, 'ctModo', 'pi'); g = kv(pg, 'ctKp'); ok(abs(g[6]) < .05 and 'integral' in pg.locator('#ctTxt').inner_text(), 'simulación 1: el PI elimina el error incluso con la ventana abierta')
    sel(pg, 'ctModo', 'abierto'); g = kv(pg, 'ctKp'); ok(g[6] > 3, 'simulación 1: el lazo abierto no corrige la perturbación')
    ok(pg.locator('.ctAb').is_visible() and pg.locator('.ctOn').is_hidden() and pg.locator('.ctPI').is_hidden(), 'simulación 1: cada modo muestra solo sus parámetros')
    # ---- simulación 2: lógica y depósito
    tab(pg, 'automatizacion'); bad = []
    for s in SIS:
        sel(pg, 'lgS', s)
        for i in range(8):
            for j, q in enumerate(['lgA', 'lgB', 'lgC']):
                if pg.is_checked('#' + q) != bool(i >> (2 - j) & 1): pg.click('#' + q)
            out = 1 if SIS[s](i >> 2 & 1, i >> 1 & 1, i & 1) else 0; t = kt(pg, 'lgKp')
            if not t[3].endswith('= ' + str(out)) or not t[4].startswith(f'{len(unos(s))} de 8') or pg.locator('#lgTab tr.cur td').last.inner_text() != str(out): bad.append((s, i, t))
        if [r.split('\t')[-1].strip() for r in pg.locator('#lgTab tbody tr').all_inner_texts()] != [str(1 if i in unos(s) else 0) for i in range(8)]: bad.append((s, 'tabla'))
    ok(not bad, f'simulación 2: los 3 sistemas en sus 8 combinaciones (salida, fila marcada, tabla y minitérminos) {bad[:1]}')
    bad = []
    for k in range(25):
        a = dict(dpA=rng(.5, 10, .1), dpP=rng(.25, 5, .05), dpHmin=rng(.1, 1.5, .05), dpHmax=rng(.5, 3, .05), dpQb=rng(20, 300, 5), dpQc=rng(5, 200, 5))
        for q, v in a.items(): setv(pg, q, v)
        hmax = max(a['dpHmax'], a['dpHmin'] + .05); e = deposito(a['dpA'], a['dpHmin'], hmax, a['dpQb'], a['dpQc'], a['dpP']); g = kv(pg, 'dpKp'); t = kt(pg, 'dpKp')
        exp = [e['dV'], e.get('tll'), e['tva'], e.get('T'), e['cph'], e['arr'], e['duty'] * 100, e['E']]
        if not cmp(g, exp, [.6, .006, .006, .006, .0006, .06, .06, .006]) or (not e['ok']) != (t[1] == 'Nunca llena'): bad.append((a, g, exp))
    ok(not bad and not BAD.search(pg.locator('#automatizacion').inner_text()), f'simulación 2: 25 depósitos: volumen, llenado, vaciado, ciclo, arranques, ciclo de trabajo y energía {bad[:1]}')
    pg.click('#dpRes'); ok(cmp(kv(pg, 'dpKp'), [2000, 25, 50, 75, .8, 19.2, 33.3, 6], [0, 0, 0, 0, .001, .06, .06, .006]) and 'NMIN' in pg.locator('#dpCod').text_content(), 'simulación 2: ejemplo del depósito (25 + 50 min, 6 kWh) y su programa')
    # ---- simulación 3: SCADA y OEE
    tab(pg, 'scada'); bad = []; vistos = set()
    for k in range(25):
        sel(pg, 'scEv', random.choice(['ninguno', 'puerta', 'compresor'])); Ts = random.choice([1, 2, 5, 10, 15, 30]); sel(pg, 'scTs', Ts)
        a = dict(scAmp=rng(0, 4, .1), scRu=rng(0, 1.5, .05), scAH=rng(5, 12, .5), scAL=rng(-2, 3, .5), scHb=rng(0, 2, .1))
        for q, v in a.items(): setv(pg, q, v)
        if k % 4 == 0: pg.click('#scNew')
        xs = lista(pg, 'scList'); e = alarmas(xs, a['scAH'], a['scAL'], a['scHb'], Ts); g = kv(pg, 'scKp'); vistos.add(e[4] + e[5] > 0)
        if len(xs) != 1440 // Ts or not cmp(g, e, [0, .006, .006, .006, 0, 0, 0, .006]): bad.append((a, Ts, g, e))
    ok(not bad and not BAD.search(pg.locator('#scada').inner_text()), f'simulación 3: 25 jornadas: muestras, media, extremos, alarmas altas y bajas con banda muerta y tiempo en alarma calculados del registro mostrado {bad[:1]}')
    pg.click('#scRes'); g = kv(pg, 'scKp'); l1 = pg.locator('#scList').text_content()
    ok(g[4] == 1 and g[6] == 30 and g[3] > 9, f'simulación 3: la puerta abierta da una alarma alta de 30 min ({g})')
    setv(pg, 'scHb', 0); setv(pg, 'scAH', 5.5); n0 = kv(pg, 'scKp')[4]; setv(pg, 'scHb', 1.5); n1 = kv(pg, 'scKp')[4]
    ok(n0 > n1, f'simulación 3: la banda muerta reduce la avalancha de alarmas ({n0} → {n1})')
    pg.click('#scNew'); pg.click('#scRes'); ok(pg.locator('#scList').text_content() == l1, 'simulación 3: la jornada es reproducible con la misma semilla')
    sel(pg, 'scEv', 'ninguno'); ok(kv(pg, 'scKp')[4] == 0, 'simulación 3: sin incidencias no hay alarma alta')
    bad = []
    for k in range(25):
        a = dict(oeTp=rng(60, 960, 10), oePar=rng(0, 240, 5), oeCi=rng(5, 120, 1), oePz=rng(50, 5000, 10), oeDef=rng(0, 200, 1))
        for q, v in a.items(): setv(pg, q, v)
        par = min(a['oePar'], a['oeTp'] - 10); df = min(a['oeDef'], a['oePz']); e = oee(a['oeTp'], par, a['oeCi'], a['oePz'], df); g = kv(pg, 'oeKp')
        coh = e[2] <= 100 + 1e-9
        if not cmp(g, e, [0, .006, .006, .006, 0, .006]) or (kt(pg, 'oeKp')[6] == 'Datos incoherentes') == coh: bad.append((a, g, e))
    ok(not bad, f'simulación 3: 25 cálculos de OEE (disponibilidad, rendimiento, calidad, piezas buenas, OEE y coherencia) {bad[:1]}')
    # ---- simulación 4: predictivo y clasificador
    tab(pg, 'emergentes'); bad = []
    for k in range(25):
        a = dict(pdV0=rng(.5, 4, .1), pdR=rng(0, .2, .005), pdRu=rng(0, 1, .05), pdN=rng(5, 90, 1), pdLim=rng(2, 11, .1))
        for q, v in a.items(): setv(pg, q, v)
        if k % 5 == 0: pg.click('#pdNew')
        ys = lista(pg, 'pdList'); A, B, R2 = reg(ys); g = kv(pg, 'pdKp'); t = kt(pg, 'pdKp')
        dia = (a['pdLim'] - A) / B if B > 0 else None
        exp = [B, A, R2, A + B * (len(ys) + 1), dia, None if dia is None else dia - len(ys)]
        if len(ys) != a['pdN'] or not cmp(g, exp, [.00006, .0006, .0006, .0006, .06, .06]) or (dia is None) != (t[4] == 'No se alcanza'): bad.append((a, g, exp))
    ok(not bad and not BAD.search(pg.locator('#emergentes').inner_text()), f'simulación 4: 25 predicciones: recta de mínimos cuadrados, R², previsión y día del límite calculados de las medidas mostradas {bad[:1]}')
    pg.click('#pdRes'); g = kv(pg, 'pdKp'); ok(.03 < g[0] < .07 and g[4] > 30, f'simulación 4: el ejemplo recupera el desgaste de 0,05 mm/s al día ({g[0]})')
    def motores():
        return [(num(m.group(2)), num(m.group(3)), m.group(4) == 'avería') for m in re.finditer(r'(\d+): (-?[\d,.]+) °C, (-?[\d,.]+) mm/s, (avería|sano)', pg.locator('#clList').text_content())]
    bad = []; mejoras = 0
    for k in range(16):
        sel(pg, 'clOp', random.choice(['o', 'y'])); setv(pg, 'clN', rng(20, 80, 1))
        if k % 3 == 0: pg.click('#clNew')
        l = motores(); Tu, Vu = rng(40, 90, .1), rng(0, 9, .01); setv(pg, 'clT', Tu); setv(pg, 'clV', Vu); op = pg.evaluate("document.getElementById('clOp').value")
        VP, FP, FN, VN = matriz(l, Tu, Vu, op); n = len(l); g = kv(pg, 'clKp')
        exp = [VP, FP, FN, VN, (VP + VN) / n * 100, VP / (VP + FP) * 100 if VP + FP else None, VP / (VP + FN) * 100 if VP + FN else None]
        if n != pg.evaluate("+document.getElementById('clN').value") or not cmp(g, exp, [0, 0, 0, 0, .06, .06, .06]): bad.append(('matriz', op, Tu, Vu, g, exp))
        acc0 = (VP + VN) / n; pg.click('#clEnt'); b = entrena(l, op)
        gt, gv = pg.evaluate("+document.getElementById('clT').value"), pg.evaluate("+document.getElementById('clV').value"); g = kv(pg, 'clKp')
        if not (close(gt, b[0], 0, 1e-9) and close(gv, b[1], 0, 1e-9) and close(g[4], b[2] * 100, 0, .06)): bad.append(('entrena', op, gt, gv, b, g))
        mejoras += b[2] >= acc0 - 1e-12
    ok(not bad, f'simulación 4: 16 matrices de confusión y entrenamientos (umbrales elegidos y exactitud) frente al modelo {bad[:1]}')
    ok(mejoras == 16, 'simulación 4: entrenar nunca empeora la exactitud de la regla')
    # ---- simulación 5: robótica
    tab(pg, 'robotica'); bad = []
    sel(pg, 'rbModo', 'directa')
    for _ in range(20):
        a = dict(rbL1=rng(5, 40, 1), rbL2=rng(5, 40, 1), rbT1=rng(0, 180, 1), rbT2=rng(-150, 150, 1))
        for q, v in a.items(): setv(pg, q, v)
        if not cmp(kv(pg, 'rbKp'), directa(a['rbL1'], a['rbL2'], a['rbT1'], a['rbT2']), [.006, .006, .006, .006, 0, 0]): bad.append((a, kv(pg, 'rbKp')))
    ok(not bad, f'simulación 5: 20 posiciones por cinemática directa {bad[:1]}')
    sel(pg, 'rbModo', 'inversa'); bad = []; nok = nko = 0
    for _ in range(30):
        L1_, L2_ = rng(5, 40, 1), rng(5, 40, 1); r_, f_ = random.uniform(0, L1_ + L2_ + 8), random.uniform(0, math.pi)
        a = dict(rbL1=L1_, rbL2=L2_, rbX=round(r_ * math.cos(f_) * 2) / 2, rbY=round(r_ * math.sin(f_) * 2) / 2); codo = random.choice(['abajo', 'arriba']); sel(pg, 'rbCodo', codo)
        for q, v in a.items(): setv(pg, q, v)
        r = math.hypot(a['rbX'], a['rbY']); dentro = abs(a['rbL1'] - a['rbL2']) <= r <= a['rbL1'] + a['rbL2']; t = kt(pg, 'rbKp'); g = kv(pg, 'rbKp')
        if dentro:
            nok += 1; t1, t2 = g[2], g[3]; d = directa(a['rbL1'], a['rbL2'], t1, t2)
            if t[1] != 'Sí' or not (close(d[0], a['rbX'], 0, .02) and close(d[1], a['rbY'], 0, .02)) or (t2 < -1e-6 if codo == 'abajo' else t2 > 1e-6): bad.append((a, codo, g))
        else:
            nko += 1
            if t[1] != 'No': bad.append((a, 'fuera', t))
    ok(not bad and nok and nko, f'simulación 5: 30 problemas inversos ({nok} alcanzables, comprobados con la directa y la configuración del codo; {nko} fuera del espacio de trabajo) {bad[:1]}')
    bad = []
    for _ in range(20):
        al, mi = random.choice(['1.8', '0.9', '7.5', '15']), random.choice(['1', '2', '4', '8', '16']); sel(pg, 'ppA', al); sel(pg, 'ppM', mi)
        a = dict(ppI=rng(1, 50, 1), ppD=rng(1, 360, .5), ppF=rng(50, 2000, 10))
        for q, v in a.items(): setv(pg, q, v)
        res = float(al) / (int(mi) * a['ppI']); N = round(a['ppD'] / res)
        if not cmp(kv(pg, 'ppKp'), [res, 360 / res, N, abs(N * res - a['ppD']), N / a['ppF'], a['ppF'] * res], [.00006, .6, .6, .00006, .0006, .006]): bad.append((al, mi, a, kv(pg, 'ppKp')))
    ok(not bad, f'simulación 5: 20 movimientos de un motor paso a paso (resolución, pasos, error, tiempo y velocidad) {bad[:1]}')
    bad = []
    for k in range(20):
        a = dict(dfR=rng(2, 8, .1), dfB=rng(8, 30, .5), dfI=rng(-120, 120, 1), dfD=rng(-120, 120, 1), dfT=rng(1, 20, .5))
        if k == 0: a['dfD'] = a['dfI']
        for q, v in a.items(): setv(pg, q, v)
        e = diferencial(a['dfR'], a['dfB'], a['dfI'], a['dfD'], a['dfT']); g = kv(pg, 'dfKp')
        if not cmp(g, e, [.006] * 9) or (e[4] is None) != (kt(pg, 'dfKp')[4] == 'Recto'): bad.append((a, g, e))
    ok(not bad and not BAD.search(pg.locator('#robotica').inner_text()), f'simulación 5: 20 trayectorias del robot diferencial (velocidades, giro, radio, ángulo, posición y distancia) {bad[:1]}')
    pg.click('#dfRes'); ok(cmp(kv(pg, 'dfKp')[4:8], [35, 141.43, 21.82, 62.36], [.006] * 4), 'simulación 5: ejemplo del robot (R = 35 cm, 141,43°)')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts() if re.search(r'\d', x)]
    def out(id): return pg.locator('#' + id).inner_text()
    for _ in range(8):
        T0, dT, tau, t = round(random.uniform(-5, 30), 1), round(random.uniform(1, 30), 1), round(random.uniform(1, 60), 1), round(random.uniform(0, 200), 1)
        for q, v in zip(['c1a', 'c1d', 'c1u', 'c1t'], [T0, dT, tau, t]): setc(q, dc(v, 1))
        f = 1 - math.exp(-t / tau)
        if not cmp(bolds('c1o'), [T0 + dT * f, f * 100, T0 + dT, 3 * tau], [.0006, .006, .006, .006]): bad.append(('c1', bolds('c1o')))
        A, dh, Qb, Qc = round(random.uniform(.5, 5), 2), round(random.uniform(.2, 2), 2), random.randint(30, 200), random.randint(5, 100)
        for q, v in zip(['c2a', 'c2h', 'c2b', 'c2c'], [dc(A, 2), dc(dh, 2), str(Qb), str(Qc)]): setc(q, v)
        e = deposito(A, 0, dh, Qb, Qc, 1)
        if e['ok'] and not cmp(bolds('c2o'), [e['dV'], e['tll'], e['tva'], e['T'], e['cph']], [.006, .0006, .0006, .0006, .0006]) or (not e['ok'] and 'no da abasto' not in out('c2o')): bad.append(('c2', A, dh, Qb, Qc, bolds('c2o')))
        Tp = random.randint(100, 900); par = random.randint(0, Tp // 3); ci = random.randint(5, 60); pz = random.randint(10, int((Tp - par) * 60 / ci)); df = random.randint(0, pz // 5)
        for q, v in zip(['c3t', 'c3p', 'c3c', 'c3n', 'c3d'], [Tp, par, ci, pz, df]): setc(q, str(v))
        e = oee(Tp, par, ci, pz, df)
        if not cmp(bolds('c3o'), [e[1], e[2], e[3], e[5]], [.006] * 4): bad.append(('c3', bolds('c3o'), e))
        ys = [round(2 + .15 * i + random.uniform(-.2, .2), 2) for i in range(random.randint(3, 12))]; lim = round(random.uniform(5, 9), 1)
        setc('c4l', '; '.join(dc(y, 2) for y in ys)); setc('c4m', dc(lim, 1)); A_, B_, R2 = reg(ys)
        if B_ > 0 and not cmp(bolds('c4o'), [B_, A_, R2, (lim - A_) / B_, (lim - A_) / B_ - len(ys)], [.00006, .00006, .00006, .006, .006]): bad.append(('c4', ys, bolds('c4o')))
        L1, L2, t1, t2 = random.randint(5, 40), random.randint(5, 40), random.randint(-180, 180), random.randint(-150, 150)
        for q, v in zip(['c5a', 'c5b', 'c5c', 'c5d'], [L1, L2, t1, t2]): setc(q, str(v))
        d = directa(L1, L2, t1, t2)
        if not cmp(bolds('c5o'), [d[0], d[1], d[3]], [.0006, .0006, .0006]): bad.append(('c5', bolds('c5o'), d))
        al, mi, i_, dth, f_ = random.choice([1.8, .9, 7.5]), random.choice([1, 2, 4, 8, 16]), random.randint(1, 20), round(random.uniform(1, 360), 1), random.randint(50, 2000)
        for q, v in zip(['c6a', 'c6m', 'c6i', 'c6d', 'c6f'], [dc(al, 1), str(mi), str(i_), dc(dth, 1), str(f_)]): setc(q, v)
        res = al / (mi * i_); N = round(dth / res)
        if not cmp(bolds('c6o'), [res, N, abs(N * res - dth), N / f_], [.000006, 0, .000006, .00006]): bad.append(('c6', bolds('c6o'), res, N))
    setc('c1u', '0'); bad += [] if 'Revisa' in out('c1o') else ['c1 τ = 0']
    setc('c2b', '30'); setc('c2c', '40'); bad += [] if 'no da abasto' in out('c2o') else ['c2 sin abasto']
    setc('c3d', '99999'); bad += [] if 'Revisa' in out('c3o') else ['c3 más defectuosas que piezas']
    setc('c4l', '3'); bad += [] if 'Revisa' in out('c4o') else ['c4 una sola medida']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 10, 'banco: 10 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    e = math.exp; k12 = .4; T12 = (10 + 20 * k12 * 20) / (1 + 20 * k12); d22 = deposito(1.5, .4, 1.2, 90, 30, .55)
    xs31 = [7.6, 8.2, 7.9, 8.3, 7.8, 8.1, 7.2, 6.9, 8.4, 8.6]; a0 = alarmas(xs31, 8, -99, 0, 5); a5 = alarmas(xs31, 8, -99, .5, 5); o32 = oee(450, 60, 40, 520, 26)
    A41, B41, R41 = reg([2.4, 2.5, 2.8, 2.9, 3.1, 3.3]); d41 = (7.1 - A41) / B41; d51 = directa(25, 20, 60, -30)
    c2 = (30 ** 2 + 20 ** 2 - 25 ** 2 - 20 ** 2) / (2 * 25 * 20); q2 = math.acos(c2); q1 = math.atan2(20, 30) - math.atan2(20 * math.sin(q2), 25 + 20 * math.cos(q2)); q1b = math.atan2(20, 30) - math.atan2(-20 * math.sin(q2), 25 + 20 * math.cos(q2))
    m52 = diferencial(3, 12, 30, 50, 6)
    exp = ['21°C', f'{dc(8 + 13 * (1 - e(-1)), 2)}°C', f'{dc(8 + 13 * (1 - e(-3)), 2)}°C', '17°C', '50%', f'{dc(T12, 2)}°C', f'{dc(20 - T12, 2)}°C', f'{dc(k12 * (20 - T12) * 100, 2)}%', '95%/°C',
           f'{len(unos("alarma"))}combinaciones', f'{len(unos("prensa"))}combinación', f'{len(unos("escalera"))}combinaciones',
           f'{d22["dV"]:.0f}L', f'{d22["tll"]:.0f}min', f'{d22["tva"]:.0f}min', f'{d22["cph"]:.0f}arranqueporhora', f'{d22["arr"]:.0f}aldía', f'{dc(d22["duty"] * 100, 1)}%', f'{dc(d22["E"], 1)}kWh',
           f'{a0[4]}activaciones', f'{a0[6]}min', f'{a5[4]}activaciones', f'{a5[6]}min', f'{dc(o32[1], 2)}%', f'{dc(o32[2], 2)}%', f'{o32[3]:.0f}%', f'{dc(o32[5], 2)}%', f'{dc(o32[4] / 7.5, 2)}piezas/h',
           f'{dc(B41, 4)}mm/s/día', f'{dc(A41, 4)}mm/s', dc(d41, 2), f'{dc(d41 - 6, 2)}días', f'{dc(A41 + 7 * B41, 2)}mm/s', dc(R41, 3), '92%', f'{dc(24 / 34 * 100, 2)}%', '80%',
           f'{dc(d51[0], 2)}cm', f'{dc(d51[1], 2)}cm', '5cm', '45cm', f'{dc(math.degrees(q2), 2)}°', f'{dc(math.degrees(q1), 2)}°', f'{dc(math.degrees(q1b), 2)}°',
           f'{dc(m52[0], 2)}cm/s', f'{dc(m52[1], 2)}cm/s', f'{dc(m52[2], 2)}cm/s', f'{m52[3]:.0f}°/s', f'{m52[4]:.0f}cm', f'{m52[5]:.0f}°', f'{m52[7]:.0f}', f'{dc(m52[8], 1)}cm', '1vuelta']
    miss = [x for x in exp if x not in txt]
    ok(not miss, f'banco: los resultados del solucionario coinciden con el modelo ({len(exp)} valores) {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    A5, B5, _ = reg([2.0, 2.2, 2.3, 2.6, 2.7]); d6 = directa(20, 15, 30, 45); o4 = oee(480, 45, 30, 700, 14); r1 = (10 + 20 * 21) / 21
    exp = [f'{dc(10 + 11 * (1 - e(-1)), 2)}°C', f'{dc(10 + 11 * (1 - e(-3)), 2)}°C', '1°C', f'{dc(21 - r1, 2)}°C', f'{dc(r1, 2)}°C', '2000L', '25min', '50min', '0,8arranques',
           f'{dc(o4[1], 2)}%', f'{dc(o4[2], 2)}%', f'{o4[3]:.0f}%', f'{dc(o4[5], 2)}%', f'{dc(B5, 2)}mm/s/día', f'{dc(A5, 2)}mm/s', dc((7.1 - A5) / B5, 2),
           f'{dc(d6[0], 1)}cm', f'{dc(d6[1], 2)}cm', '0,075°', '1600pasos', '2s', f'{dc(3 * 2 * math.pi, 2)}cm/s', f'{dc(7.5 * math.pi / 2, 2)}cm', '0,625']
    miss = [x for x in exp if x not in txt]
    ok(not miss, f'cuestiones resueltas: resultados coherentes con el modelo ({len(exp)} valores) {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['control', 'automatizacion', 'scada', 'emergentes', 'robotica', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    ids = pg.evaluate("[...document.querySelectorAll(['control','automatizacion','scada','emergentes','robotica','calculos'].map(t=>'#'+t+' input, #'+t+' select').join(','))].map(e=>e.id).filter(Boolean)"); sin = [i for i in ids if not pg.evaluate(f"!!LAB.help.V['{i}']")]
    hv = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars)"); ok(not sin and set(ids) <= set(hv), f'ayudas: todos los controles ({len(ids)}) tienen ficha de variable y aparecen en la ayuda de su simulación {sin[:5]}')
    bad = []
    for q in ['teoria', 'control', 'automatizacion', 'scada', 'emergentes', 'robotica', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de seis apartados y prueba general completados {bad}')
    nb = pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)'); ok(all(n >= 10 for n in nb) and sum(nb) >= 45, f'cada banco de preguntas tiene al menos 10 ({sum(nb)} en total)')
    nn = 0; bad = []
    for q in ['control', 'automatizacion', 'scada', 'emergentes', 'robotica', 'calculos']:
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
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Sistemas automáticos' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="automaticos/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de sistemas automáticos')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'control', 'automatizacion', 'scada', 'emergentes', 'robotica', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_automaticos_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"control\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#ctKp .kv').count() == 9, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de sistemas automáticos de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
