"""Pruebas del laboratorio D de Desarrollo Digital (src/desd/programacion-creativa). El modelo independiente es un intérprete en Python del
programa en TEXTO que enseña la página (ast y generadores): si coincide con lo que hacen los bloques, los dos programas son equivalentes. Además:
editor manejado desde los controles, misiones, trazas, condiciones, paradas, animación, melodías, comparación de soluciones y reparto,
calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, ast
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8908
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/desd/programacion-creativa/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8908)
# ---------------- modelos independientes (no usan pcr.js) ----------------
F_ = Fraction
TIP = ['eve', 'mov', 'apa', 'son', 'con', 'dat', 'con', 'eve']; COL = ['ver', 'rep', 'com', 'pro', 'cit', 'cit', 'com', 'pro']
NOTAS = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do agudo']; RAD = {'lumi': 20, 'bruno': 26}; QUIEN = ['lumi', 'bruno']; CUANDO = ['al_empezar', 'al_tocar', 'al_recibir_aviso']
class Parque:
    """Interpreta el texto del programa. Cada función es un generador que cede las décimas que dura cada orden."""
    def __init__(s, texto, pos=((-160, 20), (180, -30)), noche=False):
        s.F = {f.name: f.body for f in ast.parse(texto).body}; s.p = {q: dict(x=x, y=y, tam=100, d=0, v=True, f=None) for q, (x, y) in zip(QUIEN, pos)}; s.pts = 0; s.noche = noche; s.t = s.u = 0; s.son = None; s.av = False; s.pen = []; s.fin = False
        s.H = {}; [s.pon(q, 'al_empezar') for q in QUIEN]
    def pon(s, q, e):
        k = (q, e); viejo = s.H.pop(k, None)
        if viejo: viejo[0].close()
        if f'{q}_{e}' in s.F: s.H[k] = [s.hace(s.F[f'{q}_{e}'], [0]), 0]
    def toca(s): a, b = s.p['lumi'], s.p['bruno']; return a['v'] and b['v'] and round(math.dist((a['x'], a['y']), (b['x'], b['y'])), 9) <= round((20 * a['tam'] + 26 * b['tam']) / 100, 9)
    def es(s, n):
        if isinstance(n, ast.Constant): return n.value
        if isinstance(n, ast.UnaryOp): v = s.es(n.operand); return not v if isinstance(n.op, ast.Not) else -v
        if isinstance(n, ast.Compare): a, b = s.es(n.left), s.es(n.comparators[0]); return a > b if isinstance(n.ops[0], ast.Gt) else a >= b
        if isinstance(n, ast.Attribute): return {'es_de_noche': s.noche, 'puntos': s.pts}[n.attr] if n.value.id == 'juego' else s.p[n.value.id][n.attr]
        q, f = n.func.value.id, n.func.attr
        if f == 'toca': assert n.args[0].id != q; return s.toca()
        assert f == 'toca_borde'; o = s.p[q]; r = RAD[q] * o['tam'] / 100; return round(abs(o['x']) + r, 9) >= 240 or round(abs(o['y']) + r, 9) >= 120
    def hace(s, L, c):
        def pasa(d): c[0] += d; return d
        for n in L:
            if isinstance(n, ast.Pass): continue
            if isinstance(n, ast.If): yield from s.hace(n.body if s.es(n.test) else n.orelse, c)
            elif isinstance(n, (ast.For, ast.While)):
                k = n.iter.args[0].value if isinstance(n, ast.For) else None
                while (k > 0 if k is not None else s.es(n.test)):
                    a = c[0]; yield from s.hace(n.body, c)
                    if c[0] == a: yield pasa(1)
                    if k is not None: k -= 1
            elif isinstance(n, ast.AugAssign):
                q, at = n.target.value.id, n.target.attr; v = n.value.value * (1 if isinstance(n.op, ast.Add) else -1)
                if at == 'puntos': assert q == 'juego'; s.pts += v
                else: o = s.p[q]; k, a, b = {'x': ('x', -240, 240), 'y': ('y', -120, 120), 'tamaño': ('tam', 20, 300)}[at]; o[k] = min(b, max(a, o[k] + v))
                yield pasa(1)
            else:
                q, f, A = n.value.func.value.id, n.value.func.attr, [s.es(x) for x in n.value.args]
                if q == 'juego':
                    if f == 'cambia_fondo': s.noche = not s.noche
                    elif f == 'envia_aviso': s.pen = [(z, 'al_recibir_aviso') for z in QUIEN]; s.av = True
                    elif f == 'toca': s.son = [NOTAS.index(A[0]), A[1]]
                    else: assert f == 'espera'
                    yield pasa(round(A[-1] * 10) if A else 1)
                elif f == 'di':
                    s.p[q]['f'] = A[0]
                    try: yield pasa(round(A[1] * 10))
                    finally: s.p[q]['f'] = None
                else:
                    o = s.p[q]
                    if f == 've_a': o['x'], o['y'] = A
                    elif f == 'siguiente_disfraz': o['d'] = 1 - o['d']
                    else: o['v'] = {'muestra': True, 'oculta': False}[f]
                    yield pasa(1)
    def decima(s, toques=()):
        pen = s.pen + [(QUIEN[p], 'al_tocar') for p in toques]; s.pen = []; s.son = None; s.av = False; [s.pon(*k) for k in dict.fromkeys(pen)]; vivo = False
        for k in product(QUIEN, CUANDO):
            h = s.H.get(k)
            if not h: continue
            if h[1] > 0: h[1] -= 1; vivo = True; continue
            d = next(h[0], None)
            if d is None: del s.H[k]
            else: h[1] = d - 1; vivo = True
        s.t += 1; s.u = s.t if vivo else s.u; s.fin = not vivo and not s.pen
    def foto(s): return [s.t, [[o['x'], o['y'], o['tam'], o['d'], o['v'], o['f']] for o in s.p.values()], s.pts, s.noche, s.son, s.av]
def pelicula(texto, pos, noche, toques, tope):
    w = Parque(texto, pos, noche); L = [w.foto()]; ult = max(toques, default=0)
    while w.t < tope and not (w.fin and w.t > ult): w.decima(toques.get(w.t, ())); L.append(w.foto())
    return L, w.u, not w.fin
def dibuja(texto, pos=((0, 0), (180, -30))): L, u, _ = pelicula(texto, pos, False, {}, 600); return [f[1][0][:2] for f in L[1:u + 1]]
def programa_azar():
    r = random.choice; fr = ['¡Hola!', 'a"b', 'c\\d', '<b>x</b>', "l'ou", 'ñu €', '']
    def B(n):
        t = r('ir cx cx cy cy ta df di mo oc fo so es pu en re ha ps si si'.split() if n < 3 else 'ir cx cy ta df di mo oc fo so es pu en'.split()); b = {'t': t}; s = r([.1, .2, .3, .5, 1])
        b.update({'ir': lambda: dict(x=random.randrange(-240, 241, 10), y=random.randrange(-120, 121, 10)), 'cx': lambda: dict(n=random.randrange(-100, 101, 5)), 'cy': lambda: dict(n=random.randrange(-100, 101, 5)), 'ta': lambda: dict(n=random.randrange(-100, 101, 5)), 'di': lambda: dict(m=r(fr), s=s), 'so': lambda: dict(k=random.randrange(8), s=s), 'es': lambda: dict(s=s), 'pu': lambda: dict(q=random.randint(-3, 3)), 're': lambda: dict(r=random.randint(1, 5))}.get(t, dict)())
        if t in ('ha', 'si'): b.update(c=r(['bo', 'ot', 'xm', 'ym', 'no', 'pt']), u=random.randrange(-200, 201, 10), z=random.randint(1, 5))
        if t in ('re', 'ha', 'ps', 'si'): b['a'] = Ls(n + 1)
        if t == 'si': b['o'] = Ls(n + 1)
        return b
    def Ls(n): return [B(n) for _ in range(random.randint(0, 3))]
    return [Ls(0) + Ls(0) if j % 3 == 0 else Ls(0) for j in range(6)]
def cta(t): return sum(1 + cta(b.get('a', [])) + cta(b.get('o', [])) for b in t)
def parada(s, p, c):
    val = {'ig': lambda x: x == 100, 'ma': lambda x: x >= 100, 'to': lambda x: 70 <= x <= 130}[c]; n = next((k for k in range(61) if val(min(240, s + k * p))), None); x = min(240, s + 60 * p) if n is None else min(240, s + n * p)
    return n, x, 'No para nunca' if n is None else 'Para justo' if x == 100 else 'Para al tocarlo' if c == 'to' else 'Para, un poco después'
def anima(p, e, d):
    f = 1 / F_(e); v = p * f; return f, v, 480 / v, 'Va a tirones' if f < 8 else 'Salta demasiado lejos' if p > 30 else 'Muy lento' if v < 40 else 'Visto y no visto' if v > 600 else 'Se desliza' if d == 1 else 'Vuelo suave'
DURA = [1, 2, 1, 2, 1, 1]; TRAS = [[], [0], [0], [1], [0], [2, 3, 4]]
def reparto(a):                                    # sesión a sesión: cada persona sigue con su primera tarea sin acabar, si ya puede
    falta = DURA[:]; hecha = [None] * 6; t = 0
    while any(falta):
        for q in range(3):
            i = next((i for i in range(6) if a[i] == q and falta[i]), None)
            if i is not None and all(hecha[j] is not None and hecha[j] <= t for j in TRAS[i]):
                falta[i] -= 1
                if not falta[i]: hecha[i] = t + 1
        t += 1
    car = [sum(d for d, q in zip(DURA, a) if q == k) for k in range(3)]; return t, car, 'Alguien se queda fuera' if 0 in car else 'Demasiado para una persona' if max(car) > 4 else 'No llegáis' if t > 6 else 'Buen reparto'
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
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
SIMS = ['escenario', 'orden', 'animar', 'equipo', 'calculos']; QS = SIMS[:4]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    red = []; pg.on('request', lambda r: red.append(r.url) if r.url.startswith('http') and 'localhost' not in r.url else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 8, 'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('no se envían ni se guardan', 'se borran al cerrar', 'Python', 'luciérnaga', 'búho')), 'inicio: los programas no se envían ni se guardan, y se dice que el texto tiene la forma de Python')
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
    kp = lambda i, n: pg.locator(f'#{i} .kv').nth(n).inner_text().strip()
    ev = lambda i: pg.evaluate(f"document.getElementById('{i}').dispatchEvent(new Event('input',{{bubbles:true}}))")
    def pone(ids_, vals): pg.evaluate("([a,b])=>{a.forEach((k,i)=>{const e=document.getElementById(k);if(typeof b[i]==='boolean')e.checked=b[i];else e.value=b[i]});const e=document.getElementById(a[0]);['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})))}", [ids_, vals])
    huella = "JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])"; antes = pg.evaluate(huella); peti = []
    publicado = lambda r: r.method == 'GET' and not r.post_data and r.url.startswith(f'http://localhost:{PORT}/') and os.path.isfile(D + '/dist' + r.url[len(f'http://localhost:{PORT}'):])
    pg.on('request', lambda r: None if publicado(r) else peti.append((r.method, r.url)))
    # ---- motor: el texto y los bloques hacen lo mismo
    COR = "([P,pos,no,tq,mx])=>{const r=PCR.corre(P,{pos,noche:no},tq,mx);return [r.L.map(q=>[q.t,q.s.map(s=>[s.x,s.y,s.tam,s.d,s.v,s.f]),q.pts,q.noche,q.son,q.av]),r.E.u,r.lleno,PCR.texto(P).map(x=>x[0]).join('\\n'),PCR.total(P)]}"
    bad = []; est = [0, 0, 0]; tipos = set()
    for _ in range(600):
        P = programa_azar(); pos = [[random.randrange(-200, 201, 10), random.randrange(-100, 101, 10)] for _ in 'ab']; no = random.random() < .5; tq = {random.randint(0, 60): random.sample([0, 1], random.randint(1, 2)) for _ in range(random.randint(0, 4))}
        L, u, lleno, tx, n = pg.evaluate(COR, [P, pos, no, {str(k): v for k, v in tq.items()}, 200]); M, mu, ml = pelicula(tx, pos, no, tq, 200); tipos |= set(re.findall(r"'t': '(\w+)'", str(P))); est[0] += len(L); est[1] += ml; est[2] += any(f[5] for f in L)
        if L != M or u != mu or lleno != ml or n != sum(map(cta, P)): k = next((i for i, (a, b) in enumerate(zip(L, M)) if a != b), -1); bad.append((tx, tq, k, L[k], M[k] if k < len(M) else None, u, mu, lleno, ml))
    ok(not bad and len(tipos) == 17 and est[1] > 50 and est[2] > 50, f'motor: 600 programas al azar ({est[0]} décimas); el texto, interpretado en Python, hace lo mismo que los bloques {bad[:1]}')
    # ---- simulación 1
    tab(pg, 'escenario'); ok(clasif('ti', TIP), 'simulación 1A: los ocho bloques se corrigen bien')
    CTL = dict(x='edX', y='edY', n='edN', q='edQ', s='edS', m='edT', k='edK', c='edC', u='edU', z='edZ', r='edR'); cod = lambda: pg.evaluate("[...document.querySelectorAll('#edCod .ln')].map(e=>e.textContent.trimEnd()).join('\\n')")
    toca_b = lambda r: pg.evaluate("r=>document.querySelector('#edProg [data-p=\"'+r+'\"]').click()", r); hay_b = lambda r: pg.locator(f'#edProg [data-p="{r}"]').count() == 1
    def limpia():
        for j in range(6):
            sel(pg, 'edP', j // 3)
            while hay_b(f'{j}.0'): toca_b(f'{j}.0'); pg.evaluate("document.getElementById('edDel').click()")
    def campo(k, v): pg.evaluate("([i,v])=>{const e=document.getElementById(i);if(e.closest('[data-f]').hidden)throw Error('oculto '+i);e.value=v;if(e.value!==String(v))throw Error('valor '+i);e.dispatchEvent(new Event('input',{bubbles:true}))}", [CTL[k], v])
    def mete(pre, L):
        for i, b in enumerate(L):
            toca_b(pre if i == 0 else f'{pre}.{i - 1}'); pg.evaluate("t=>document.querySelector('#edPal [data-b='+t+']').click()", b['t']); toca_b(f'{pre}.{i}')
            for k in 'cxynqsmkuzr':
                if k in b and not (k == 'u' and b.get('c') not in ('xm', 'ym')) and not (k == 'z' and b.get('c') != 'pt'): campo(k, b[k])
            for r in 'ao':
                if b.get(r): mete(f'{pre}.{i}.{r}', b[r])
    def monta(P): limpia(); [(sel(pg, 'edP', j // 3), mete(str(j), L)) for j, L in enumerate(P) if L]
    textoP = lambda P: pg.evaluate("P=>PCR.texto(P).map(x=>x[0]).join('\\n')", P)
    bad = []
    for _ in range(12):
        P = programa_azar()
        while not 4 < sum(map(cta, P)) < 40: P = programa_azar()
        monta(P); T = cod(); nk = int(num(kp('edKp', 3)))
        if T != textoP(P) or nk != sum(map(cta, P)): bad.append((P, T, nk)); continue
        w = Parque(T)
        for _ in range(25):
            pg.evaluate("document.getElementById('edStep').click()"); w.decima(); a, b = w.p['lumi'], w.p['bruno']; k = kt(pg, 'edKp'); lab = pg.locator('#edFig svg').get_attribute('aria-label')
            if k[1:3] != [f"{a['x']}, {a['y']}", f"{b['x']}, {b['y']}"] or num(k[4]) != w.pts or not close(num(k[0]), w.u / 10, 0, .001) or ('de noche' in lab) != w.noche or ('Lumi no se ve' in lab) != (not a['v']) or pg.locator('#edFig g[data-s]').count() != a['v'] + b['v']: bad.append((T, w.t, k, a, b, lab)); break
            if w.fin and 'al_tocar' not in T: break
    ok(not bad, f'simulación 1B: 12 programas montados con los botones, leídos en texto y seguidos décima a décima {bad[:1]}')
    # subir, bajar, quitar y programa inicial
    limpia(); sel(pg, 'edP', 0); mete('0', [{'t': 'cx', 'n': 10}, {'t': 'cy', 'n': 20}, {'t': 'df'}]); t0 = cod(); pg.click('#edUp'); t1 = cod(); pg.click('#edDn'); t2 = cod(); pg.click('#edDel'); t3 = cod(); pg.click('#edPre'); t4 = cod()
    ok(t0 == t2 and t1.split('\n')[1:] == ['    lumi.x += 10', '    lumi.siguiente_disfraz()', '    lumi.y += 20'] and t3.split('\n')[1:] == ['    lumi.x += 10', '    lumi.y += 20'] and 'range(8)' in t4, f'simulación 1B: subir, bajar, quitar y recuperar el programa inicial {[t0, t1, t3]}')
    # misiones: [programa, requisitos que cumple]
    cx, cy, ir = lambda n: dict(t='cx', n=n), lambda n: dict(t='cy', n=n), lambda x, y: dict(t='ir', x=x, y=y); di = lambda m='Ya', s=1: dict(t='di', m=m, s=s); re_ = lambda r, *a: dict(t='re', r=r, a=list(a)); df = dict(t='df'); so = dict(t='so', k=4, s=.3); pu = lambda q: dict(t='pu', q=q); en = dict(t='en'); si = lambda c, a, o: dict(t='si', c=c, a=a, o=o); ha = lambda c, *a: dict(t='ha', c=c, a=list(a)); ps = lambda *a: dict(t='ps', a=list(a)); E_ = []
    L_ = lambda **k: [k.get(x, []) for x in ('l0', 'l1', 'l2', 'b0', 'b1', 'b2')]
    MIS = [(1, L_(l0=[ir(100, 40), di()]), '1111'), (1, L_(l0=[re_(10, cx(30), cy(10)), di()]), '1111'), (1, L_(l0=[di(), ir(100, 40)]), '1101'), (1, L_(l0=[ir(100, 40)]), '1001'), (1, L_(l0=[ir(100, 50), di()]), '0101'), (1, L_(l0=[ir(100, 40), ps(di())]), '1110'),
           (2, L_(l0=[re_(10, cx(40), df)]), '11111'), (2, L_(l0=[re_(20, cx(20), df)]), '11111'), (2, L_(l0=[re_(10, cx(40))]), '11011'), (2, L_(l0=[re_(5, cx(80), df)]), '10111'), (2, L_(l0=[re_(8, cx(40), df)]), '01111'), (2, L_(l0=[cx(40), df, cx(40), df, cx(40), df, re_(7, cx(40), df)]), '11101'),
           (3, L_(b0=[ir(-180, -30), re_(8, cx(30)), di()]), '11111'), (3, L_(b0=[di(), ir(-180, -30), re_(8, cx(30))]), '11101'), (3, L_(b0=[ir(-180, -30), re_(5, cx(30)), di()]), '11001'), (3, L_(b0=[ir(-180, -30), ir(60, -30), di()]), '10111'),
           (4, L_(b0=[si('no', [ir(180, 60)], [di()])]), '11111'), (4, L_(b0=[si('no', [cy(90)], [di()])]), '11111'), (4, L_(b0=[ir(180, 60), di()]), '11001'), (4, L_(b0=[si('no', [di()], [cy(90)])]), '00011'),
           (5, L_(l1=[pu(1), so]), '111'), (5, L_(l0=[pu(1), so]), '000'), (5, L_(l1=[pu(2), so]), '011'), (5, L_(l1=[pu(1)]), '101'),
           (6, L_(l0=[ha('ot', cx(10)), en], b2=[di()]), '11111'), (6, L_(l0=[ha('ot', cx(10)), en], b0=[di()]), '11101'), (6, L_(l0=[en, ha('ot', cx(10))], b2=[di()]), '11011'), (6, L_(l0=[ir(150, -30), en], b2=[di()]), '10111'), (6, L_(l0=[ha('ot', cx(10))], b2=[di()]), '11001')]
    bad = []
    for m_, P, e in MIS:
        sel(pg, 'edM', m_); monta(P); pg.click('#edChk'); r = ''.join('1' if x.startswith('✔') else '0' for x in pg.locator('#edReq li').all_inner_texts()); v = 'Misión cumplida' if '0' not in e else f'{e.count("1")} de {len(e)}'
        if r != e or pill('edTxt') != v: bad.append((m_, textoP(P), r, e, pill('edTxt')))
    for m_ in range(1, 7): sel(pg, 'edM', m_); pg.click('#edPre'); pg.click('#edChk'); bad += [] if ' de ' in pill('edTxt') else [('inicial', m_)]; pg.click('#edTip'); bad += [] if '💡' in pg.locator('#edTxt').inner_text() else [('pista', m_)]
    sel(pg, 'edM', 0); ok(not bad and pg.locator('#edChk').is_disabled(), f'simulación 1B: seis misiones con {len(MIS)} programas, buenos y con fallos, y el programa inicial sin resolver {bad[:2]}')
    sel(pg, 'edM', 1); monta(MIS[0][1]); sel(pg, 'edM', 2); otra = cod(); sel(pg, 'edM', 1); ok('ve_a(100, 40)' in cod() and 've_a' not in otra, 'simulación 1B: cada misión conserva su programa mientras la página está abierta')
    # en marcha: reloj real, toques, pausa y parada al salir
    sel(pg, 'edM', 0); pg.click('#edPre'); sel(pg, 'edP', 0); pg.click('#edRes'); t0 = time.time(); pg.click('#edRun'); pg.wait_for_timeout(700); a1 = pg.locator('#edRun').inner_text(), pg.locator('#edProg .on').count(), pg.locator('#edCod .on').count()
    pg.wait_for_function("document.getElementById('edTxt').textContent.includes('Esperando')", timeout=15000); dt = time.time() - t0; a2 = kp('edKp', 0), kp('edKp', 1); pg.click('#edT1'); pg.wait_for_timeout(350); a3 = '¡Buh!' in pg.locator('#edFig svg').get_attribute('aria-label'); tab(pg, 'orden'); a4 = 'Ejecutar' in pg.locator('#edRun').text_content(); q1 = pg.locator('#edFig').get_attribute('data-t'); pg.wait_for_timeout(400); a4 = a4 and q1 == pg.locator('#edFig').get_attribute('data-t'); tab(pg, 'escenario')
    ok('Pausa' in a1[0] and a1[1] == 1 and a1[2] == 1 and a2 == ('2,4 s', '80, 20') and 2 < dt < 8 and a3 and a4, f'simulación 1B: se ejecuta en tiempo real, marca la orden, responde al toque y se para al salir {a1} {a2} {dt:.1f} {a3} {a4}')
    pg.click('#edRes'); pg.click('#edT0'); a1 = 'está vacío' in pg.locator('#edTxt').inner_text(); monta(L_(l1=[pu(1), so])); pg.evaluate("document.querySelector('#edFig [data-s=\"0\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(300); a2 = kp('edKp', 4); pg.click('#edRun'); a3 = pg.locator('#edTxt').inner_text(); ok(a1 and a2 == '1' and 'En pausa' in a3, f'simulación 1B: el personaje se puede tocar en el dibujo, y avisa si no tiene programa {a1} {a2} {a3}')
    # límites del editor
    limpia(); sel(pg, 'edP', 0); toca_b('0'); [pg.evaluate("document.querySelector('#edPal [data-b=re]').click()") for _ in range(5)]; niv = cod().count('for'), pill('edTxt'); limpia(); sel(pg, 'edP', 0); toca_b('0'); [pg.evaluate("document.querySelector('#edPal [data-b=df]').click()") for _ in range(63)]; ok(niv == (3, 'Demasiados niveles') and kp('edKp', 3) == '60' and pill('edTxt') == 'Programa lleno', f'simulación 1B: como mucho, tres niveles y 60 bloques {niv}')
    limpia(); sel(pg, 'edP', 0); mete('0', [ps(cx(5))]); [pg.evaluate("document.getElementById('edStep').click()") for _ in range(1203)]; ok('dos minutos' in pg.locator('#edTxt').inner_text() and kp('edKp', 1).startswith('240,'), 'simulación 1B: un programa sin fin se para solo a los dos minutos')
    # texto escrito por el alumnado
    limpia(); sel(pg, 'edP', 0); mete('0', [di('hola', 2)]); toca_b('0.0'); campo('m', '<img src=x onerror=1>'); pg.click('#edStep'); pg.wait_for_timeout(150)
    ok('<img src=x' in pg.locator('#edFig').text_content() and '<img src=x' in cod() and '<img src=x' in pg.locator('#edProg').inner_text() and pg.locator('#edFig img,#edFig image,#edCod img,#edProg img,#edAj img').count() == 0 and pg.evaluate(huella) == antes and not peti and not red, f'texto del bocadillo: se trata como texto, no se guarda y no se envía {peti[:2]}'); pg.click('#edPre')
    # ---- simulación 2
    tab(pg, 'orden'); bad = []; vistos = 0
    def solo(p_, a, n):                            # posiciones de Lumi tras cada orden, sin intérprete
        if p_ == 0: return [a, a + 20, a + 20 - 10 * n, a + 50 - 10 * n], 0
        if p_ == 1: return [10 * n, a, a + 20], 0
        if p_ == 2: return [a + 10 * k for k in range(n + 1)] + [a + 10 * n], 20
        if p_ == 3: return [a] + [a + 5 * (v * n + min(k, n)) for v in range(3) for k in range(1, n + 2)], 30
        X = [a]
        while (len(X) <= n if p_ == 4 else X[-1] <= 100): X.append(X[-1] + (5 * n if p_ == 5 else -20 if X[-1] > 0 else 30))
        return X, 0
    for p_, a, n in product(range(6), range(-100, 101, 40), range(2, 9)):
        pone(['orP', 'orA', 'orN'], [p_, a, n]); X, y = solo(p_, a, n); k = random.randint(1, len(X)); T = 'def lumi_al_empezar():\n' + '\n'.join('    ' + x for x in pg.evaluate("[...document.querySelectorAll('#orCod .ln')].map(e=>e.textContent)")); M = dibuja(T); vistos += 1
        [pg.evaluate("document.getElementById('orStep').click()") for _ in range(k)]; f = pg.locator('#orTab tr.cur td').all_inner_texts(); m1 = kt(pg, 'orKp'); on = pg.locator('#orCod .on').inner_text().strip(); pg.evaluate("document.getElementById('orAll').click()"); m2 = kt(pg, 'orKp'); fin = pg.locator('#orStep').is_disabled()
        if [q[0] for q in M] != X or M[-1][1] != y or m1[1] != str(k) or num(m1[2]) != X[k - 1] or num(f[1]) != X[k - 1] or on not in f[0] or m2[1] != str(len(X)) or num(m2[2]) != X[-1] or not fin or int(m2[0]) != T.count('\n') - T.count('else:'): bad.append((p_, a, n, X, M, m1, m2, f, on))
        if vistos % 9 == 0:
            for z, e in [(str(X[-1]).replace('-', '−'), 'Exacto'), (str(X[-1] + 10), 'No es esa'), ('', 'Escribe un número'), ('abc', 'Escribe un número')]: pg.fill('#orR', z); pg.click('#orChk'); bad += [] if pill('orTxt') == e else [(z, e, pill('orTxt'))]
    ok(not bad and vistos == 252, f'simulación 2A: {vistos} programas; bloques, texto, traza paso a paso y respuesta {bad[:1]}')
    PIDE = [lambda n, r: n and not r, lambda n, r: not (n and not r), lambda n, r: not (not n and r), lambda n, r: r and not n]; bad = []; sol = [0] * 4
    for m_, a, b, o in product(range(4), (0, 1), (0, 1), 'yo'):
        pone(['deM', 'deA', 'deB', 'deO'], [m_, a, b, o]); f = eval('lambda noche, ruido: ' + pg.locator('#deCod').inner_text()[3:-1]); esp = [(bool(f(n, r)), bool(PIDE[m_](n, r))) for n in (False, True) for r in (False, True)]; got = [tuple(x.startswith('sí') for x in fila) for fila in pg.evaluate("[...document.querySelectorAll('#deTab tbody tr')].map(t=>[t.cells[2].textContent,t.cells[3].textContent])")]; n_ = sum(x == y for x, y in esp); sol[m_] += n_ == 4
        if got != esp or pill('deTxt') != ('Los cuatro casos, bien' if n_ == 4 else f'{n_} de 4') or pg.locator('#deMT').inner_text() != pg.locator('#deM option').nth(m_).inner_text() + '.': bad.append((m_, a, b, o, got, esp))
    ok(not bad and sol == [1] * 4, f'simulación 2B: las 32 condiciones, evaluadas en Python; cada encargo tiene una única solución {bad[:1]} {sol}')
    bad = []; est = {}
    for s, p_, c in product(range(-200, 1, 10), range(5, 81, 5), ('ig', 'ma', 'to')):
        pone(['haS', 'haP', 'haC'], [s, p_, c]); n, x, v = parada(s, p_, c); est[v] = est.get(v, 0) + 1; t = kt(pg, 'haKp')
        if t[0] != ('sin fin' if n is None else str(n)) or num(t[1]) != x or pill('haTxt') != v: bad.append((s, p_, c, t, n, x, v, pill('haTxt')))
    ok(not bad and len(est) == 4, f'simulación 2C: las 1008 paradas {bad[:1]} {est}')
    # ---- simulación 3
    tab(pg, 'animar'); bad = []; est = {}
    for p_, e, d in product(range(2, 61, 2), ('0.02', '0.05', '0.1', '0.2', '0.5'), (1, 2)):
        pone(['anP', 'anE', 'anD'], [p_, e, d]); f, v_, t_, v = anima(p_, e, d); est[v] = est.get(v, 0) + 1
        if not cmp(kv(pg, 'anKp'), [float(f), float(v_), float(t_)], [.00501, .00501, .0501]) or pill('anTxt') != v: bad.append((p_, e, d, kt(pg, 'anKp'), float(f), float(v_), float(t_), v, pill('anTxt')))
    ok(not bad and len(est) == 6, f'simulación 3A: las 300 animaciones {bad[:1]} {est}')
    MU = [f'mu{i}' for i in range(8)] + ['muS', 'muR']; bad = []; est = {}
    for i in range(160):
        k = [8, 4, 2, 1][i % 4]; l = [random.randint(-1, 7) for _ in range(k)] * (8 // k); s = random.choice(['0.1', '0.2', '0.3', '0.5', '1']); r_ = random.randint(1, 6)
        if i % 20 == 3: l = [-1] * 8
        pone(MU, l + [s, r_]); T = pg.evaluate("[...document.querySelectorAll('#muCod .ln')].map(e=>e.textContent).join('\\n')"); t = kv(pg, 'muKp'); per = next(q for q in (1, 2, 4, 8) if l == l[:q] * (8 // q)); v = 'No suena nada' if set(l) == {-1} else 'Hay un patrón' if per < 8 else 'Se repite entera' if r_ > 1 else 'Sin patrón'; est[v] = est.get(v, 0) + 1
        w = Parque(T); S_ = []; d = round(float(s) * 10)
        while not w.fin: w.decima(); S_ += [w.son[0] if w.son else -1] if (w.t - 1) % d == 0 and w.u == w.t else []
        if S_ != l * r_ or w.u != d * 8 * r_ or t != [w.u / 10, 8 * r_, T.count('\n')] or T.count('\n') != per + (8 // per * r_ > 1) or pill('muTxt') != v: bad.append((l, s, r_, T, S_, t, v, pill('muTxt')))
    ok(not bad and len(est) == 4, f'simulación 3B: 160 melodías; el programa abreviado, ejecutado en Python, toca las mismas notas {bad[:1]} {est}')
    pone(MU, [0, 2, 4, 2, 0, 2, 4, 2, '0.1', 1]); pg.click('#muPla'); pg.wait_for_timeout(300); a1 = 'Parar' in pg.locator('#muPla').inner_text() and pg.evaluate('SON.l.length') == 8; pg.wait_for_function("document.getElementById('muPla').textContent.includes('Escuchar')", timeout=8000); pg.click('#muPla'); tab(pg, 'orden'); a2 = 'Escuchar' in pg.locator('#muPla').text_content() and pg.evaluate('SON.l.length') == 0; tab(pg, 'animar')
    pone(['anP', 'anE', 'anD'], [60, '0.05', 2]); pg.click('#anPla'); pg.wait_for_timeout(120); a3 = 'Parar' in pg.locator('#anPla').inner_text(); pg.wait_for_function("document.getElementById('anPla').textContent.includes('Ver el vuelo')", timeout=8000); ok(a1 and a2 and a3, f'simulación 3: la melodía y el vuelo empiezan, acaban solos y se callan al salir {a1} {a2} {a3}')
    # ---- simulación 4
    tab(pg, 'equipo'); bad = []; est = set()
    for k, n, u in product(range(2, 9), range(1, 13), range(1, 7)):
        pone(['cmK', 'cmN', 'cmU'], [k, n, u]); tr = '\n'.join(['b'] * k); copia = '\n'.join([tr] * n * u); rep = '\n'.join(['r\n' + tr] * u); prop = 'def\nr\n' + tr + '\nuso' * u; b = [len(x.split('\n')) for x in (copia, rep, prop)]; c = [n * u, u, 1]; g_ = [i for i in range(3) if b[i] == min(b)]; est.add(tuple(g_)); got = pg.evaluate("[...document.querySelectorAll('#cmTab tbody tr')].map(t=>[+t.cells[1].textContent,+t.cells[2].textContent,t.className==='best'])")
        if got != [[b[i], c[i], i in g_] for i in range(3)] or (pill('cmTxt') == 'Empate') != (len(g_) > 1): bad.append((k, n, u, got, b, c))
    ok(not bad and {(0,), (1,), (2,)} <= est and any(len(x) > 1 for x in est), f'simulación 4A: las 504 comparaciones; cada solución gana en algún caso {bad[:1]} {sorted(est)}')
    bad = []; est = {}; RP = [f'rp{i}' for i in range(6)]
    for a in product(range(3), repeat=6):
        pone(RP, list(a)); t, car, v = reparto(a); est[v] = est.get(v, 0) + 1
        if [int(x) for x in kv(pg, 'rpKp')] != [t] + car or pill('rpTxt') != v: bad.append((a, kt(pg, 'rpKp'), t, car, v, pill('rpTxt')))
    ok(not bad and len(est) == 4, f'simulación 4B: los 729 repartos, sesión a sesión {bad[:1]} {est}'); pg.click('#rpRes')
    ok(clasif('ju', COL), 'simulación 4C: las ocho situaciones se corrigen bien')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; es_ = lambda x: str(x).replace('.', ',')
    for _ in range(14):
        a, p_, n = R_(-240, 240), R_(-60, 60) / 2, R_(1, 30); setc(c1a=es_(a), c1p=es_(p_), c1n=str(n)); bad += [] if cmp(bolds('c1o'), [a + n * p_], [.00501]) and ('Se sale' in out('c1o')) == (abs(a + n * p_) > 240) else [('c1', a, p_, n, out('c1o'))]
        p_, e = R_(1, 60), R_(1, 40) / 20; setc(c2p=str(p_), c2e=es_(e)); bad += [] if cmp(bolds('c2o'), [1 / e, p_ / e, 480 * e / p_], [.00501] * 3) else [('c2', p_, e, out('c2o'))]
        n, s, r_ = R_(1, 40), R_(1, 20) / 10, R_(1, 9); setc(c3n=str(n), c3s=es_(s), c3r=str(r_)); bad += [] if cmp(bolds('c3o'), [n * s * r_, n * r_], [.00501, 0]) else [('c3', n, s, r_, out('c3o'))]
        k, n = R_(1, 12), R_(1, 12); setc(c4k=str(k), c4n=str(n)); d = k * n - k - 1; bad += [] if bolds('c4o') == [k * n, k + 1] and (f'ahorras {d}' in out('c4o') if d > 0 else 'lo mismo' in out('c4o') if d == 0 else 'no compensa' in out('c4o')) else [('c4', k, n, out('c4o'))]
    for k, i in [(dict(c1n='2,5'), 'c1o'), (dict(c1n='3', c1a=''), 'c1o'), (dict(c2e='0'), 'c2o'), (dict(c3n='-1'), 'c3o'), (dict(c4k='abc'), 'c4o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa', out(i))]
    ok(not bad, f'calculadora: cuatro tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 15, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber D.0{k}' in todo for k in range(1, 6)) and 'PAU' not in todo and all(x in todo for x in ('4.1', '4.2', '4.3', '2.º de ESO')), 'teoría: trabaja los saberes D.01 a D.05 y los criterios 4.1, 4.2 y 4.3, y no nombra la PAU')
    ok(all(x in todo for x in ('más de tres por segundo', 'licencia', 'inteligencia artificial', 'normas de tu centro', 'nombre completo', 'no a la persona')), 'teoría: destellos, licencias, inteligencia artificial, privacidad y respeto, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k).replace('-', '−'); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    f, v_, t_, v = anima(20, '0.1', 2)
    pide('coordenadas', f'={D_(-150 + 60)}.', f'={D_(-150 - 60)}.'); pide('tipos', f'={3 * 2}puntos'); pide('condiciones', f'={2 ** 2}casos', f'={2 ** 3}.'); pide('repeticiones', f'={-200 + 10 * 40}.', f'={3 * 4}veces'); pide('animarT', f'={f}porsegundo', f'={v_}puntosporsegundo', f'={D_(t_)}s'); pide('eventos', f'={D_(8 * .5 * 3)}s', f'{4 + 1}bloques'); pide('equipoT', f'={4 * 10}bloques', f'={4 + 1}.', f'son{4 + 2 + 1},')
    tz = dibuja('def lumi_al_empezar():\n    lumi.ve_a(-40, 0)\n    lumi.x += 20\n    lumi.x -= 50\n    lumi.x += 30'); pide('secuencia', *[f'ax{D_(q[0])}' for q in tz[1:]], f'vea x: −40{D_(tz[0][0])}'.replace(' ', ''))
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    pre = abre('entornoT') and pg.evaluate("[...document.querySelectorAll('#teoriaApp pre .ln')].map(e=>e.textContent).join('\\n')"); q = dibuja(pre)
    ok(q[0] == [-200, 0] and q[-1] == [200, 0] and v == 'Vuelo suave' and anima(60, '0.5', 2)[3] == 'Va a tirones' and parada(-200, 35, 'ig')[2] == 'No para nunca' and parada(-200, 35, 'ma')[2] == 'Para, un poco después' and reparto([0, 0, 1, 1, 2, 2])[::2] == (6, 'Buen reparto'), 'teoría: los dibujos y el programa de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    T21 = 'def lumi_al_empezar():\n    lumi.ve_a(-30, 0)\n    for i in range(5):\n        if lumi.x > 0:\n            lumi.x -= 20\n        else:\n            lumi.x += 25'; X = [q[0] for q in dibuja(T21)]
    suena = sum((n and m_) or b for n, m_, b in product((0, 1), repeat=3))
    exp = [f'={D_(320 / 8)}', f'={D_(100 / 8)}', f'={D_(-220 + 3 * 40)};', f'={D_(-60 + 3 * 12.5)}', f'={7 * 5 - 3 * 2}puntos', f'={math.ceil(30 / 5)}toques', '→'.join(D_(x) for x in X[:5]), f'{sum(x <= 0 for x in X[:4])}veces', f'acabaen{D_(X[5])}', f'={2 ** 3}casos', f'={suena}', f'={D_(3 / .05)}saltos', f'={480 // 60}puntos;', f'={480 // 3}puntosporsegundo', f'={60 // 2}aleteos', f'={D_(8 * .3 * 4)}s', f'={2 * 4}veces', f'={4 + 1}bloques', f'={8 * 4}', f'={6 * 15}bloques', f'={6 + 1};', f'={90 - 7}', f'={sum(DURA)}sesiones', f'={min(reparto(a)[0] for a in product(range(3), repeat=6))}sesiones']
    miss = [x for x in exp if x not in txt]; ok(nb == 8 and not miss, f'banco: 8 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={-120 + 6 * 30}', f'={5 * 4}notas', f'={D_(1 / .05)}saltosporsegundo', f'={D_(12 / .05)}puntosporsegundo', f'={6 * 9};', f'={6 + 1}', f'={54 - 7}bloques']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: 7 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id],#{s} textarea[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
    sin = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars).filter(v=>!LAB.help.V[v])"); ok(not bad and not sin, f'ayudas: cada control tiene ficha y aparece en la ayuda de su simulación, sin sobrantes {bad} {sin[:3]}')
    bad = []
    for q in ['teoria'] + QS + ['general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de cinco apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) == 50 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in QS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 12, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    CASOS = [('escenario', 0, lambda a: (a[2] - a[0], a[3] - a[1])), ('escenario', 1, lambda a: (a[0] * a[1], a[0] * a[1] + a[0] * a[2])), ('escenario', 2, lambda a: (a[0] * a[1], a[0] * a[1] + a[2] + a[3])),
             ('orden', 0, lambda a: (a[0] + a[1] * a[2], a[1] * a[2])), ('orden', 1, lambda a: (a[0] * a[1], a[0] * a[1] * a[2])), ('orden', 2, lambda a: (a[2] // a[1] + 1, a[1] * (a[2] // a[1] + 1))),
             ('animar', 0, lambda a: (1 / a[1], a[0] / a[1])), ('animar', 1, lambda a: (a[0] * a[1], a[0] * a[1] * a[2])), ('animar', 2, lambda a: (a[1] / a[0], a[2] * a[1] / a[0])),
             ('equipo', 0, lambda a: (a[0] * a[1], a[0] + 1)), ('equipo', 1, lambda a: (sum(a), max(a))), ('equipo', 2, lambda a: (100 - 100 * a[1] / a[0], 100 - 50 * a[1] / a[0]))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(14):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a),x:c.f.map(x=>!!x.ex)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)) or min(c['a']) < 0 or any(x and v != int(v) for x, v in zip(c['x'], c['a'])): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 168, f'retos: 168 soluciones recalculadas a partir del enunciado, sin valores negativos {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'desd_prg_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/desd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Programación creativa' in t and '4.1, 4.2 y 4.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="programacion-creativa/"]').count() == 1 and pg.locator('a[href="imagen-sonido-video/"]').count() == 1 and pg.locator('a[href="textos-presentaciones/"]').count() == 1 and pg.locator('a[href="buscar-internet/"]').count() == 1 and pg.locator('a[href="aula-virtual/"]').count() == 1, 'portal de DESD: el laboratorio está disponible junto a los cuatro anteriores')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if t == 'escenario': ok(m.evaluate("(()=>{const r=document.querySelector('#edFig svg').getBoundingClientRect();return r.width>200&&r.right<=360&&[...document.querySelectorAll('#edPal button,#edProg button')].every(b=>b.getBoundingClientRect().height>=43.5)})()"), 'móvil 360 px: el escenario cabe entero y los bloques se pueden tocar con el dedo')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'desd_prg_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DESD_programacion-creativa_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'escenario'); f.click('#edStep'); f.wait_for_timeout(100)
    ok(not ferr and '-130, 20' in f.locator('#edKp').inner_text(), f'archivo único: funciona sin servidor y ejecuta el programa {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de programación creativa de DESD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
