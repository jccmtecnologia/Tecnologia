"""Pruebas del laboratorio B de Tecnología y Digitalización (src/tecd/comunicacion): motor frente a modelos independientes en Python
(vocabulario, mensajes por canal, copias y documento compartido, vistas por conjuntos de cubos, recuento de piezas posibles, escalas con
fracciones, cotas por rango de un sistema de ecuaciones, plano por coordenadas, volúmenes por integración, licencias y resolución),
calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8897
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/comunicacion/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8897)
# ---------------- modelos independientes (no usan cdi.js) ----------------
VOC = ['pi', 'vi', 'en', 'in', 'bo', 'co', 'es', 'me']; FOR = ['pdf', 'odt', 'jpg', 'png', 'svg', 'stl', 'mp4', 'ods']
CANAL = [{'chat'}, {'correo', 'priv'}, {'foro'}, {'priv'}]
DOC = [('300 mm', '320 mm', '310 mm'), ('80 mm', '75 mm', '90 mm'), ('60 mm', '50 mm', '70 mm'), ('contrachapado', 'cartón pluma', 'pino')]
# piezas: [fila de delante, del medio, de detrás], cada una de izquierda a derecha
PZ = ['111 222 333', '100 100 222', '101 101 232', '111 131 111', '123 123 000', '300 110 012']; OBJ = ['111 100 200', '020 121 020', '212 111 212', '113 111 211', '301 020 103']
def cubos(s): return {(x, y, z) for y, r in enumerate(s.split()) for x, n in enumerate(r) for z in range(int(n))}
def vistas(q):                                     # proyecta cada cubo; casillas (fila desde arriba, columna)
    return {'al': {(2 - z, x) for x, y, z in q}, 'pe': {(2 - z, 2 - y) for x, y, z in q}, 'pl': {(2 - y, x) for x, y, z in q}}
def posibles(s):                                   # recuento fila a fila: por cada fila, combinaciones que dan su perfil; después, el alzado
    v = vistas(cubos(s)); al = [sum((r, x) in v['al'] for r in range(3)) for x in range(3)]; tot = {(0, 0, 0): {0}}
    for y in range(3):
        pe = sum((r, 2 - y) in v['pe'] for r in range(3)); nue = {}
        for f in product(range(4), repeat=3):
            if max(f) != pe or any((n > 0) != ((2 - y, x) in v['pl']) for x, n in enumerate(f)): continue
            for k, c in tot.items(): nue.setdefault(tuple(map(max, k, f)), set()).update(n + sum(f) for n in c)
        tot = nue
    c = tot[tuple(al)]; return min(c), max(c)
OBS = [(300, 200), (9000, 6000), (12000, 7000), (40000, 25000), (58, 24), (12, 12)]
ESC = [F_(20), F_(10), F_(5), F_(2), F_(1), F_(1, 2), F_(1, 5), F_(1, 10), F_(1, 20), F_(1, 50), F_(1, 100), F_(1, 200)]
COT = [('x', 0, 1), ('x', 1, 2), ('x', 2, 3), ('x', 0, 2), ('x', 0, 3), ('y', 0, 1), ('y', 0, 2), ('y', 2, 3), ('y', 0, 3)]
def rango(m):
    m = [[F_(x) for x in r] for r in m]; r = 0
    for c in range(3):
        p = next((i for i in range(r, len(m)) if m[i][c]), None)
        if p is None: continue
        m[r], m[p] = m[p], m[r]
        for i in range(len(m)):
            if i != r and m[i][c]: k = m[i][c] / m[r][c]; m[i] = [a - k * b for a, b in zip(m[i], m[r])]
        r += 1
    return r
def cotas(on):                                     # incógnitas: los tres tramos de cada eje; cada cota es la suma de unos cuantos
    fa = so = 0
    for e in 'xy':
        q = [[1 if a <= t < b else 0 for t in range(3)] for (n, a, b), x in zip(COT, on) if x and n == e]; k = rango(q); fa += 3 - k; so += len(q) - k
    return fa + (not on[9]), so
MOD = ['rect 20 20 160 100;rect 40 20 30 60;rect 110 60 40 30', 'rect 30 25 140 100;circ 45 40 6;circ 155 40 6;circ 155 110 6;circ 45 110 6', 'rect 50 20 100 60;linea 40 80 160 80;linea 100 125 40 80;linea 100 125 160 80']
def volumen(op, p, a, b, l, e, n=4000):            # suma de rebanadas horizontales de la pieza
    V = 0
    for i in range(n):
        w = a if p == 'rect' else a * (1 - (i + .5) / n); V += (w * l if op == 'ext' else math.pi * ((e + w) ** 2 - e * e)) * b / n
    return V
LIC = {'cero': '', 'by': 'BY', 'bysa': 'BY SA', 'bync': 'BY NC', 'bynd': 'BY ND', 'byncsa': 'BY NC SA', 'byncnd': 'BY NC ND', 'todos': None}
def permitido(k, cita, cambia, vende, igual):
    if LIC[k] is None: return False
    c = LIC[k].split(); return not (('BY' in c and not cita) or ('ND' in c and cambia) or ('NC' in c and vende) or ('SA' in c and cambia and not igual))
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
def nf_(x, k): return dc(float(x), k)
SIMS = ['mensajes', 'vistas', 'escalas', 'cad', 'publicar', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'ficticios', 'sin su permiso', 'Nada de lo que hagas aquí se envía')), 'inicio: niveles como propuesta, personas ficticias y permiso para publicar')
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
    tab(pg, 'mensajes'); ok(clasif('vo', VOC), 'simulación 1A: las ocho palabras se corrigen bien'); bad = []; listos = 0
    for i, c in product(range(4), ('correo', 'chat', 'foro', 'priv')):
        for r in range(9):
            on = [1, 1, 1, 1, 0, 0, 0] if r == 0 else [0, 0, 1, 1, 0, 0, 0] if r == 1 else [random.randint(0, 1) for _ in range(7)]
            sel(pg, 'msS', i); sel(pg, 'msC', c)
            for j, x in enumerate(on): marca(pg, f'ms{j + 1}', x)
            fm = c in ('correo', 'foro'); cl = (fm and not on[0]) + (not on[2]) + (not on[3]); tr = (fm and not on[1]) + on[4] + on[5] + (on[6] and c != 'foro'); ca = c in CANAL[i]; e = ca and not cl and not tr; listos += e
            R = lambda n: 'bien' if not n else '1 fallo' if n == 1 else f'{n} fallos'; t = kt(pg, 'msKp'); tx = pg.locator('#msFig').inner_text()
            cuerpo = '\n'.join(tx.split('\n')[1:])
            if t != ['adecuado' if ca else 'no es el mejor', R(cl), R(tr)] or pill('msTxt') != ('Listo para enviar' if e else 'Aún no lo envíes') or (on[4] and cuerpo.replace('(sin asunto)', '') != cuerpo.replace('(sin asunto)', '').upper()) or ('(sin asunto)' in tx) != (fm and not on[0]): bad.append((i, c, on, t, tx))
    ok(not bad and listos >= 5, f'simulación 1B: 144 mensajes (canal, claridad, trato y texto resultante) {bad[:1]}')
    bad = []; est = set()
    for modo, ult in (('copias', 'l'), ('copias', 'a'), ('comp', 'l')):
        for r in range(40):
            A = [random.randint(0, 1) for _ in range(4)] if r > 1 else [0] * 4; L_ = [random.randint(0, 1) for _ in range(4)] if r else [0] * 4
            sel(pg, 'eqM', modo)
            if modo == 'copias': sel(pg, 'eqU', ult)
            for i in range(4): marca(pg, f'ea{i}', A[i]); marca(pg, f'el{i}', L_[i])
            ca = {i: DOC[i][1] for i in range(4) if A[i]}; cl = {i: DOC[i][2] for i in range(4) if L_[i]}; org = {i: DOC[i][0] for i in range(4)}   # como diccionarios que se aplican sobre el original
            if modo == 'copias': fin = {**org, **(ca if ult == 'a' else cl)}; per = len(cl if ult == 'a' else ca); cho = 0
            else: cho = len(ca.keys() & cl.keys()); fin = {**org, **ca, **cl}; per = 0
            t = kv(pg, 'eqKp'); e = None if not ca and not cl else 'Se pierde trabajo' if per else 'Esta vez, sin daños' if modo == 'copias' else 'Hay que hablar' if cho else 'Todo junto'; est.add(e)
            ult_col = pg.evaluate("[...document.querySelectorAll('#eqFig text')].filter(x=>+x.getAttribute('x')===474).slice(1).map(x=>x.textContent)")
            q = [v.replace('✘ ', '') for v in ult_col]; exp = [fin[i] if modo == 'copias' or i not in ca.keys() & cl.keys() else f"¿{DOC[i][1].replace(' mm', '')} o {DOC[i][2]}?" for i in range(4)]
            if t != [len(ca) + len(cl), per, cho] or q != exp or (pill('eqTxt') if e else None) != e or pg.is_disabled('#eqU') != (modo == 'comp'): bad.append((modo, ult, A, L_, t, q, exp))
    ok(not bad and len(est) == 5, f'simulación 1C: 120 repartos de cambios con copias y con documento compartido {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'vistas'); bad = []
    def pulsa(k, f, c): pg.evaluate(f"document.querySelector('#viG [data-v={k}][data-f=\"{f}\"][data-c=\"{c}\"]').click()")
    for i, s in enumerate(PZ):
        sel(pg, 'viK', i); q = cubos(s); v = vistas(q)
        for k in v:
            for f, c in v[k]: pulsa(k, f, c)
        pg.click('#viChk'); bien = pill('viTxt') == 'Las tres vistas, bien' and kt(pg, 'viKp') == ['correcto'] * 3 + [str(len(q))]
        n = random.randint(1, 3); mal = random.sample([(f, c) for f in range(3) for c in range(3)], n); [pulsa('al', f, c) for f, c in mal]; pg.click('#viChk'); m1 = kt(pg, 'viKp')[0] == ('1 casilla mal' if n == 1 else f'{n} casillas mal') and pill('viTxt') == 'Revisa'
        pg.click('#viRes'); vacio = pg.locator('#viG [aria-pressed=true]').count() == 0; pg.click('#viSol'); sol = pg.evaluate("[...document.querySelectorAll('#viG [aria-pressed=true]')].map(b=>b.dataset.v+b.dataset.f+b.dataset.c)")
        if not bien or not m1 or not vacio or set(sol) != {f'{k}{f}{c}' for k in v for f, c in v[k]}: bad.append((i, bien, m1, vacio, sol))
        esp = {(f, 2 - c) for f, c in v['pe']}
        if esp != v['pe']:
            for f, c in esp ^ v['pe']: pulsa('pe', f, c)
            pg.click('#viChk'); bad += [] if 'al revés' in pg.locator('#viTxt').inner_text() else [(i, 'perfil al revés')]
    ok(not bad, f'simulación 2A: vistas de las seis piezas por proyección de cubos, con fallos, perfil al revés y solución {bad[:1]}')
    bad = []; varias = 0
    def pon(s):
        pg.click('#coRes')
        for y, r in enumerate(s.split()):
            for x, n in enumerate(r): pg.evaluate(f"(()=>{{const b=document.querySelector('#coG [data-f=\"{y}\"][data-c=\"{x}\"]');for(let i=0;i<{n};i++)b.click()}})()")
    for i, s in enumerate(OBJ):
        sel(pg, 'coK', i); lo, hi = posibles(s); varias += lo < hi; v = vistas(cubos(s))
        for r in range(9):
            u = s if r == 0 else ' '.join(''.join(random.choice([n, n, n, str(random.randint(0, 3))]) for n in f) for f in s.split()); pon(u); pg.click('#coChk'); w = vistas(cubos(u)); e = [w[k] == v[k] for k in ('al', 'pe', 'pl')]; t = kt(pg, 'coKp')
            if t != [str(len(cubos(u)))] + ['coincide' if x else 'no coincide' for x in e] + [(str(lo) if lo == hi else f'de {lo} a {hi}') if all(e) else '?'] or pill('coTxt') != ('Encargo cumplido' if all(e) else 'Todavía no') or pg.locator('#coFig svg').count() != 1: bad.append((i, u, t, e, lo, hi))
        rec = pg.evaluate("[...document.querySelectorAll('#coVis rect')].filter(r=>!r.getAttribute('fill').startsWith('rgba')).length")
        if rec != sum(len(x) for x in v.values()): bad.append((i, 'dibujo', rec))
    pg.evaluate("(()=>{const b=document.querySelector('#coG button');for(let i=0;i<4;i++)b.click()})()"); u1 = pg.locator('#coG button').first.inner_text(); pg.click('#coRes')
    ok(not bad and varias >= 3, f'simulación 2B: 45 construcciones frente a cinco encargos y recuento de cubos posibles ({varias} con varias soluciones) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'escalas'); bad = []; est = set()
    for i, (L_, A) in enumerate(OBS):
        for p_, W, H in (('A4', 277, 190), ('A3', 400, 277)):
            for k, z in enumerate(ESC):
                sel(pg, 'esK', i); sel(pg, 'esE', k); sel(pg, 'esP', p_); x, y = L_ * z, A * z; cabe = x <= W and y <= H; may = any(L_ * w <= W and A * w <= H for w in ESC if w > z); e = 'No cabe' if not cabe else 'Cabe, pero queda pequeño' if may else 'Buena elección'; est.add((i, p_)) if e == 'Buena elección' else None
                t = kt(pg, 'esKp'); cm = 10 / z; tipo = 'ampliación' if z > 1 else 'natural' if z == 1 else 'reducción'
                if t != [f'{nf_(x, 1)} × {nf_(y, 1)} mm'.replace('.', ',') if x < 1000 else t[0], f'{W} × {H} mm', tipo, nf_(cm / 1000, 2) + ' m' if cm >= 1000 else nf_(cm, 1) + ' mm'] or pill('esTxt') != e or (x >= 1000 and not close(num(t[0]), float(x), 0, .051)): bad.append((i, p_, k, t, e, pill('esTxt')))
    ok(not bad and len(est) == 12, f'simulación 3A: 144 combinaciones de objeto, escala y hoja; siempre hay una mejor {bad[:1]}')
    bad = []; est = set(); buenas = 0
    for r in range(1024):
        on = [(r >> i) & 1 for i in range(10)]; o = pg.evaluate(f'CDI.acotar({on})'); fa, so = cotas(on); tot = on[4] and on[8]; e = 'ambas' if fa and so else 'faltan' if fa else 'sobran' if so else 'bien' if tot else 'total'; est.add(e); buenas += e == 'bien'
        if (o['fa'], o['so'], o['n'], o['e']) != (fa, so, sum(on), e): bad.append((on, o, fa, so, e))
        if r % 37 == 0 or (e in ('bien', 'total') and random.random() < .3):
            for i, x in enumerate(on): marca(pg, f'ac{i}', x)
            oculto = kt(pg, 'acKp')[1:] == ['?', '?']; pg.click('#acChk'); P = {'ambas': 'Faltan y sobran', 'faltan': 'Incompleta', 'sobran': 'Repetida', 'total': 'Se puede fabricar, pero…', 'bien': 'Bien acotada'}[e]
            if not oculto or kv(pg, 'acKp') != [sum(on), fa, so] or pill('acTxt') != P: bad.append((on, kt(pg, 'acKp'), pill('acTxt'), P))
    ok(not bad and len(est) == 5, f'simulación 3B: las 1024 formas de acotar la placa, por rango de matrices ({buenas} bien acotadas) {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'cad'); bad = []
    def ordenes(t): pg.fill('#cdT', t); pg.wait_for_timeout(5); return kt(pg, 'cdKp'), pill('cdTxt') if pg.locator('#cdTxt .pill').count() else ''
    def largo(l):
        o, *v = l.split(); v = [float(x) for x in v]; return 2 * v[2] + 2 * v[3] if o == 'rect' else 2 * math.pi * v[2] if o == 'circ' else math.dist(v[:2], v[2:])
    def bordes(l):
        o, *v = l.split(); v = [float(x) for x in v]; return ([v[0], v[0] + v[2]], [v[1], v[1] + v[3]]) if o == 'rect' else ([v[0] - v[2], v[0] + v[2]], [v[1] - v[2], v[1] + v[2]]) if o == 'circ' else (v[::2], v[1::2])
    for i, m_ in enumerate(MOD):
        sel(pg, 'cdM', i); L_ = m_.split(';'); random.shuffle(L_); vac = pg.input_value('#cdT') == ''
        for n in range(1, len(L_) + 1):
            t, e = ordenes('\n'.join(L_[:n])); X = [x for l in L_[:n] for x in bordes(l)[0]]; Y = [y for l in L_[:n] for y in bordes(l)[1]]
            if t[:2] != [str(n), f'{n} de {len(L_)}'] or not close(num(t[2]), sum(map(largo, L_[:n])), 0, .051) or t[3] != f'{dc(max(X) - min(X), 1)} × {dc(max(Y) - min(Y), 1)} mm' or e != ('Plano terminado' if n == len(L_) else 'En marcha'): bad.append((i, n, t, e))
        t, e = ordenes('\n'.join(L_ + ['circ 100 75 5'])); bad += [] if e == 'En marcha' and 'no está en el modelo' in pg.locator('#cdTxt').inner_text() else [(i, 'sobra', e)]
        pg.click('#cdRes'); pg.click('#cdSol'); bad += [] if vac and pill('cdTxt') == 'Plano terminado' else [(i, 'solución')]
    for t, m_ in [('cuadrado 1 2 3', 'no conozco'), ('rect 1 2 3', '4 números'), ('rect 10 10 a 5', '4 números'), ('copia 5 5', 'ninguna figura'), ('rect 10 10 -5 5', 'mayores que 0'), ('circ 5 5 9', 'se sale'), ('rect 150 10 60 10', 'se sale'), ('linea 5 5 5 5', 'mismo punto'), ('rect 10 10 20 20\n\ncirc x', 'Línea 3'), ('<img src=x onerror=alert(1)> 1', 'no conozco')]:
        _, e = ordenes(t); bad += [] if e == 'No entiendo una orden' and m_ in pg.locator('#cdTxt').inner_text() and not pg.locator('#cdTxt img').count() else [(t, pg.locator('#cdTxt').inner_text())]
    t, e = ordenes('RECT 10,5 20 30 40\nlínea 0 0 30 40\ncopia 10 0'); bad += [] if t[0] == '3' and close(num(t[2]), 140 + 50 + 50, 0, .051) and t[3] == '40,5 × 60 mm' else [('decimales', t, e)]
    sel(pg, 'cdM', 3); [pg.click(b) for b in ('#cdR', '#cdC', '#cdL', '#cdK')]; bad += [] if kt(pg, 'cdKp')[0] == '4' and pill('cdTxt') == 'Dibujo libre' else [('botones', kt(pg, 'cdKp'))]
    ok(not bad, f'simulación 4A: tres planos en orden aleatorio, órdenes no válidas, decimales, copia y botones {bad[:1]}')
    bad = []; est = set()
    for r in range(80):
        a, b, l, e = rangos(pg, ['soA', 'soB', 'soL', 'soE']).values(); op, pf = ('ext', 'rev')[r % 2], ('rect', 'tri')[r // 2 % 2]
        if r % 8 in (5, 7): e = 0; setv(pg, 'soE', 0)
        sel(pg, 'soO', op); sel(pg, 'soP', pf); pg.evaluate("document.getElementById('soO').dispatchEvent(new Event('input',{bubbles:true}))"); t = kt(pg, 'soKp'); V = volumen(op, pf, a, b, l, e)
        n = {'ext': {'rect': 'prisma rectangular', 'tri': 'prisma triangular (cuña)'}, 'rev': {'rect': 'tubo' if e else 'cilindro', 'tri': 'cono con un agujero' if e else 'cono'}}[op][pf]; est.add(n); c = [a, l, b] if op == 'ext' else [2 * a + 2 * e, 2 * a + 2 * e, b]
        if t[0] != n or not close(num(t[1]), a * b / (1 if pf == 'rect' else 2), 0, .051) or not close(num(t[2]), V / 1000, 1e-5, .0051) or t[3] != ' × '.join(str(int(x)) for x in c) + ' mm' or pg.is_disabled('#soL') != (op == 'rev') or pg.is_disabled('#soE') != (op == 'ext'): bad.append((op, pf, a, b, l, e, t, V))
    ok(not bad and len(est) == 6, f'simulación 4B: 80 piezas por integración numérica (área, volumen y caja) {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'publicar'); ok(clasif('fo', FOR), 'simulación 5A: los ocho formatos se corrigen bien'); bad = []; n = 0
    for k in LIC:
        for on in product((0, 1), repeat=4):
            sel(pg, 'liK', k); [marca(pg, f'li{i + 1}', x) for i, x in enumerate(on)]; e = permitido(k, *on); n += e; t = kt(pg, 'liKp'); c = (LIC[k] or '').split()
            x = ['pide permiso'] * 3 if LIC[k] is None else ['obligatorio' if 'BY' in c else 'no obligatorio', 'no' if 'ND' in c else 'sí, con condición' if 'SA' in c else 'sí', 'no' if 'NC' in c else 'sí']
            if pill('liTxt') != ('Puedes usarla así' if e else 'Así no') or t != x: bad.append((k, on, e, t, x))
    ok(not bad and n > 30, f'simulación 5B: 128 usos de ocho licencias ({n} permitidos) {bad[:1]}')
    bad = []; est = set()
    for r in range(100):
        w, h, cm_, n, v = rangos(pg, ['imW', 'imH', 'imC', 'imN', 'imV']).values(); q = int(azar('imQ')); pg.evaluate("document.getElementById('imQ').dispatchEvent(new Event('input',{bubbles:true}))")
        if r % 5 == 0: w = 5000; cm_ = random.randint(10, 60); setv(pg, 'imW', w); setv(pg, 'imC', cm_)
        ppp = w * 2.54 / cm_; M = F_(int(w * h) * 3, 10 ** 6 * q); T = float(M * int(n) * 8 / int(v)); e = 'Nítida' if ppp >= 300 else 'Vale para un cartel' if ppp >= 150 else 'Se verán los píxeles'; est.add(e); t = kt(pg, 'imKp'); s = num(t[4]) * (60 if 'min' in t[4] else 1)
        if not cmp([num(x) for x in t[:4]], [w * h / 1e6, ppp, w * 2.54 / 300, float(M)], [.0051, .51, .051, .0051]) or not close(s, T, 0, 3.1 if 'min' in t[4] else .051) or not close(num(small('imKp')[4]), float(M * int(n)), 0, .051) or pill('imTxt') != e: bad.append((w, h, cm_, n, v, q, t, ppp, float(M), T))
    ok(not bad and len(est) == 3, f'simulación 5C: 100 fotos (resolución, ppp, ancho máximo, tamaño y subida) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(12):
        r, n = U(.5, 30, 2), R_(2, 200); setc(c1r=cm(r), c1n=str(n)); bad += [] if cmp(bolds('c1o'), [r * 1000 / n], [.0051]) else [('c1', out('c1o'))]
        d, r = U(5, 200, 1), U(5, 5000, 1); setc(c2d=cm(d), c2r=cm(r)); x = out('c2o').split('Escala')[1]; g = num(x.split(':')[1] if r >= d else x.split(':')[0]); bad += [] if close(g, max(r / d, d / r), 0, .0051) and ('ampliación' in x) == (d > r) else [('c2', out('c2o'))]
        a, b, e, d = U(40, 150, 1), U(40, 150, 1), U(1, 20, 1), U(3, 35, 1); H = volumen('rev', 'rect', d / 2, e, 0, 0, 1) / 1000; setc(c3a=cm(a), c3b=cm(b), c3e=cm(e), c3d=cm(d)); bad += [] if cmp(bolds('c3o'), [a * b * e / 1000, H, a * b * e / 1000 - H], [.00051] * 3) else [('c3', out('c3o'))]
        a, b, q = U(3, 90, 1), U(3, 90, 1), R_(72, 400); x, y = a * q / 2.54, b * q / 2.54; setc(c4a=cm(a), c4b=cm(b), c4p=str(q)); bad += [] if cmp(bolds('c4o'), [x, y, x * y / 1e6], [.51, .51, .0051]) else [('c4', out('c4o'))]
        m, v = U(1, 900, 1), U(1, 300, 1); setc(c5m=cm(m), c5v=cm(v)); bad += [] if cmp(bolds('c5o'), [m * 8, m * 8 / v], [.0051, .051]) else [('c5', out('c5o'))]
        w, v, d = R_(100, 3000), R_(80, 180), R_(1, 30); setc(c6w=str(w), c6v=str(v), c6d=str(d)); bad += [] if cmp(bolds('c6o'), [w / v, w * 60 / v / d], [.0051, .051]) else [('c6', out('c6o'))]
    for k, i, t in [(dict(c1n='0'), 'c1o', 'Revisa'), (dict(c2r='x'), 'c2o', 'Revisa'), (dict(c3a='50', c3b='50', c3e='5', c3d='50'), 'c3o', 'no cabe'), (dict(c3e=''), 'c3o', 'Revisa'), (dict(c4p='-1'), 'c4o', 'Revisa'), (dict(c5v='0'), 'c5o', 'Revisa'), (dict(c6d='2,5'), 'c6o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 12 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 21, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-1131131313113---' and all(f'Saber B.0{i}' in todo for i in (1, 2, 3, 4)) and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes B.01 a B.04 y no nombra la PAU {niv}')
    ok(all(x in todo for x in ('persona adulta de confianza', 'su permiso', 'no es un permiso', 'texto alternativo')), 'teoría: acoso, permiso de imagen, derechos de autor y accesibilidad, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    pide('perspectiva', f'={D_(60 * .5)}mm'); pide('escala', f'={D_(9000 * ESC[9])}mm', f'={D_(6000 * ESC[9])}mm', f'mediría{D_(9000 * ESC[8])}mm'); pide('cad2', '(170,125)'); pide('cad3', f'={D_(volumen("rev", "rect", 10, 40, 0, 15) / 1000)}cm³'); pide('difundir', f'={D_(1600 * 2.54 / 40, 0)}ppp', f'={D_(1600 * 2.54 / 300, 1)}cm', f'son{D_(1600 * 1200 * 3 / 1e6)}MB', f'{D_(1600 * 1200 * 3 / 1e7)}MB')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    f_ = lambda l: cotas([int(i in l) for i in range(10)]); ok(f_([0, 3, 4, 5, 6, 8, 9]) == (0, 0) and f_([1, 2, 3, 4, 8]) == (3, 1), 'teoría: la placa buena no tiene fallos; en la mala falta y sobra lo que dice el texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    exp = [f'=6cubos', f'=5cubos', f'={5 + 4 - 2}líneas', f'={D_(4500 / 20)}mm', f'={D_(3000 / 20)}mm', f'={D_(4500 / 10)}mm', f'={D_(95 * 20 / 1000, 1)}m', f'={120 - 20 - 20}mm', '=(105,70)', '=(65,40)', f'={2 * 80 + 2 * 60}mm', f'={D_(volumen("rev", "rect", 6, 50, 0, 4) / 1000)}cm³', f'={D_(volumen("ext", "rect", 6, 50, 50, 0) / 1000)}cm³', f'={D_(4000 * 2.54 / 50, 0)}ppp', f'={D_(4000 * 3000 * 3 / 1e6)}MB', f'={D_(3.6 * 8 / 6, 1)}s']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and posibles('110 210 000') == (5, 5) and posibles('210 210 000')[1] == 6 and len(cubos('231 000 000')) == 6, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); exp = [f'={D_(2000 / 20)}mm', f'={D_(84 * 50 / 1000, 1)}m', f'={D_((40 * 10 + 20 * 10) * 50 / 1000)}cm³', f'={D_(25 * 300 / 2.54, 0)}píxeles', '80×50mm', '80×30mm']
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
    CASOS = [('mensajes', 0, lambda a: (a[0] * a[1], a[0] * a[1] - a[1])), ('mensajes', 1, lambda a: ((a[0] - a[1]) / a[2], (a[0] - a[1]) * a[3] / a[2])), ('mensajes', 2, lambda a: (a[1], a[0] + a[1] - a[2])), ('vistas', 0, lambda a: (sum(a[:3]), sum(a[:3]) * a[3])), ('vistas', 2, lambda a: (a[0] * a[1], a[0] * a[1] / a[3])),
             ('escalas', 0, lambda a: (a[0] * 1000 / a[3], a[1] * 1000 / a[3])), ('escalas', 1, lambda a: (a[1] * a[2], a[1] * a[2] / a[4])), ('escalas', 2, lambda a: (a[0] - a[1] - a[2], a[3] + 1)), ('cad', 0, lambda a: (a[0] + a[2], a[1] + a[3])), ('cad', 1, lambda a: (a[0] * a[1] + a[2] * a[3], (a[0] * a[1] + a[2] * a[3]) * a[4] / 1000)), ('cad', 2, lambda a: (2 * a[0] + 2 * a[2], volumen('rev', 'rect', a[0], a[1], 0, a[2], 1) / 1000)),
             ('publicar', 0, lambda a: (a[0] * a[1], a[0] * a[1] + a[2])), ('publicar', 1, lambda a: (a[0] * 2.54 / a[1], a[0] * 2.54 / a[2])), ('publicar', 2, lambda a: (a[0] * a[1] * a[2] / 1e6, a[0] * a[1] * a[2] / 1e6 / a[3] * 8 / a[4])), ('calculos', 1, lambda a: (a[0] / a[1], a[0] / a[1] * 60 / a[2])), ('calculos', 2, lambda a: (a[0] * a[1] * a[2] / 1000, (a[0] * a[1] * a[2] - math.pi * (a[3] / 2) ** 2 * a[2]) / 1000))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 192, f'retos: 192 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_com_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Comunicación y difusión de ideas' in t and '4.1 y 6.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="comunicacion/"]').count() == 1 and pg.locator('a[href="materiales-taller/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de materiales')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_com_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_comunicacion_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'escalas')
    ok(not ferr and f.locator('#esKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de comunicación y difusión de ideas de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
