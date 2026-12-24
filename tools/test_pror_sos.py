"""Pruebas del laboratorio F de Proyectos de Robótica (src/pror/sostenible): motor frente a modelos independientes en Python
(huella del ciclo de vida, matriz de decisión, consumo y panel, riego día a día, colocación de piezas en una plancha, estación manual y
robotizada, rutas más cortas por fuerza bruta y balance de la IA), contraste de datos, ficha de investigación, calculadora, teoría, banco,
ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json, itertools
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8892
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/sostenible/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8226)
R_ = random.randint; CH = random.choice
# ---------------- modelos independientes (no usan sor.js; escritos a partir del desarrollo técnico de las ayudas) ----------------
techo = lambda x: math.ceil(x - 1e-9)
CHA = dict(alu=(.6, 9), alr=(.6, .6), ace=(1.1, 2), con=(.7, .8), pla=(.5, 2.5), abs=(.5, 3.6)); MIX = dict(red=.12, sol=.04, car=.9)
def huella(m, quita, vida, camb, horas, km, e):
    kg, f = CHA[m]; kg *= 1 - quita / 100; v = vida if camb else min(3, vida); n = techo(10 / v); bat = n * techo(v / 3); masa = kg + 1.2; kwh = (6 + 4 * masa) * horas * 3650 / 1000 / .85
    return dict(n=n, bat=bat, masa=masa, kg=kg, kwh=kwh, res=n * masa + (bat - n) * .3, tot=n * (kg * f + 6 + masa * km * .0001) + bat * 4 + kwh * MIX[e], fases=[n * kg * f, n * 6, bat * 4, n * masa * km * .0001, kwh * MIX[e]])
def riego(e, l, n, u, lluvia, gasta):
    s = 36.; agua = perd = sed = veces = 0; hum = []
    for d in range(30):
        h = s / .6; va = d % n == 0 if e == 'temp' else h < u and not (e == 'prev' and lluvia[d] >= 5 and h > 25)
        if va: agua += l; veces += 1; s += l; perd += max(0, s - 60); s = min(s, 60)
        s = max(0, min(60, s + lluvia[d]) - gasta[d]); hum.append(s / .6); sed += s / .6 < 25
    return agua, perd, sed, veces, hum
def filas(W, H, a, b, m): return max(0, math.floor((W + m) / (a + m) + 1e-9)) * max(0, math.floor((H + m) / (b + m) + 1e-9))
def mejor(W, H, a, b, m):                        # mejor partición en dos zonas, contando sin dibujar
    r = 0
    for p, q in ((a, b), (b, a)):
        for k in range(0, int((H + m) / (q + m) + 1e-9) + 1): r = max(r, (filas(W, k * (q + m) - m, p, q, m) if k else 0) + filas(W, H - k * (q + m), q, p, m))
        for k in range(0, int((W + m) / (p + m) + 1e-9) + 1): r = max(r, (filas(k * (p + m) - m, H, p, q, m) if k else 0) + filas(W - k * (p + m), H, q, p, m))
    return r
def serie(n, r, cap, P, esp, m): he = techo(n / (1 - r / 100)); h = he / cap; t = techo(h / 8); E = P * h + esp * (8 * t - h); return dict(he=he, des=(he - n) * m, h=h, t=t, E=E, ep=E / n * 1000, co2=he * m * 2.5 + E * .12, cp=(he * m * 2.5 + E * .12) / n * 1000)
CONT = [(2, 5, 20), (4, 7, 5), (7, 6, 9), (8, 3, 33), (6, 1, 7), (3, 2, 16), (-2, 4, 4), (-3, 1, 12)]; SEMANA = [1, 1, 1, 1, 1.2, 1.4, 1.1]; _cache = {}
def ruta(ids):                                   # la más corta, probando todos los órdenes
    ids = tuple(ids)
    if not ids: return 0
    if ids not in _cache:
        P = [(0, 0)] + [CONT[i][:2] for i in ids]; M = [[math.dist(a, b) * 1.3 for b in P] for a in P]; _cache[ids] = min((M[0][o[0]] + sum(M[x][y] for x, y in zip(o, o[1:])) + M[o[-1]][0] for o in itertools.permutations(range(1, len(P))) if o[0] <= o[-1]))
    return _cache[ids]
def recogida(e, f, u):
    L = [40.] * 8; km = des = 0; rec = []; dia = []
    for d in range(14):
        ids = [i for i in range(8) if (d % f == 0 if e == 'fija' else L[i] >= u or (e == 'ia' and L[i] + CONT[i][2] * SEMANA[d % 7] > 100))]; k = ruta(ids); km += k; rec += [L[i] for i in ids]; dia.append((k, len(ids)))
        for i in ids: L[i] = 0
        for i in range(8):
            L[i] += CONT[i][2] * SEMANA[d % 7]
            if L[i] > 100 + 1e-9: des += 1; L[i] = 100
    return km, des, rec, dia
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
SIMS = ['materiales', 'energia', 'fabrica', 'ia', 'investigar', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    leer = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
    ok(not pg.evaluate("typeof EducAppMotor!=='undefined'"), 'el laboratorio F no lleva el motor de electrónica (decisión del 19-12-2026)')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    def clasif(pre, clave):
        n = len(clave); pon(pg, **{f'{pre}{i}': c for i, c in enumerate(clave)}); pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]
        pon(pg, **{f'{pre}0': otra, f'{pre}1': ''}); limpio = pg.locator(f'#{pre}Out').inner_text() == ''; pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1
    tab(pg, 'materiales'); bad = []; mayor = set(); FA = ['chasis', 'electrónica y motores', 'baterías', 'transporte', 'uso']; base = huella('alu', 0, 3, False, 2, 2000, 'red')['tot']
    for k in range(60):
        o = dict(maM=CH(list(CHA)), maA=5 * R_(0, 12), maV=R_(1, 10), maR=k % 2, maH=R_(1, 32) / 2, maK=250 * R_(0, 40), maE=CH(list(MIX))); pon(pg, **o); e = huella(*o.values()); g = kt(pg, 'maKp'); m = FA[e['fases'].index(max(e['fases']))]; mayor.add(m); d = 1 - e['tot'] / base; t = pg.locator('#maTx').inner_text(); p_ = pill('maTx')
        if not cmp([num(x) for x in g], [e['tot'], e['n'], e['bat'], e['masa'], e['kwh'], e['res']], [.051, 0, 0, .0051, .51, .051]) or m not in t or (abs(d) > .01 and (abs(num(p_) - abs(d) * 100) > .51 or ('menos' in p_) != (d > 0))) or ('Ojo' in t) != (not o['maR'] and o['maV'] > 3): bad.append((o, g, e, t))
        L_ = [num(x) for x in re.findall(r'([\d.,]+) kg CO₂', pg.locator('#maFg').text_content())]
        if not cmp(L_, [e['tot'], base], [.051, .051]): bad.append((o, 'figura', L_))
    ok(not bad and len(mayor) >= 3, f'simulación 1A: 60 diseños con su huella, robots, baterías, masa, electricidad, residuos y fase que más pesa {bad[:1]}')
    bad = []; NT = {'Aluminio reciclado': (5, 3, 4, 2), 'Contrachapado': (4, 3, 3, 5), 'PLA impreso': (3, 1, 2, 5), 'Acero': (2, 5, 5, 1), 'Aluminio nuevo': (1, 3, 4, 2)}; gana = set()
    for k in range(50):
        w = [R_(0, 5) for _ in range(4)] if k else [0] * 4; pon(pg, dmH=w[0], dmC=w[1], dmR=w[2], dmF=w[3]); f = [x.split('\t') for x in pg.locator('#dmTb tbody tr').all_inner_texts()]; t = pill('dmTx')
        if not sum(w): bad += [] if t == 'Sin criterios' else [(w, t)]; continue
        e = {a: sum(x * y for x, y in zip(v, w)) / sum(w) for a, v in NT.items()}; mx = max(e.values()); G = [a for a in e if mx - e[a] < 1e-9]; gana.add(G[0]); v = [num(x[1]) for x in f]
        if any(not close(num(x[1]), e[x[0]], 0, .0051) or tuple(int(y) for y in x[2:]) != NT[x[0]] for x in f) or v != sorted(v, reverse=True) or t != (G[0] if len(G) == 1 else 'Empate') or pg.locator('#dmTb tr.best').count() != len(G): bad.append((w, f, e, t))
    ok(not bad and len(gana) >= 3, f'simulación 1B: 50 matrices de decisión con orden, empates y caso sin pesos {bad[:1]}')
    ok(clasif('re', ['red', 'reu', 'rep', 'rec', 'reh', 'red', 'rec']), 'simulación 1C: las siete decisiones se corrigen bien')
    # ---- simulación 2
    tab(pg, 'energia'); bad = []; vis = set()
    for k in range(60):
        M, T_, R, S1, B_, P_, H_ = R_(2, 60), R_(0, 48) / 4, R_(0, 100) / 10, k % 2, 5 * R_(2, 60), R_(0, 60), R_(2, 16) / 2; pon(pg, enS=0); pon(pg, enM=M, enT=T_, enR=R, enB=B_, enP=P_, enH=H_, enS=S1); a = M * T_; r = (.1 if S1 else R) * (24 - T_); d = a + r; g = kt(pg, 'enKp'); ge = P_ * H_ * .75; pl = 'El panel basta' if ge >= d else 'El panel no basta'; vis.add(pl)
        if not d: continue
        au = B_ / d; ea = num(g[2]) / (1 if 'día' in g[2] else 24)
        if not cmp([num(g[0]), num(g[1]), num(g[3]), num(g[4]), num(g[5])], [d, r / d * 100, ge, d / H_ / .75, d * .365], [.051, .51, .051, .051, .051]) or not close(ea, au, 0, .051) or ('día' in g[2]) != (au >= 1) or pill('enTx') != pl or ('Más de la mitad' in pg.locator('#enTx').inner_text()) != (r > d / 2): bad.append((M, T_, R, S1, B_, P_, H_, g))
    ok(not bad and len(vis) == 2, f'simulación 2A: 60 días con gasto, reposo, autonomía y panel {bad[:1]}')
    LL, ET = pg.evaluate('[SOR.LLU,SOR.ET]'); bad = []; vis = set()
    for k in range(90):
        e, w, l, n, u = ['temp', 'sens', 'prev'][k % 3], CH(list(LL)), R_(1, 15), R_(1, 7), 5 * R_(4, 16); pon(pg, riE=e, riW=w, riL=l, riN=n, riU=u); a, p_, sed, ve, hum = riego(e, l, n, u, LL[w], ET); g = [num(x) for x in kt(pg, 'riKp')]; pl = 'Las plantas pasan sed' if sed else 'Se pierde agua' if p_ >= .5 else 'Plantas bien regadas'; vis.add(pl); h2 = pg.evaluate('o=>SOR.riego(o).l.map(x=>x.h)', dict(e=e, w=w, l=l, n=n, u=u))
        if not cmp(g, [a, ve, sed, p_], [0, 0, 0, .51]) or pill('riTx') != pl or not cmp(h2, hum, [1e-9] * 30) or pg.locator('#riFg polygon').count() != ve or pg.locator('#riFg circle').count() != sed or pg.locator('#riQ').is_visible() != (e == 'temp'): bad.append((e, w, l, n, u, g, (a, ve, sed, p_), pill('riTx')))
    ok(not bad and len(vis) == 3, f'simulación 2B: 90 meses de riego, día a día, con los tres modos de decidir {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'fabrica'); bad = []; mejora = 0; PL = dict(g=(1200, 800), m=(800, 450), p=(600, 400))
    for k in range(70):
        z, a, b, m, r, n = CH(list(PL)), 5 * R_(8, 80), 5 * R_(8, 60), R_(0, 20), k % 2, 10 * R_(1, 50); W, H = PL[z]; pon(pg, crP=z, crA=a, crB=b, crM=m, crR=r, crN=n); N = mejor(W, H, a, b, m) if r else filas(W, H, a, b, m); g = kt(pg, 'crKp'); mejora += N > filas(W, H, a, b, m); l = pg.evaluate('o=>SOR.corte(o).l', dict(p=z, a=a, b=b, m=m, r=bool(r), n=n))
        dentro = all(x >= -1e-9 and y >= -1e-9 and x + c <= W + 1e-9 and y + d <= H + 1e-9 and {c, d} == {a, b} for x, y, c, d, _ in l); sep = all(x2 >= x1 + c1 + m - 1e-9 or x1 >= x2 + c2 + m - 1e-9 or y2 >= y1 + d1 + m - 1e-9 or y1 >= y2 + d2 + m - 1e-9 for (x1, y1, c1, d1, _), (x2, y2, c2, d2, _) in itertools.combinations(l, 2))
        if num(g[0]) != N or len(l) != N or not dentro or not sep or not close(num(g[1]), N * a * b / W / H * 100, 0, .051) or (N and not cmp([num(g[2]), num(g[3]), num(g[4])], [techo(n / N), techo(n / N) * W * H / 1e6 - n * a * b / 1e6, techo(n / N) * W * H / 1e6 * 2.4 * .8], [0, .0051, .051])) or (not N and pill('crTx') != 'No cabe') or pg.locator('#crFg rect').count() != N + 1: bad.append((z, a, b, m, r, n, N, g, dentro, sep))
    ok(not bad and mejora >= 8, f'simulación 3A: 70 planchas; las piezas caben, no se pisan y respetan la separación; girar mejora {mejora} {bad[:1]}')
    pg.click('#crRes'); a0 = num(kt(pg, 'crKp')[0]); pg.click('#crBest'); ok((a0, num(kt(pg, 'crKp')[0])) == (6, 8), 'simulación 3A: en el ejemplo, de 6 a 8 piezas por plancha con los botones')
    bad = []; vis = set()
    for k in range(60):
        n, r, P_, m, s1 = 20 * R_(1, 150), R_(0, 30) / 2, R_(5, 60) / 10, R_(1, 100) / 100, k % 2; pon(pg, liN=n, liR=r, liP=P_, liM=m, liS=s1); A, B_ = serie(n, 6, 60, .5, .2, m), serie(n, r, 150, P_, .05 if s1 else .6, m); f = [[num(y) for y in x.split('\t')[1:]] for x in pg.locator('#liTb tbody tr').all_inner_texts()]; K = ['he', 'des', 'h', 't', 'E', 'ep', 'co2', 'cp']; d = A['co2'] - B_['co2']; pl = 'Prácticamente igual' if abs(d) / A['co2'] < .005 else 'El robot contamina menos' if d > 0 else 'El robot contamina más'; vis.add(pl)
        if any(not cmp(x, [A[c], B_[c]], [t] * 2) for x, c, t in zip(f, K, [0, .0051, .051, 0, .051, .051, .0051, .051])) or len(f) != 8 or pill('liTx') != pl: bad.append((n, r, P_, m, s1, f, A, B_))
    ok(not bad and len(vis) >= 2, f'simulación 3B: 60 series a mano y con robot {sorted(vis)} {bad[:1]}')
    ok(clasif('ah', ['mat', 'rez', 'ene', 'reb', 'ene', 'mat']), 'simulación 3C: las seis situaciones se corrigen bien')
    # ---- simulación 4
    tab(pg, 'ia'); bad = []; casos = [('fija', f, 85) for f in range(1, 6)] + [(e, 2, u) for e in ('sens', 'ia') for u in range(30, 101, 10)]; ref = recogida('fija', 2, 85)[0]; tot = {}
    for e, f, u in casos:
        dd = R_(1, 14); pon(pg, ruE=e, ruF=f, ruU=u, ruD=dd); km, des, rec, dia = recogida(e, f, u); tot[(e, f, u)] = (km, des); g = kt(pg, 'ruKp'); s_ = pg.locator('#ruKp small').all_inner_texts()
        if not cmp([num(x) for x in g], [dia[dd - 1][0], km, des, sum(rec) / len(rec)], [.051, .51, 0, .51]) or not s_[0].startswith(f'{dia[dd - 1][1]} de 8') or (pill('ruTx') == 'Hay basura en la calle') != (des > 0) or pg.locator('#ruFg polygon').count() != (dia[dd - 1][1] + 1 if dia[dd - 1][1] else 0): bad.append((e, f, u, dd, g, km, des, dia[dd - 1], pill('ruTx')))
    ok(not bad, f'simulación 4A: {len(casos)} planes de recogida de 14 días, con la ruta más corta comprobada por fuerza bruta {bad[:1]}')
    ok(all(tot[('ia', 2, u)][1] <= tot[('sens', 2, u)][1] for u in range(30, 101, 10)) and all(tot[('ia', 2, u)][1] == 0 for u in range(30, 101, 10)), 'simulación 4A: con predicción no se desborda ninguno')
    bad = []; vis = set()
    for k in range(60):
        t, q, c, a = CH([5, 50, 500, 5000]), 10 * R_(1, 200), R_(1, 100) / 10, R_(0, 100) / 2; pon(pg, baT=t, baQ=q, baC=c, baA=a); us = q * c / 1000; ne = a - us; g = kt(pg, 'baKp'); pl = 'Nunca compensa' if ne <= 0 else 'Compensa en el primer año' if ne * 365 >= t else 'Tarda más de un año'; vis.add(pl)
        if not cmp([num(g[0]), num(g[1]), num(g[3])], [us, ne, ne * 365 - t], [.0051, .0051, .51]) or (g[2] == 'nunca') != (ne <= 0) or (ne > 0 and num(g[2]) != techo(t / ne)) or pill('baTx') != pl: bad.append((t, q, c, a, g, pill('baTx')))
    ok(not bad and len(vis) == 3, f'simulación 4B: 60 balances de energía de una IA {bad[:1]}')
    ok(clasif('od', ['2', '6', '7', '11', '15', '12', '3']), 'simulación 4C: los siete usos se unen con su objetivo')
    # ---- simulación 5
    tab(pg, 'investigar'); ok(clasif('fu', ['fi', 'fi', 'ca', 'no', 'ca', 'ca', 'fi', 'no']) and clasif('af', ['fa', 'un', 'ab', 'ok', 'co', 'ok']), 'simulación 5A y 5C: las ocho fuentes y los seis mensajes se corrigen bien')
    bad = []; W_ = [3.2, 3.5, 3.4, 35, .3, 3.6, 3.2]; BU = {0, 1, 2, 5}
    for k in range(40):
        s_ = BU if k == 0 else {i for i in range(7) if random.random() < .5}; pon(pg, **{f'dt{i}': int(i in s_) for i in range(7)}); v = sorted(W_[i] for i in s_); g = kt(pg, 'dtKp'); pg.click('#dtChk'); pl = 'Sin fuentes' if not v else 'Bien contrastado' if s_ == BU else 'Revisa la selección'
        if pill('dtTx') != pl or num(g[0]) != len(v) or (v and (not close(num(g[1]), sum(v) / len(v), 0, .0051) or not close(num(g[2]), (v[(len(v) - 1) // 2] + v[len(v) // 2]) / 2, 0, .0051))) or (v and [pg.locator(f'#dt{i}R span').inner_text().startswith('✔') for i in range(7)] != [(i in s_) == (i in BU) for i in range(7)]): bad.append((s_, g, pill('dtTx')))
    pg.click('#dtRes'); ok(not bad and num(kt(pg, 'dtKp')[0]) == 0, f'simulación 5B: 40 selecciones con media, mediana y corrección fuente a fuente {bad[:1]}')
    pg.click('#fiGo'); v0 = pill('fiTx'), pg.locator('#fiTx').inner_text(); FI = dict(fiT='Robots <b>desbrozadores</b>', fiU='Quitar malas hierbas', fiP='Menos herbicida\n\nTrabajo menos duro', fiN='Precio alto', fiG='Agricultores', fiS='Informe A, 2025\nRevista B'); pon(pg, **FI); pg.click('#fiGo'); v1 = pill('fiTx'), pg.locator('#fiTx').inner_text(); pon(pg, fiS='Informe A, 2025\nRevista B, 2024'); pg.click('#fiGo'); v2 = pill('fiTx'); h = pg.locator('#fiOut')
    ok(v0[0] == v1[0] == 'Incompleta' and v0[1].count(',') == 5 and 'el año de cada fuente' in v1[1] and v2 == 'Completa' and '<b>desbrozadores</b>' in h.inner_text() and h.locator('li').count() == 5, f'simulación 5D: la ficha avisa de lo que falta, se completa y muestra el texto tal cual {v0} {v1}')
    with pg.expect_download() as d: pg.click('#fiDl')
    t = open(d.value.path(), encoding='utf-8').read(); pg.click('#fiCl'); ok(d.value.suggested_filename == 'ficha_investigacion.txt' and all(x in t for x in ['Robots <b>desbrozadores</b>', '- Menos herbicida\n- Trabajo menos duro', '- Precio alto', '- Revista B, 2024']) and pg.evaluate("document.getElementById('fiP').value") == '' and pg.locator('#fiOut .informe').count() == 0, 'simulación 5D: la ficha se descarga en texto y se puede vaciar')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []; bolds = lambda i: [num(x) for x in pg.locator(f'#{i} b').all_inner_texts()]; out = lambda i: pg.locator('#' + i).inner_text(); cm = lambda x: str(x).replace('.', ','); U = lambda a, b, k: round(random.uniform(a, b), k)
    for k in range(20):
        p1, h1, d1, f1 = U(1, 300, 1), U(.5, 24, 1), R_(1, 366), U(0, 1, 2); w, n, e = U(.1, 9, 1), R_(1, 60), U(.05, .4, 2); t, u, a = U(1, 300, 1), U(0, 20, 1), R_(1, 20); sp, W, Z = U(20, 400, 1), R_(40, 200), R_(40, 120); n4 = R_(1, max(1, int(W * Z / sp))); x, s1 = U(1, 900, 1), U(.1, 20, 1); m, r, nu, re_ = U(.1, 20, 1), R_(0, 100), U(1, 12, 1), U(.1, 2, 1)
        pon(pg, c1p=cm(p1), c1h=cm(h1), c1d=d1, c1f=cm(f1), c2w=cm(w), c2n=n, c2e=cm(e), c3t=cm(t), c3u=cm(u), c3a=a, c4n=n4, c4s=cm(sp), c4w=W, c4z=Z, c5x=cm(x), c5s=cm(s1), c6m=cm(m), c6r=r, c6n=cm(nu), c6u=cm(re_)); E = p1 * h1 * d1 / 1000; K = w * n * 8760 / 1000; f6 = nu - (nu - re_) * r / 100
        for i, e_, ab in [('c1o', [E, E * f1], [.0051] * 2), ('c2o', [K, K * e], [.0051] * 2), ('c3o', [t + u * a, t / a + u], [.0051] * 2), ('c4o', [n4 * sp / W / Z * 100, W * Z - n4 * sp], [.051] * 2), ('c5o', [x / s1, x / s1 / 365], [.051, .0051]), ('c6o', [f6, m * f6], [.0051] * 2)]:
            if not cmp(bolds(i), e_, ab): bad.append((i, out(i), e_))
    for a, i in [(dict(c1h='25'), 'c1o'), (dict(c2n='1,5'), 'c2o'), (dict(c3a='0'), 'c3o'), (dict(c4n='9999'), 'c4o'), (dict(c5s='0'), 'c5o'), (dict(c6r='101'), 'c6o')]:
        pon(pg, **a); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 20 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 18 and not bad and figs >= 10, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber F.0{c}' in todo for c in '123') and 'PAU' not in todo, 'teoría: trabaja los tres saberes del bloque F y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    v = lambda e, f, u: f"{dc(recogida(e, f, u)[0], 0)}km{recogida(e, f, u)[1]}"; txt = abre('predecir'); exp = [v('fija', 2, 85), v('sens', 2, 85), v('ia', 2, 85), f'{math.factorial(8) // 2}recorridos']; ok(all(x in txt for x in exp) and math.factorial(15) // 2 > 650e9, f'teoría: la tabla de rutas sale del modelo {[x for x in exp if x not in txt]}')
    a, _, _, ve, _ = riego('prev', 6, 1, 40, LL['normal'], ET); txt = abre('automatismos'); ok(f'riega{ve}díascon6L,entotal{a}L' in txt and '180L' in txt, 'teoría: los litros del mes normal salen del modelo')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    exp = [f'={12 // 4}robots', f'={3 * 48 + 24}kg', f'={60 + 24}kg', '=50%', f'={dc((20 + 9 + 6) / 10, 2)}', f'={dc((10 + 15 + 10) / 10, 2)}', f'={dc(32 / 10, 2)}', f'={dc(44 / 10, 2)}', f'={60 + 4 * 21}Wh', f'={dc(84 / 144 * 100, 1)}%', f'={dc(60 + 2.1, 1)}Wh', f'={45 / 3:.0f}W', '=240L', f'={12 * 8}L', '40%', f'={18 * 1e4 / 2.4e5 * 100:.0f}%', f'={dc(18 * math.pi * 2500 / 2400, 1)}%', f'→{techo(100 / 18)}planchas', '=1000piezas', '=30kWh', '=7kWh', f'{round(7 / 30 * 100)}%', f'={14 * 38}km', f'={dc(70 / 532 * 100, 1)}%', f'={dc(77, 0)}kg', '=5kWh', '=6,5kWh', '=240días', f'→{techo(60 / 6.5)}días', f'={(480 + 500 + 510 + 530 + 5000) // 5}ciclos', '510ciclos', f'={(480 + 500 + 510 + 530) // 4}ciclos', '=60%', f'50+5·4={50 + 20}kg', f'20+5·10={20 + 50}kg']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={dc(.6 * 9, 2)}kg', f'={dc(.36, 2)}kg', f'={dc(32 / 4 + 1.4, 2)}kg', f'={dc(32 / 8 + 1.4, 2)}kg', f'={dc(3 * 8.76, 2)}kWh', f'={60 / 3.75:.0f}W', f'={dc(8 * 230 * 150 / 3600, 1)}%', f'={450 / .9:.0f}', f'={240 / 4.8:.0f}días', f'={dc(48.7 / 5, 2)}W', '3,5W']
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
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    me = lambda v, w: sum(x * y for x, y in zip(v, w)) / sum(w)
    MOD = [('materiales', 0, lambda a: (a[0] / a[2] + a[1], a[0] / a[3] + a[1])), ('materiales', 1, lambda a: (a[0] * a[2], a[0] * (a[1] - a[2]) * a[3])), ('materiales', 2, lambda a: (me(a[3:6], a[:3]), me(a[6:9], a[:3]))),
           ('energia', 0, lambda a: (a[0] * a[1] + (24 - a[0]) * a[2], 100 * (24 - a[0]) * a[2] / (a[0] * a[1] + (24 - a[0]) * a[2]))), ('energia', 1, lambda a: (a[0] / a[1] / .75, a[2] / a[0])), ('energia', 2, lambda a: (a[2] * a[1], 100 * (1 - a[2] / a[0]))),
           ('fabrica', 0, lambda a: (100 * a[2] * a[3] * a[4] / a[0] / a[1], techo(a[5] / a[2]))), ('fabrica', 1, lambda a: (a[0] / (1 - a[1] / 100), (a[0] / (1 - a[1] / 100) - a[0]) * a[2])), ('fabrica', 2, lambda a: (a[0] * a[1] + (24 - a[0]) * a[2], 100 * (24 - a[0]) * a[2] / (a[0] * a[1] + (24 - a[0]) * a[2]))),
           ('ia', 0, lambda a: (a[0] - a[0] * a[1] / 100, a[0] * a[1] / 100 * a[2])), ('ia', 1, lambda a: (a[1] - a[2] * a[3] / 1000, a[0] / (a[1] - a[2] * a[3] / 1000))), ('ia', 2, lambda a: (a[0] + 2 * a[1], (a[2] - a[0]) / a[1])),
           ('investigar', 0, lambda a: (sum(a) / 5, sorted(a)[2])), ('investigar', 1, lambda a: (100 * (1 - a[1] / a[0]), (a[0] - a[1]) * a[3] - a[2])), ('investigar', 2, lambda a: (100 * a[1] / a[0], 100 * (a[1] + a[3]) / (a[0] + a[2]))),
           ('calculos', 0, lambda a: (a[0] * a[1] * a[2] / 1000, a[0] * a[1] * a[2] / 1000 * a[3])), ('calculos', 1, lambda a: (a[0] * a[1] * 8.76, a[0] * a[1] * 8.76 * a[2])), ('calculos', 2, lambda a: (a[2] - (a[2] - a[1]) * a[0] / 100, (a[2] - (a[2] - a[1]) * a[0] / 100) * a[3]))]
    for q, i, f in MOD:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(80)
        for _ in range(10):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(' '.join(re.findall(r'<b>(.*?)</b>', c['t'].replace('CO₂', '')))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 180, f'retos: {vistos} soluciones de los 18 generadores recalculadas a partir del enunciado {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_sos_{t}.png'), full_page=True)
    # ---- portal, móvil y un solo archivo
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Robótica sostenible' in t and 'Bloque F' in t and '5.1 y 5.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="sostenible/"]').count() == 1, 'portal de PROR: el laboratorio del bloque F está disponible')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_sos_m_{t}.png'), full_page=True)
    anch = []
    for s in secs: m.evaluate(f"window.__goTheory('{s}')"); anch += [s] if m.evaluate('document.documentElement.scrollWidth') > 362 else []
    ok(not anch, f'móvil 360 px: ningún apartado de teoría se desborda {anch}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_sostenible_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'materiales')
    ok(not ferr and kt(f, 'maKp')[0] == '76,6 kg', f'archivo único: la huella se calcula sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de robótica sostenible de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
