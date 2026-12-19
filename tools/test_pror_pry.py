"""Pruebas del laboratorio A de Proyectos de Robótica (src/pror/proyecto), integrador: motor frente a modelos independientes en Python
(coherencia de las 540 mezclas de la máquina de ideas, reparto óptimo por enumeración, calendario con personas limitadas, balance de CO₂ de
un aula minuto a minuto, cinco programas con sus fallos y valoración ponderada), memoria del proyecto, calculadora, teoría, banco, ayudas,
tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json, itertools
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8893
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/proyecto/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8227)
R_ = random.randint; CH = random.choice
# ---------------- modelos independientes (no usan pyr.js; escritos a partir del desarrollo técnico de las ayudas) ----------------
techo = lambda x: math.ceil(x - 1e-9)
ENCAJA = dict(co2=({'co2'}, {'led', 'ven', 'mot'}), luz=({'pir', 'dis'}, {'rel'}), rie=({'hum'}, {'bom'}), pue=({'dis', 'pir'}, {'mot'}), rui=({'mic'}, {'led'}), cal=({'tem'}, {'ven', 'mot'}))
SABE = [(3, 1, 0, 2), (1, 3, 1, 0), (0, 1, 3, 1), (2, 0, 1, 3)]; TAREA = [(0, 4), (1, 3), (2, 4), (0, 3), (1, 2), (3, 2), (3, 3), (3, 2)]; GENTE = ['Alba', 'Bilal', 'Carla', 'Diego']
def reparto(a, H):
    h = [sum(TAREA[i][1] for i, p in enumerate(a) if p == q) for q in range(4)]; nv = [SABE[p][TAREA[i][0]] if p >= 0 else None for i, p in enumerate(a)]
    return dict(h=h, libre=a.count(-1), exc=sum(max(0, x - H) for x in h), cero=nv.count(0), uno=nv.count(1), dif=max(h) - min(h), sin=sum(not any(p == q and nv[i] >= 2 for i, p in enumerate(a)) for q in range(4)))
orden_ = lambda r: (r['exc'], r['cero'], r['sin'], r['dif'], -r['uno'])
FASE = [(2, 2, []), (1, 2, [0]), (2, 1, [1]), (1, 1, [1]), (3, 0, [3]), (3, 1, [1]), (2, 2, [2, 4]), (3, 1, [2]), (3, 2, [5, 6, 7]), (2, 2, [8])]
def duras(x, y, z): d = [f[0] for f in FASE]; d[4] += 3 * x; d[5] += 2 * z; d[2], d[8] = (0, d[8] + 4) if y else (d[2], d[8]); return d
def cadena(d):                                   # la cadena más larga de tareas
    f = []
    for i, (_, _, a) in enumerate(FASE): f.append(d[i] + max([f[j] for j in a], default=0))
    return max(f)
def aula(m, n, ach, u, b, s):
    c = 420.; ab = m == 'siempre'; veces = ab_min = mal = 0; serie = []
    for t in range(360):
        if m == 'auto' and t % s == 0:
            if c >= u and not ab: ab = True; veces += 1
            elif c <= u - b and ab: ab = False
        g = 0 if 165 <= t < 195 else n; c = c + g * 18 / 60 / 150 * 1000 - (ach if ab else .9) / 60 * (c - 420); serie.append(c); ab_min += ab; mal += c > 1000
    return serie, veces, ab_min, mal
def norma(c, ab, bo): return 1 if bo or c >= 1000 else 0 if c <= 800 else ab
FALLA = [lambda c, ab, bo: c == 1000 and not ab and not bo, lambda c, ab, bo: c <= 800 and bo, lambda c, ab, bo: 800 < c < 1000 and ab and not bo, lambda c, ab, bo: False, lambda c, ab, bo: c > 1800 and not bo]   # situaciones en las que cada programa incumple la norma
PESO = [30, 20, 15, 20, 15]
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
SIMS = ['ideas', 'equipo', 'plan', 'prototipo', 'presentar', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    leer = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
    ok(not pg.evaluate("typeof EducAppMotor!=='undefined'"), 'el laboratorio A no lleva el motor de electrónica (decisión del 19-12-2026)')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    def clasif(pre, clave):
        n = len(clave); pon(pg, **{f'{pre}{i}': c for i, c in enumerate(clave)}); pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]
        pon(pg, **{f'{pre}0': otra, f'{pre}1': ''}); limpio = pg.locator(f'#{pre}Out').inner_text() == ''; pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1
    tab(pg, 'ideas'); ok(clasif('pb', ['ok', 'so', 'am', 'cu', 'ok', 'so']) and clasif('sc', list('SCAMPER')), 'simulación 1A y 1C: los seis enunciados y las siete preguntas se corrigen bien')
    bad = []; bien = 0; MO = {'bom', 'mot', 'ven'}
    for n, (S1, A1) in ENCAJA.items():
        for s_ in ('co2', 'pir', 'hum', 'mic', 'tem', 'dis'):
            for a in ('led', 'rel', 'bom', 'mot', 'ven'):
                for r in ('uno', 'dos', 'rel'):
                    q = pg.evaluate('o=>PYR.idea(o)', dict(n=n, s=s_, a=a, r=r)); e = s_ in S1 and a in A1 and r != 'rel'; bien += e; nf_ = (s_ not in S1) + (a not in A1) + (r == 'rel')
                    if q['ok'] != e or len(q['f']) != nf_ or len(q['c']) != (r == 'uno' and a in MO): bad.append((n, s_, a, r, q))
    ok(not bad and bien == 22 and pg.evaluate('PYR.total()') == 540, f'simulación 1B: las 540 mezclas se juzgan bien y encajan {bien} {bad[:1]}')
    bad = []
    for k in range(40):
        n, s_, a, r = CH(list(ENCAJA)), CH(['co2', 'pir', 'hum', 'mic', 'tem', 'dis']), CH(['led', 'rel', 'bom', 'mot', 'ven']), CH(['uno', 'dos', 'rel'])
        if k % 2: s_, a = CH(sorted(ENCAJA[n][0])), CH(sorted(ENCAJA[n][1]))
        pon(pg, idN=n, idS=s_, idR=r, idA=a); e = s_ in ENCAJA[n][0] and a in ENCAJA[n][1] and r != 'rel'; pl = 'No encaja todavía' if not e else 'Encaja, pero…' if r == 'uno' and a in MO else 'Encaja'
        if pill('idTx') != pl or '¿Cómo podríamos' not in pg.locator('#idQ').inner_text(): bad.append((n, s_, a, r, pill('idTx'), pl))
    ok(not bad, f'simulación 1B: 40 mezclas en la página {bad[:1]}')
    pg.click('#idRes'); pg.click('#idSav'); p1 = pill('idTx'); pg.click('#idSav'); p2 = pill('idTx')
    for s_ in ('co2', 'pir', 'hum', 'mic'): pon(pg, idS=s_); pg.click('#idSav')
    pon(pg, idS='dis'); pg.click('#idSav'); p3 = pill('idTx'); nl = pg.locator('#idLs li').count(); v0 = [pg.evaluate("['idS','idR','idA'].map(i=>document.getElementById(i).value).join()") for _ in range(12) if not pg.click('#idRnd')]
    ok((p1, p2, p3, nl) == ('Guardada', 'Repetida', 'Cinco ideas', 5) and len(set(v0)) > 5 and pg.evaluate("document.getElementById('idN').value") == 'co2', f'simulación 1B: guardar, repetida, máximo de cinco y mezclas al azar sin cambiar la necesidad {p1, p2, p3, nl}')
    # ---- simulación 2
    tab(pg, 'equipo'); bad = []; vis = set()
    for k in range(60):
        H = R_(4, 12); a = [R_(-1 if k % 3 == 0 else 0, 3) for _ in TAREA] if k % 2 else [CH([p for p in range(4) if SABE[p][h] >= 1]) for h, _ in TAREA]; pon(pg, eqH=H, **{f'tk{i}': p for i, p in enumerate(a)}); r = reparto(a, H); g = [num(x) for x in kt(pg, 'eqKp')]; pl = 'Buen reparto' if not (r['libre'] or r['exc'] or r['cero'] or r['dif'] > 2 or r['sin']) else 'Empieza a repartir' if r['libre'] == 8 else 'Se puede mejorar'; vis.add(pl); hh = [num(x) for x in re.findall(r'(\d+) h(?=<)', pg.locator('#eqFg').inner_html())][:4]
        if not cmp(g, [r['libre'], r['exc'], r['dif'], r['uno']], [0] * 4) or pill('eqTx') != pl or hh != r['h']: bad.append((H, a, g, r, pill('eqTx'), hh))
    ok(not bad, f'simulación 2A: 60 repartos con horas, excesos, diferencias y tareas para aprender {sorted(vis)} {bad[:1]}')
    mejor = {H: min(orden_(reparto(list(a), H)) for a in itertools.product(range(4), repeat=8)) for H in (4, 6)}; bad = []
    for H in (4, 6, 9):
        pon(pg, eqH=H); pg.click('#eqAuto'); a = [int(x) for x in pg.evaluate("[0,1,2,3,4,5,6,7].map(i=>document.getElementById('tk'+i).value)")]; o = orden_(reparto(a, H))
        if o != mejor.get(H, mejor[6]) or (pill('eqTx') == 'Buen reparto') != (H >= 6): bad.append((H, a, o, mejor))
    pg.click('#eqRes'); ok(not bad and pill('eqTx') == 'Empieza a repartir', f'simulación 2A: el reparto automático es el mejor de los 65 536 posibles {bad[:1]}')
    ok(clasif('cv', ['tur', 'esc', 'cri', 'acu', 'ayu', 'esc']), 'simulación 2B: las seis situaciones se corrigen bien')
    # ---- simulación 3
    tab(pg, 'plan'); ok(clasif('or', list('4152736')) and clasif('at', ['div', 'ant', 'des', 'exp', 'ped', 'div']), 'simulación 3A y 3C: las siete fases y los seis atascos se corrigen bien'); bad = []; vis = set(); fines = {}
    for p_ in range(2, 6):
        for x, y, z in itertools.product((0, 1), repeat=3):
            d = R_(10, 26); pon(pg, plP=p_, plD=d, plX=x, plY=y, plZ=z); q = pg.evaluate('o=>PYR.plan(o)', dict(p=p_, d=d, x=x, y=y, z=z)); du = duras(x, y, z); S1, E1 = q['s'], q['e']; fin = max(E1); fines[(p_, x, y, z)] = fin; g = [num(v) for v in kt(pg, 'plKp')]; cr = cadena(du); tr = sum(f[1] * k for f, k in zip(FASE, du)); pl = 'No se llega' if fin > d else 'Muy justo' if d - fin < 2 else 'Se llega con margen'; vis.add(pl)
            bien = all(E1[i] - S1[i] == du[i] for i in range(10)) and all(S1[i] >= E1[j] for i, f in enumerate(FASE) for j in f[2]); usa = lambda t: sum(f[1] for i, f in enumerate(FASE) if S1[i] <= t < E1[i]); cabe = all(usa(t) <= p_ for t in range(fin))
            espera = all(any(E1[j] > t for j in FASE[i][2]) or usa(t) + FASE[i][1] > p_ for i in range(10) if du[i] for t in range(S1[i]))      # nadie espera si podía empezar
            if not (bien and cabe and espera) or fin < cr or not cmp(g, [fin, d - fin, cr, tr / p_ / fin * 100], [0, 0, 0, .51]) or pill('plTx') != pl: bad.append((p_, d, x, y, z, q, g, bien, cabe, espera))
    ok(not bad and len(vis) >= 2 and fines[(3, 0, 0, 0)] == 14, f'simulación 3B: 32 calendarios respetan el orden y las personas, sin esperas inútiles {bad[:1]}')
    ok(all(fines[(a, *r)] >= fines[(a + 1, *r)] for a in (2, 3, 4) for r in itertools.product((0, 1), repeat=3)), 'simulación 3B: con más gente nunca se tarda más')
    # ---- simulación 4
    tab(pg, 'prototipo'); bad = []; vis = set()
    for k in range(70):
        o = dict(coM=CH(['nada', 'siempre', 'auto', 'auto', 'auto']), coN=R_(0, 35), coA=R_(2, 14), coU=50 * R_(14, 28), coB=50 * R_(0, 8), coS=R_(1, 20) if k % 2 else 1); pon(pg, **o); S1, ve, mi, ma = aula(*o.values()); g = kt(pg, 'coKp'); q = pg.evaluate('o=>PYR.aula(o).l.map(x=>x[0])', dict(m=o['coM'], n=o['coN'], a=o['coA'], u=o['coU'], b=o['coB'], s=o['coS'])); mx = max(420, *S1); pl = {'nada': 'Aire cargado' if ma else 'Aire limpio', 'siempre': 'No basta' if ma else 'Aire limpio, pero…', 'auto': 'Llega tarde' if mx > 1200 else 'Abre y cierra sin parar' if ve > 12 else 'Funciona bien'}[o['coM']]; vis.add(pl)
        if not cmp(q, S1, [1e-6] * 360) or not cmp([num(g[0]), num(g[1]), num(g[2])], [mx, ma, mi], [.51, 0, 0]) or g[3] != (str(ve) if o['coM'] == 'auto' else '—') or pill('coTx') != pl or pg.locator('#coQ').is_visible() != (o['coM'] == 'auto'): bad.append((o, g, mx, ma, mi, ve, pill('coTx'), pl))
    ok(not bad and len(vis) >= 6, f'simulación 4A: 70 mañanas minuto a minuto {sorted(vis)} {bad[:1]}')
    bad = []
    for v in range(5):
        for c in list(range(400, 2001, 100)) + [780, 820, 980, 1020, 1820]:
            for ab, bo in itertools.product((0, 1), repeat=2):
                h = pg.evaluate('([v,c,a,b])=>[PYR.norma(c,a,b),PYR.VER[v][1](c,a,b)]', [v, c, ab, bo])
                if h[0] != norma(c, ab, bo) or (h[0] != h[1]) != bool(FALLA[v](c, ab, bo)): bad.append((v, c, ab, bo, h))
    ok(not bad, f'simulación 4B: los cinco programas incumplen la norma solo donde deben {bad[:2]}')
    CASOS = [(1000, 0, 0), (800, 1, 0), (900, 1, 0), (900, 0, 0), (600, 0, 1), (1900, 0, 0)]; r = []
    for v in range(5):
        pon(pg, fcV=v); pg.click('#fcOk'); r.append(pill('fcTx') == 'Aún no se sabe' and '6 situaciones' in pg.locator('#fcTx').inner_text()); hit = []
        for c, ab, bo in CASOS: pon(pg, fcC=c, fcE=ab, fcB=bo); pg.click('#fcGo'); hit.append('cazado' in pg.locator('#fcTx').inner_text())
        r.append(hit == [bool(FALLA[v](*c)) for c in CASOS] and pg.locator('#fcSt .edok').count() == 6 and pg.locator('#fcTb td.ko').count() == sum(hit)); pg.click('#fcOk'); r.append(pill('fcTx') == ('De acuerdo' if v == 3 else 'Sí tiene un fallo'))
    pg.click('#fcRes'); ok(all(r) and len(r) == 15 and pg.locator('#fcSt .edok').count() == 0, f'simulación 4B: con seis pruebas se cazan los cuatro fallos y se acepta el programa bueno {r}')
    ok(clasif('he', ['sim', 'cad', 'ver', 'hoj', 'tab', 'enc']), 'simulación 4C: las seis necesidades se unen con su herramienta')
    # ---- simulación 5
    tab(pg, 'presentar'); bad = []
    for k in range(50):
        v = [R_(1, 4) for _ in range(5)] if k else [4] * 5; pon(pg, ruA=v[0], ruB=v[1], ruC=v[2], ruD=v[3], ruE=v[4]); g = kt(pg, 'ruKp'); e = sum(a * b for a, b in zip(v, PESO)) / 40; m = min(v); pl = 'Todo al máximo' if m == 4 else 'Muy buen nivel' if m == 3 else 'Siguiente paso'; pri = pg.evaluate(f'PYR.RUB[{v.index(m)}][0]')
        if not close(num(g[0].split('/')[0]), e, 0, .0051) or g[1] != f'{m} de 4' or pill('ruTx') != pl or (m < 4 and pri not in pg.locator('#ruTx').inner_text()): bad.append((v, g, e, pill('ruTx')))
    ok(not bad, f'simulación 5A: 50 valoraciones ponderadas con su consejo {bad[:1]}')
    ok(clasif('fb', ['va', 'ut', 'pe', 'va', 'ut', 'pe']), 'simulación 5B: los seis comentarios se corrigen bien')
    pg.click('#meCl'); pg.click('#meGo'); v0 = pill('meTx'), pg.locator('#meTx').inner_text(); pg.click('#meIn'); tr = pg.evaluate("['meN','meS','meR','meA'].map(i=>document.getElementById(i).value)")
    pon(pg, meP='1000 ppm: abre\n800 ppm: cierra', meO='Gasta 0,1 W en reposo', meE='Alba: programa\nBilal: <i>circuito</i>', meM='Guardar los datos'); pg.click('#meGo'); v1 = pill('meTx'), pg.locator('#meTx').inner_text(); pon(pg, meP='1000 ppm: abre\n800 ppm: cierra\n\nBotón: abre'); pg.click('#meGo'); v2 = pill('meTx'); h = pg.locator('#meOut')
    ok(v0[0] == v1[0] == 'Incompleta' and v0[1].count(',') == 8 and 'tres pruebas' in v1[1] and v2 == 'Completa' and tr == ['El aire del aula se carga', 'Micrófono', 'Un límite', 'Bomba de agua'] and '<i>circuito</i>' in h.inner_text() and h.locator('li').count() == 5, f'simulación 5C: la memoria trae la última idea, avisa de lo que falta y se completa {v0} {v1} {tr}')
    with pg.expect_download() as d: pg.click('#meDl')
    t = open(d.value.path(), encoding='utf-8').read(); pg.click('#meCl'); ok(d.value.suggested_filename == 'memoria_proyecto.txt' and all(x in t for x in ['Necesidad: El aire del aula se carga', '- 1000 ppm: abre\n- 800 ppm: cierra\n- Botón: abre', '- Bilal: <i>circuito</i>', 'Próxima mejora: Guardar los datos']) and pg.evaluate("document.getElementById('meP').value") == '' and pg.locator('#meOut .informe').count() == 0, 'simulación 5C: la memoria se descarga en texto y se puede vaciar')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []; bolds = lambda i: [num(x) for x in pg.locator(f'#{i} b').all_inner_texts()]; out = lambda i: pg.locator('#' + i).inner_text(); cm = lambda x: str(x).replace('.', ','); U = lambda a, b, k: round(random.uniform(a, b), k)
    for k in range(20):
        a = [R_(1, 9) for _ in range(4)]; h1, p1, s1, m1 = U(5, 60, 1), R_(1, 6), U(.5, 2, 2), R_(0, 60); m, i1, p2 = U(5, 200, 2), R_(0, 40), R_(1, 6); f, n4 = U(50, 100, 1), R_(1, 12); n5, v5, t5 = R_(1, 35), R_(60, 300), U(1, 60, 1); r6, v6, n6 = U(.5, 12, 1), R_(60, 300), R_(1, 35)
        pon(pg, c1a=a[0], c1b=a[1], c1c=a[2], c1d=a[3], c2h=cm(h1), c2p=p1, c2s=cm(s1), c2m=m1, c3m=cm(m), c3i=i1, c3p=p2, c4p=cm(f), c4n=n4, c5n=n5, c5v=v5, c5t=cm(t5), c6r=cm(r6), c6v=v6, c6n=n6); B_ = h1 / p1 / s1; F_ = (f / 100) ** n4 * 100; X_ = n5 * 18 / v5 * 1000 * t5 / 60; M_ = math.prod(a)
        for i, e_, ab in [('c1o', [M_, M_ / 60], [0, .051]), ('c2o', [B_, techo(B_ * (1 + m1 / 100))], [.0051, 0]), ('c3o', [m * (1 + i1 / 100), m * (1 + i1 / 100) / p2], [.0051] * 2), ('c4o', [F_, 100 - F_], [.051, .51]), ('c5o', [X_, 420 + X_], [.51] * 2), ('c6o', [r6 * v6, r6 * v6 * 1000 / 3600 / n6], [.51, .051])]:
            if not cmp(bolds(i), e_, ab): bad.append((i, out(i), e_))
    for a, i in [(dict(c1a='0'), 'c1o'), (dict(c2p='1,5'), 'c2o'), (dict(c3m='x'), 'c3o'), (dict(c4p='101'), 'c4o'), (dict(c5v='0'), 'c5o'), (dict(c6n='-3'), 'c6o')]:
        pon(pg, **a); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 20 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 18 and not bad and figs >= 8, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber A.0{c}' in todo for c in '1234') and 'PAU' not in todo, 'teoría: trabaja los cuatro saberes del bloque A y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    sb = 26 * 18 / 60 / 150 * 1000; _, ve, _, _ = aula('auto', 26, 8, 1000, 200, 1); ok(f'sube{dc(sb, 0)}ppmcadaminuto' in abre('simular') and 11 < 580 / sb < 11.5 and ve == 2 and f'{round(.95 ** 5 * 100)}%' in abre('probar') and f'{cadena(duras(0, 0, 0))}sesiones' in abre('planificar') and 'encajan22' in abre('generar'), 'teoría: los números de la simulación, las pruebas, el plan y las mezclas salen del modelo')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); no = lambda *v: dc(sum(a * b for a, b in zip(v, PESO)) / 40, 2)
    exp = [f'={5 * 4 * 3 * 2}mezclas', '=2h', '=6mezclas', f'={36 / .8:.0f}%', f'={24 / .8:.0f}%', f'={20 / .8:.0f}%', f'={600 * 36 / 80:.0f}personas', f'={18 // 3}h', f'={18 // 2}h', '50%más', '=8min', '=75%', '=40%', f'={2 + max(3, 5) + 2}sesiones', '=2sesiones', '=3sesiones', f'={30 / 3:.0f}sesiones', f'={30 / 3 * 1.2:.0f}sesiones', '=6semanas', f'={30 * 18 / 180 * 1000 / 60:.0f}ppm/min', f'={dc(580 / 50, 1)}min', f'={420 + 50 * 55}ppm', f'={dc(.9 ** 4 * 100, 1)}%', f'={dc(.98 ** 4 * 100, 1)}%', f'={dc(.9 ** 3 * 100, 1)}%', f'={no(4, 3, 2, 3, 2)}', f'={no(4, 3, 4, 3, 2)}', f'={no(4, 4, 2, 3, 2)}', '=70%', '=90%', 'entre3', '=81%']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={4 * 5 * 4 * 2}', '=8sesiones', '=10', '=1sesión', '=50ppm', f'={dc(.9 ** 3 * 100, 1)}%', '1000ppm', f'={dc(46 * 1.2 / 4, 2)}€', f'={no(3, 3, 2, 3, 2)}']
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
    MOD = [('ideas', 0, lambda a: (math.prod(a[:4]), math.prod(a[:4]) / a[4])), ('ideas', 1, lambda a: (100 * a[1] / a[0], a[2] * a[1] / a[0])), ('ideas', 2, lambda a: (a[0] * a[1], a[0] * a[1] * (1 - a[2] / 100))),
           ('equipo', 0, lambda a: (a[0] / a[1], a[0] / (a[1] - 1))), ('equipo', 1, lambda a: ((a[0] - a[1]) / a[2], 100 * a[3] / (a[0] - a[1]))), ('equipo', 2, lambda a: (sum(a) / 4, max(a) - sum(a) / 4)),
           ('plan', 0, lambda a: (a[0] + max(a[1], a[2]) + a[3], a[4] - a[0] - max(a[1], a[2]) - a[3])), ('plan', 1, lambda a: (a[0] / a[1] / a[2], a[0] / a[1] / a[2] * (1 + a[3] / 100))), ('plan', 2, lambda a: (100 * a[1] / a[0], (a[0] - a[1]) / (a[1] / a[2]))),
           ('prototipo', 0, lambda a: (a[1] * a[2] * 1e6 / a[0] / 60, (a[4] - a[3]) / (a[1] * a[2] * 1e6 / a[0] / 60))), ('prototipo', 1, lambda a: (100 * (a[1] / 100) ** a[0], a[2] * (1 - (a[1] / 100) ** a[0]))), ('prototipo', 2, lambda a: (a[0] * a[1], a[0] * a[1] * 1000 / 3600 / a[2])),
           ('presentar', 0, lambda a: (sum(x * y for x, y in zip(a[:3], a[3:])) / 40, (sum(x * y for x, y in zip(a[:3], a[3:])) + a[1]) / 40)), ('presentar', 1, lambda a: (100 * a[1] / a[0], 100 * (a[1] / a[0]) ** 2)), ('presentar', 2, lambda a: ((a[0] - a[1]) * 60 / a[2], 100 * a[1] / a[0])),
           ('calculos', 0, lambda a: (a[0] * (1 + a[1] / 100), a[0] * (1 + a[1] / 100) / a[2])), ('calculos', 1, lambda a: (a[0] / a[1] / a[2], techo(a[0] / a[1] / a[2]))), ('calculos', 2, lambda a: (a[0] * a[1] * a[2] / 1e4, a[0] * a[3] * a[2] / 1e4))]
    for q, i, f in MOD:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(80)
        for _ in range(10):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(' '.join(re.findall(r'<b>(.*?)</b>', re.sub(r'm³', 'm', c['t'])))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 180, f'retos: {vistos} soluciones de los 18 generadores recalculadas a partir del enunciado {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_pry_{t}.png'), full_page=True)
    # ---- portal, móvil y un solo archivo
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Proyecto de robótica' in t and 'Bloque A' in t and '1.1 y 1.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="proyecto/"]').count() == 1, 'portal de PROR: el laboratorio del bloque A está disponible')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_pry_m_{t}.png'), full_page=True)
    anch = []
    for s in secs: m.evaluate(f"window.__goTheory('{s}')"); anch += [s] if m.evaluate('document.documentElement.scrollWidth') > 362 else []
    ok(not anch, f'móvil 360 px: ningún apartado de teoría se desborda {anch}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_proyecto_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'plan')
    ok(not ferr and kt(f, 'plKp')[0] == '14 sesiones', f'archivo único: el calendario se calcula sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de proyecto de robótica de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
