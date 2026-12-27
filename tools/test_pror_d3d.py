"""Pruebas del laboratorio B de Proyectos de Robótica (src/pror/diseno): motor frente a modelos independientes en Python
(sólidos comprobados punto a punto y por volumen, malla STL cerrada, aristas vistas y ocultas con trazado de rayos, capas, voladizos y
material de piezas de cajas calculados celda a celda, patrón de corte con pestañas y ajustes), encargos de modelado, descargas,
calculadora, teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json, itertools
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8891
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/diseno/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8225)
R_ = random.randint; CH = random.choice
# ---------------- modelos independientes (no usan d3r.js; escritos a partir del enunciado del laboratorio) ----------------
def poligono(n, ap, g0, x, y): return all(x * math.cos(g0 + 2 * math.pi * i / n) + y * math.sin(g0 + 2 * math.pi * i / n) <= ap for i in range(n))
def en_forma(q, p):                              # ¿está el punto dentro de la forma? True, False o None si está demasiado cerca de la superficie
    x, y, z = p[0] - q['x'], p[1] - q['y'], p[2] - q['z']; x, y, z = {'z': (x, y, z), 'x': (y, z, x), 'y': (z, x, y)}[q['e']]; a, b, c, f = q['a'], q['b'], q['c'], q['f']
    def test(m):
        if f == 'esf': return None if .955 * a / 2 < math.dist((x, y, z), (0, 0, a / 2)) < a / 2 else math.dist((x, y, z), (0, 0, a / 2)) < a / 2
        if not -m < z < c + m: return False
        if f == 'caja': return abs(x) < a / 2 + m and abs(y) < b / 2 + m
        if f == 'cuna': return abs(y) < b / 2 + m and x > -a / 2 - m and z < c * (a / 2 - x) / a + m
        if f == 'hex': return poligono(6, a / 2 + m, math.pi / 6, x, y)
        r = a / 2 if f == 'cil' else a / 2 + (b - a) / 2 * z / c
        return poligono(32, r * math.cos(math.pi / 32) + m, math.pi / 32, x, y)
    u, v = test(-.02), test(.02); return u if u == v else None
def en_pieza(l, p):
    s = False
    for q in l:
        d = en_forma(q, p)
        if d is None: return None
        s = (s or d) if q['o'] == '+' else (s and not d) if q['o'] == '-' else (s and d)
    return s
def formas_azar(n, tipos):
    l = []
    for k in range(n):
        f = random.choice(tipos); a = R_(16, 44) if k == 0 else R_(8, 30); l.append(dict(o='+' if k == 0 else random.choice('++--*' if k > 1 else '+-'), f=f, a=a, b=R_(8, 30) if f != 'cono' else R_(0, a - 4), c=R_(8, 30), x=0 if k == 0 else R_(-12, 12) + .25, y=0 if k == 0 else R_(-12, 12) + .25, z=0 if k == 0 else R_(-4, 14) + .25, e='z' if k == 0 else random.choice('zzxy')))
    return l
def lee_stl(t): v = [tuple(map(float, x)) for x in re.findall(r'vertex (\S+) (\S+) (\S+)', t)]; return [v[i:i + 3] for i in range(0, len(v), 3)]
def vol_stl(T): return sum(a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]) for a, b, c in T) / 6
def cerrada(T):                                  # cada arista orientada tiene su contraria
    c = Counter(); K = lambda p: tuple(round(x, 3) for x in p)
    for t in T:
        for i in range(3): c[(K(t[i]), K(t[(i + 1) % 3]))] += 1
    return all(c[(b, a)] == n for (a, b), n in c.items() if a != b)
GIROS = [lambda x, y, z: (x, y, z), lambda x, y, z: (x, -y, -z), lambda x, y, z: (z, y, -x), lambda x, y, z: (-z, y, x), lambda x, y, z: (x, z, -y), lambda x, y, z: (x, -z, y)]
class Celdas:                                    # pieza hecha solo de cajas: se parte el espacio por todos sus planos y se marca cada celda
    def __init__(s, l, g=0):
        B = []
        for q in l:
            P = [GIROS[g](q['x'] + i * q['a'] / 2, q['y'] + j * q['b'] / 2, q['z'] + k * q['c']) for i in (-1, 1) for j in (-1, 1) for k in (0, 1)]; B.append((q['o'], [min(p[i] for p in P) for i in range(3)], [max(p[i] for p in P) for i in range(3)]))
        s.ej = [sorted({round(v, 6) for _, a, b in B for v in (a[i], b[i])}) for i in range(3)]; s.m = {}
        for i, j, k in itertools.product(*(range(len(e) - 1) for e in s.ej)):
            c = [(s.ej[d][n] + s.ej[d][n + 1]) / 2 for d, n in enumerate((i, j, k))]; v = False
            for o, a, b in B: d_ = all(a[t] < c[t] < b[t] for t in range(3)); v = (v or d_) if o == '+' else (v and not d_) if o == '-' else (v and d_)
            if v: s.m[(i, j, k)] = 1
        L = lambda d, n: s.ej[d][n + 1] - s.ej[d][n]; s.L = L
        if s.m: ks = [k for *_, k in s.m]; s.z0, s.z1 = s.ej[2][min(ks)], s.ej[2][max(ks) + 1]
    def vol(s): return sum(s.L(0, i) * s.L(1, j) * s.L(2, k) for i, j, k in s.m)
    def corte(s, z):                             # área y perímetro a la altura z (desde la base)
        z += s.z0; k = next((k for k in range(len(s.ej[2]) - 1) if s.ej[2][k] < z <= s.ej[2][k + 1]), None); A = P = 0
        for i, j, n in s.m:
            if n != k: continue
            A += s.L(0, i) * s.L(1, j); P += sum(s.L(1, j) for d in (-1, 1) if (i + d, j, k) not in s.m) + sum(s.L(0, i) for d in (-1, 1) if (i, j + d, k) not in s.m)
        return A, P
    def abajo(s):                                # (superficie en el aire, apoyo en la cama, volumen de aire bajo los voladizos)
        v = [(s.L(0, i) * s.L(1, j), s.ej[2][k] - s.z0) for i, j, k in s.m if (i, j, k - 1) not in s.m]; return sum(a for a, z in v if z > 1e-9), sum(a for a, z in v if z <= 1e-9), sum(a * z for a, z in v)
DENS = {'pla': (1.24, 20), 'petg': (1.27, 22), 'tpu': (1.21, 35), 'abs': (1.04, 22)}
def imprime(C, h, rel, w, v, m):
    H = C.z1 - C.z0; n = max(1, int(H / h + .5)); s = max(1, int(.8 / h + .5)); V = 0
    for k in range(n): A, P = C.corte(min(H - 1e-4, (k + .5) * h)); pa = min(A, P * w * .4); V += (pa + (A - pa) * (1 if k < s or k >= n - s else rel)) * h
    ap, base, aire = C.abajo(); V += .15 * aire; g = V / 1000 * DENS[m][0]
    return dict(n=n, H=H, g=g, t=(V / (.4 * h * v) + 2 * n) / 60, eu=g / 1000 * DENS[m][1], hilo=V / (math.pi * .875 ** 2) / 1000, ap=ap, base=base)
impar = lambda x: (lambda n: n if n % 2 else n - 1)(max(3, int(x + 1e-9)))
def caja(W, D, H, e, p):                         # longitud de corte y superficie de las seis caras
    nw, nd, nh = (impar(x / p) for x in (W, D, H)); L = 2 * (2 * (W + D) + 2 * (nw + nd - 2) * e) + 2 * (2 * W + 2 * (H - 2 * e) + 2 * (nw + nh - 2) * e) + 2 * (2 * (D - 2 * e) + 2 * (H - 2 * e) + 2 * (nd + nh - 2) * e)
    return (nw, nd, nh), L, (W * D * H - (W - 2 * e) * (D - 2 * e) * (H - 2 * e)) / e
def minutos(t): n = re.findall(r'(\d+) h (\d+) min|(\d+) min', t)[0]; return int(n[0]) * 60 + int(n[1]) if n[0] else int(n[2])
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
SIMS = ['modelar', 'vistas', 'imprimir', 'cortar', 'encajar', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    leer = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
    ok(not pg.evaluate("typeof EducAppMotor!=='undefined'"), 'el laboratorio B no lleva el motor de electrónica (decisión del 19-12-2026)')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    def clasif(pre, clave):
        n = len(clave); pon(pg, **{f'{pre}{i}': c for i, c in enumerate(clave)}); pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]
        pon(pg, **{f'{pre}0': otra, f'{pre}1': ''}); limpio = pg.locator(f'#{pre}Out').inner_text() == ''; pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1: sólidos al azar, comprobados punto a punto, por volumen y con su STL
    tab(pg, 'modelar'); bad = []; npt = 0; TIP = ['caja', 'cil', 'cono', 'cuna', 'hex', 'esf']
    for k in range(40):
        l = formas_azar(R_(2, 5), TIP if k % 2 else ['caja', 'cil', 'cuna', 'hex']); pts = [[random.uniform(-26, 26), random.uniform(-26, 26), random.uniform(-3, 34)] for _ in range(250)]
        r = pg.evaluate("([l,p])=>{const s=D3R.solido(l);return {v:D3R.volumen(s),d:p.map(q=>D3R.dentro(s,q)),t:s.length?D3R.stl(s,'x'):''}}", [l, pts]); T = lee_stl(r['t']); malos = [(p, g) for p, g in zip(pts, r['d']) if en_pieza(l, p) is not None and en_pieza(l, p) != g]; npt += 250
        if malos or (T and (not cerrada(T) or not close(vol_stl(T), r['v'], 2e-3, .5))): bad.append((l, malos[:2], cerrada(T), vol_stl(T), r['v']))
    ok(not bad, f'simulación 1: 40 piezas al azar, {npt} puntos dentro o fuera como en el modelo independiente; STL con malla cerrada y el mismo volumen {bad[:1]}')
    bad = []
    for k in range(30):
        l = [dict(q, f='caja', e='z') for q in formas_azar(R_(2, 5), ['caja'])]; v = pg.evaluate('l=>D3R.volumen(D3R.solido(l))', l); e = Celdas(l).vol()
        if not close(v, e, 1e-6, .01): bad.append((l, v, e))
    ok(not bad, f'simulación 1: 30 piezas de cajas con el volumen exacto, calculado celda a celda {bad[:1]}')
    pol = lambda d: 32 * (d / 2) ** 2 * math.sin(2 * math.pi / 32) / 2; VOL = dict(rueda=(pol(60) - pol(6) - 4 * pol(14)) * 10, soporte=50 * 30 * 4 + 50 * 4 * 26 - 2 * pol(16) * 4 - 2 * pol(4) * 4, gancho=40 * 20 * 6 + 6 * 20 * 28 + 12 * 20 * 12 / 2, puente=60 * 20 * 24 - 36 * 20 * 13, tuerca=(24 ** 2 * math.sqrt(3) / 2 - pol(13)) * 10, caja=50 * 36 * 22 - 46 * 32 * 20, torre=pol(24) * 18 + pol(24) * 20 / 3, escalon=24 * 8 * (45 + 30 + 15)); bad = []
    for k, v in VOL.items():
        pon(pg, mdP=k); g = kt(pg, 'mdK')
        if not close(num(g[1]), v / 1000, 0, .0051) or not close(num(g[2]), v / 1000 * 1.24, 0, .051): bad.append((k, g, v))
    ok(not bad, f'simulación 1: las ocho piezas de muestra tienen el volumen y la masa de su fórmula {bad[:1]}')
    def modela(l):
        for q in l:
            pg.click('#mdAdd'); pon(pg, mdF=q['f']); pon(pg, mdO=q.get('o', '+')); pon(pg, mdA=q['a']); pon(pg, mdH=q['c'])
            if 'b' in q: pon(pg, mdB=q['b'])
            pon(pg, mdX=q.get('x', 0)); pon(pg, mdY=q.get('y', 0)); pon(pg, mdZ=q.get('z', 0)); pon(pg, mdJ=q.get('e', 'z'))
    ENC = [([dict(f='cil', a=40, c=8), dict(f='cil', o='-', a=6, c=12, z=-1)], [dict(f='cil', a=40, c=8)]), ([dict(f='caja', a=40, b=20, c=5), dict(f='caja', a=5, b=20, c=30, x=-17.5)], [dict(f='caja', a=40, b=20, c=5), dict(f='caja', a=5, b=20, c=30, x=17.5)]), ([dict(f='caja', a=40, b=30, c=20), dict(f='caja', o='-', a=36, b=26, c=20, z=2)], [dict(f='caja', a=40, b=30, c=20), dict(f='caja', o='-', a=36, b=26, c=20, z=0)])]; r = []
    for k, (bien, mal) in enumerate(ENC):
        for l, e in ((mal, 'Todavía no'), (bien, 'Encargo cumplido')): pon(pg, mdE=-1); pon(pg, mdE=k); modela(l); pg.click('#mdChk'); r.append(pill('mdT') == e and (e != 'Encargo cumplido' or pg.locator('#mdT .edok').count() == 4))
    ok(all(r) and len(r) == 6, f'simulación 1: los tres encargos se resuelven con los controles de la página y una versión equivocada no pasa {r}')
    with pg.expect_download() as d: pg.click('#mdSTL')
    T = lee_stl(open(d.value.path(), encoding='utf-8').read()); ok(d.value.suggested_filename == 'pieza.stl' and cerrada(T) and close(vol_stl(T), 40 * 30 * 20 - 36 * 26 * 18, 1e-4), f'simulación 1: el STL descargado es una malla cerrada de {len(T)} triángulos con 7,15 cm³')
    n0 = pg.locator('#mdL button').count(); pg.click('#mdUp'); cam = pg.locator('#mdL button').first.inner_text().startswith('−'); pg.click('#mdDel'); pg.click('#mdCl'); vac = pg.locator('#mdSTL').is_disabled() and pg.locator('#mdC').is_hidden(); pg.click('#mdChk'); av = pill('mdT') == 'Sin pieza'
    for _ in range(11): pg.click('#mdAdd')
    ok(n0 == 2 and cam and vac and av and pg.locator('#mdL button').count() == 10 and pill('mdT') == 'Diez formas', 'simulación 1: subir, quitar, vaciar, aviso de pieza vacía y máximo de diez formas')
    def redibuja(antes):                             # el visor pinta en el siguiente fotograma: se espera al cambio (máximo 10 s), no un tiempo fijo
        try: pg.wait_for_function("a=>document.querySelector('#mdV svg').innerHTML!==a", arg=antes, timeout=10000)
        except Exception: pass
        return pg.locator('#mdV svg').inner_html()
    # se arrastra con coordenadas de pantalla: el visor se centra antes para que no quede debajo de la barra de pestañas
    pon(pg, mdP='puente'); a0 = pg.locator('#mdV svg').inner_html(); pg.click('#gmR'); a1 = redibuja(a0); pg.evaluate("document.querySelector('#mdV').scrollIntoView({block:'center'})"); bx = pg.locator('#mdV').bounding_box(); pg.mouse.move(bx['x'] + 200, bx['y'] + 100); pg.mouse.down(); pg.mouse.move(bx['x'] + 260, bx['y'] + 130, steps=4); pg.mouse.up(); a2 = redibuja(a1); ok(len({a0, a1, a2}) == 3, 'visor: gira con los botones y arrastrando')
    # ---- simulación 2: visibilidad de las aristas por trazado de rayos sobre el modelo independiente
    tab(pg, 'vistas'); bad = []; nseg = [0, 0]; DIRE = {'al': (0, -1, 0), 'pl': (0, 0, 1), 'pe': (-1, 0, 0)}
    for k in range(24):
        l = [dict(q, e='z') for q in formas_azar(R_(2, 4), ['caja'])]; W = k % 3; v = list(DIRE)[W]; S_ = pg.evaluate("([l,v])=>{const s=D3R.solido(l);return D3R.tramos(s,D3R.VIS[v])}", [l, v]); C_ = Celdas(l) if l else None
        for a, b, vis in S_:
            m = [(x + y) / 2 for x, y in zip(a, b)]; d_ = DIRE[v]; tapa = []
            for q1, q2 in ((.07, .05), (-.07, .05), (.07, -.05), (-.07, -.05)):     # rayos muy próximos a la arista, a sus cuatro lados
                o = list(m); ej = [i for i in range(3) if not d_[i]]; o[ej[0]] += q1; o[ej[1]] += q2
                eje = next(i for i in range(3) if d_[i]); cel = {i: next((n for n in range(len(C_.ej[i]) - 1) if C_.ej[i][n] < o[i] < C_.ej[i][n + 1]), None) for i in ej}
                tapa.append(any(all(c[i] == cel[i] for i in ej) and (C_.ej[eje][c[eje] + (d_[eje] > 0)] - m[eje]) * d_[eje] > .06 for c in C_.m))
            nseg[vis] += 1
            pr = lambda q: [q[i] for i in range(3) if not d_[i]]; M_ = pr(m); encima = lambda t: abs(math.dist(pr(t[0]), M_) + math.dist(M_, pr(t[1])) - math.dist(pr(t[0]), pr(t[1]))) < 1e-4
            if vis and all(tapa) or not vis and not all(tapa) and not any(encima(t) for t in S_ if t[2]): bad.append((l, v, a, b, vis))     # una arista trasera que coincide con otra vista queda tapada por su línea
    ok(not bad and min(nseg) > 60, f'simulación 2: {nseg[1]} tramos vistos y {nseg[0]} ocultos coinciden con un trazado de rayos independiente {bad[:1]}')
    DIM = dict(rueda=(60, 60, 10), soporte=(50, 30, 30), gancho=(40, 20, 34), puente=(60, 20, 24), tuerca=(48 / math.sqrt(3), 24, 10), caja=(50, 36, 22), torre=(24, 24, 38), escalon=(45, 24, 24)); bad = []; vis = set()
    for k, (w, f, z) in DIM.items():
        for e in (.1, .2, .5, 1, 2, 5):
            pon(pg, viP=k, viE=f'{e:g}'); g = kt(pg, 'viK'); an, al = (w + f) * e + 30, (z + f) * e + 30; c = an <= 180 and al <= 267; pl = 'No cabe' if not c else 'Buena escala' if (e >= .5 and max(w, f, z) * e >= 20) or e == 5 else 'Muy pequeña'; vis.add(pl); cot = pg.locator('#viF text').all_text_contents()
            if [num(x) for x in g[0].split('×')] != [round(x, 1) for x in (w, f, z)] or not cmp([num(x) for x in g[1].split('×')], [w * e, f * e, z * e], [.051] * 3) or g[3] != ('cabe' if c else 'no cabe') or pill('viT') != pl or not {dc(w, 1), dc(f, 1), dc(z, 1)} <= set(cot): bad.append((k, e, g, pl, cot))
    ok(not bad and len(vis) == 3, f'simulación 2A: 48 planos (medidas, escala, espacio en A4 y cotas con la medida real) {bad[:1]}')
    bad = []; BL = pg.evaluate('D3R.BLO.map(b=>b[1])'); planta = pg.evaluate("D3R.BLO.map((_,i)=>FIG.vistas(D3R.solido(D3R.BLO[i]),{cotas:false}))"); ok(len(set(planta)) == len(BL) == 10, 'simulación 2B: las diez piezas del juego tienen vistas distintas entre sí')
    for k in range(12):
        if k: pg.click('#adNew')
        cand = [int(x) for x in pg.locator('#adF').get_attribute('data-k').split(',')]; res = []; dib = pg.evaluate("document.getElementById('adF').innerHTML")
        for i in range(4): pon(pg, adS=i + 1); pg.click('#adChk'); res.append(pill('adT') == 'Correcto')
        bien = [pg.evaluate("([i,h])=>{const d=document.createElement('div');d.innerHTML=FIG.vistas(D3R.solido(D3R.BLO[i]),{cotas:false});return d.innerHTML===h}", [c, dib]) for c in cand]
        if sum(res) != 1 or res != bien or len(set(cand)) != 4: bad.append((cand, res, bien))
    ok(not bad, f'simulación 2B: 12 planos con una sola respuesta correcta entre cuatro candidatas {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'imprimir'); bad = []; n = 0
    for k in range(40):
        l = [dict(q, e='z') for q in formas_azar(R_(2, 4), ['caja'])]; g = R_(0, 5); C_ = Celdas(l, g)
        if not C_.m or C_.abajo()[1] < 1: continue
        o = dict(h=CH([.1, .2, .3]), r=R_(0, 20) / 20, w=R_(1, 6), v=5 * R_(4, 30), m=CH(list(DENS))); e = imprime(C_, *o.values()); r = pg.evaluate("([l,g,o])=>{const r=D3R.imprime(D3R.apoya(D3R.solido(l),g),o);return {n:r.n,H:r.alto,g:r.g,t:r.t,eu:r.eu,hilo:r.hilo,ap:r.ap,base:r.apoyo}}", [l, g, o]); n += 1
        if any(not close(r[i], e[i], 2e-3, 1e-3) for i in e): bad.append((l, g, o, r, e))
    ok(not bad and n >= 30, f'simulación 3: {n} impresiones de piezas al azar en las seis posiciones (capas, masa, tiempo, coste, hilo, voladizo y apoyo) frente a un cálculo por celdas {bad[:1]}')
    CJ = lambda *q: [dict(o=o, f='caja', a=a, b=b, c=c, x=x, y=0, z=z, e='z') for o, a, b, c, x, z in q]; PZ = dict(puente=CJ(('+', 60, 20, 24, 0, 0), ('-', 36, 22, 14, 0, -1)), caja=CJ(('+', 50, 36, 22, 0, 0), ('-', 46, 32, 22, 0, 2)), escalon=CJ(('+', 45, 24, 8, 0, 0), ('+', 30, 24, 8, 7.5, 8), ('+', 15, 24, 8, 15, 16))); bad = []; vis = set()
    for k in range(45):
        z = CH(list(PZ)); g = R_(0, 5); h, m, rel, w, v = CH([.1, .2, .3]), CH(list(DENS)), 5 * R_(0, 20), R_(1, 6), 5 * R_(4, 30); pon(pg, imP=z, imO=g, imH=h, imM=m, imR=rel, imW=w, imS=v); C_ = Celdas(PZ[z], g); e = imprime(C_, h, rel / 100, w, v, m); t = kt(pg, 'imK'); pl = 'Necesita soportes' if e['ap'] > 100 else 'Buena posición'; vis.add(pl); L = R_(1, e['n']); pon(pg, imL=L); A, P = C_.corte(min(e['H'] - 1e-4, (L - .5) * h)); cp = pg.locator('#imCT').inner_text(); c3 = [num(x) for x in pg.locator('#imCT b').all_inner_texts()[:2]]
        if not cmp([num(t[0]), num(t[1]), num(t[2])], [e['H'], e['n'], e['g']], [.051, 0, .051]) or abs(minutos(t[3]) - e['t']) > 1 or not cmp([num(t[4]), num(t[5]), num(t[6])], [e['eu'], e['ap'] / 100, e['base'] / 100], [.0051, .0051, .0051]) or pill('imT') != pl or not cmp(c3, [A / 100, P / 10], [.0051, .051]): bad.append((z, g, h, m, rel, w, v, t, e, c3, (A, P)))
    ok(not bad and len(vis) == 2, f'simulación 3: 45 impresiones en la página, con su capa {bad[:1]}')
    r = []
    for z in PZ: pon(pg, imP=z, imO=0); pg.click('#imBest'); r.append(Celdas(PZ[z], int(pg.evaluate("document.getElementById('imO').value"))).abajo()[0] == min(Celdas(PZ[z], i).abajo()[0] for i in range(6)))
    ok(all(r), f'simulación 3: «Mejor posición» elige una con el mínimo de superficie en el aire {r}')
    r = pg.evaluate("['rueda','soporte','gancho','tuerca','torre'].map(k=>{const s=D3R.solido(D3R.PIE[k][1]),q=D3R.imprime(s,{h:.2,r:1,w:2,v:50,m:'pla'});return [q.V,D3R.volumen(s),q.sopV]})"); ok(all(close(a, b, .012) for a, b, c in r), f'simulación 3: macizas, la suma de las capas da el volumen de la pieza (curvas e inclinadas, menos de un 1,2 % de diferencia) {[round(a / b, 4) for a, b, c in r]}')
    # ---- simulación 4
    tab(pg, 'cortar'); bad = []; vis = set()
    for k in range(60):
        a = dict(coW=R_(40, 200), coD=R_(40, 200), coH=R_(30, 150), coE=R_(4, 16) / 2, coP=R_(6, 30), coK=R_(0, 10) / 20, coV=R_(5, 40), coC=k % 2); pon(pg, **a); W, D_, H, e, p_, kf_, v, c = a.values(); ns, L, A = caja(W, D_, H, e, p_); j = 0 if c else 2 * kf_; t = kt(pg, 'coKp'); pl = 'Quedará floja' if j > .25 else 'Encaje justo' if j < .05 else 'Encaje suave'; vis.add(pl); LA, AA = pg.evaluate("o=>{const r=D3R.caja(o);return [r.L,r.A]}", dict(W=W, D=D_, H=H, e=e, k=kf_, comp=False, p=p_))
        if t[0] != ' · '.join(map(str, ns)) or not close(num(t[2]), L / 1000, 0, .0051) or not close(num(t[3]), L / v / 60, 0, .051) or not close(num(t[5]), (W - 2 * e) * (D_ - 2 * e) * (H - 2 * e) / 1000, 0, .51) or not close(num(t[6]), j, 0, .0051) or pill('coT') != pl or not close(LA, L, 1e-9) or not close(AA, A, 1e-9): bad.append((a, t, ns, L, A, LA, AA))
    ok(not bad and len(vis) == 3, f'simulación 4: 60 cajas (tramos, longitud, tiempo, interior y juego); la madera de las seis caras es la de la caja sin su interior {bad[:1]}')
    pon(pg, coW=90, coD=60, coH=40, coE=4, coP=10, coK=.2, coC=1)
    with pg.expect_download() as d: pg.click('#coSVG')
    t = open(d.value.path(), encoding='utf-8').read(); P = [[tuple(map(float, q.split(','))) for q in x.split()] for x in re.findall(r'points="([^"]+)"', t)]; w = re.search(r'<svg[^>]* width="([\d.]+)mm" height="([\d.]+)mm" viewBox="0 0 ([\d.]+) ([\d.]+)"', t); m = [(max(q[0] for q in p_) - min(q[0] for q in p_), max(q[1] for q in p_) - min(q[1] for q in p_)) for p_ in P]
    base = sorted({round(q[0] - min(x[0] for x in P[0]), 3) for q in P[0] if abs(q[1] - min(x[1] for x in P[0])) < 1e-6}); anch = [round(b - a, 3) for a, b in zip(base[::2], base[1::2])]
    ok(d.value.suggested_filename == 'caja.svg' and w and w[1] == w[3] and w[2] == w[4] and [tuple(round(x, 3) for x in q) for q in m] == [(90, 60)] * 2 + [(90, 40)] * 2 + [(60, 40)] * 2 and anch == [10.1, 10.2, 10.2, 10.2, 10.1], f'simulación 4: el SVG está en milímetros, con las seis caras a su tamaño y las pestañas compensadas {m} {anch}')
    # ---- simulación 5
    tab(pg, 'encajar'); bad = []; vis = set(); AJ = dict(gira=(.2, .5, .3), fijo=(.05, .25, .15), prensa=(-.1, .05, 0))
    for k in range(80):
        d, e, u = R_(30, 200) / 10, R_(0, 12) / 20, CH(list(AJ)); A = round(min(21, max(3, round((d + e + CH([-.5, -.1, -.05, 0, .05, .1, .15, .2, .25, .3, .4, .5, .6])) * 20) / 20)), 2); pon(pg, ajD=d, ajA=A, ajE=e, ajU=u); j = round(A - e - d, 3); a, b, r_ = AJ[u]; pl = 'Demasiado justo' if j < a - 1e-9 else 'Demasiado flojo' if j > b + 1e-9 else 'Ajuste correcto'; vis.add(pl)
        if not cmp([num(x) for x in kt(pg, 'ajK')[:2]], [A - e, j], [.0051, .0051]) or num(kt(pg, 'ajK')[3]) != round(d + r_ + e, 2) or pill('ajT') != pl: bad.append((d, A, e, u, kt(pg, 'ajK'), j, pl))
        pg.click('#ajBest') if k < 15 else None
        if k < 15 and pill('ajT') != 'Ajuste correcto': bad.append(('recomendado', d, e, u, kt(pg, 'ajK')))
    ok(not bad and len(vis) == 3, f'simulación 5A: 80 ajustes entre eje y agujero, y la medida recomendada {bad[:1]}')
    ok(clasif('fa', ['ad', 'wa', 'hi', 'so', 'or', 'ex', 'to', 'ta']) and clasif('te', ['im', 'la', 'vi', 'fr', 'co', 'fl']), 'simulación 5B y 5C: los ocho fallos y los seis encargos se corrigen bien')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []; bolds = lambda i: [num(x) for x in pg.locator(f'#{i} b').all_inner_texts()]; out = lambda i: pg.locator('#' + i).inner_text(); cm = lambda x: str(x).replace('.', ','); U = lambda a, b, k: round(random.uniform(a, b), k)
    for k in range(20):
        v, d, r = U(1, 90, 1), U(.9, 1.4, 2), R_(5, 100); pon(pg, c1v=cm(v), c1d=cm(d), c1r=r); q, a, b = U(2, 400, 1), R_(1, 5), R_(1, 10); pon(pg, c2r=cm(q), c2a=a, c2b=b); z, c, t = R_(2, 200), CH([.1, .2, .3]), U(5, 60, 1); pon(pg, c3h=z, c3c=cm(c), c3t=cm(t)); g, e = U(1, 200, 1), U(15, 40, 1); pon(pg, c4g=cm(g), c4d='1,24', c4e=cm(e)); f, V_, S_ = U(.3, 4, 1), U(1, 50, 1), U(5, 200, 1); pon(pg, c5f=cm(f), c5v=cm(V_), c5s=cm(S_)); l, w, n = R_(100, 9000), U(5, 40, 1), R_(1, 4); pon(pg, c6l=l, c6v=cm(w), c6n=n); cap = -(-z * 10 // round(c * 10))
        for i, e_, ab in [('c1o', [v * d, v * d * r / 100], [.0051] * 2), ('c2o', [q * a / b], [.0051]), ('c3o', [cap, cap * t / 60], [0, .051]), ('c4o', [g / 1.24, g / 1.24 / math.pi / .0875 ** 2 / 100, g * e / 1000], [.0051] * 3), ('c5o', [S_ * f * f, V_ * f ** 3], [.0051] * 2), ('c6o', [l * n / w, l * n / w / 60], [.051, .0051])]:
            if not cmp(bolds(i), e_, ab): bad.append((i, out(i), e_))
    for a, i in [(dict(c1r='101'), 'c1o'), (dict(c2b='0'), 'c2o'), (dict(c3c='x'), 'c3o'), (dict(c4g='0'), 'c4o'), (dict(c5f='-1'), 'c5o'), (dict(c6n='1,5'), 'c6o')]:
        pon(pg, **a); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 20 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 9, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber B.0{c}' in todo for c in '12') and 'PAU' not in todo, 'teoría: trabaja los dos saberes del bloque B y no nombra la PAU')
    C0, C1 = (Celdas(PZ['puente'], i).abajo()[0] for i in (0, 1)); ok(C0 == 720 and C1 == 0, 'teoría: los 720 mm² en el aire del puente, y ninguno boca abajo, salen del modelo')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); v11 = 12000 - 4 * math.pi * 4 * 5; m32 = 18 * .4 * 1.24
    exp = [f'−{dc(80 * math.pi, 2)}={dc(v11, 2)}mm³', f'={dc(v11 / 1000 * 1.24, 2)}g', '=76cm³', f'={dc(76 * 1.24 * .02, 2)}€', '90×22,5mm', '90×60mm', '60×22,5mm', '=5:1', '=21mm', '=6,8mm', '=150capas', '=35min', f'ahorran{35 - 22}min', f'={dc(m32, 2)}g', f'={dc(7.2 / math.pi / .0875 ** 2 / 100, 2)}m', f'→{int(50 / m32)}piezas', '82×52×32mm', f'90/9={90 // 9}mm', f'9:{(9 + 1) // 2}pestañas', '=9,82mm', '=10,18mm', '=0,36mm', '=6,5mm', '=−0,2mm', f'={12 * 95 // 60}h', '=30min', f'={dc(12 * .042 * 20, 2)}€', f'={dc(12 * .9, 2)}€']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); v1 = 40 * 30 * 20 - 36 * 26 * 18; exp = [f'→{v1}mm³={dc(v1 / 1000, 2)}cm³', f'={dc(v1 / 1000 * 1.24, 2)}g', '=75mm', '=120', '=80', '=8veces', '=5,5mm', '=0,3mm', '=150s=2,5min']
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
    def hueca(a): w, f, z, e = a; d_ = (w - 2 * e) * (f - 2 * e) * (z - e); return d_ / 1000, (w * f * z - d_) / 1000
    MOD = [('modelar', 0, lambda a: (lambda v: (v / 1000, v * 1.24 / 1000))(a[0] * a[1] * a[2] - a[3] * math.pi * a[4] ** 2 / 4 * a[2])), ('modelar', 1, hueca), ('modelar', 2, lambda a: (a[0] * a[2] ** 3, a[1] * a[2] ** 2)), ('vistas', 0, lambda a: (a[0] * a[1] / a[2], a[3] * a[2] / a[1])), ('vistas', 2, lambda a: ((a[0] + a[1]) * a[3] / a[4] + a[5], (a[2] + a[1]) * a[3] / a[4] + a[5])), ('imprimir', 0, lambda a: (round(a[0] / a[1]), round(a[0] / a[1]) * a[2] / 60)), ('imprimir', 2, lambda a: (.4 * a[0] * a[1], a[2] * 1000 / (.4 * a[0] * a[1]) / 60)), ('cortar', 0, lambda a: (a[0] - a[1], 2 * a[1])), ('cortar', 1, lambda a: (a[0] - 2 * a[3], (a[0] - 2 * a[3]) * (a[1] - 2 * a[3]) * (a[2] - 2 * a[3]) / 1000)), ('encajar', 0, lambda a: (a[0] + a[1], a[0] + a[1] + a[2])), ('encajar', 2, lambda a: (a[0] * 10 - a[1], 10 - a[1] / a[0])), ('calculos', 2, lambda a: (lambda v: (v, v * .4 * 1.24))(math.pi * (a[0] ** 2 - a[2] ** 2) / 4 * a[1] / 1000))]
    for q, i, f in MOD:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(80)
        for _ in range(10):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(' '.join(re.findall(r'<b>(.*?)</b>', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 120, f'retos: {vistos} soluciones recalculadas a partir del enunciado {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_d3d_{t}.png'), full_page=True)
    # ---- portal, móvil y un solo archivo
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Diseño 3D y fabricación' in t and 'Bloque B' in t and '2.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="diseno/"]').count() == 1, 'portal de PROR: el laboratorio del bloque B está disponible')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_d3d_m_{t}.png'), full_page=True)
    anch = []
    for s in secs: m.evaluate(f"window.__goTheory('{s}')"); anch += [s] if m.evaluate('document.documentElement.scrollWidth') > 362 else []
    ok(not anch, f'móvil 360 px: ningún apartado de teoría se desborda {anch}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_diseno_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'modelar')
    ok(not ferr and kt(f, 'mdK')[1] == '9,5 cm³', f'archivo único: el modelador funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de diseño 3D y fabricación digital de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
